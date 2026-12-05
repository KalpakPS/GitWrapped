import React from 'react';
import { motion } from 'framer-motion';
import { Star, GitFork, Crown, ExternalLink } from 'lucide-react';
import HoverGlowCard from '../HoverGlowCard';

export default function Slide5Hits({ data }) {
  const topRepos = (data.topRepos || []).slice(0, 3);
  const headliner = topRepos[0];
  const runnersUp = topRepos.slice(1);

  return (
    <div className="slide-container space-y-6 md:space-y-9">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="text-center space-y-2 max-w-xl"
      >
        <h2 className="text-3xl md:text-6xl font-bold text-white tracking-tight">
          Your Top Repositories
        </h2>
        <p className="text-sm md:text-lg text-white/60">
          {headliner
            ? `${headliner.name} led your portfolio with ${headliner.stars.toLocaleString()} stars.`
            : 'The repositories that defined your last 365 days.'}
        </p>
      </motion.div>

      <div className="w-full max-w-2xl space-y-3 md:space-y-4 px-2">
        {headliner && (
          <HoverGlowCard
            as="a"
            href={headliner.url}
            target="_blank"
            rel="noopener noreferrer"
            glowColor={`${headliner.languageColor || '#6366f1'}38`}
            maxTilt={5}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="block rounded-3xl border border-white/15 p-5 md:p-7 hover:border-primary/60 group"
            style={{
              background: `linear-gradient(135deg, ${headliner.languageColor || '#6366f1'}24 0%, rgba(255,255,255,0.03) 75%)`,
            }}
          >
            <div className="relative z-10 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 md:w-12 md:h-12 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <Crown className="w-5 h-5 md:w-6 md:h-6 text-amber-300" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-amber-300 font-semibold">
                    <span>#1 Headliner</span>
                    <span className="text-white/30">·</span>
                    <span className="text-white/75">{headliner.language}</span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-white group-hover:text-primary transition-colors truncate mt-0.5">
                    {headliner.name}
                  </h3>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-white/35 group-hover:text-white transition-colors shrink-0 mt-1" />
            </div>

            <div className="relative z-10 flex items-center gap-6 mt-5 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-300 fill-current" />
                <span className="font-mono font-bold text-white text-base md:text-lg tabular-nums">
                  {headliner.stars.toLocaleString('en-US')}
                </span>
                <span className="text-xs text-white/45">stars</span>
              </div>
              <div className="flex items-center gap-2">
                <GitFork className="w-4 h-4 text-sky-400" />
                <span className="font-mono font-bold text-white text-base md:text-lg tabular-nums">
                  {headliner.forks.toLocaleString('en-US')}
                </span>
                <span className="text-xs text-white/45">forks</span>
              </div>
            </div>
          </HoverGlowCard>
        )}

        {runnersUp.map((repo, idx) => (
          <HoverGlowCard
            as="a"
            key={repo.name}
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
            glowColor={`${repo.languageColor || '#6366f1'}2e`}
            maxTilt={4}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.22 + idx * 0.08, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 md:px-6 md:py-4 hover:border-white/25 hover:bg-white/[0.05] group"
          >
            <div className="relative z-10 flex items-center gap-4 min-w-0">
              <span className="text-lg md:text-2xl font-mono font-bold text-white/30 w-7 shrink-0">
                #{idx + 2}
              </span>
              <div className="min-w-0">
                <h4 className="text-base md:text-lg font-bold text-white group-hover:text-primary transition-colors truncate">
                  {repo.name}
                </h4>
                <div className="flex items-center gap-2 text-xs text-white/50 mt-0.5">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: repo.languageColor || '#6366f1' }}
                  />
                  <span>{repo.language}</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 flex items-center gap-4 shrink-0 font-mono text-xs md:text-sm">
              <span className="flex items-center gap-1.5 text-white/85 tabular-nums">
                <Star className="w-3.5 h-3.5 text-amber-300 fill-current" />
                {repo.stars.toLocaleString('en-US')}
              </span>
              <span className="hidden sm:flex items-center gap-1.5 text-white/55 tabular-nums">
                <GitFork className="w-3.5 h-3.5 text-sky-400" />
                {repo.forks.toLocaleString('en-US')}
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-white/25 group-hover:text-white/75 transition-colors" />
            </div>
          </HoverGlowCard>
        ))}
      </div>
    </div>
  );
}
