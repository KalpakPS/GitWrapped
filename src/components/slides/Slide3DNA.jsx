import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ArrowRight } from 'lucide-react';

const LANG_COLORS = ['#6366F1', '#EC4899', '#10B981', '#F59E0B', '#38BDF8', '#A855F7'];

function formatBytes(bytes) {
  if (!bytes || bytes < 100) return `${bytes} repos`;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

export default function Slide3DNA({ data }) {
  const languages = useMemo(() => {
    const entries = Object.entries(data.languageDistribution || {})
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    const total = entries.reduce((acc, item) => acc + item.value, 0) || 1;
    return entries.map((item, idx) => ({
      ...item,
      pct: Math.max(1, Math.round((item.value / total) * 100)),
      color: data.languageColors?.[item.name] || LANG_COLORS[idx % LANG_COLORS.length],
    }));
  }, [data.languageDistribution, data.languageColors]);

  const topLanguage = languages[0]?.name || 'Polyglot';
  const canQuiz = languages.length >= 2;
  const [guess, setGuess] = useState(null);
  const revealed = !canQuiz || guess !== null;
  const isCorrect = guess === topLanguage;

  const quizOptions = useMemo(() => {
    if (!canQuiz) return [];
    return languages
      .slice(0, 3)
      .map(l => l.name)
      .sort((a, b) => a.localeCompare(b));
  }, [languages, canQuiz]);

  return (
    <div className="slide-container space-y-6 md:space-y-9">
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center space-y-2 max-w-xl"
      >
        <h2 className="text-3xl md:text-6xl font-bold text-white tracking-tight">
          {revealed ? `Built on ${topLanguage}` : 'Guess Your #1 Language'}
        </h2>
        <p className="text-sm md:text-lg text-white/65">
          {!revealed ? (
            'Which language made up the largest share of your codebase?'
          ) : canQuiz ? (
            isCorrect
              ? `Spot on: ${topLanguage} accounted for ${languages[0]?.pct}% of your codebase.`
              : `Plot twist: ${topLanguage} led your stack at ${languages[0]?.pct}% (you picked ${guess}).`
          ) : (
            `${topLanguage} was your go-to language across your repositories.`
          )}
        </p>
      </motion.div>

      <AnimatePresence mode="wait">
        {!revealed ? (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="flex flex-col gap-3 w-full max-w-sm z-40"
          >
            {quizOptions.map((lang, idx) => (
              <motion.button
                key={lang}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.08 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setGuess(lang);
                }}
                className="w-full py-4 px-5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white font-semibold text-base md:text-lg flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>{lang}</span>
                <ArrowRight className="w-4 h-4 text-white/45" />
              </motion.button>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="breakdown"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-xl space-y-5"
          >
            {/* Proportional Stacked Bar */}
            <div className="h-4 w-full rounded-full overflow-hidden flex gap-0.5 bg-white/10 p-0.5">
              {languages.map((lang, idx) => (
                <motion.div
                  key={lang.name}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(lang.pct, 4)}%` }}
                  transition={{ delay: 0.15 + idx * 0.08, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full first:rounded-l-full last:rounded-r-full"
                  style={{ backgroundColor: lang.color }}
                />
              ))}
            </div>

            {/* Ranked Language Bars */}
            <div className="space-y-2.5">
              {languages.map((lang, idx) => (
                <motion.div
                  key={lang.name}
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 + idx * 0.07 }}
                  className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
                >
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <div className="flex items-center gap-2.5 font-semibold text-white">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: lang.color }}
                      />
                      <span>{lang.name}</span>
                      {idx === 0 && isCorrect && (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      )}
                    </div>
                    <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                      <span className="text-white/45">{formatBytes(lang.value)}</span>
                      <span className="text-white font-bold w-9 text-right">{lang.pct}%</span>
                    </div>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${lang.pct}%` }}
                      transition={{ delay: 0.35 + idx * 0.07, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: lang.color }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
