import React, { forwardRef } from 'react';
import { Swords, Trophy } from 'lucide-react';
import { Github } from './Icons';

/**
 * Match-report card designed for 2x PNG export via html-to-image.
 * Uses pure CSS gradients (no external SVG noise URLs) for reliable canvas export.
 */
const BattleCard = forwardRef(({ user1, user2, data1, data2 }, ref) => {
  const p1 = data1.gamified.powerLevel;
  const p2 = data2.gamified.powerLevel;
  const c1 = data1.topRepos?.[0]?.languageColor || '#6366f1';
  const c2 = data2.topRepos?.[0]?.languageColor || '#38bdf8';

  const stats = [
    { label: 'Commits', v1: data1.totalCommits, v2: data2.totalCommits },
    { label: 'Power Score', v1: p1, v2: p2 },
    { label: 'Pull Requests', v1: data1.totalPRs, v2: data2.totalPRs },
    { label: 'Code Reviews', v1: data1.totalReviews || 0, v2: data2.totalReviews || 0 },
    { label: 'Best Streak', v1: data1.longestStreak, v2: data2.longestStreak, suffix: 'd' },
    { label: 'Repos Touched', v1: data1.totalReposContributedTo, v2: data2.totalReposContributedTo },
  ];

  const roundsWon1 = stats.filter(s => s.v1 > s.v2).length;
  const roundsWon2 = stats.filter(s => s.v2 > s.v1).length;

  return (
    <div
      ref={ref}
      className="w-[800px] h-[600px] bg-[#07070a] p-9 flex flex-col justify-between relative overflow-hidden text-white border-2 border-white/15 rounded-[36px]"
      style={{
        background: `radial-gradient(circle at 15% 20%, ${c1}2e 0%, transparent 48%), radial-gradient(circle at 85% 20%, ${c2}2e 0%, transparent 48%), #07070a`
      }}
    >
      {/* Header */}
      <div className="flex justify-between items-center z-10">
        <div className="flex items-center gap-2.5">
          <Swords className="w-5 h-5 text-primary" />
          <span className="font-bold tracking-tight text-lg">Code Battle</span>
        </div>
        <div className="px-3.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-[0.2em] font-bold border border-white/15 bg-white/[0.06] text-white/75">
          Last 365 Days · {roundsWon1}–{roundsWon2}
        </div>
      </div>

      {/* Fighters Row */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-6 z-10">
        {/* Player 1 */}
        <div
          className={`flex items-center gap-4 p-4 rounded-2xl border ${
            p1 >= p2 ? 'bg-white/[0.06] border-primary/50' : 'bg-white/[0.03] border-white/10'
          }`}
        >
          <div className="relative shrink-0">
            <img
              src={data1.avatarUrl}
              alt={user1}
              crossOrigin="anonymous"
              className="w-16 h-16 rounded-full border-2 border-white/20 object-cover"
            />
            {p1 > p2 && (
              <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-amber-400 text-black flex items-center justify-center shadow-lg">
                <Trophy className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-lg font-bold truncate">@{data1.username}</p>
            <p className="text-xs text-white/60 truncate">{data1.gamified.class}</p>
            <span className="inline-block mt-1.5 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-white/80">
              {data1.gamified.tier}
            </span>
          </div>
        </div>

        {/* VS */}
        <div className="w-11 h-11 rounded-full border border-white/15 bg-white/[0.06] flex items-center justify-center font-mono text-xs font-bold text-white/60">
          VS
        </div>

        {/* Player 2 */}
        <div
          className={`flex items-center justify-end gap-4 p-4 rounded-2xl border text-right ${
            p2 >= p1 ? 'bg-white/[0.06] border-primary/50' : 'bg-white/[0.03] border-white/10'
          }`}
        >
          <div className="min-w-0">
            <p className="text-lg font-bold truncate">@{data2.username}</p>
            <p className="text-xs text-white/60 truncate">{data2.gamified.class}</p>
            <span className="inline-block mt-1.5 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-white/80">
              {data2.gamified.tier}
            </span>
          </div>
          <div className="relative shrink-0">
            <img
              src={data2.avatarUrl}
              alt={user2}
              crossOrigin="anonymous"
              className="w-16 h-16 rounded-full border-2 border-white/20 object-cover"
            />
            {p2 > p1 && (
              <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-amber-400 text-black flex items-center justify-center shadow-lg">
                <Trophy className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Head-to-Head Bars */}
      <div className="rounded-3xl bg-white/[0.04] border border-white/10 p-6 grid grid-cols-2 gap-x-8 gap-y-4 z-10">
        {stats.map((s) => {
          const total = Math.max(1, s.v1 + s.v2);
          const w1 = Math.round((s.v1 / total) * 100);
          const w2 = 100 - w1;
          const suffix = s.suffix || '';
          return (
            <div key={s.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                <span className={s.v1 >= s.v2 ? 'text-white font-bold' : 'text-white/45'}>
                  {s.v1.toLocaleString('en-US')}{suffix}
                </span>
                <span className="text-[10px] uppercase tracking-widest text-white/45">
                  {s.label}
                </span>
                <span className={s.v2 >= s.v1 ? 'text-white font-bold' : 'text-white/45'}>
                  {s.v2.toLocaleString('en-US')}{suffix}
                </span>
              </div>
              <div className="h-2 w-full rounded-full overflow-hidden flex gap-0.5 bg-white/10">
                <div
                  style={{ width: `${w1}%`, backgroundColor: s.v1 >= s.v2 ? c1 : 'rgba(255,255,255,0.25)' }}
                  className="h-full rounded-l-full"
                />
                <div
                  style={{ width: `${w2}%`, backgroundColor: s.v2 >= s.v1 ? c2 : 'rgba(255,255,255,0.25)' }}
                  className="h-full rounded-r-full"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-white/40 z-10">
        <div className="flex items-center gap-2">
          <Github className="w-3.5 h-3.5" />
          <span className="text-[10px] font-mono uppercase tracking-[0.25em] font-bold">
            gitwrapped.kalpakps.site
          </span>
        </div>
        <span className="text-[10px] font-mono uppercase tracking-widest">
          {p1 === p2 ? 'Draw' : `Winner: @${p1 > p2 ? data1.username : data2.username}`}
        </span>
      </div>
    </div>
  );
});

BattleCard.displayName = 'BattleCard';

export default BattleCard;
