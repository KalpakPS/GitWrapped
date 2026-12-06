import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy,
  Lock,
  GitCommit,
  Moon,
  Shield,
  Flame,
  Award,
  GitPullRequest,
  Crown,
  Terminal,
  Hash,
  TrendingUp,
  Compass,
  Landmark,
  ChevronDown,
  Eye,
  Scissors,
  Layers,
  Infinity as InfinityIcon,
  Star
} from 'lucide-react';
import HoverGlowCard from '../HoverGlowCard';

const ACHIEVEMENT_ICONS = {
  'first-blood': GitCommit,
  'night-shift': Moon,
  'weekend-warrior': Shield,
  'streak-master': Flame,
  'century-club': Award,
  'open-source-hero': GitPullRequest,
  'code-reviewer': Eye,
  'architects-legacy': Landmark,
  'total-explorer': Compass,
  'code-cleaner': Scissors,
  'the-1-percent': Crown,
  'crab-whisperer': Terminal,
  'code-titan': Layers,
  'hitchhiker': Hash,
  'comeback-kid': TrendingUp,
  'immortal-streak': InfinityIcon,
  'open-source-legend': Star,
};

const RARITY_THEME = {
  mythic: {
    border: 'border-rose-400/50',
    bg: 'linear-gradient(135deg, rgba(244,63,94,0.18) 0%, rgba(255,255,255,0.02) 70%)',
    ring: 'bg-rose-400/15 border-rose-400/45 text-rose-300 shadow-[0_0_26px_rgba(244,63,94,0.3)]',
    label: 'text-rose-300',
    glow: 'rgba(244, 63, 94, 0.28)',
  },
  legendary: {
    border: 'border-amber-400/45',
    bg: 'linear-gradient(135deg, rgba(251,191,36,0.16) 0%, rgba(255,255,255,0.02) 70%)',
    ring: 'bg-amber-400/15 border-amber-400/40 text-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.25)]',
    label: 'text-amber-300',
    glow: 'rgba(251, 191, 36, 0.26)',
  },
  epic: {
    border: 'border-purple-400/45',
    bg: 'linear-gradient(135deg, rgba(168,85,247,0.15) 0%, rgba(255,255,255,0.02) 70%)',
    ring: 'bg-purple-400/15 border-purple-400/40 text-purple-300 shadow-[0_0_22px_rgba(168,85,247,0.22)]',
    label: 'text-purple-300',
    glow: 'rgba(168, 85, 247, 0.26)',
  },
  rare: {
    border: 'border-sky-400/40',
    bg: 'linear-gradient(135deg, rgba(56,189,248,0.14) 0%, rgba(255,255,255,0.02) 70%)',
    ring: 'bg-sky-400/15 border-sky-400/35 text-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.2)]',
    label: 'text-sky-300',
    glow: 'rgba(56, 189, 248, 0.25)',
  },
  common: {
    border: 'border-white/15',
    bg: 'linear-gradient(135deg, rgba(99,102,241,0.12) 0%, rgba(255,255,255,0.02) 70%)',
    ring: 'bg-white/[0.08] border-white/20 text-white/90',
    label: 'text-white/60',
    glow: 'rgba(129, 140, 248, 0.22)',
  },
};

export default function Slide6Achievements({ data }) {
  const { achievements } = data.gamified;
  const [showLocked, setShowLocked] = useState(false);

  const { spotlight, others, locked } = useMemo(() => {
    const rarityOrder = { mythic: 0, legendary: 1, epic: 2, rare: 3, common: 4 };
    const u = achievements
      .filter(a => a.unlocked)
      .sort((a, b) => (rarityOrder[a.rarity] ?? 3) - (rarityOrder[b.rarity] ?? 3));
    const l = achievements.filter(a => !a.unlocked);
    return {
      spotlight: u[0] || null,
      others: u.slice(1),
      locked: l,
    };
  }, [achievements]);

  const unlockedCount = (spotlight ? 1 : 0) + others.length;
  const SpotlightIcon = spotlight ? (ACHIEVEMENT_ICONS[spotlight.id] || Trophy) : Trophy;
  const spotlightTheme = spotlight ? (RARITY_THEME[spotlight.rarity] || RARITY_THEME.common) : RARITY_THEME.common;

  return (
    <div className="slide-container space-y-5 md:space-y-7 justify-start md:justify-center overflow-y-auto pt-6 pb-8 md:py-8">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="text-center space-y-1.5"
      >
        <h2 className="text-3xl md:text-6xl font-bold text-white tracking-tight">
          {unlockedCount} {unlockedCount === 1 ? 'Milestone' : 'Milestones'} Earned
        </h2>
        <p className="text-sm md:text-base text-white/55">
          Out of {achievements.length} total achievements in the last 365 days.
        </p>
      </motion.div>

      <div className="w-full max-w-3xl space-y-3.5 px-2">
        {/* Featured Top Milestone Spotlight */}
        {spotlight && (
          <HoverGlowCard
            glowColor={spotlightTheme.glow}
            maxTilt={4}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className={`rounded-3xl border p-5 md:p-6 flex items-center gap-4 md:gap-6 ${spotlightTheme.border}`}
            style={{ background: spotlightTheme.bg }}
          >
            <div className={`relative z-10 w-14 h-14 md:w-16 md:h-16 rounded-2xl border flex items-center justify-center shrink-0 ${spotlightTheme.ring}`}>
              <SpotlightIcon className="w-7 h-7 md:w-8 md:h-8" strokeWidth={1.8} />
            </div>
            <div className="relative z-10 text-left min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em]">
                <span className={spotlightTheme.label}>Top {spotlight.rarity}</span>
                <span className="text-white/25">·</span>
                <span className="text-white/45">Featured</span>
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-white mt-0.5 truncate">
                {spotlight.title}
              </h3>
              <p className="text-xs md:text-sm text-white/65 mt-1">
                {spotlight.description}
              </p>
            </div>
          </HoverGlowCard>
        )}

        {/* Remaining Unlocked Milestones */}
        {others.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {others.map((a, idx) => {
              const Icon = ACHIEVEMENT_ICONS[a.id] || Trophy;
              const style = RARITY_THEME[a.rarity] || RARITY_THEME.common;
              return (
                <HoverGlowCard
                  key={a.id}
                  glowColor={style.glow}
                  maxTilt={6}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.18 + idx * 0.05, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className={`rounded-2xl border p-4 flex items-start gap-3.5 text-left ${style.border}`}
                  style={{ background: style.bg }}
                >
                  <div className={`relative z-10 w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${style.ring}`}>
                    <Icon className="w-5 h-5" strokeWidth={1.8} />
                  </div>
                  <div className="relative z-10 min-w-0">
                    <span className={`text-[10px] font-mono uppercase tracking-widest block ${style.label}`}>
                      {a.rarity}
                    </span>
                    <h4 className="text-sm md:text-base font-bold text-white leading-tight mt-0.5">
                      {a.title}
                    </h4>
                    <p className="text-xs text-white/55 mt-1 leading-snug">
                      {a.description}
                    </p>
                  </div>
                </HoverGlowCard>
              );
            })}
          </div>
        )}

        {!spotlight && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-8 text-center text-white/55 text-sm">
            No milestones unlocked yet. Your next commit starts the streak.
          </div>
        )}
      </div>

      {/* Expandable Locked Milestones */}
      {locked.length > 0 && (
        <div className="w-full max-w-3xl px-2 flex flex-col items-center gap-3 z-40">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowLocked(prev => !prev);
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-white/60 hover:text-white text-xs font-mono transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{showLocked ? 'Hide locked' : `${locked.length} locked milestones`}</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showLocked ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {showLocked && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="w-full overflow-hidden"
              >
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                  {locked.map(a => {
                    const Icon = ACHIEVEMENT_ICONS[a.id] || Lock;
                    return (
                      <div
                        key={a.id}
                        className="rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 flex items-center gap-2.5 text-left opacity-55"
                      >
                        <Icon className="w-4 h-4 text-white/40 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white/75 truncate">{a.title}</p>
                          <p className="text-[10px] text-white/45 truncate">{a.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
