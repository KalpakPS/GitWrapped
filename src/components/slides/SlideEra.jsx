import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { GitBranch, Users, Clock } from 'lucide-react';
import AnimatedNumber from '../AnimatedNumber';
import HoverGlowCard from '../HoverGlowCard';

export default function SlideEra({ data }) {
  const { yearsOnGithub, joinedYear } = useMemo(() => {
    if (!data.createdAt) {
      return { yearsOnGithub: 1, joinedYear: new Date().getFullYear() };
    }
    const created = new Date(data.createdAt);
    const now = new Date();
    const diffYears = Math.max(1, Math.floor((now - created) / (1000 * 60 * 60 * 24 * 365.25)));
    return {
      yearsOnGithub: diffYears,
      joinedYear: created.getFullYear(),
    };
  }, [data.createdAt]);

  return (
    <div className="slide-container space-y-8 md:space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="text-center space-y-3 max-w-2xl"
      >
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.22em] text-primary">
          <Clock className="w-3.5 h-3.5" />
          <span>Since {joinedYear}</span>
        </div>

        <h2 className="text-4xl md:text-7xl font-bold text-white tracking-tight leading-none">
          {yearsOnGithub} {yearsOnGithub === 1 ? 'Year' : 'Years'} on GitHub
        </h2>

        <p className="text-sm md:text-lg text-white/65 max-w-md mx-auto">
          From your first repository to the last 365 days of shipping, here is the footprint you left behind.
        </p>
      </motion.div>

      <HoverGlowCard
        glowColor="rgba(99, 102, 241, 0.22)"
        maxTilt={4}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3, duration: 0.55 }}
        className="w-full max-w-2xl rounded-3xl border border-white/15 bg-white/[0.04] divide-y sm:divide-y-0 sm:divide-x divide-white/10 grid grid-cols-1 sm:grid-cols-3"
      >
        <div className="relative z-10 p-6 md:p-8 flex flex-col items-center text-center">
          <GitBranch className="w-5 h-5 text-primary mb-3" />
          <div className="text-3xl md:text-5xl font-bold font-mono tabular-nums text-white">
            <AnimatedNumber value={data.totalReposContributedTo || data.topRepos?.length || 0} duration={1} />
          </div>
          <span className="text-xs text-white/50 mt-1.5">Repos Touched</span>
        </div>

        <div className="relative z-10 p-6 md:p-8 flex flex-col items-center text-center">
          <Users className="w-5 h-5 text-sky-400 mb-3" />
          <div className="text-3xl md:text-5xl font-bold font-mono tabular-nums text-white">
            <AnimatedNumber value={data.followers || 0} duration={1} />
          </div>
          <span className="text-xs text-white/50 mt-1.5">Followers</span>
        </div>

        <div className="relative z-10 p-6 md:p-8 flex flex-col items-center text-center">
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 mb-3">
            Best Streak
          </span>
          <div className="text-3xl md:text-5xl font-bold font-mono tabular-nums text-white">
            <AnimatedNumber value={data.longestStreak || 0} duration={1} />
            <span className="text-xl md:text-2xl text-white/50 ml-0.5">d</span>
          </div>
          <span className="text-xs text-white/50 mt-1.5">Unbroken Days</span>
        </div>
      </HoverGlowCard>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.75 }}
        className="text-sm md:text-base text-white/55 font-mono"
      >
        Next up: your shareable 365-day identity card.
      </motion.p>
    </div>
  );
}
