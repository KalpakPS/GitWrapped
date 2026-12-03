# Issue 03: Shareable Cards & Evergreen 365-Day Branding

**Status:** Implemented (Pending Final Review)  
**Branch:** `wrapped-2026-rework`

## Scope
- Upgrade `DeveloperCard.jsx` and `Slide7Identity.jsx` to support 3 Spotify-Wrapped-style downloadable cards:
  1. **Identity Card** (Avatar, Tier, Developer Class, Element, 52-week sparkline, Top 3 Languages bar, 2x2 stats grid)
  2. **365-Day Code Receipt** (Monospace itemized summary + vector barcode)
  3. **AI Verdict Card** (AI Roast / Hype quote + stats)
- Support 4 selectable themes (`Language Aura`, `Obsidian`, `Holo Gold`, `Cyber Mint`) and `2x` PNG export via `html-to-image`.
- Use evergreen "Last 365 Days" branding instead of hardcoded year tags.
