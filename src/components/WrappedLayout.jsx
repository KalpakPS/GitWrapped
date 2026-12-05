import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  Volume2,
  VolumeX,
  Play,
  Pause,
  SkipForward,
  Music2,
  Check
} from 'lucide-react';
import { audioEngine, TRACKS } from '../lib/audio';

const NUDGE_DELAY_MS = 10000;

export default function WrappedLayout({ children, onExit, user }) {
  const [hasStarted, setHasStarted] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [nudgeNext, setNudgeNext] = useState(false);
  const [audioState, setAudioState] = useState(() => audioEngine.getState());
  const [trackMenuOpen, setTrackMenuOpen] = useState(false);
  const touchStartX = useRef(null);
  const slides = React.Children.toArray(children);
  const totalSlides = slides.length;
  const isFinalSlide = currentSlide === totalSlides - 1;

  useEffect(() => {
    const unsubscribe = audioEngine.subscribe(setAudioState);
    return () => {
      unsubscribe();
      audioEngine.destroy();
    };
  }, []);

  const nextSlide = useCallback(() => {
    if (currentSlide < totalSlides - 1) {
      setCurrentSlide(prev => prev + 1);
      setNudgeNext(false);
    }
  }, [currentSlide, totalSlides]);

  const prevSlide = useCallback(() => {
    if (currentSlide > 0) {
      setCurrentSlide(prev => prev - 1);
      setNudgeNext(false);
    }
  }, [currentSlide]);

  const jumpToSlide = (index) => {
    setCurrentSlide(index);
    setNudgeNext(false);
  };

  // No autoplay by default; highlight the Next button if user stays on a slide for 10s
  useEffect(() => {
    if (!hasStarted || isFinalSlide) return;

    const timer = setTimeout(() => {
      setNudgeNext(true);
    }, NUDGE_DELAY_MS);

    return () => clearTimeout(timer);
  }, [hasStarted, currentSlide, isFinalSlide]);

  const handleStart = useCallback((muted = false) => {
    setHasStarted(true);
    setNudgeNext(false);
    if (muted && !audioEngine.isMuted) {
      audioEngine.toggleMute();
    }
    audioEngine.start(0);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!hasStarted) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStart(false);
        }
        return;
      }
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        nextSlide();
      }
      if (e.key === 'ArrowLeft') prevSlide();
      if (e.key === 'm' || e.key === 'M') audioEngine.toggleMute();
      if (e.key === 'Escape') onExit();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasStarted, handleStart, nextSlide, prevSlide, onExit]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
    touchStartX.current = null;
  };

  if (!hasStarted) {
    return (
      <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center p-6 text-white select-none">
        <div className="wrapped-bg" />
        <button
          onClick={onExit}
          aria-label="Exit Wrapped"
          className="absolute top-5 right-5 text-white/40 hover:text-white transition-colors p-3 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-md w-full text-center flex flex-col items-center gap-6"
        >
          {user?.avatarUrl && (
            <div className="relative">
              <div className="absolute -inset-2 rounded-full bg-primary/30 blur-xl" />
              <img
                src={user.avatarUrl}
                alt={user.username}
                className="relative w-24 h-24 rounded-full border-2 border-white/25 object-cover shadow-2xl"
              />
            </div>
          )}

          <div className="space-y-2">
            <p className="text-xs font-mono uppercase tracking-[0.25em] text-primary">
              @{user?.username || 'developer'} · Last 365 Days
            </p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight">
              Your 365-Day Recap is Ready
            </h1>
            <p className="text-white/60 text-sm md:text-base max-w-sm mx-auto">
              Turn up your volume for the soundtrack, and move through slides at your own pace.
            </p>
          </div>

          <div className="flex flex-col items-center gap-3 w-full max-w-xs mt-2">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleStart(false)}
              className="w-full py-4 px-6 rounded-2xl bg-white text-black font-bold text-base flex items-center justify-center gap-2.5 shadow-xl cursor-pointer hover:bg-white/90 transition-colors"
            >
              <Play className="w-4 h-4 fill-current" />
              Unwrap with Sound
            </motion.button>
            <button
              onClick={() => handleStart(true)}
              className="text-xs text-white/45 hover:text-white/80 transition-colors py-2 cursor-pointer"
            >
              Continue muted
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 bg-black z-50 flex flex-col overflow-hidden select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="wrapped-bg" />

      {/* Top Progress Bar */}
      <div className="flex gap-1.5 px-3 pt-3 pb-2 md:px-6 md:pt-5 z-40 w-full max-w-4xl mx-auto">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => jumpToSlide(i)}
            aria-label={`Go to slide ${i + 1}`}
            className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-primary"
          >
            <motion.div
              initial={false}
              animate={{ width: i <= currentSlide ? '100%' : '0%' }}
              transition={{ duration: 0.3 }}
              className="h-full bg-primary"
            />
          </button>
        ))}
      </div>

      {/* Top Bar Controls: Music Pill (Left) & Close (Right) */}
      <div className="flex items-center justify-between px-3 md:px-6 z-40 w-full max-w-6xl mx-auto relative">
        <div className="relative">
          <div className="flex items-center gap-1 bg-white/10 backdrop-blur-md border border-white/15 rounded-full pl-3 pr-1.5 py-1 text-xs text-white/90">
            <button
              onClick={() => setTrackMenuOpen(o => !o)}
              className="flex items-center gap-2 pr-1 cursor-pointer hover:text-white"
              title="Switch music track"
            >
              <div className="flex items-end gap-0.5 h-3 w-3.5 justify-center">
                {audioState.isPlaying && !audioState.isMuted ? (
                  <>
                    <span className="w-0.5 bg-primary rounded-full animate-[pulse_0.6s_ease-in-out_infinite] h-3" />
                    <span className="w-0.5 bg-primary rounded-full animate-[pulse_0.9s_ease-in-out_infinite] h-2" />
                    <span className="w-0.5 bg-primary rounded-full animate-[pulse_0.75s_ease-in-out_infinite] h-2.5" />
                  </>
                ) : (
                  <Music2 className="w-3.5 h-3.5 text-white/50" />
                )}
              </div>
              <span className="font-medium truncate max-w-[115px] sm:max-w-[165px] text-[11px]">
                {audioState.track.title}
              </span>
              <ChevronDown className={`w-3 h-3 text-white/50 transition-transform ${trackMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            <button
              onClick={() => audioEngine.togglePlay()}
              aria-label={audioState.isPlaying ? 'Pause music' : 'Play music'}
              className="p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
            >
              {audioState.isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </button>
            <button
              onClick={() => audioEngine.nextTrack()}
              aria-label="Next track"
              className="p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
            >
              <SkipForward className="w-3 h-3" />
            </button>
            <button
              onClick={() => audioEngine.toggleMute()}
              aria-label={audioState.isMuted ? 'Unmute audio' : 'Mute audio'}
              className="p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
            >
              {audioState.isMuted ? <VolumeX className="w-3.5 h-3.5 text-white/50" /> : <Volume2 className="w-3.5 h-3.5 text-primary" />}
            </button>
          </div>

          <AnimatePresence>
            {trackMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                className="absolute left-0 mt-2 w-60 rounded-2xl bg-zinc-950/95 backdrop-blur-xl border border-white/15 p-1.5 shadow-2xl z-50"
              >
                {TRACKS.map((t, idx) => {
                  const selected = idx === audioState.trackIndex;
                  return (
                    <button
                      key={t.id}
                      onClick={() => {
                        audioEngine.selectTrack(idx);
                        setTrackMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                        selected ? 'bg-white/15 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-semibold">{t.title}</p>
                        <p className="text-[10px] text-white/45 font-mono">{t.vibe}</p>
                      </div>
                      {selected && <Check className="w-3.5 h-3.5 text-primary" />}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          onClick={onExit}
          aria-label="Exit Wrapped"
          className="text-white/50 hover:text-white transition-colors p-2.5 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Slide Container */}
      <div className="flex-1 relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex items-center justify-center overflow-hidden"
          >
            <div className="w-full h-full p-2 md:p-0 flex flex-col items-center justify-center">
              {slides[currentSlide]}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Desktop Navigation Buttons */}
        <button
          onClick={prevSlide}
          disabled={currentSlide === 0}
          aria-label="Previous slide"
          className={`hidden md:flex absolute left-0 inset-y-0 w-24 items-center justify-center transition-opacity z-20 cursor-pointer ${
            currentSlide === 0 ? 'opacity-0 pointer-events-none' : 'opacity-45 hover:opacity-100'
          }`}
        >
          <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm border border-white/15 flex items-center justify-center">
            <ChevronLeft className="w-5 h-5 text-white" />
          </div>
        </button>

        <button
          onClick={nextSlide}
          disabled={isFinalSlide}
          aria-label="Next slide"
          className={`hidden md:flex absolute right-0 inset-y-0 w-28 items-center justify-center transition-all z-20 cursor-pointer ${
            isFinalSlide
              ? 'opacity-0 pointer-events-none'
              : nudgeNext
              ? 'opacity-100'
              : 'opacity-45 hover:opacity-100'
          }`}
        >
          <div
            className={`flex items-center gap-1.5 rounded-full transition-all duration-300 ${
              nudgeNext
                ? 'bg-primary text-white px-4 py-2.5 shadow-[0_0_25px_rgba(99,102,241,0.75)] animate-pulse'
                : 'w-10 h-10 justify-center bg-white/10 backdrop-blur-sm border border-white/15 text-white'
            }`}
          >
            {nudgeNext && <span className="text-xs font-bold tracking-wide">Next</span>}
            <ChevronRight className="w-5 h-5" />
          </div>
        </button>
      </div>

      {/* Mobile Tap Navigation + 10s Nudge Pill */}
      {!isFinalSlide && (
        <>
          <div className="absolute inset-x-0 top-20 bottom-16 flex pointer-events-none md:hidden z-30">
            <div className="w-1/5 h-full pointer-events-auto" onClick={prevSlide} />
            <div className="flex-1" />
            <div className="w-1/5 h-full pointer-events-auto" onClick={nextSlide} />
          </div>

          <AnimatePresence>
            {nudgeNext && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                onClick={nextSlide}
                className="md:hidden fixed bottom-5 right-5 z-40 flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-primary text-white text-xs font-bold shadow-[0_0_24px_rgba(99,102,241,0.75)] animate-pulse cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
