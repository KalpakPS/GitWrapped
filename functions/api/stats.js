/**
 * Cloudflare Pages Function: Fetch GitHub Stats and Gamify them
 * Securely uses GITHUB_TOKEN from Cloudflare's environment.
 */

import { checkRateLimit, rateLimitResponse } from '../_lib/rateLimit.js';

const GITHUB_GRAPHQL_API = 'https://api.github.com/graphql';
const ANONYMOUS_CACHE_TTL_SECONDS = 300;
const GITHUB_USERNAME_RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const username = url.searchParams.get('username');
  const type = url.searchParams.get('type') || 'recap';
  const tz = url.searchParams.get('tz') || 'UTC';
  
  // Extract token from cookie or fallback to environment variable
  let token = env.GITHUB_TOKEN;
  let hasUserSession = false;
  const cookieHeader = request.headers.get('Cookie');
  if (cookieHeader) {
    const cookies = cookieHeader.split(';').reduce((acc, cookie) => {
      const [name, value] = cookie.trim().split('=');
      acc[name] = value;
      return acc;
    }, {});
    const session = cookies['gw_session'];
    if (session && session.includes(':')) {
      const [userToken] = session.split(':');
      token = userToken;
      hasUserSession = true;
    }
  }

  if (!username) {
    return new Response(JSON.stringify({ error: 'Username is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  if (!GITHUB_USERNAME_RE.test(username)) {
    return new Response(JSON.stringify({ error: 'Invalid GitHub username' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  if (!token) {
    return new Response(JSON.stringify({ error: 'GitHub API token is not configured' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const { allowed } = await checkRateLimit(env.STATS_RATE_LIMITER, request, 'stats', {
    limit: 12,
    windowSeconds: 60
  });
  if (!allowed) {
    return rateLimitResponse('Too many stats requests. Please wait a minute and try again.', 60);
  }

  const cache = !hasUserSession && typeof caches !== 'undefined' ? caches.default : null;
  const cacheUrl = new URL(url.origin);
  cacheUrl.pathname = '/api/stats';
  cacheUrl.searchParams.set('username', username.toLowerCase());
  cacheUrl.searchParams.set('tz', tz);
  const cacheKey = new Request(cacheUrl.toString(), { method: 'GET' });

  if (cache) {
    const cached = await cache.match(cacheKey);
    if (cached) {
      return cached;
    }
  }

  try {
    const stats = await fetchGitHubData(username, token, tz);
    const gamified = gamify(stats);

    // Increment cumulative counter in the background (Only if NOT a battle)
    // OPTIMIZATION: To stay under Cloudflare KV's 1,000 writes/day free limit,
    // we only update the DB for ~10% of users, incrementing by 10 each time.
    const BATCH_SIZE = 10;
    if (env.STATS_KV && type !== 'battle' && Math.random() < (1 / BATCH_SIZE)) {
      context.waitUntil((async () => {
        try {
          const countStr = await env.STATS_KV.get('total_recaps');
          const currentCount = parseInt(countStr || '0', 10);
          await env.STATS_KV.put('total_recaps', (currentCount + BATCH_SIZE).toString());
        } catch (err) {
          console.error('KV Counter Error:', err);
        }
      })());
    }
    
    const responseHeaders = {
      'Content-Type': 'application/json',
      ...(cache ? { 'Cache-Control': `public, max-age=${ANONYMOUS_CACHE_TTL_SECONDS}` } : {}),
    };
    const response = new Response(JSON.stringify({ ...stats, gamified }), {
      headers: responseHeaders
    });

    if (cache) {
      context.waitUntil(cache.put(cacheKey, response.clone()));
    }

    return response;
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function fetchGitHubData(username, token, tz = 'UTC') {
  const now = new Date();
  const from = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString();
  const to = now.toISOString();

  // Step 1: Get User ID for history filtering
  const idQuery = `query($username: String!) { user(login: $username) { id } }`;
  const idRes = await fetch(GITHUB_GRAPHQL_API, {
    method: 'POST',
    headers: { 
      'Authorization': `Bearer ${token}`, 
      'Content-Type': 'application/json',
      'User-Agent': 'GitWrapped-Pages-Function'
    },
    body: JSON.stringify({ query: idQuery, variables: { username } }),
  });
  const idData = await idRes.json();
  if (idData.errors) throw new Error(idData.errors[0].message);
  const userId = idData.data.user?.id;
  if (!userId) throw new Error('User not found');

  const query = `
    query($username: String!, $from: DateTime!, $to: DateTime!, $fromGit: GitTimestamp!, $toGit: GitTimestamp!, $userId: ID!) {
      user(login: $username) {
        name
        login
        avatarUrl
        bio
        createdAt
        followers { totalCount }
        following { totalCount }
        pinnedItems(first: 6, types: [REPOSITORY]) {
          nodes {
            ... on Repository {
              name
              stargazerCount
              forkCount
              url
              primaryLanguage { name color }
            }
          }
        }
        repositories(first: 10, orderBy: {field: STARGAZERS, direction: DESC}, ownerAffiliations: OWNER) {
          nodes {
            name
            stargazerCount
            forkCount
            url
            primaryLanguage { name color }
            languages(first: 5, orderBy: {field: SIZE, direction: DESC}) {
              edges {
                size
                node {
                  name
                  color
                }
              }
            }
          }
        }
        contributionsCollection(from: $from, to: $to) {
          totalCommitContributions
          totalPullRequestContributions
          totalPullRequestReviewContributions
          totalIssueContributions
          totalRepositoriesWithContributedCommits
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays { contributionCount date weekday }
            }
          }
          commitContributionsByRepository(maxRepositories: 5) {
            repository {
              name
              url
              defaultBranchRef {
                target {
                  ... on Commit {
                    history(first: 50, since: $fromGit, until: $toGit, author: { id: $userId }) {
                      nodes {
                        committedDate
                        messageHeadline
                        additions
                        deletions
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  `;

  const response = await fetch(GITHUB_GRAPHQL_API, {
    method: 'POST',
    headers: { 
      'Authorization': `Bearer ${token}`, 
      'Content-Type': 'application/json',
      'User-Agent': 'GitWrapped-Pages-Function'
    },
    body: JSON.stringify({ 
      query, 
      variables: { 
        username, 
        from, 
        to, 
        fromGit: from, 
        toGit: to, 
        userId 
      } 
    }),
  });

  const result = await response.json();
  if (result.errors) throw new Error(result.errors[0].message);

  const user = result.data.user;
  if (!user) throw new Error('User not found');

  const contributions = user.contributionsCollection;
  const calendar = contributions.contributionCalendar;
  
  const allDays = calendar.weeks.flatMap(w => 
    w.contributionDays.map(d => ({
      date: d.date,
      count: d.contributionCount,
      weekday: d.weekday
    }))
  );

  // Initialize metrics
  let currentStreak = 0, maxStreak = 0, maxDaily = 0, mostActiveDay = 'Monday';
  const dayCounts = { '0': 0, '1': 0, '2': 0, '3': 0, '4': 0, '5': 0, '6': 0 };

  allDays.forEach(day => {
    if (day.count > 0) {
      currentStreak++;
      if (currentStreak > maxStreak) maxStreak = currentStreak;
      if (day.count > maxDaily) maxDaily = day.count;
      dayCounts[day.weekday.toString()] += day.count;
    } else {
      currentStreak = 0;
    }
  });

  const dayMap = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  let maxDayCount = -1;
  Object.entries(dayCounts).forEach(([day, count]) => {
    if (count > maxDayCount) {
      maxDayCount = count;
      mostActiveDay = dayMap[parseInt(day)];
    }
  });

  const commitTimestamps = [];
  let linesAdded = 0;
  let linesDeleted = 0;
  const headlines = [];

  // Collect commit timestamps, diff stats, and headlines from history
  user.contributionsCollection.commitContributionsByRepository.forEach(item => {
    if (item.repository.defaultBranchRef?.target?.history?.nodes) {
      item.repository.defaultBranchRef.target.history.nodes.forEach(commit => {
        commitTimestamps.push(commit.committedDate);
        linesAdded += commit.additions || 0;
        linesDeleted += commit.deletions || 0;
        if (commit.messageHeadline) {
          headlines.push(commit.messageHeadline.trim());
        }
      });
    }
  });

  // Analyze commit message style
  const conventionalRegex = /^(feat|fix|chore|docs|style|refactor|perf|test|build|ci|revert)(\(.+\))?!?:/i;
  const stopWords = new Set(['the', 'and', 'for', 'with', 'from', 'into', 'that', 'this', 'to', 'in', 'on', 'of', 'a', 'an', 'is', 'add', 'update']);
  const wordCounts = {};
  let conventionalCount = 0;
  let shortestMessage = '';

  headlines.forEach(msg => {
    if (conventionalRegex.test(msg)) conventionalCount++;
    if (!shortestMessage || msg.length < shortestMessage.length) {
      shortestMessage = msg;
    }
    const words = msg.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/);
    words.forEach(w => {
      if (w.length >= 3 && !stopWords.has(w)) {
        wordCounts[w] = (wordCounts[w] || 0) + 1;
      }
    });
  });

  let topWord = '';
  let topWordCount = 0;
  Object.entries(wordCounts).forEach(([word, count]) => {
    if (count > topWordCount) {
      topWordCount = count;
      topWord = word;
    }
  });

  const commitStyle = {
    totalSampled: headlines.length,
    conventionalPct: headlines.length ? Math.round((conventionalCount / headlines.length) * 100) : 0,
    topWord,
    shortestMessage: shortestMessage.length > 48 ? `${shortestMessage.slice(0, 45)}...` : shortestMessage,
  };

  // Calculate most active hour in local time
  const hourCounts = new Array(24).fill(0);
  commitTimestamps.forEach(ts => {
    const date = new Date(ts);
    const hour = parseInt(new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      hour12: false,
      timeZone: tz
    }).format(date));
    hourCounts[hour]++;
  });

  let maxHourCount = -1;
  let mostActiveHour = 12;
  hourCounts.forEach((count, i) => {
    if (count > maxHourCount) {
      maxHourCount = count;
      mostActiveHour = i;
    }
  });

  // Byte-weighted language breakdown across top repositories
  const languages = {};
  const languageColors = {};
  user.repositories.nodes.forEach(repo => {
    const edges = repo.languages?.edges || [];
    if (edges.length > 0) {
      edges.forEach(edge => {
        const name = edge.node?.name;
        if (!name) return;
        languages[name] = (languages[name] || 0) + (edge.size || 0);
        if (edge.node.color && !languageColors[name]) {
          languageColors[name] = edge.node.color;
        }
      });
    } else if (repo.primaryLanguage) {
      languages[repo.primaryLanguage.name] = (languages[repo.primaryLanguage.name] || 0) + 1;
      if (repo.primaryLanguage.color) {
        languageColors[repo.primaryLanguage.name] = repo.primaryLanguage.color;
      }
    }
  });

  return {
    username: user.login,
    name: user.name || user.login,
    avatarUrl: user.avatarUrl,
    bio: user.bio || '',
    createdAt: user.createdAt,
    followers: user.followers.totalCount,
    following: user.following.totalCount,
    totalCommits: contributions.totalCommitContributions,
    totalPRs: contributions.totalPullRequestContributions,
    totalReviews: contributions.totalPullRequestReviewContributions || 0,
    totalIssues: contributions.totalIssueContributions,
    totalReposContributedTo: contributions.totalRepositoriesWithContributedCommits,
    linesAdded,
    linesDeleted,
    commitStyle,
    topRepos: user.repositories.nodes.map(r => ({
      name: r.name,
      stars: r.stargazerCount,
      forks: r.forkCount,
      url: r.url,
      language: r.primaryLanguage?.name || 'Unknown',
      languageColor: r.primaryLanguage?.color
    })),
    pinnedRepos: user.pinnedItems.nodes.map(r => ({
      name: r.name,
      stars: r.stargazerCount,
      forks: r.forkCount,
      url: r.url,
      language: r.primaryLanguage?.name || 'Unknown',
      languageColor: r.primaryLanguage?.color
    })),
    contributionCalendar: allDays,
    languageDistribution: languages,
    languageColors,
    mostActiveDay,
    mostActiveHour,
    commitTimestamps,
    longestStreak: maxStreak,
    maxDailyCommits: maxDaily,
  };
}

// Gamification logic (self-contained to avoid import issues in Cloudflare Functions)
function gamify(stats) {
  const score = Math.round(
    (stats.totalCommits * 1.2) +
    (stats.totalPRs * 3) +
    (stats.totalIssues * 1.5) +
    (stats.topRepos.reduce((acc, repo) => acc + repo.stars, 0) * 5) +
    (stats.longestStreak * 2)
  );

  let tier = 'Novice';
  if (score > 10000) tier = 'Mythic';
  else if (score > 5000) tier = 'Legend';
  else if (score > 2500) tier = 'Principal';
  else if (score > 1000) tier = 'Senior';
  else if (score > 500) tier = 'Developer';
  else if (score > 100) tier = 'Apprentice';

  const elements = {
    'JavaScript': '⚡ Lightning',
    'TypeScript': '🌀 Storm',
    'Python': '🌿 Earth',
    'Rust': '🦀 Iron',
    'Go': '💨 Wind',
    'C': '⚙️ Metal',
    'C++': '⚙️ Metal',
    'Ruby': '💎 Crystal',
    'Java': '🔥 Forge',
    'Kotlin': '🔥 Forge',
    'HTML': '🏗️ Scaffold',
    'CSS': '🎨 Canvas',
  };
  const primaryLang = stats.topRepos[0]?.language || 'default';
  const element = elements[primaryLang] || '✨ Ether';

  let userClass = 'The Developer';
  if (stats.longestStreak >= 180) userClass = 'The Machine';
  else if (stats.topRepos.some(r => r.stars > 500)) userClass = 'The Architect';
  else if (stats.totalPRs > stats.totalCommits * 0.3) userClass = 'The Socialite';
  else if (stats.longestStreak >= 60) userClass = 'The Grinder';
  else if (stats.maxDailyCommits > 20) userClass = 'The Sprinter';
  else if (stats.mostActiveHour >= 22 || stats.mostActiveHour <= 4) userClass = 'Night Owl';
  else if (stats.mostActiveHour >= 5 && stats.mostActiveHour <= 9) userClass = 'Early Bird';
  else if (stats.mostActiveHour >= 12 && stats.mostActiveHour <= 17) userClass = 'Midday Maverick';
  
  const languagesCount = Object.keys(stats.languageDistribution).length;
  if (languagesCount >= 5) userClass = 'The Polyglot';

  return {
    powerLevel: score,
    tier,
    element,
    class: userClass,
    achievements: unlockAchievements(stats)
  };
}

function unlockAchievements(stats) {
  const totalForks = stats.topRepos.reduce((acc, repo) => acc + (repo.forks || 0), 0);
  const totalStars = stats.topRepos.reduce((acc, repo) => acc + (repo.stars || 0), 0);

  return [
    {
      id: 'first-blood',
      icon: '✨',
      title: 'git init',
      description: 'First commit of the year',
      rarity: 'common',
      unlocked: stats.totalCommits > 0,
    },
    {
      id: 'night-shift',
      icon: '🌙',
      title: 'Night Shift',
      description: '10+ commits after midnight',
      rarity: 'common',
      unlocked: stats.mostActiveHour >= 0 && stats.mostActiveHour <= 4 && stats.totalCommits > 10,
    },
    {
      id: 'weekend-warrior',
      icon: '🛡️',
      title: 'Weekend Warrior',
      description: 'Most active on weekends',
      rarity: 'common',
      unlocked: stats.mostActiveDay === 'Saturday' || stats.mostActiveDay === 'Sunday',
    },
    {
      id: 'open-source-hero',
      icon: '🌟',
      title: 'Open Source Hero',
      description: '5+ pull requests opened',
      rarity: 'rare',
      unlocked: stats.totalPRs >= 5,
    },
    {
      id: 'code-reviewer',
      icon: '👀',
      title: 'Code Reviewer',
      description: '10+ pull request reviews given',
      rarity: 'rare',
      unlocked: (stats.totalReviews || 0) >= 10,
    },
    {
      id: 'total-explorer',
      icon: '🧭',
      title: 'Total Explorer',
      description: 'Contributed to 10+ different repositories',
      rarity: 'rare',
      unlocked: stats.totalReposContributedTo >= 10,
    },
    {
      id: 'streak-master',
      icon: '🔥',
      title: 'Streak Master',
      description: '30-day unbroken streak',
      rarity: 'epic',
      unlocked: stats.longestStreak >= 30,
    },
    {
      id: 'century-club',
      icon: '💯',
      title: 'Century Club',
      description: '10+ commits in a single day',
      rarity: 'epic',
      unlocked: stats.maxDailyCommits >= 10,
    },
    {
      id: 'architects-legacy',
      icon: '🏛️',
      title: "Architect's Legacy",
      description: 'Your repositories earned 20+ forks',
      rarity: 'epic',
      unlocked: totalForks >= 20,
    },
    {
      id: 'code-cleaner',
      icon: '✂️',
      title: 'Code Cleaner',
      description: '10,000+ lines deleted in recent commits',
      rarity: 'epic',
      unlocked: (stats.linesDeleted || 0) >= 10000,
    },
    {
      id: 'the-1-percent',
      icon: '👑',
      title: 'The 1%',
      description: '1,000+ commits in the last 365 days',
      rarity: 'legendary',
      unlocked: stats.totalCommits >= 1000,
    },
    {
      id: 'crab-whisperer',
      icon: '🦀',
      title: 'Crab Whisperer',
      description: 'Primary language is Rust',
      rarity: 'legendary',
      unlocked: stats.topRepos[0]?.language === 'Rust',
    },
    {
      id: 'code-titan',
      icon: '🧱',
      title: 'Code Titan',
      description: '100,000+ lines added in recent commits',
      rarity: 'legendary',
      unlocked: (stats.linesAdded || 0) >= 100000,
    },
    {
      id: 'hitchhiker',
      icon: '42',
      title: '42',
      description: 'The answer to life, the universe, and everything',
      rarity: 'legendary',
      unlocked: stats.totalCommits === 42,
    },
    {
      id: 'comeback-kid',
      icon: '📈',
      title: 'Comeback Kid',
      description: '50+ commits in a day after quiet periods',
      rarity: 'legendary',
      unlocked: stats.maxDailyCommits >= 50 && stats.longestStreak < 10,
    },
    {
      id: 'immortal-streak',
      icon: '♾️',
      title: 'Immortal Streak',
      description: '180+ consecutive days of shipping',
      rarity: 'mythic',
      unlocked: stats.longestStreak >= 180,
    },
    {
      id: 'open-source-legend',
      icon: '⭐',
      title: 'Open Source Legend',
      description: '500+ total stars across your repositories',
      rarity: 'mythic',
      unlocked: totalStars >= 500,
    }
  ];
}
