# Project
- Zubaan: a voice-first assistant for small shop and workshop owners in India (tailors, mechanics, carpenters, printers). The owner speaks orders; the customer confirms by voice on a no-install link.
- Customer clips are stored in a hash-chained history, described only as a "timestamped record that supports a claim".
- Built for the Wispr voice-first hackathon (Scaler). Round 2 build closed 30 Nov; on-campus finale 13 Dec. Judges check voice-essential first, then specificity, then a working demo.

# Tech Stack
- React + Vite + TypeScript + Tailwind (client); Node + Express + TypeScript (server); SQLite with additive migrations (driver TBD); zod; Playwright; vitest (versions TBD).
- Voice: Chrome Web Speech API (STT) and speechSynthesis (TTS) by default; MediaRecorder for real audio clips; optional server STT/TTS (Sarvam, Wispr, Groq Whisper), none verified.
- AI: Groq via an LLM adapter (openai/gpt-oss-20b suggested; llama-3.3-70b-versatile and openai/gpt-oss-120b are alternatives). Key is server-side only.
- Live updates: Server-Sent Events at /api/stream. Testing tunnel: Cloudflare quick tunnel (address changes each restart).

# Commands
- Build: `npm run build` (shared + server + client)
- Tests: `npm run test:shared`, `npm run test:server`, `npm run test:nav`, `npm run test:voice`, `npm run test:voice-coverage`, `npm run test:acceptance`, `npm run test:browser`
- AI eval: `npm run eval:ai` (mock) and `npm run eval:ai -- --live` (needs a real key)
- Docker (required for submission, not done yet): `docker compose up --build`
- Install, dev run, start, lint: TBD

# Folder Structure
- client/src/App.tsx: main app shell; client/src/GuestPage.tsx: customer link page
- client/voice/: session, recognizer, speaker, hotkey, pip, VoiceTestPage
- client/ui/: VoicePill, TopNav, LeftRail, MicOrb, EditorialActionCard, IntelligenceLayer, DebugPanel, VoiceTracePanel
- client/modules/: PromiseLedger, ChainMind, FutureSight, VisualPromise, DisputeTwin, ServiceDNA, DailyHisaab, Settings, ChecklistPage
- shared/: pure TypeScript (router, actionRegistry, globalActions, screenActions, tools, plan, fastPath, languages, errands)
- server/: assistant.ts, db.ts, hashchain.ts, routes/api.ts, providers/llm.ts, providers/brain-prompt.ts, brain/contextPacker.ts, brain/executor.ts
- eval/golden.json, scripts/ (test scripts), fixtures/customer-voice.wav, DEMO_RUNBOOK.md, FEATURE_TEST_GUIDE.md, ZUBAAN_*.md specs
- Runtime data (SQLite, audio at server/data/audio/<sha256>.webm): gitignored. Paths above come from agent reports; verify.

# Architecture
- Voice: recognizer -> local fast path (confirm/stop/scroll) -> brain (AI / Auto / Classic) -> plan validated with zod -> executor.
- The LLM plans; code resolves names, numbers and dates and runs the plan. Reads run immediately; writes become proposals needing "haan".
- Confirmed writes append hash-chained events; each event hash covers prev_hash, payload, audio sha256 and time.
- Customer link: /c/<token>, token scoped to one record. The reply and clip update the owner screen live over SSE.
- Registry: every interactive element has a data-voice id mapped to an action in the Action Registry.
- Modules link through orders: ChainMind delays -> FutureSight risk; guest "Nahi" -> DisputeTwin; payments -> Daily Hisaab.

# Key Decisions
- AI plans, code executes: a misheard "2000" must never reach a customer unchecked.
- The LLM can never confirm; money, dates, sending and deleting always need "haan" (a restricted yes/no classifier for any language was proposed, not built).
- Classic rules mode is the default with no key: the hackathon requires the app to start without secret keys.
- Hotkey is double Caps Lock plus Ctrl+Space (not double Shift, which fires while typing).
- WhatsApp is a wa.me link needing one tap: browsers block automatic opening or clipboard writes from speech.
- Test in Chrome or Edge, not Brave (Brave suspected to break speech recognition).
- Web app/PWA, not a native wrapper: Chrome speech does not work in Android WebView.
- Apni Bhasha (proposed): Hindi and English only; money and date lines come from templates, never LLM translation; one searchable "Baatcheet slip" per order.

# Conventions
- Migrations additive only; never rewrite existing events or hashes.
- shared/ has no browser or server imports.
- All UI strings and spoken replies live in one i18n file (hi, kn, mr, en); no hard-coded strings; unreviewed translations flagged.
- Every new control gets a data-voice id; `npm run test:voice-coverage` must stay at 100%.
- Errors carry a code, a plain message and a next step; no generic "Something went wrong".
- Banned words in UI and messages: "proof", "legally binding", "guaranteed", "will". Forecasts say "anumaan" or "may" with the reason.
- Never write "verified" unless it was run; list what needs a real microphone or phone.
- Commit after each step; keys only in .env on the server.

# Current Status
- Working per agent reports (not hand-tested on a real mic or phone): voice session, live draft, "haan" confirmation, Promise Ledger with payments and verify, customer link with real MediaRecorder clip and replay, six modules, Brain modes, 22-language registry (structure only).
- Test counts reported: 249 shared, 34 server, 88/88 voice coverage, 7/7 customer-link suite, connected-story e2e.
- Order-visibility bug (stayed on Home, item not saved, stale list) fixed in Part 1; commit state TBD.
- In progress: Apni Bhasha in Devin on a copied folder, deadline 8 PM on 30 Nov; result TBD.
- Known bugs/issues: replies come in Hindi after switching to Kannada or Marathi (Chrome may lack those voices); AI eval figures came from a fake adapter; app runs on port 4000 but the gate needs 3000; Docker missing.
- Groq key was pasted in chat and must be revoked; confirm .env, cloudflared.exe and coverage.log are gitignored.
- Not built: Kiski Jeb? (maths and tests only), Bol Ke Batao, offline queue, language packs beyond four. Job Card, Stock, Reminders, Quote, Broadcast: TBD.

# Next Tasks
1. Confirm the submission deadline time and format (TBD).
2. Revoke the exposed key, run the secret scan on tree and git history, fix .gitignore.
3. Docker: docker-compose.yml on port 3000, no .env needed, safe defaults, .env.example, first-run DB creation, README judge steps.
4. Clean-start test from a fresh clone without .env; make the repo public.
5. Hand-test the core on a real mic and phone: order, "haan", row appears, customer link, replay, delayed-part story.
6. Record a 90-second demo using only features that were watched working.
7. Finish the 6-slide text deck.
8. Merge Apni Bhasha only if tests and the build pass; then language fix and AI read tools.

# Do NOT
- Never add Co-Authored-By: Claude or 'Generated with Claude Code' to commits or PR descriptions.
- Do not change the hash chain, order confirmation safety or order creation without asking.
- Do not let the LLM confirm, or compute money or dates.
- Do not put keys in the client, repo, git history or logs.
- Do not use double Shift or localhost in guest links.
- Do not build Kiski Jeb? or Bol Ke Batao (weak need; same-phone design is slower than a call).
- Do not claim 22 languages, Wispr or Sarvam support, or AI accuracy until tested with real keys.
- Do not let Hindi be spoken silently when a kn or mr voice is missing.
- Do not store audio for helpers or third parties.
- Do not claim WhatsApp sends automatically.
- Do not add features before the submission gate passes.