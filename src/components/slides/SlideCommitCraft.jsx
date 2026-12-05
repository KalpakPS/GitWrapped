import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, MessageSquareCode, Terminal } from 'lucide-react';
import AnimatedNumber from '../AnimatedNumber';
import HoverGlowCard from '../HoverGlowCard';

export default function SlideCommitCraft({ data }) {
  const added = data.linesAdded || 0;
  const deleted = data.linesDeleted || 0;
  const totalLines = Math.max(1, added + deleted);
  const addedPct = Math.round((added / totalLines) * 100);
  const deletedPct = 100 - addedPct;
  const style = data.commitStyle || {};

  const archetypeTitle =
    added > deleted * 2.5
      ? 'Pure Code Creator'
      : deleted > added
      ? 'Relentless Refactorer'
      : 'Balanced Builder';

  const archetypeNote =
    added > deleted * 2.5
      ? 'You shipped far more new lines than you tore down.'
      : deleted > added
      ? 'You deleted more code than you wrote. Cleanups fear you.'
      : 'Building new features while keeping tech debt in check.';

  return (
    <div className="slide-container space-y-6 md:space-y-9 justify-start md:justify-center overflow-y-auto py-4">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="text-center space-y-2 max-w-2xl"
      >
        <h2 className="text-3xl md:text-6xl font-bold text-white tracking-tight leading-none">
          {archetypeTitle}
        </h2>
        <p className="text-sm md:text-lg text-white/65">
          {archetypeNote}
        </p>
      </motion.div>

      {/* Diff Balance Card */}
      <HoverGlowCard
        glowColor="rgba(52, 211, 153, 0.2)"
        maxTilt={4}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18, duration: 0.5 }}
        className="w-full max-w-2xl rounded-3xl border border-white/15 bg-white/[0.04] p-5 md:p-7 space-y-4"
      >
        <div className="relative z-10 grid grid-cols-2 gap-4">
          <div className="text-left">
            <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-emerald-400">
              <Plus className="w-3.5 h-3.5" />
              <span>Lines Added</span>
            </div>
            <p className="text-2xl md:text-4xl font-bold font-mono tabular-nums text-white mt-1">
              +<AnimatedNumber value={added} duration={1.1} />
            </p>
          </div>

          <div className="text-right">
            <div className="flex items-center justify-end gap-1.5 text-xs font-mono uppercase tracking-wider text-rose-400">
              <Minus className="w-3.5 h-3.5" />
              <span>Lines Deleted</span>
            </div>
            <p className="text-2xl md:text-4xl font-bold font-mono tabular-nums text-white mt-1">
              -<AnimatedNumber value={deleted} duration={1.1} />
            </p>
          </div>
        </div>

        <div className="relative z-10 h-3 w-full rounded-full overflow-hidden flex bg-white/10">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${addedPct}%` }}
            transition={{ delay: 0.35, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="h-full bg-emerald-400"
          />
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${deletedPct}%` }}
            transition={{ delay: 0.45, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="h-full bg-rose-400"
          />
        </div>
      </HoverGlowCard>

      {/* Commit Message Style */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.5 }}
        className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        <HoverGlowCard
          glowColor="rgba(99, 102, 241, 0.22)"
          maxTilt={5}
          className="rounded-2xl border border-white/12 bg-white/[0.03] p-4 text-left"
        >
          <div className="relative z-10 flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-white/45">
            <Terminal className="w-3.5 h-3.5 text-primary" />
            <span>Conventional</span>
          </div>
          <p className="relative z-10 text-2xl font-bold font-mono tabular-nums text-white mt-1.5">
            {style.conventionalPct ?? 0}%
          </p>
          <p className="relative z-10 text-xs text-white/50 mt-0.5">feat: / fix: / chore:</p>
        </HoverGlowCard>

        <HoverGlowCard
          glowColor="rgba(56, 189, 248, 0.22)"
          maxTilt={5}
          className="rounded-2xl border border-white/12 bg-white/[0.03] p-4 text-left"
        >
          <div className="relative z-10 flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-white/45">
            <MessageSquareCode className="w-3.5 h-3.5 text-sky-400" />
            <span>Top Word</span>
          </div>
          <p className="relative z-10 text-2xl font-bold font-mono text-white mt-1.5 truncate">
            {style.topWord ? `"${style.topWord}"` : 'N/A'}
          </p>
          <p className="relative z-10 text-xs text-white/50 mt-0.5">Most used in commits</p>
        </HoverGlowCard>

        <HoverGlowCard
          glowColor="rgba(255, 255, 255, 0.14)"
          maxTilt={5}
          className="rounded-2xl border border-white/12 bg-white/[0.03] p-4 text-left"
        >
          <div className="relative z-10 flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-white/45">
            <span>Shortest Commit</span>
          </div>
          <p className="relative z-10 text-base md:text-lg font-bold font-mono text-white mt-2 truncate" title={style.shortestMessage || ''}>
            {style.shortestMessage ? `"${style.shortestMessage}"` : 'N/A'}
          </p>
          <p className="relative z-10 text-xs text-white/50 mt-1">Short and to the point</p>
        </HoverGlowCard>
      </motion.div>
    </div>
  );
}
