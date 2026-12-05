import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import DeveloperCard from '../DeveloperCard';
import { CARD_THEMES } from '../../lib/cardThemes';
import {
  Download,
  Share2,
  Flame,
  Zap,
  ChevronLeft,
  ChevronRight,
  Check,
  Loader2,
  Copy
} from 'lucide-react';
import { toPng } from 'html-to-image';
import AIModal from '../AIModal';
import { getAIGeneration } from '../../lib/github';

const CARD_VARIANTS = [
  { id: 'identity', label: 'Identity' },
  { id: 'receipt', label: 'Receipt' },
  { id: 'verdict', label: 'AI Verdict' },
];

export default function Slide7Identity({ data }) {
  const cardRef = useRef(null);
  const [variantIdx, setVariantIdx] = useState(0);
  const [theme, setTheme] = useState('aura');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [aiModal, setAiModal] = useState({ isOpen: false, mode: 'roast' });
  const [verdictQuote, setVerdictQuote] = useState('');
  const [verdictMode, setVerdictMode] = useState('roast');
  const [loadingVerdict, setLoadingVerdict] = useState(false);

  const variant = CARD_VARIANTS[variantIdx].id;

  const buildStatsPayload = () => ({
    commits: data.totalCommits,
    pullRequests: data.totalPRs,
    streak: data.longestStreak,
    activeDays: data.contributionCalendar.filter(d => d.count > 0).length,
    tier: data.gamified.tier,
    archetype: data.gamified.class
  });

  const handleGenerateAI = async (mode) => {
    const message = await getAIGeneration(data.username, buildStatsPayload(), mode);
    setVerdictQuote(message);
    setVerdictMode(mode);
    return message;
  };

  const selectVariantByIndex = async (nextIdx) => {
    const normalized = ((nextIdx % CARD_VARIANTS.length) + CARD_VARIANTS.length) % CARD_VARIANTS.length;
    setVariantIdx(normalized);
    if (CARD_VARIANTS[normalized].id === 'verdict' && !verdictQuote && !loadingVerdict) {
      setLoadingVerdict(true);
      try {
        await handleGenerateAI(verdictMode);
      } catch (err) {
        console.error('Error preloading AI verdict:', err);
      } finally {
        setLoadingVerdict(false);
      }
    }
  };

  const downloadCard = async () => {
    if (cardRef.current === null || downloading) return;
    setDownloading(true);

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'download_card', {
        'username': data.username,
        'variant': variant,
        'theme': theme
      });
    }

    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });
      const link = document.createElement('a');
      link.download = `gitwrapped-${data.username}-${variant}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Error downloading card:', err);
    } finally {
      setDownloading(false);
    }
  };

  const handleCopy = () => {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'share', {
        'method': 'copy_link',
        'content_type': 'recap',
        'item_id': data.username
      });
    }

    navigator.clipboard.writeText(`${window.location.origin}/results/${data.username}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'share', {
        'method': 'universal',
        'content_type': 'recap',
        'item_id': data.username
      });
    }

    const shareData = {
      title: 'GitWrapped — Last 365 Days',
      text: `GitWrapped (Last 365 Days): I'm ${data.gamified.class} (${data.gamified.tier} Tier) with ${data.totalCommits.toLocaleString()} commits and a ${data.longestStreak}-day streak.`,
      url: `${window.location.origin}/results/${data.username}`,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      handleCopy();
    }
  };

  const openAiModal = (mode) => {
    setAiModal({ isOpen: true, mode });

    if (typeof window.gtag === 'function') {
      window.gtag('event', `ai_${mode}`, {
        'username': data.username
      });
    }
  };

  return (
    <div className="slide-container !flex-col lg:!flex-row items-center justify-center gap-4 lg:gap-14 px-4 md:px-10 py-3 overflow-y-auto lg:overflow-hidden">
      <AIModal
        isOpen={aiModal.isOpen}
        mode={aiModal.mode}
        username={data.username}
        onClose={() => setAiModal(prev => ({ ...prev, isOpen: false }))}
        onGenerate={handleGenerateAI}
      />

      {/* Left: Card Carousel Preview */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center gap-3 shrink-0"
      >
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            onClick={() => selectVariantByIndex(variantIdx - 1)}
            aria-label="Previous card style"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Sized container so scaled 400x600 card never causes awkward negative margins */}
          <div className="relative w-[220px] h-[330px] sm:w-[260px] sm:h-[390px] lg:w-[336px] lg:h-[504px] flex items-center justify-center">
            <div className="scale-[0.55] sm:scale-[0.65] lg:scale-[0.84] origin-center">
              <DeveloperCard
                data={data}
                variant={variant}
                theme={theme}
                aiQuote={verdictQuote}
                aiMode={verdictMode}
                ref={cardRef}
              />
            </div>
            {variant === 'verdict' && loadingVerdict && (
              <div className="absolute inset-0 bg-black/50 backdrop-blur-xs rounded-3xl flex items-center justify-center">
                <Loader2 className="w-7 h-7 text-primary animate-spin" />
              </div>
            )}
          </div>

          <button
            onClick={() => selectVariantByIndex(variantIdx + 1)}
            aria-label="Next card style"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Variant Dots / Labels */}
        <div className="flex items-center gap-1.5 bg-white/[0.06] border border-white/10 rounded-full p-1">
          {CARD_VARIANTS.map((v, idx) => (
            <button
              key={v.id}
              onClick={() => selectVariantByIndex(idx)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                variantIdx === idx
                  ? 'bg-white text-black'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Right: Studio Controls */}
      <div className="flex flex-col items-center lg:items-start text-center lg:text-left max-w-md w-full space-y-4 lg:space-y-6">
        <div className="space-y-1.5">
          <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight">
            Save Your 365-Day Card
          </h2>
          <p className="text-white/55 text-xs md:text-sm">
            Pick a card style and theme, or generate your AI Roast &amp; Hype.
          </p>
        </div>

        {/* Theme Swatches */}
        <div className="flex items-center flex-wrap justify-center lg:justify-start gap-2">
          {Object.values(CARD_THEMES).map((t) => {
            const active = theme === t.id;
            const swatchColor = t.accent(data.topRepos?.[0]?.languageColor);
            return (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border flex items-center gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-white/50 bg-white/15 text-white'
                    : 'border-white/10 bg-white/[0.04] text-white/60 hover:text-white'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: swatchColor }}
                />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Primary Export Actions */}
        <div className="flex gap-3 w-full">
          <button
            onClick={downloadCard}
            disabled={downloading}
            className="flex-1 flex items-center justify-center gap-2 bg-white text-black font-bold py-3.5 px-5 rounded-xl text-sm hover:bg-white/90 transition-colors cursor-pointer disabled:opacity-60"
          >
            {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {downloading ? 'Exporting…' : 'Download PNG'}
          </button>

          <button
            onClick={handleShare}
            className="flex items-center justify-center gap-2 bg-white/10 text-white border border-white/15 font-semibold py-3.5 px-5 rounded-xl text-sm hover:bg-white/20 transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Share</span>
          </button>

          <button
            onClick={handleCopy}
            title="Copy link"
            aria-label="Copy link"
            className="flex items-center justify-center bg-white/10 text-white border border-white/15 p-3.5 rounded-xl hover:bg-white/20 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        {/* AI Roast / Hype */}
        <div className="flex gap-3 w-full pt-2 border-t border-white/10">
          <button
            onClick={() => openAiModal('roast')}
            className="flex-1 flex items-center justify-center gap-2 bg-orange-500/15 hover:bg-orange-500/25 border border-orange-500/30 text-orange-200 font-semibold py-3 px-4 rounded-xl text-xs md:text-sm transition-colors cursor-pointer"
          >
            <Flame className="w-4 h-4 text-orange-400" />
            AI Roast
          </button>

          <button
            onClick={() => openAiModal('hype')}
            className="flex-1 flex items-center justify-center gap-2 bg-primary/15 hover:bg-primary/25 border border-primary/35 text-white font-semibold py-3 px-4 rounded-xl text-xs md:text-sm transition-colors cursor-pointer"
          >
            <Zap className="w-4 h-4 text-primary" />
            AI Hype
          </button>
        </div>
      </div>
    </div>
  );
}
