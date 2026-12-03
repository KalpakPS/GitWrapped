import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import DeveloperCard from '../DeveloperCard';
import { CARD_THEMES } from '../../lib/cardThemes';
import { Download, Share2, Flame, Sparkles, Receipt, IdCard, Quote, Check, Loader2 } from 'lucide-react';
import { toPng } from 'html-to-image';
import AIModal from '../AIModal';
import { getAIGeneration } from '../../lib/github';

const CARD_VARIANTS = [
  { id: 'identity', label: 'Identity', icon: IdCard },
  { id: 'receipt', label: 'Receipt', icon: Receipt },
  { id: 'verdict', label: 'AI Verdict', icon: Quote },
];

export default function Slide7Identity({ data }) {
  const cardRef = useRef(null);
  const [variant, setVariant] = useState('identity');
  const [theme, setTheme] = useState('aura');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [aiModal, setAiModal] = useState({ isOpen: false, mode: 'roast' });
  const [verdictQuote, setVerdictQuote] = useState('');
  const [verdictMode, setVerdictMode] = useState('roast');
  const [loadingVerdict, setLoadingVerdict] = useState(false);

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

  const selectVariant = async (nextVariant) => {
    setVariant(nextVariant);
    if (nextVariant === 'verdict' && !verdictQuote && !loadingVerdict) {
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

  const openAiModal = (mode) => {
    setAiModal({ isOpen: true, mode });

    if (typeof window.gtag === 'function') {
      window.gtag('event', `ai_${mode}`, {
        'username': data.username
      });
    }
  };

  return (
    <div className="slide-container !flex-col md:!flex-row items-center justify-center gap-4 md:gap-12 px-4 md:px-10 py-4 overflow-y-auto md:overflow-hidden">
      <AIModal
        isOpen={aiModal.isOpen}
        mode={aiModal.mode}
        username={data.username}
        onClose={() => setAiModal(prev => ({ ...prev, isOpen: false }))}
        onGenerate={handleGenerateAI}
      />

      {/* Left Side: Card Preview */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="z-10 flex flex-col items-center shrink-0"
      >
        <div className="scale-[0.52] sm:scale-[0.62] md:scale-[0.75] lg:scale-[0.84] origin-center -my-32 sm:-my-24 md:-my-12 relative">
          <DeveloperCard
            data={data}
            variant={variant}
            theme={theme}
            aiQuote={verdictQuote}
            aiMode={verdictMode}
            ref={cardRef}
          />
          {variant === 'verdict' && loadingVerdict && (
            <div className="absolute inset-0 bg-black/50 backdrop-blur-xs rounded-[32px] flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
          )}
        </div>
      </motion.div>

      {/* Right Side: Card Customizer & Actions */}
      <div className="flex flex-col items-center md:items-start text-center md:text-left max-w-md w-full space-y-4 md:space-y-5 z-20">
        <div>
          <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight">
            Take Your 365-Day Card
          </h2>
          <p className="text-white/55 text-xs md:text-sm mt-1.5">
            Pick a card style and theme, then download or share it anywhere.
          </p>
        </div>

        {/* Card Variant Selector */}
        <div className="w-full space-y-2">
          <div className="grid grid-cols-3 gap-2 bg-white/5 p-1 rounded-2xl border border-white/10">
            {CARD_VARIANTS.map((v) => {
              const Icon = v.icon;
              const active = variant === v.id;
              return (
                <button
                  key={v.id}
                  onClick={() => selectVariant(v.id)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-black shadow-sm'
                      : 'text-white/65 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{v.label}</span>
                </button>
              );
            })}
          </div>

          {/* Theme Swatches */}
          <div className="flex items-center justify-center md:justify-start gap-2 pt-1">
            <span className="text-[11px] font-mono uppercase tracking-wider text-white/45 mr-1">
              Theme
            </span>
            {Object.values(CARD_THEMES).map((t) => {
              const active = theme === t.id;
              const swatchColor = t.accent(data.topRepos?.[0]?.languageColor);
              return (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  title={t.label}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium border flex items-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? 'border-white/50 bg-white/15 text-white'
                      : 'border-white/10 bg-white/5 text-white/55 hover:text-white'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: swatchColor }}
                  />
                  <span className="hidden sm:inline">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Download & Share */}
        <div className="flex flex-row gap-3 w-full">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={downloadCard}
            disabled={downloading}
            className="flex-1 flex items-center justify-center gap-2 bg-white text-black font-bold py-3 md:py-3.5 px-5 rounded-xl md:rounded-2xl text-sm transition-colors hover:bg-white/90 cursor-pointer disabled:opacity-60"
          >
            {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {downloading ? 'Exporting…' : 'Download PNG'}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleShare}
            className="flex-1 flex items-center justify-center gap-2 bg-white/10 text-white border border-white/20 font-bold py-3 md:py-3.5 px-5 rounded-xl md:rounded-2xl text-sm cursor-pointer hover:bg-white/20 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            {copied ? 'Link Copied' : 'Share'}
          </motion.button>
        </div>

        {/* AI Roast / Hype Triggers */}
        <div className="flex flex-row gap-3 w-full">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => openAiModal('roast')}
            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-orange-600 to-red-600 text-white font-bold py-3 px-4 rounded-xl md:rounded-2xl text-xs md:text-sm transition-all hover:brightness-110 cursor-pointer"
          >
            <Flame className="w-4 h-4" />
            AI Roast
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => openAiModal('hype')}
            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-primary text-white font-bold py-3 px-4 rounded-xl md:rounded-2xl text-xs md:text-sm transition-all hover:brightness-110 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            AI Hype
          </motion.button>
        </div>

        {/* Copy Link Bar (Desktop) */}
        <div className="hidden md:flex gap-2 w-full pt-3 border-t border-white/10">
          <input
            readOnly
            value={`${window.location.origin}/results/${data.username}`}
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white/60 outline-none font-mono"
          />
          <button
            onClick={handleCopy}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              copied ? 'bg-emerald-500 text-black' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>
    </div>
  );
}
