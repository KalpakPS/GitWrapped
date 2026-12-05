import React, { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getWrappedData, getAIGeneration } from '../lib/github';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Swords,
  Trophy,
  Loader2,
  ArrowLeft,
  ArrowLeftRight,
  Radio,
  Download,
  Share2,
  RefreshCw,
  Check,
  ExternalLink
} from 'lucide-react';
import AnimatedNumber from '../components/AnimatedNumber';
import BattleCard from '../components/BattleCard';
import HoverGlowCard from '../components/HoverGlowCard';
import { toPng } from 'html-to-image';
import { usePageMeta } from '../lib/seo';

const getBattleCacheKey = (u1, u2) =>
  `gitwrapped-battle:${(u1 || '').toLowerCase()}:${(u2 || '').toLowerCase()}`;

function readBattleCache(u1, u2) {
  try {
    return localStorage.getItem(getBattleCacheKey(u1, u2)) || '';
  } catch {
    return '';
  }
}

const BattleRoundRow = ({
  round,
  index,
  c1,
  c2,
  user1,
  user2,
  isSelected,
  onSelect
}) => {
  const { label, v1, v2, suffix = '' } = round;
  const total = Math.max(1, v1 + v2);
  const w1 = Math.round((v1 / total) * 100);
  const w2 = 100 - w1;
  const winner = v1 > v2 ? 1 : v2 > v1 ? 2 : 0;
  const diff = Math.abs(v1 - v2);

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.08 + index * 0.05, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      onClick={onSelect}
      className={`w-full text-left rounded-2xl border p-4 transition-colors cursor-pointer ${
        isSelected
          ? 'bg-white/[0.08] border-white/25'
          : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
      }`}
    >
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 mb-2.5">
        <div className="flex items-center gap-2">
          <span
            className={`text-base md:text-xl font-mono tabular-nums ${
              winner === 1 ? 'text-white font-bold' : 'text-white/50'
            }`}
          >
            <AnimatedNumber value={v1} duration={1.1} />
            {suffix}
          </span>
          {winner === 1 && (
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: c1 }}
            />
          )}
        </div>

        <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-white/50 text-center">
          {label}
        </span>

        <div className="flex items-center justify-end gap-2">
          {winner === 2 && (
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: c2 }}
            />
          )}
          <span
            className={`text-base md:text-xl font-mono tabular-nums ${
              winner === 2 ? 'text-white font-bold' : 'text-white/50'
            }`}
          >
            <AnimatedNumber value={v2} duration={1.1} />
            {suffix}
          </span>
        </div>
      </div>

      {/* Bidirectional Tug-of-War Bar */}
      <div className="h-2.5 w-full rounded-full overflow-hidden flex gap-0.5 bg-white/10">
        <motion.div
          initial={{ width: '50%' }}
          animate={{ width: `${Math.max(4, w1)}%` }}
          transition={{ delay: 0.2 + index * 0.05, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-l-full"
          style={{ backgroundColor: winner === 1 ? c1 : 'rgba(255,255,255,0.22)' }}
        />
        <motion.div
          initial={{ width: '50%' }}
          animate={{ width: `${Math.max(4, w2)}%` }}
          transition={{ delay: 0.2 + index * 0.05, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-r-full"
          style={{ backgroundColor: winner === 2 ? c2 : 'rgba(255,255,255,0.22)' }}
        />
      </div>

      <AnimatePresence>
        {isSelected && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <p className="text-xs font-mono text-white/60 pt-3 mt-3 border-t border-white/10 text-center">
              {winner === 0
                ? `Dead even at ${v1.toLocaleString('en-US')}${suffix} each.`
                : `@${winner === 1 ? user1 : user2} takes this round by ${diff.toLocaleString('en-US')}${suffix} (${winner === 1 ? w1 : w2}% share).`}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
};

export default function Compare() {
  const { user1, user2 } = useParams();
  usePageMeta({
    title: `${user1} vs ${user2} — GitHub Code Battle | GitWrapped`,
    description: `Head-to-head 365-day GitHub Code Battle comparing ${user1} and ${user2} across commits, pull requests, stars, and power level.`,
    path: `/compare/${user1}/${user2}`,
    noindex: true,
  });
  const navigate = useNavigate();
  const [data1, setData1] = useState(null);
  const [data2, setData2] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRound, setSelectedRound] = useState(0);
  const [commentary, setCommentary] = useState(() => readBattleCache(user1, user2));
  const [isGeneratingCommentary, setIsGeneratingCommentary] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showRematch, setShowRematch] = useState(false);
  const [newOpponent1, setNewOpponent1] = useState(user1 || '');
  const [newOpponent2, setNewOpponent2] = useState(user2 || '');
  const cardRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setCommentary(readBattleCache(user1, user2));
    setNewOpponent1(user1 || '');
    setNewOpponent2(user2 || '');

    const fetchAll = async () => {
      try {
        const [d1, d2] = await Promise.all([
          getWrappedData(user1, 'battle'),
          getWrappedData(user2, 'battle')
        ]);
        setData1(d1);
        setData2(d2);

        if (typeof window.gtag === 'function') {
          window.gtag('event', 'view_battle_success', {
            'user1': user1,
            'user2': user2
          });
        }
      } catch (err) {
        console.error(err);
        setError(err.message || 'Failed to fetch comparison data');

        if (typeof window.gtag === 'function') {
          window.gtag('event', 'view_battle_error', {
            'user1': user1,
            'user2': user2,
            'error': err.message || 'unknown'
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [user1, user2]);

  const generateCommentary = useCallback(async (force = false) => {
    if (!data1 || !data2) return;
    if (!force) {
      const cached = readBattleCache(user1, user2);
      if (cached) {
        setCommentary(cached);
        return;
      }
    }

    setIsGeneratingCommentary(true);
    try {
      const stats1 = {
        username: user1,
        tier: data1.gamified.tier,
        archetype: data1.gamified.class,
        commits: data1.totalCommits,
        pullRequests: data1.totalPRs,
        reviews: data1.totalReviews || 0,
        streak: data1.longestStreak,
        power: data1.gamified.powerLevel
      };
      const stats2 = {
        username: user2,
        tier: data2.gamified.tier,
        archetype: data2.gamified.class,
        commits: data2.totalCommits,
        pullRequests: data2.totalPRs,
        reviews: data2.totalReviews || 0,
        streak: data2.longestStreak,
        power: data2.gamified.powerLevel
      };
      const msg = await getAIGeneration(user1, {}, 'battle', stats1, stats2);
      setCommentary(msg);
      try {
        localStorage.setItem(getBattleCacheKey(user1, user2), msg);
      } catch {
        // Ignore storage quota errors
      }
    } catch (err) {
      console.error('Commentary error:', err);
    } finally {
      setIsGeneratingCommentary(false);
    }
  }, [data1, data2, user1, user2]);

  useEffect(() => {
    if (data1 && data2 && !commentary && !isGeneratingCommentary) {
      generateCommentary(false);
    }
  }, [data1, data2, commentary, isGeneratingCommentary, generateCommentary]);

  const rounds = useMemo(() => {
    if (!data1 || !data2) return [];
    return [
      { label: 'Commits', v1: data1.totalCommits, v2: data2.totalCommits },
      { label: 'Pull Requests', v1: data1.totalPRs, v2: data2.totalPRs },
      { label: 'Code Reviews', v1: data1.totalReviews || 0, v2: data2.totalReviews || 0 },
      { label: 'Issues', v1: data1.totalIssues, v2: data2.totalIssues },
      { label: 'Best Streak', v1: data1.longestStreak, v2: data2.longestStreak, suffix: 'd' },
      { label: 'Repos Touched', v1: data1.totalReposContributedTo, v2: data2.totalReposContributedTo },
      { label: 'Power Score', v1: data1.gamified.powerLevel, v2: data2.gamified.powerLevel },
    ];
  }, [data1, data2]);

  const handleDownload = async () => {
    if (!cardRef.current || isDownloading) return;
    setIsDownloading(true);

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'download_battle_result', {
        'user1': user1,
        'user2': user2
      });
    }

    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });
      const link = document.createElement('a');
      link.download = `codebattle-${user1}-vs-${user2}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Error generating image:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: `Code Battle: @${user1} vs @${user2}`,
      text: `GitWrapped Code Battle: @${user1} vs @${user2} over the last 365 days.`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        console.error('Error sharing:', err);
      }
    }
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleRematch = (e) => {
    e.preventDefault();
    const u1 = newOpponent1.trim();
    const u2 = newOpponent2.trim();
    if (u1 && u2) {
      setShowRematch(false);
      navigate(`/compare/${encodeURIComponent(u1)}/${encodeURIComponent(u2)}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white">
        <div className="wrapped-bg" />
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="mt-4 text-white/50 font-mono text-sm">Loading matchup...</p>
      </div>
    );
  }

  if (error || !data1 || !data2) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 text-center text-white">
        <div className="wrapped-bg" />
        <div className="glass p-8 rounded-3xl border border-white/10 max-w-md w-full">
          <h2 className="text-xl font-bold mb-3">Battle Interrupted</h2>
          <p className="text-white/55 text-sm mb-6">{error || 'Could not fetch data for both users.'}</p>
          <button
            onClick={() => navigate('/')}
            className="w-full py-3 bg-white text-black font-bold rounded-xl cursor-pointer"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const p1 = data1.gamified.powerLevel;
  const p2 = data2.gamified.powerLevel;
  const c1 = data1.topRepos?.[0]?.languageColor || '#6366f1';
  const c2 = data2.topRepos?.[0]?.languageColor || '#38bdf8';
  const roundsWon1 = rounds.filter(r => r.v1 > r.v2).length;
  const roundsWon2 = rounds.filter(r => r.v2 > r.v1).length;
  const totalPower = Math.max(1, p1 + p2);
  const powerPct1 = Math.round((p1 / totalPower) * 100);
  const ultimateWinner = p1 > p2 ? data1 : data2;

  return (
    <main className="min-h-screen px-4 py-6 md:p-10 lg:p-14 bg-black relative text-white">
      <div className="wrapped-bg" />

      <div className="max-w-4xl mx-auto z-10 relative space-y-10 md:space-y-14">
        {/* Top Action Bar */}
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-white/55 hover:text-white transition-colors cursor-pointer text-xs font-mono uppercase tracking-widest"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Home</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(`/compare/${encodeURIComponent(user2)}/${encodeURIComponent(user1)}`)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-medium text-white/80 transition-colors cursor-pointer"
              title="Swap sides"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Swap</span>
            </button>

            <button
              onClick={() => setShowRematch(r => !r)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-medium text-white/80 transition-colors cursor-pointer"
            >
              <Swords className="w-3.5 h-3.5 text-primary" />
              <span>New Match</span>
            </button>
          </div>
        </div>

        {/* Inline Rematch Form */}
        <AnimatePresence>
          {showRematch && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleRematch}
              className="overflow-hidden"
            >
              <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                <input
                  value={newOpponent1}
                  onChange={e => setNewOpponent1(e.target.value)}
                  placeholder="First GitHub username"
                  className="flex-1 bg-black/50 border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white outline-none focus:border-primary"
                />
                <span className="text-xs font-mono text-white/40 text-center">VS</span>
                <input
                  value={newOpponent2}
                  onChange={e => setNewOpponent2(e.target.value)}
                  placeholder="Second GitHub username"
                  className="flex-1 bg-black/50 border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white outline-none focus:border-primary"
                />
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-white text-black font-bold text-sm hover:bg-white/90 transition-colors cursor-pointer"
                >
                  Fight
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Header */}
        <header className="text-center space-y-2">
          <h1 className="text-3xl md:text-6xl font-bold tracking-tight">
            @{data1.username} <span className="text-white/35 font-normal">vs</span> @{data2.username}
          </h1>
          <p className="text-white/55 text-sm md:text-base">
            Last 365 days head-to-head. Tap any round to inspect the margin.
          </p>
        </header>

        {/* Fighter Arena */}
        <section className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-center">
            {/* Player 1 */}
            <HoverGlowCard
              glowColor={`${c1}35`}
              maxTilt={5}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-3xl border p-6 flex items-center gap-4"
              style={{
                borderColor: p1 >= p2 ? `${c1}77` : 'rgba(255,255,255,0.1)',
                background: `radial-gradient(circle at 15% 20%, ${c1}22 0%, transparent 65%), rgba(255,255,255,0.03)`
              }}
            >
              <div className="relative z-10 shrink-0">
                <img
                  src={data1.avatarUrl}
                  alt={user1}
                  className="w-16 h-16 md:w-20 md:h-20 rounded-full border-2 border-white/20 object-cover"
                />
                {p1 > p2 && (
                  <div className="absolute -top-1.5 -right-1.5 w-7 h-7 rounded-full bg-amber-400 text-black flex items-center justify-center shadow-lg">
                    <Trophy className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
              <div className="relative z-10 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg md:text-xl font-bold truncate">@{data1.username}</h2>
                  <button
                    onClick={() => navigate(`/results/${encodeURIComponent(data1.username)}`)}
                    title={`View @${data1.username}'s Wrapped`}
                    className="text-white/35 hover:text-white transition-colors cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-white/60">{data1.gamified.class} · {data1.gamified.tier}</p>
                <p className="text-xl md:text-2xl font-mono font-bold tabular-nums mt-2" style={{ color: c1 }}>
                  <AnimatedNumber value={p1} duration={1.1} /> <span className="text-xs font-normal text-white/45">PTS</span>
                </p>
              </div>
            </HoverGlowCard>

            {/* Center Scoreboard */}
            <div className="flex md:flex-col items-center justify-center gap-1.5 px-3 py-2">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/40">
                Rounds
              </span>
              <div className="text-2xl md:text-3xl font-mono font-bold tabular-nums tracking-tight">
                {roundsWon1} <span className="text-white/30">–</span> {roundsWon2}
              </div>
            </div>

            {/* Player 2 */}
            <HoverGlowCard
              glowColor={`${c2}35`}
              maxTilt={5}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-3xl border p-6 flex items-center md:flex-row-reverse gap-4 md:text-right"
              style={{
                borderColor: p2 >= p1 ? `${c2}77` : 'rgba(255,255,255,0.1)',
                background: `radial-gradient(circle at 85% 20%, ${c2}22 0%, transparent 65%), rgba(255,255,255,0.03)`
              }}
            >
              <div className="relative z-10 shrink-0">
                <img
                  src={data2.avatarUrl}
                  alt={user2}
                  className="w-16 h-16 md:w-20 md:h-20 rounded-full border-2 border-white/20 object-cover"
                />
                {p2 > p1 && (
                  <div className="absolute -top-1.5 -right-1.5 w-7 h-7 rounded-full bg-amber-400 text-black flex items-center justify-center shadow-lg">
                    <Trophy className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
              <div className="relative z-10 min-w-0 flex-1">
                <div className="flex items-center md:justify-end gap-2">
                  <h2 className="text-lg md:text-xl font-bold truncate">@{data2.username}</h2>
                  <button
                    onClick={() => navigate(`/results/${encodeURIComponent(data2.username)}`)}
                    title={`View @${data2.username}'s Wrapped`}
                    className="text-white/35 hover:text-white transition-colors cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-white/60">{data2.gamified.class} · {data2.gamified.tier}</p>
                <p className="text-xl md:text-2xl font-mono font-bold tabular-nums mt-2" style={{ color: c2 }}>
                  <AnimatedNumber value={p2} duration={1.1} /> <span className="text-xs font-normal text-white/45">PTS</span>
                </p>
              </div>
            </HoverGlowCard>
          </div>

          {/* Overall Power Tug-of-War */}
          <div className="space-y-1.5 px-1">
            <div className="h-2.5 w-full rounded-full overflow-hidden flex gap-0.5 bg-white/10">
              <motion.div
                initial={{ width: '50%' }}
                animate={{ width: `${powerPct1}%` }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-l-full"
                style={{ backgroundColor: c1 }}
              />
              <motion.div
                initial={{ width: '50%' }}
                animate={{ width: `${100 - powerPct1}%` }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-r-full"
                style={{ backgroundColor: c2 }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-mono text-white/45">
              <span>@{data1.username} ({powerPct1}%)</span>
              <span>@{data2.username} ({100 - powerPct1}%)</span>
            </div>
          </div>
        </section>

        {/* Interactive Round-by-Round Breakdown */}
        <section className="space-y-3">
          {rounds.map((round, idx) => (
            <BattleRoundRow
              key={round.label}
              round={round}
              index={idx}
              c1={c1}
              c2={c2}
              user1={data1.username}
              user2={data2.username}
              isSelected={selectedRound === idx}
              onSelect={() => setSelectedRound(prev => (prev === idx ? -1 : idx))}
            />
          ))}
        </section>

        {/* AI Commentary + Verdict */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-white/50">
                  <Radio className={`w-4 h-4 ${isGeneratingCommentary ? 'text-primary animate-pulse' : 'text-primary'}`} />
                  <span>AI Commentary</span>
                </div>
                {!isGeneratingCommentary && (
                  <button
                    onClick={() => generateCommentary(true)}
                    title="Regenerate commentary"
                    className="text-white/40 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {isGeneratingCommentary ? (
                <div className="flex items-center gap-3 py-4">
                  <Loader2 className="w-4 h-4 text-primary animate-spin" />
                  <p className="text-sm text-white/45 font-mono">Analyzing matchup...</p>
                </div>
              ) : (
                <p className="text-sm md:text-base text-white/85 leading-relaxed">
                  “{commentary || 'Commentary unavailable.'}”
                </p>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-primary/30 bg-primary/[0.06] p-6 flex flex-col justify-between text-left">
            <div className="flex items-center gap-2.5 text-primary mb-3">
              <Trophy className="w-5 h-5" />
              <span className="text-xs font-mono uppercase tracking-widest">Final Verdict</span>
            </div>
            <div>
              <h3 className="text-2xl md:text-3xl font-bold text-white leading-tight">
                {p1 === p2
                  ? 'Deadlocked Draw'
                  : `@${ultimateWinner.username} takes the crown`}
              </h3>
              <p className="text-xs md:text-sm text-white/60 mt-2">
                {p1 === p2
                  ? 'Both developers finished with identical power scores.'
                  : `Won ${Math.max(roundsWon1, roundsWon2)} of ${rounds.length} rounds with a ${Math.abs(p1 - p2).toLocaleString('en-US')}-point power lead.`}
              </p>
            </div>
          </div>
        </section>

        {/* Shareable Match Report Studio */}
        <section className="pt-8 border-t border-white/10 flex flex-col items-center space-y-6">
          <div className="text-center space-y-1.5">
            <h3 className="text-2xl md:text-3xl font-bold">Share the Match Report</h3>
            <p className="text-white/50 text-sm">
              Download the 2x PNG scorecard or copy the battle link.
            </p>
          </div>

          {/* Sized preview wrapper */}
          <div className="w-[320px] h-[240px] sm:w-[520px] sm:h-[390px] md:w-[680px] md:h-[510px] lg:w-[800px] lg:h-[600px] flex items-center justify-center">
            <div className="scale-[0.4] sm:scale-[0.65] md:scale-[0.85] lg:scale-100 origin-center">
              <HoverGlowCard
                glowColor={`${p1 >= p2 ? c1 : c2}30`}
                maxTilt={5}
                className="rounded-[36px]"
              >
                <BattleCard
                  ref={cardRef}
                  user1={user1}
                  user2={user2}
                  data1={data1}
                  data2={data2}
                />
              </HoverGlowCard>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className="flex-1 flex items-center justify-center gap-2 bg-white text-black font-bold py-3.5 px-6 rounded-xl hover:bg-white/90 transition-colors cursor-pointer disabled:opacity-50 text-sm"
            >
              {isDownloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {isDownloading ? 'Exporting...' : 'Download PNG'}
            </button>

            <button
              onClick={handleShare}
              className="flex-1 flex items-center justify-center gap-2 bg-white/10 text-white border border-white/15 font-semibold py-3.5 px-6 rounded-xl hover:bg-white/20 transition-colors cursor-pointer text-sm"
            >
              {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
              {copiedLink ? 'Link Copied' : 'Share Battle'}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
