/**
 * Cloudflare Pages Function: Securely handle Groq (Free Tier) AI generation
 * with deterministic stat-driven fallback so the feature never fails.
 */

import { checkRateLimit } from '../_lib/rateLimit.js';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

function buildFallbackMessage({ username, stats, mode, user1, user2, winner, loser, margin }) {
  if (mode === 'battle' && user1 && user2) {
    const winName = winner?.username || user1.username;
    const loseName = loser?.username || user2.username;
    if (margin < 50) {
      return `@${winName} barely survived @${loseName} by just ${margin} power points in a photo-finish commit sprint. Both of you clearly need to touch grass, but @${winName} gets the trophy for now.`;
    }
    if (margin > 200) {
      return `@${winName} didn't just beat @${loseName} by ${margin} power points, they refactored their entire legacy out of existence. With ${winner?.commits || 0} commits and a ${winner?.streak || 0}-day streak, this wasn't a battle—it was a mercy rule.`;
    }
    return `@${winName} takes the crown over @${loseName} with a ${margin}-point lead powered by ${winner?.commits || 0} commits. @${loseName} put up ${loser?.commits || 0} commits, which is cute for a warm-up.`;
  }

  const commits = stats?.commits ?? 0;
  const prs = stats?.pullRequests ?? 0;
  const streak = stats?.streak ?? 0;
  const activeDays = stats?.activeDays ?? 0;
  const archetype = stats?.archetype || 'Developer';

  if (mode === 'roast') {
    if (commits < 100) {
      return `${commits} commits in a whole year, @${username}? Your GitHub graph looks like a desert with occasional README typos. Even your longest ${streak}-day streak was probably just trying to fix a broken deploy.`;
    }
    if (prs < 5 && commits > 200) {
      return `${commits} commits and only ${prs} pull requests means @${username} pushes straight to main like a menace. A ${streak}-day streak won't save you from whoever has to maintain that repo next.`;
    }
    if (activeDays < 80) {
      return `@${username} logged ${commits} commits across only ${activeDays} active days—pure panic-driven development before deadlines. Calling yourself "${archetype}" is generous when half your calendar is blank.`;
    }
    if (commits > 1500) {
      return `${commits} commits and a ${streak}-day streak—congratulations @${username}, you've officially automated your social life into a green-square factory. Half of those are probably "fix lint" at 2 AM anyway.`;
    }
    return `${commits} commits, ${prs} PRs, and ${activeDays} active days is the exact statistical definition of "doing just enough to not get fired," @${username}. At least your "${archetype}" badge sounds cooler than your commit history.`;
  }

  // hype mode
  if (commits > 1000 || streak >= 60) {
    return `@${username} dropped ${commits.toLocaleString()} commits and a relentless ${streak}-day streak—absolute main-character engineering energy all year long.`;
  }
  if (prs >= 20) {
    return `With ${prs} pull requests and ${commits.toLocaleString()} commits, @${username} didn't just ship code this year—they carried the entire squad as a certified ${archetype}.`;
  }
  return `@${username} turned ${activeDays} active days and ${commits.toLocaleString()} commits into pure momentum—proof that ${archetype} energy hits different when it's time to ship.`;
}

export async function onRequest(context) {
  const { request, env } = context;

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const { username, stats, mode, user1, user2 } = body || {};
  const winner = (user1?.power || 0) > (user2?.power || 0) ? user1 : user2;
  const loser = (user1?.power || 0) > (user2?.power || 0) ? user2 : user1;
  const margin = Math.abs((user1?.power || 0) - (user2?.power || 0));
  const apiKey = env.GROQ_API_KEY;

  const { allowed } = await checkRateLimit(env.AI_RATE_LIMITER, request, 'ai', {
    limit: 5,
    windowSeconds: 60
  });
  if (!allowed) {
    const message = buildFallbackMessage({ username, stats, mode, user1, user2, winner, loser, margin });
    return new Response(JSON.stringify({ message, source: 'local', rateLimited: true }), {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  if (!apiKey) {
    const message = buildFallbackMessage({ username, stats, mode, user1, user2, winner, loser, margin });
    return new Response(JSON.stringify({ message, source: 'local' }), {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const roastPrompt = `
You are a ruthless, chronically online senior engineer who has zero patience for mediocre GitHub stats.

Your roasts should feel like:
- A brutal Twitter reply from a 10x dev
- Dry, cutting, sarcastic
- Specific to the stats (no generic insults)

Rules:
- Max 2 sentences
- No emojis, no hashtags
- No boring phrasing
- Each line should hit like a punchline

If stats are low → humiliate them creatively  
If stats are mid → mock their inconsistency  
If stats are high → backhanded compliment

Avoid safe jokes. Be clever, not childish.

---

Developer: ${username}
Commits: ${stats.commits}
PRs: ${stats.pullRequests}
Code Reviews: ${stats.reviews ?? 0}
Lines Added: +${stats.linesAdded ?? 0} | Deleted: -${stats.linesDeleted ?? 0}
Shortest Commit Message: "${stats.shortestCommit || 'N/A'}"
Streak: ${stats.streak} days
Active: ${stats.activeDays}/365
Tier: ${stats.tier}
Archetype: ${stats.archetype}

---

Now roast them like you're tired of reviewing their code.
`;

  const hypePrompt = `
You are an unhinged, over-caffeinated tech hype man.
Your only job is to scream a single, legendary sentence of praise.

Rules:
- STRICTLY 1 sentence max
- No emojis, no hashtags
- Absolute cinema only
- Specific but explosive

---

Developer: ${username}
Commits: ${stats.commits}
PRs: ${stats.pullRequests}
Code Reviews: ${stats.reviews ?? 0}
Lines Added: +${stats.linesAdded ?? 0} | Deleted: -${stats.linesDeleted ?? 0}
Shortest Commit Message: "${stats.shortestCommit || 'N/A'}"
Streak: ${stats.streak} days
Active: ${stats.activeDays}/365
Tier: ${stats.tier}
Archetype: ${stats.archetype}

---

Now hype them up in one legendary sentence.
`;

  const battlePrompt = `
You are an unhinged, legendary e-sports commentator for the GitHub Open Source Olympics — 
think ESPN meets Stack Overflow. You've seen thousands of code battles and you have OPINIONS.

PLAYER 1: @${user1?.username}
- Tier: ${user1?.tier} | Archetype: ${user1?.archetype}
- Commits: ${user1?.commits} | PRs: ${user1?.pullRequests} | Streak: ${user1?.streak} days
- Power Level: ${user1?.power}

PLAYER 2: @${user2?.username}
- Tier: ${user2?.tier} | Archetype: ${user2?.archetype}
- Commits: ${user2?.commits} | PRs: ${user2?.pullRequests} | Streak: ${user2?.streak} days
- Power Level: ${user2?.power}

WINNER: @${winner?.username}
LOSER: @${loser?.username}
MARGIN: ${margin} power points

YOUR RULES:
- TWO sentences. Hard limit. No more, no less.
- Each sentence must be at least 10 words long. Like this example sentence which is exactly twelve words long.
- No setup, no fluff, just straight to the savage verdict.
- Be specific to their stats and archetypes.
- No emojis. No hashtags.
- If margin is under 50, acknowledge it was close. If over 200, call it a massacre.

Commentate.
`;

  const prompt = mode === 'roast' ? roastPrompt : mode === 'hype' ? hypePrompt : battlePrompt;

  // Helper dedicated to fetching from Groq
  const callGroq = async (model) => {
    return fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: 'You are a witty GitHub stats analyzer.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.8
      })
    });
  };

  const fetchAvailableChatModels = async () => {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/models', {
        headers: { 'Authorization': `Bearer ${apiKey}` }
      });
      if (!res.ok) return [];
      const data = await res.json();
      const nonChatPattern = /(whisper|guard|safeguard|orpheus|tts|playai|distil-whisper|embedding)/i;
      return (data.data || [])
        .map(m => m.id)
        .filter(id => id && !nonChatPattern.test(id));
    } catch {
      return [];
    }
  };

  try {
    const defaultModels = [
      'openai/gpt-oss-120b',
      'qwen/qwen3.8-27b',
      'openai/gpt-oss-20b',
      'llama-3.3-70b-versatile',
      'llama-3.1-8b-instant'
    ];
    const envModels = typeof env.GROQ_MODELS === 'string'
      ? env.GROQ_MODELS.split(',').map(m => m.trim()).filter(Boolean)
      : [];
    const preferredModels = envModels.length > 0 ? envModels : defaultModels;

    let response;
    let success = false;
    let lastError = null;
    const tried = new Set();

    const tryModels = async (modelList) => {
      for (const model of modelList) {
        if (tried.has(model)) continue;
        tried.add(model);

        response = await callGroq(model);

        if (response.ok) {
          success = true;
          return;
        }

        if (response.status === 429) {
          console.warn(`[AI] Model ${model} rate-limited. Trying next in rotation...`);
          lastError = 'Rate limited across all models';
          continue;
        }

        const errData = await response.json().catch(() => ({}));
        lastError = errData.error?.message || `HTTP ${response.status}`;
        console.error(`[AI] Model ${model} failed:`, lastError);
      }
    };

    await tryModels(preferredModels);

    if (!success) {
      const discovered = await fetchAvailableChatModels();
      if (discovered.length > 0) {
        await tryModels(discovered);
      }
    }

    if (!success) {
      console.warn('[AI] Groq models exhausted, using local fallback:', lastError);
      const message = buildFallbackMessage({ username, stats, mode, user1, user2, winner, loser, margin });
      return new Response(JSON.stringify({ message, source: 'local' }), {
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const result = await response.json();
    const aiMessage = result.choices?.[0]?.message?.content?.trim();

    if (!aiMessage) {
      const message = buildFallbackMessage({ username, stats, mode, user1, user2, winner, loser, margin });
      return new Response(JSON.stringify({ message, source: 'local' }), {
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ message: aiMessage, source: 'groq' }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('AI Error, using fallback:', error);
    const message = buildFallbackMessage({ username, stats, mode, user1, user2, winner, loser, margin });
    return new Response(JSON.stringify({ message, source: 'local' }), {
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
