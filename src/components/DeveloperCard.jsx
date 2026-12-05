import React, { forwardRef, useMemo } from 'react';
import { Flame, GitPullRequest, GitCommit, Trophy, Zap } from 'lucide-react';
import { Github } from './Icons';
import { CARD_THEMES } from '../lib/cardThemes';

const LANG_PALETTE = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#38bdf8'];

function formatHour(hour) {
  if (hour === undefined || hour === null) return '12 PM';
  const h = hour % 12 || 12;
  return `${h} ${hour >= 12 ? 'PM' : 'AM'}`;
}

const DeveloperCard = forwardRef(({
  data,
  variant = 'identity',
  theme = 'aura',
  aiQuote = '',
  aiMode = 'roast',
}, ref) => {
  const { powerLevel, tier, element, class: userClass } = data.gamified;
  const langColor = data.topRepos?.[0]?.languageColor || '#6366f1';
  const activeTheme = CARD_THEMES[theme] || CARD_THEMES.aura;
  const accentColor = activeTheme.accent(langColor);

  const activeDays = useMemo(
    () => (data.contributionCalendar || []).filter(d => d.count > 0).length,
    [data.contributionCalendar]
  );

  // Build 26 bi-weekly bars for a clean, crisp contribution sparkline
  const sparkBars = useMemo(() => {
    const days = data.contributionCalendar || [];
    if (!days.length) return Array(26).fill(0.15);
    const chunkSize = Math.max(1, Math.floor(days.length / 26));
    const buckets = [];
    for (let i = 0; i < 26; i++) {
      const slice = days.slice(i * chunkSize, (i + 1) * chunkSize);
      const sum = slice.reduce((acc, d) => acc + d.count, 0);
      buckets.push(sum);
    }
    const max = Math.max(1, ...buckets);
    return buckets.map(v => Math.max(0.12, v / max));
  }, [data.contributionCalendar]);

  const topLanguages = useMemo(() => {
    const entries = Object.entries(data.languageDistribution || {})
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
    const total = entries.reduce((acc, [, v]) => acc + v, 0) || 1;
    return entries.map(([name, count], idx) => ({
      name,
      pct: Math.round((count / total) * 100),
      color: idx === 0 && data.topRepos?.[0]?.language === name && data.topRepos?.[0]?.languageColor
        ? data.topRepos[0].languageColor
        : LANG_PALETTE[idx % LANG_PALETTE.length],
    }));
  }, [data.languageDistribution, data.topRepos]);

  const topLangName = topLanguages[0]?.name || data.topRepos?.[0]?.language || 'Polyglot';
  const topRepoName = data.topRepos?.[0]?.name || 'N/A';

  return (
    <div
      ref={ref}
      id="dev-card"
      className="w-[400px] h-[600px] rounded-[32px] p-7 flex flex-col relative overflow-hidden text-white border-2 shadow-2xl"
      style={{
        background: activeTheme.bg(langColor),
        borderColor: activeTheme.border(langColor),
      }}
    >
      {/* Top Header (shared across variants) */}
      <div className="flex justify-between items-center z-10 mb-5">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={data.avatarUrl}
            alt={data.username}
            crossOrigin="anonymous"
            className="w-10 h-10 rounded-full border border-white/25 object-cover shrink-0"
          />
          <div className="min-w-0">
            <p className="font-bold text-sm tracking-tight truncate">@{data.username}</p>
            <p className="text-[10px] font-mono uppercase tracking-widest text-white/50">
              {tier} Tier
            </p>
          </div>
        </div>
        <div
          className="px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-widest font-bold border"
          style={{
            backgroundColor: `${accentColor}1f`,
            borderColor: `${accentColor}55`,
            color: accentColor,
          }}
        >
          Last 365 Days
        </div>
      </div>

      {/* VARIANT 1: COLLECTOR'S IDENTITY CARD */}
      {variant === 'identity' && (
        <>
          <div className="flex-1 flex flex-col justify-between z-10">
            {/* Archetype Hero */}
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 relative overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/50">
                  Developer Class
                </span>
                <span className="text-xs font-medium text-white/75">{element}</span>
              </div>
              <h3 className="text-3xl font-bold tracking-tight leading-none text-white">
                {userClass}
              </h3>
              <p className="text-xs text-white/55 mt-2">
                {activeDays} active days · Peak on {data.mostActiveDay}s at {formatHour(data.mostActiveHour)}
              </p>

              {/* 52-week Contribution Sparkline */}
              <div className="mt-4 pt-3 border-t border-white/10">
                <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-wider text-white/40 mb-1.5">
                  <span>Year Activity</span>
                  <span>{data.totalCommits.toLocaleString('en-US')} commits</span>
                </div>
                <div className="flex items-end gap-[3px] h-10">
                  {sparkBars.map((ratio, idx) => (
                    <div
                      key={idx}
                      className="flex-1 rounded-sm"
                      style={{
                        height: `${Math.round(ratio * 100)}%`,
                        backgroundColor: accentColor,
                        opacity: 0.25 + ratio * 0.75,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Top Languages Bar */}
            {topLanguages.length > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] font-mono uppercase tracking-widest text-white/45">
                  <span>Top Stack</span>
                  <span>{topLangName}</span>
                </div>
                <div className="h-2.5 w-full rounded-full overflow-hidden flex gap-0.5 bg-white/10">
                  {topLanguages.map((lang) => (
                    <div
                      key={lang.name}
                      style={{ width: `${lang.pct}%`, backgroundColor: lang.color }}
                      className="h-full"
                    />
                  ))}
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  {topLanguages.map((lang) => (
                    <div key={lang.name} className="flex items-center gap-1.5 text-[11px] text-white/75">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: lang.color }} />
                      <span className="font-medium">{lang.name}</span>
                      <span className="text-white/40 font-mono text-[10px]">{lang.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 2x2 Key Metrics */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <div className="flex items-center gap-1.5 text-white/45 text-[10px] font-mono uppercase tracking-wider">
                  <GitCommit className="w-3.5 h-3.5" style={{ color: accentColor }} />
                  Commits
                </div>
                <p className="text-xl font-bold font-mono tabular-nums mt-1">
                  {data.totalCommits.toLocaleString('en-US')}
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <div className="flex items-center gap-1.5 text-white/45 text-[10px] font-mono uppercase tracking-wider">
                  <Flame className="w-3.5 h-3.5 text-orange-400" />
                  Best Streak
                </div>
                <p className="text-xl font-bold font-mono tabular-nums mt-1">
                  {data.longestStreak}d
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <div className="flex items-center gap-1.5 text-white/45 text-[10px] font-mono uppercase tracking-wider">
                  <GitPullRequest className="w-3.5 h-3.5 text-sky-400" />
                  Pull Requests
                </div>
                <p className="text-xl font-bold font-mono tabular-nums mt-1">
                  {data.totalPRs.toLocaleString('en-US')}
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <div className="flex items-center gap-1.5 text-white/45 text-[10px] font-mono uppercase tracking-wider">
                  <Zap className="w-3.5 h-3.5 text-yellow-400" />
                  Power Level
                </div>
                <p className="text-xl font-bold font-mono tabular-nums mt-1">
                  {powerLevel.toLocaleString('en-US')}
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* VARIANT 2: 2026 CODE RECEIPT */}
      {variant === 'receipt' && (
        <div className="flex-1 flex flex-col justify-between z-10 font-mono bg-white/[0.04] border border-white/15 rounded-2xl p-5">
          <div>
            <div className="text-center border-b border-dashed border-white/20 pb-3 mb-3">
              <p className="text-xs font-bold tracking-[0.25em] uppercase text-white">
                GITWRAPPED RECEIPT
              </p>
              <p className="text-[10px] text-white/50 mt-0.5">
                LAST 365 DAYS · @{data.username.toUpperCase()}
              </p>
            </div>

            <div className="space-y-2 text-[11px]">
              {[
                ['CLASS', userClass],
                ['TOP LANGUAGE', topLangName],
                ['TOP REPO', topRepoName.length > 18 ? `${topRepoName.slice(0, 17)}…` : topRepoName],
                ['COMMITS', data.totalCommits.toLocaleString('en-US')],
                ['PULL REQUESTS', data.totalPRs.toLocaleString('en-US')],
                ['ISSUES', data.totalIssues.toLocaleString('en-US')],
                ['ACTIVE DAYS', `${activeDays} / 365`],
                ['LONGEST STREAK', `${data.longestStreak} DAYS`],
                ['PEAK SCHEDULE', `${data.mostActiveDay.slice(0, 3).toUpperCase()} @ ${formatHour(data.mostActiveHour)}`],
              ].map(([label, val]) => (
                <div key={label} className="flex items-baseline justify-between gap-2">
                  <span className="text-white/55 shrink-0">{label}</span>
                  <span className="flex-1 border-b border-dotted border-white/20 mx-1" />
                  <span className="text-white font-bold text-right truncate">{val}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-dashed border-white/20 pt-3 mt-3 space-y-3">
            <div className="flex items-center justify-between text-sm font-bold">
              <span style={{ color: accentColor }}>POWER TOTAL</span>
              <span className="tabular-nums">{powerLevel.toLocaleString('en-US')} PTS</span>
            </div>
            {/* Clean vector barcode */}
            <div className="flex items-center justify-center gap-[2px] h-8 opacity-75">
              {[3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 2, 4, 1, 2, 3, 1, 2].map((w, i) => (
                <div
                  key={i}
                  className="h-full bg-white"
                  style={{ width: `${w * 1.5}px`, opacity: i % 2 === 0 ? 0.9 : 0.45 }}
                />
              ))}
            </div>
            <p className="text-center text-[9px] tracking-[0.2em] text-white/45 uppercase">
              Thank you for shipping
            </p>
          </div>
        </div>
      )}

      {/* VARIANT 3: AI VERDICT CARD (ROAST / HYPE) */}
      {variant === 'verdict' && (
        <div className="flex-1 flex flex-col justify-between z-10">
          <div className="rounded-2xl bg-white/[0.05] border border-white/15 p-6 flex-1 flex flex-col justify-center relative">
            <div className="flex items-center gap-2 mb-4">
              {aiMode === 'roast' ? (
                <Flame className="w-5 h-5 text-orange-400" />
              ) : (
                <Zap className="w-5 h-5" style={{ color: accentColor }} />
              )}
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-white/65">
                {aiMode === 'roast' ? '365-Day Code Roast' : '365-Day Hype Verdict'}
              </span>
            </div>

            <blockquote className="text-lg leading-relaxed font-medium text-white/95">
              “{aiQuote || `${data.totalCommits.toLocaleString('en-US')} commits and a ${data.longestStreak}-day streak. Generate your AI ${aiMode} to stamp your verdict here.`}”
            </blockquote>

            <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/55">
              <span className="font-semibold text-white/80">{userClass}</span>
              <span className="font-mono">{topLangName}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 mt-4">
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 text-center">
              <p className="text-[9px] font-mono uppercase text-white/45">Commits</p>
              <p className="text-base font-bold font-mono tabular-nums mt-0.5">{data.totalCommits.toLocaleString('en-US')}</p>
            </div>
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 text-center">
              <p className="text-[9px] font-mono uppercase text-white/45">Streak</p>
              <p className="text-base font-bold font-mono tabular-nums mt-0.5">{data.longestStreak}d</p>
            </div>
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 text-center">
              <p className="text-[9px] font-mono uppercase text-white/45">Power</p>
              <p className="text-base font-bold font-mono tabular-nums mt-0.5">{powerLevel.toLocaleString('en-US')}</p>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-4 flex items-center justify-between text-white/40 z-10">
        <div className="flex items-center gap-1.5">
          <Github className="w-3.5 h-3.5" />
          <span className="text-[9px] font-mono uppercase tracking-[0.22em] font-bold">
            gitwrapped.kalpakps.site
          </span>
        </div>
        <span className="text-[9px] font-mono uppercase tracking-widest flex items-center gap-1">
          <Trophy className="w-3 h-3" style={{ color: accentColor }} />
          {tier}
        </span>
      </div>
    </div>
  );
});

DeveloperCard.displayName = 'DeveloperCard';

export default DeveloperCard;
