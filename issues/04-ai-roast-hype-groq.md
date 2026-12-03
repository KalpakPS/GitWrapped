# Issue 04: AI Roast, Hype & Battle — Groq Free Tier + Procedural Fallback

**Status:** Implemented (Pending Runtime Verification)  
**Branch:** `wrapped-2026-rework`

## Scope
- Update `functions/api/ai.js` Groq model rotation to active free-tier models (`llama-3.3-70b-versatile`, `meta-llama/llama-4-scout-17b-16e-instruct`, `qwen/qwen3-32b`, `llama-3.1-8b-instant`).
- Add deterministic stat-driven fallback (`buildFallbackMessage`) so AI Roast, Hype, and Battle never fail with a 500 error if `GROQ_API_KEY` is missing or rate-limited.
- Harden `src/lib/github.js` (`parseJsonResponse`) to surface clear errors if `/api/*` returns HTML instead of JSON.
