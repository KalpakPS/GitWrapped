import React from 'react';
import { motion } from 'framer-motion';
import AnimatedNumber from '../AnimatedNumber';

export default function Slide1Numbers({ data }) {
  const percentile = Math.min(99, Math.floor((data.gamified.powerLevel / 10000) * 100));
  const totalReviews = data.totalReviews || 0;

  return (
    <div className="slide-container">
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="space-y-8 md:space-y-12 w-full max-w-4xl"
      >
        <div className="flex flex-col items-center text-center gap-1 mb-4">
          <h2 className="text-2xl md:text-4xl font-bold text-white px-4">
            Your last 365 days in numbers
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10 px-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="flex flex-col items-center text-center"
          >
            <span className="text-4xl md:text-7xl font-bold font-mono tabular-nums text-primary leading-none">
              <AnimatedNumber value={data.totalCommits} duration={1.1} />
            </span>
            <span className="text-xs md:text-sm text-white/50 uppercase tracking-widest mt-2 font-medium">
              Commits
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28 }}
            className="flex flex-col items-center text-center"
          >
            <span className="text-4xl md:text-7xl font-bold font-mono tabular-nums text-primary leading-none">
              <AnimatedNumber value={data.totalPRs} duration={1.1} />
            </span>
            <span className="text-xs md:text-sm text-white/50 uppercase tracking-widest mt-2 font-medium">
              Pull Requests
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.41 }}
            className="flex flex-col items-center text-center"
          >
            <span className="text-4xl md:text-7xl font-bold font-mono tabular-nums text-primary leading-none">
              <AnimatedNumber value={totalReviews} duration={1.1} />
            </span>
            <span className="text-xs md:text-sm text-white/50 uppercase tracking-widest mt-2 font-medium">
              Code Reviews
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.54 }}
            className="flex flex-col items-center text-center"
          >
            <span className="text-4xl md:text-7xl font-bold font-mono tabular-nums text-primary leading-none">
              <AnimatedNumber value={data.totalIssues} duration={1.1} />
            </span>
            <span className="text-xs md:text-sm text-white/50 uppercase tracking-widest mt-2 font-medium">
              Issues
            </span>
          </motion.div>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0 }}
          className="text-base md:text-2xl text-white/80 max-w-xl mx-auto leading-relaxed px-4 text-center"
        >
          You were busier than <span className="text-primary font-bold">{percentile}%</span> of GitHub users over the last 365 days.
        </motion.p>
      </motion.div>
    </div>
  );
}
