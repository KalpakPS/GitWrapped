import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Swords, ChevronRight } from 'lucide-react';
import { usePageMeta } from '../lib/seo';

export default function Battle() {
  usePageMeta({
    title: 'GitHub Code Battle — 1v1 Developer Stats Comparison | GitWrapped',
    description:
      'Compare any two GitHub profiles head-to-head with GitWrapped Code Battle. Race commits, pull requests, stars, streaks, and power level over the last 365 days.',
    path: '/battle',
  });

  const [user1, setUser1] = useState('');
  const [user2, setUser2] = useState('');
  const navigate = useNavigate();

  const handleBattle = (e) => {
    e.preventDefault();
    if (user1.trim() && user2.trim()) {
      navigate(`/compare/${user1.trim()}/${user2.trim()}`);
    }
  };

  return (
    <main className="relative min-h-screen flex flex-col items-center px-4 pt-12 pb-16 overflow-x-hidden text-white">
      <div className="wrapped-bg" />

      <div className="w-full max-w-4xl z-10 mb-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs text-white/60 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to GitWrapped Home
        </Link>
      </div>

      <article className="w-full max-w-4xl z-10 space-y-12">
        <header className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/15 border border-primary/30 text-xs font-medium text-primary">
            <Swords className="w-4 h-4" />
            <span>1v1 GitHub Comparison</span>
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60 tracking-tight">
            GitHub <span className="text-primary italic">Code Battle</span>
          </h1>
          <p className="text-base md:text-lg text-white/65 max-w-2xl mx-auto">
            Pit two GitHub developers head-to-head across their last 365 days of commits, pull requests, stars, streaks, and power level.
          </p>
        </header>

        <section className="max-w-lg mx-auto p-6 md:p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm">
          <h2 className="text-xl font-bold text-white mb-4 text-center">Start a 1v1 Battle</h2>
          <form onSubmit={handleBattle} className="space-y-4">
            <div>
              <label htmlFor="battle-user-1" className="block text-xs uppercase tracking-widest text-white/50 font-bold mb-1.5">
                Player 1 GitHub Username
              </label>
              <input
                id="battle-user-1"
                required
                type="text"
                placeholder="e.g. torvalds"
                value={user1}
                onChange={(e) => setUser1(e.target.value)}
                className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3 text-white outline-none focus:border-primary/60 transition-colors"
              />
            </div>
            <div>
              <label htmlFor="battle-user-2" className="block text-xs uppercase tracking-widest text-white/50 font-bold mb-1.5">
                Player 2 GitHub Username
              </label>
              <input
                id="battle-user-2"
                required
                type="text"
                placeholder="e.g. gaearon"
                value={user2}
                onChange={(e) => setUser2(e.target.value)}
                className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3 text-white outline-none focus:border-primary/60 transition-colors"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 bg-primary text-white font-bold rounded-xl hover:brightness-110 transition-all shadow-lg shadow-primary/20 cursor-pointer"
            >
              Let the Battle Begin
            </button>
          </form>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
            <h2 className="text-lg font-bold text-white mb-2">Tug-of-War Rounds</h2>
            <p className="text-sm text-white/60 leading-relaxed">
              Every metric—commits, pull requests, stars earned, active days, and longest streak—is scored in a visual tug-of-war bar.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
            <h2 className="text-lg font-bold text-white mb-2">AI Match Commentary</h2>
            <p className="text-sm text-white/60 leading-relaxed">
              Generate play-by-play AI commentary breaking down where each developer dominated over the last 365 days.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
            <h2 className="text-lg font-bold text-white mb-2">Shareable Battle Card</h2>
            <p className="text-sm text-white/60 leading-relaxed">
              Download a high-resolution Battle Card PNG or share the direct battle URL with your team.
            </p>
          </div>
        </section>

        <div className="text-center">
          <Link to="/github-wrapped" className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline font-medium">
            Or generate your solo GitHub Wrapped 2026 <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </article>
    </main>
  );
}
