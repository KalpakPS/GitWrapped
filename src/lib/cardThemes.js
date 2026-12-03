export const CARD_THEMES = {
  aura: {
    id: 'aura',
    label: 'Language Aura',
    bg: (langColor) => `radial-gradient(circle at 85% 15%, ${langColor || '#6366f1'}44 0%, transparent 55%), radial-gradient(circle at 15% 85%, ${langColor || '#6366f1'}28 0%, transparent 50%), #09090b`,
    border: (langColor) => `${langColor || '#6366f1'}55`,
    accent: (langColor) => langColor || '#818cf8',
  },
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian',
    bg: () => 'radial-gradient(circle at 50% 0%, rgba(99,102,241,0.28) 0%, transparent 60%), #050507',
    border: () => 'rgba(255,255,255,0.18)',
    accent: () => '#818cf8',
  },
  holo: {
    id: 'holo',
    label: 'Holo Gold',
    bg: () => 'radial-gradient(circle at 20% 20%, rgba(250,204,21,0.28) 0%, transparent 55%), radial-gradient(circle at 80% 80%, rgba(245,158,11,0.22) 0%, transparent 55%), #0c0a04',
    border: () => 'rgba(250,204,21,0.45)',
    accent: () => '#facc15',
  },
  mint: {
    id: 'mint',
    label: 'Cyber Mint',
    bg: () => 'radial-gradient(circle at 80% 10%, rgba(16,185,129,0.32) 0%, transparent 55%), radial-gradient(circle at 10% 90%, rgba(6,182,212,0.22) 0%, transparent 50%), #040d0a',
    border: () => 'rgba(16,185,129,0.4)',
    accent: () => '#34d399',
  },
};
