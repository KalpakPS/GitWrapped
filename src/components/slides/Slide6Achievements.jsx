import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Trophy,
  Lock,
  Eye,
  GitCommit,
  Moon,
  Shield,
  Flame,
  Award,
  GitPullRequest,
  Crown,
  Terminal,
  Hash,
  TrendingUp
} from 'lucide-react';

const ACHIEVEMENT_ICONS = {
  'first-blood': GitCommit,
  'night-shift': Moon,
  'weekend-warrior': Shield,
  'streak-master': Flame,
  'century-club': Award,
  'open-source-hero': GitPullRequest,
  'the-1-percent': Crown,
  'crab-whisperer': Terminal,
  'hitchhiker': Hash,
  'comeback-kid': TrendingUp,
};

const RARITY_STYLES = {
  legendary: {
    border: 'border-amber-400/45 bg-amber-400/[0.06]',
    iconWrap: 'bg-amber-400/15 text-amber-300 border-amber-400/30',
    badge: 'text-amber-300',
  },
  rare: {
    border: 'border-sky-400/35 bg-sky-400/[0.05]',
    iconWrap: 'bg-sky-400/15 text-sky-300 border-sky-400/30',
    badge: 'text-sky-300',
  },
  common: {
    border: 'border-white/15 bg-white/[0.04]',
    iconWrap: 'bg-white/[0.08] text-white/85 border-white/15',
    badge: 'text-white/55',
  },
};

const AchievementCard = ({ achievement, index, forceReveal }) => {
  const [flipped, setFlipped] = useState(false);
  const showDetail = forceReveal || flipped;
  const style = RARITY_STYLES[achievement.rarity] || RARITY_STYLES.common;
  const Icon = ACHIEVEMENT_ICONS[achievement.id] || Trophy;

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.08 + index * 0.04, duration: 0.35 }}
      whileHover={{ y: -2 }}
      onClick={(e) => {
        e.stopPropagation();
        setFlipped(f => !f);
      }}
      className={`relative text-left rounded-2xl border p-4 md:p-5 transition-colors cursor-pointer overflow-hidden min-h-[116px] flex flex-col justify-between ${style.border}`}
    >
      {!showDetail ? (
        <>
          <div className="flex items-center justify-between gap-2">
            <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${style.iconWrap}`}>
              <Icon className="w-4 h-4" strokeWidth={2} />
            </div>
            <span className={`text-[10px] font-mono uppercase tracking-widest ${style.badge}`}>
              {achievement.rarity}
            </span>
          </div>
          <div className="mt-3">
            <h4 className="text-sm md:text-base font-bold text-white leading-tight">
              {achievement.title}
            </h4>
          </div>
        </>
      ) : (
        <div className="flex flex-col justify-between h-full">
          <div className="flex items-center justify-between text-primary">
            <Icon className="w-4 h-4" strokeWidth={2} />
            <span className="text-[10px] font-mono uppercase tracking-widest text-white/55">
              {achievement.title}
            </span>
          </div>
          <p className="text-xs md:text-sm font-medium text-white/90 leading-snug mt-2">
            {achievement.description}
          </p>
        </div>
      )}
    </motion.button>
  );
};

export default function Slide6Achievements({ data }) {
  const { achievements } = data.gamified;
  const [revealAll, setRevealAll] = useState(false);

  const { unlocked, lockedCount } = useMemo(() => {
    const rarityOrder = { legendary: 0, rare: 1, common: 2 };
    const u = achievements
      .filter(a => a.unlocked)
      .sort((a, b) => (rarityOrder[a.rarity] ?? 3) - (rarityOrder[b.rarity] ?? 3));
    return {
      unlocked: u,
      lockedCount: achievements.length - u.length,
    };
  }, [achievements]);

  return (
    <div className="slide-container space-y-6 md:space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="text-center space-y-2"
      >
        <h2 className="text-3xl md:text-6xl font-bold text-white tracking-tight">
          {unlocked.length} {unlocked.length === 1 ? 'Milestone' : 'Milestones'} Earned
        </h2>
        <p className="text-sm md:text-lg text-white/60">
          Tap any unlocked badge to see how you earned it.
        </p>
      </motion.div>

      {unlocked.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 w-full max-w-4xl px-2">
          {unlocked.map((a, idx) => (
            <AchievementCard
              key={a.id}
              achievement={a}
              index={idx}
              forceReveal={revealAll}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-8 text-center text-white/55 text-sm">
          No milestones unlocked yet—your next commit starts the streak.
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3 z-40">
        {unlocked.length > 0 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setRevealAll(prev => !prev);
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs md:text-sm font-medium transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-primary" />
            {revealAll ? 'Show Titles' : 'Reveal All'}
          </button>
        )}

        {lockedCount > 0 && (
          <span className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.04] border border-white/10 text-white/45 text-xs font-mono">
            <Lock className="w-3 h-3" />
            {lockedCount} still locked
          </span>
        )}
      </div>
    </div>
  );
}
