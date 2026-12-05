import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Flame, CalendarDays, Zap } from 'lucide-react';
import AnimatedNumber from '../AnimatedNumber';
import HoverGlowCard from '../HoverGlowCard';

export default function SlidePeakMoment({ data }) {
  const {
    peakMonthName,
    peakMonthCount,
    bestDayDate,
    bestDayCount,
    weekdayPct,
    weekendPct,
  } = useMemo(() => {
    const calendar = data.contributionCalendar || [];
    const monthTotals = {};
    let bestDay = { date: '', count: 0 };
    let weekdaySum = 0;
    let weekendSum = 0;

    calendar.forEach(day => {
      const monthKey = day.date.slice(0, 7);
      monthTotals[monthKey] = (monthTotals[monthKey] || 0) + day.count;

      if (day.count > bestDay.count) {
        bestDay = { date: day.date, count: day.count };
      }

      if (day.weekday === 0 || day.weekday === 6) {
        weekendSum += day.count;
      } else {
        weekdaySum += day.count;
      }
    });

    let topMonthKey = '';
    let topMonthVal = 0;
    Object.entries(monthTotals).forEach(([k, v]) => {
      if (v > topMonthVal) {
        topMonthVal = v;
        topMonthKey = k;
      }
    });

    const formattedMonth = topMonthKey
      ? new Date(`${topMonthKey}-01T00:00:00`).toLocaleDateString('en-US', { month: 'long' })
      : 'This Year';

    const formattedBestDate = bestDay.date
      ? new Date(`${bestDay.date}T00:00:00`).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        })
      : 'N/A';

    const totalSplit = Math.max(1, weekdaySum + weekendSum);
    const wdPct = Math.round((weekdaySum / totalSplit) * 100);
    const wePct = 100 - wdPct;

    return {
      peakMonthName: formattedMonth,
      peakMonthCount: topMonthVal,
      bestDayDate: formattedBestDate,
      bestDayCount: bestDay.count || data.maxDailyCommits || 0,
      weekdayPct: wdPct,
      weekendPct: wePct,
    };
  }, [data.contributionCalendar, data.maxDailyCommits]);

  return (
    <div className="slide-container space-y-6 md:space-y-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="text-center space-y-2 max-w-2xl"
      >
        <h2 className="text-4xl md:text-7xl font-bold text-white tracking-tight leading-none">
          {peakMonthName} Hit Different
        </h2>
        <p className="text-sm md:text-lg text-white/65">
          Your loudest month packed{' '}
          <span className="text-primary font-bold font-mono">{peakMonthCount.toLocaleString()}</span>{' '}
          contributions into 30 days.
        </p>
      </motion.div>

      <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Peak Month Highlight */}
        <HoverGlowCard
          glowColor="rgba(99, 102, 241, 0.25)"
          maxTilt={5}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="rounded-2xl border border-white/15 bg-white/[0.04] p-6 text-left flex flex-col justify-between"
        >
          <div className="relative z-10 flex items-center justify-between text-white/50">
            <span className="text-xs font-mono uppercase tracking-widest">Busiest Month</span>
            <CalendarDays className="w-5 h-5 text-primary" />
          </div>
          <div className="relative z-10 mt-5">
            <p className="text-3xl md:text-4xl font-bold text-white">{peakMonthName}</p>
            <p className="text-sm text-white/55 font-mono tabular-nums mt-1">
              <AnimatedNumber value={peakMonthCount} duration={1} /> contributions
            </p>
          </div>
        </HoverGlowCard>

        {/* Single Day Record */}
        <HoverGlowCard
          glowColor="rgba(250, 204, 21, 0.22)"
          maxTilt={5}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="rounded-2xl border border-white/15 bg-white/[0.04] p-6 text-left flex flex-col justify-between"
        >
          <div className="relative z-10 flex items-center justify-between text-white/50">
            <span className="text-xs font-mono uppercase tracking-widest">Single-Day Record</span>
            <Zap className="w-5 h-5 text-yellow-400" />
          </div>
          <div className="relative z-10 mt-5">
            <p className="text-3xl md:text-4xl font-bold font-mono tabular-nums text-white">
              <AnimatedNumber value={bestDayCount} duration={1} /> commits
            </p>
            <p className="text-sm text-white/55 font-mono mt-1">
              Locked in on {bestDayDate}
            </p>
          </div>
        </HoverGlowCard>
      </div>

      {/* Weekday vs Weekend Split */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.5 }}
        className="w-full max-w-2xl rounded-2xl border border-white/15 bg-white/[0.04] p-5 space-y-3"
      >
        <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider">
          <span className="text-white/75 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-primary" />
            Weekday Builder · {weekdayPct}%
          </span>
          <span className="text-white/55">
            Weekend Warrior · {weekendPct}%
          </span>
        </div>

        <div className="h-3 w-full rounded-full overflow-hidden flex bg-white/10">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${weekdayPct}%` }}
            transition={{ delay: 0.75, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="h-full bg-primary"
          />
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${weekendPct}%` }}
            transition={{ delay: 0.85, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="h-full bg-white/30"
          />
        </div>
      </motion.div>
    </div>
  );
}
