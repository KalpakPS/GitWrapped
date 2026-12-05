import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Zap, Swords, ChevronRight } from 'lucide-react';
import { Github } from '../components/Icons';
import { usePageMeta } from '../lib/seo';

export default function GitHubWrapped() {
  usePageMeta({
    title: 'GitHub Wrapped 2026 — Rolling 365-Day Recap | GitWrapped',
    description:
      'Generate your GitHub Wrapped 2026 anytime with GitWrapped. Explore rolling 365-day commits, language DNA, streaks, developer class, and AI roast.',
    path: '/github-wrapped',
  });

  const [username, setUsername] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username.trim()) {
      navigate(`/results/${username.trim()}`);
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
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-medium">
            <Github className="w-4 h-4" />
            <span>GitHub Wrapped 2026 Guide</span>
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60 tracking-tight">
            GitHub Wrapped <span className="text-primary italic">2026</span>, Available Every Day
          </h1>
          <p className="text-base md:text-lg text-white/65 max-w-2xl mx-auto">
            GitWrapped is a free GitHub Wrapped generator that analyzes your rolling last 365 days of coding activity—no waiting until December.
          </p>

          <form onSubmit={handleSubmit} className="relative max-w-md mx-auto pt-4">
            <div className="relative flex items-center bg-black rounded-xl border border-white/15 p-1.5">
              <input
                type="text"
                placeholder="Enter GitHub username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="flex-1 bg-transparent border-none focus:ring-0 text-white px-3 py-2 text-base outline-none min-w-0"
              />
              <button
                type="submit"
                className="bg-white text-black px-5 py-2.5 rounded-lg font-bold hover:bg-white/90 transition-colors flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer"
              >
                Unwrap <Zap className="w-4 h-4 fill-current" />
              </button>
            </div>
          </form>
        </header>

        <section className="p-6 md:p-8 rounded-3xl bg-white/5 border border-white/10 space-y-4">
          <h2 className="text-2xl font-bold text-white">What Makes GitWrapped Different from Static Year-End Recaps?</h2>
          <p className="text-sm md:text-base text-white/70 leading-relaxed">
            Traditional GitHub year-in-review tools only run once a year in December. GitWrapped uses a rolling 365-day window so you can check your commits, pull requests, top languages, and coding streaks any day of 2026.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-white">Metrics Included in Your GitHub Wrapped</h2>
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.03]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 text-white/80">
                <tr>
                  <th className="p-4 font-bold">Slide / Metric</th>
                  <th className="p-4 font-bold">What It Measures</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-white/65">
                <tr>
                  <td className="p-4 font-semibold text-white">Power Level &amp; Developer Class</td>
                  <td className="p-4">Weighted score from your 365-day commits, pull requests, stars, and consistency.</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-white">Language DNA</td>
                  <td className="p-4">Breakdown of your primary programming languages across active repositories.</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-white">Contribution Heatmap &amp; Peak Moment</td>
                  <td className="p-4">Your longest streak, busiest coding day, and monthly commit rhythm.</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-white">Commit Craft &amp; Coding Era</td>
                  <td className="p-4">Commit habits, top repositories, and unlocked developer achievements.</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-white">AI Roast or Hype</td>
                  <td className="p-4">Personalized AI commentary on your coding year, plus a downloadable PNG card.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="p-6 md:p-8 rounded-3xl bg-white/5 border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Swords className="w-5 h-5 text-primary" /> Compare Two Developers
            </h2>
            <p className="text-sm text-white/65">
              Want to see how your last 365 days stack up against a teammate or friend? Launch a 1v1 Code Battle.
            </p>
          </div>
          <Link
            to="/battle"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:brightness-110 transition-all whitespace-nowrap"
          >
            Start Code Battle <ChevronRight className="w-4 h-4" />
          </Link>
        </section>
      </article>
    </main>
  );
}
