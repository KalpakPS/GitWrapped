# Issue 02: Storyboard Rework — Spotify Wrapped Kinetic Animations & Performance Fixes

**Status:** Planned (Next after Issue 01)  
**Branch:** `wrapped-2026-rework`

## Problem
- Original slides (`Slide1Numbers` through `Slide6Achievements`) feel static/underwhelming compared to Spotify Wrapped.
- `Slide4Heatmap.jsx` mounts 365 individual Framer Motion spring `<motion.div>` instances at once, causing frame drops/lag.
- `Slide3DNA.jsx` and `Slide3_5Activity.jsx` mount Recharts `<ResponsiveContainer>` inside a scaled `AnimatePresence` container, which can measure `0x0` and fail to render.
- `Slide2Power.jsx` uses `strokeDasharray="100 100"` on a percentage-radius SVG `<circle>` without `pathLength="100"`.

## Planned Scope
- Add distinct kinetic typography, progressive disclosure beats, and smooth 60fps transitions to each slide.
- Fix Recharts container sizing so charts always render reliably on slide entry.
- Replace 365-node spring animation in `Slide4Heatmap.jsx` with lightweight column/CSS stagger.
- Fix `Slide2Power.jsx` ring progress with `pathLength="100"`.
- Keep all copy evergreen ("Last 365 Days") so the recap works in any month.
