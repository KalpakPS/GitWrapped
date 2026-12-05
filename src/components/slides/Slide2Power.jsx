import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Shield, Layers, Ghost, Swords, Bird, Moon, Coffee, Boxes, Sun } from 'lucide-react';
import AnimatedNumber from '../AnimatedNumber';

const TIERS = [
  { name: 'Novice', min: 0 },
  { name: 'Apprentice', min: 100 },
  { name: 'Developer', min: 500 },
  { name: 'Senior', min: 1000 },
  { name: 'Principal', min: 2500 },
  { name: 'Legend', min: 5000 },
  { name: 'Mythic', min: 10000 },
];

const CLASS_DESCRIPTIONS = {
  'Night Owl': 'Your sharpest commits happen long after midnight.',
  'Early Bird': 'Shipping clean code before the rest of the team wakes up.',
  'Midday Maverick': 'Peak focus right in the middle of the daily grind.',
  'The Socialite': 'Reviewing, merging, and keeping the whole team moving.',
  'The Machine': 'Relentless daily momentum. You barely missed a beat.',
  'The Grinder': 'Long streaks, steady output, zero excuses.',
  'The Architect': 'Building flagship repositories people actually star.',
  'The Sprinter': 'Massive bursts of shipping when inspiration strikes.',
  'The Polyglot': 'Fluent across stacks, with no single language holding you back.',
  'The Developer': 'Balanced, dependable, and always ready to ship.',
};

const ClassIcon = ({ type }) => {
  switch (type) {
    case 'Night Owl': return <Moon className="w-4 h-4 text-indigo-300" />;
    case 'Early Bird': return <Bird className="w-4 h-4 text-yellow-300" />;
    case 'Midday Maverick': return <Sun className="w-4 h-4 text-orange-300" />;
    case 'The Socialite': return <Swords className="w-4 h-4 text-pink-300" />;
    case 'The Machine': return <Boxes className="w-4 h-4 text-red-400" />;
    case 'The Grinder': return <Coffee className="w-4 h-4 text-amber-300" />;
    case 'The Architect': return <Shield className="w-4 h-4 text-sky-300" />;
    case 'The Sprinter': return <Zap className="w-4 h-4 text-yellow-300" />;
    case 'The Polyglot': return <Layers className="w-4 h-4 text-purple-300" />;
    default: return <Ghost className="w-4 h-4 text-white/75" />;
  }
};

export default function Slide2Power({ data }) {
  const { powerLevel, tier, element, class: userClass } = data.gamified;
  const classTagline = CLASS_DESCRIPTIONS[userClass] || CLASS_DESCRIPTIONS['The Developer'];
  const elementName = element.split(' ')[1] || element;

  const currentTierIdx = Math.max(0, TIERS.findIndex(t => t.name === tier));
  const currentTier = TIERS[currentTierIdx];
  const nextTier = TIERS[currentTierIdx + 1];
  const pointsToNext = nextTier ? Math.max(0, nextTier.min - powerLevel) : 0;

  // Map ring progress to the 7-tier ladder so it matches the tier bar below
  const tierSpan = nextTier ? Math.max(1, nextTier.min - currentTier.min) : 1;
  const withinTier = nextTier ? Math.min(1, Math.max(0, (powerLevel - currentTier.min) / tierSpan)) : 1;
  const pct = nextTier
    ? Math.min(100, Math.max(8, ((currentTierIdx + withinTier) / (TIERS.length - 1)) * 100))
    : 100;

  return (
    <div className="slide-container space-y-6 md:space-y-9">
      {/* Top: Clean Class Heading + Compact Metadata Below */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="text-center space-y-2.5 max-w-2xl"
      >
        <h2 className="text-4xl md:text-7xl font-bold text-white tracking-tight leading-none">
          {userClass}
        </h2>
        <p className="text-sm md:text-lg text-white/65 max-w-md mx-auto">
          {classTagline}
        </p>
        <div className="inline-flex items-center gap-2 text-xs font-mono text-white/55 pt-1">
          <ClassIcon type={userClass} />
          <span>{tier} Tier</span>
          <span className="text-white/25">·</span>
          <span>{elementName}</span>
        </div>
      </motion.div>

      {/* Center: Orbital Multi-Ring Power Dial */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-52 h-52 md:w-72 md:h-72 flex items-center justify-center"
      >
        <div className="absolute inset-4 rounded-full bg-primary/20 blur-3xl animate-pulse pointer-events-none" />

        <motion.svg
          animate={{ rotate: 360 }}
          transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 100 100"
        >
          <circle
            cx="50"
            cy="50"
            r="48"
            className="stroke-white/15 fill-none"
            strokeWidth="0.8"
            strokeDasharray="2 4"
          />
        </motion.svg>

        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="41"
            className="stroke-white/10 fill-none"
            strokeWidth="5.5"
          />
          <motion.circle
            cx="50"
            cy="50"
            r="41"
            className="stroke-primary fill-none"
            strokeWidth="5.5"
            pathLength="100"
            strokeDasharray="100"
            initial={{ strokeDashoffset: 100 }}
            animate={{ strokeDashoffset: 100 - pct }}
            transition={{ duration: 1.35, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            strokeLinecap="round"
          />
        </svg>

        <div className="z-10 flex flex-col items-center">
          <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-primary mb-1">
            Power Score
          </span>
          <div className="text-4xl md:text-6xl font-mono font-bold text-white tabular-nums tracking-tight leading-none">
            <AnimatedNumber value={powerLevel} duration={1.2} />
          </div>
          <span className="text-[11px] font-mono text-white/45 mt-2">
            {nextTier
              ? `${pointsToNext.toLocaleString('en-US')} pts to ${nextTier.name}`
              : 'Max Tier Reached'}
          </span>
        </div>
      </motion.div>

      {/* Bottom: Tier Progression Ladder */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55, duration: 0.5 }}
        className="w-full max-w-2xl px-2 space-y-2.5"
      >
        <div className="grid grid-cols-7 gap-1.5">
          {TIERS.map((t, idx) => {
            const reached = idx <= currentTierIdx;
            const isCurrent = idx === currentTierIdx;
            return (
              <div key={t.name} className="flex flex-col items-center gap-1.5">
                <div
                  className={`h-2 w-full rounded-full transition-all ${
                    isCurrent
                      ? 'bg-primary shadow-[0_0_12px_rgba(99,102,241,0.8)]'
                      : reached
                      ? 'bg-primary/50'
                      : 'bg-white/10'
                  }`}
                />
                <span
                  className={`text-[9px] md:text-[11px] font-mono truncate max-w-full ${
                    isCurrent
                      ? 'text-white font-bold'
                      : reached
                      ? 'text-white/60'
                      : 'text-white/25'
                  }`}
                >
                  {t.name}
                </span>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
