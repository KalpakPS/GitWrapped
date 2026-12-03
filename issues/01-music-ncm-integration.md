# Issue 01: Engaging Non-Copyright Music (NCM) Selection & Integration

**Status:** Ready for User Listening Check  
**Branch:** `wrapped-2026-rework`

## Goal
Provide real, hype, engaging non-copyrighted music (no generated synth/beeps) that starts smoothly on user entry and lets users switch between tracks inside the Wrapped experience.

## Acceptance Criteria
- [x] Bundle 3 real, curated royalty-free / NCM MP3 tracks in `public/audio/`:
  - `better-times-are-coming.mp3` (*Better Times are Coming* — Alejandro Magaña, Synthwave · Upbeat)
  - `tech-house-vibes.mp3` (*Tech House Vibes* — Alejandro Magaña, Tech House · Groove)
  - `driving-ambition.mp3` (*Driving Ambition* — Ahjay Stelino, Uplifting · Energetic)
- [x] `src/lib/audio.js` plays the bundled MP3s via HTML5 Audio with volume control, play/pause, mute, and track switching.
- [x] `src/components/WrappedLayout.jsx` displays accurate track titles and allows instant switching via the Music Pill dropdown or Next button.
- [ ] User verifies the music vibe fits the Wrapped experience.
