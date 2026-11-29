# ZUBAAN FEATURE TEST GUIDE

Single, comprehensive manual testing guide for every feature built in Zubaan. Use this guide alongside the interactive **/checklist** page (`http://localhost:4000/checklist`) and the **/voice-test** page (`http://localhost:4000/voice-test`).

---

## 1. Feature Specifications & Test Table

### 1.1 /voice-test (Hardware & Speech Diagnostics)
1. **Name & Purpose**: `/voice-test` — Diagnoses browser environment, secure context, microphone permissions with live level meter, `SpeechRecognition` lifecycle, concurrency with `MediaRecorder`, and exports diagnostic JSON.
2. **STATUS**: **Working** (Verified in `client/voice/VoiceTestPage.tsx` and tested in browser).
3. **How to reach it**: 
   - Screen: Click `/voice-test` chip in top navigation bar or navigate to `http://localhost:4000/voice-test`.
   - Voice command: *"debug dikhao"* or *"voice test kholo"*.
4. **Exact phrases to say**:
   - Hindi: *"debug dikhao"*
   - Hinglish: *"voice test page kholiye"*
   - English: *"open voice test"*
5. **Expected result**:
   - Pill caption: `Voice diagnostics`
   - Screen: Opens `/voice-test` dashboard with 8 test cards, real-time input level meter, and "Run Diagnostics" button.
   - Spoken aloud: *"Voice diagnostics open kar raha hoon."*
   - Database change: None (read-only diagnostic).
6. **How to confirm**: Check `/voice-test` page. All 8 tests report PASS (or WARN if running in non-Chrome browser or without Sarvam/Wispr keys).
7. **Common failure & fix**:
   - Failure: `NotAllowedError` or "Microphone permission denied".
   - Fix: Click the lock icon next to `localhost:4000` in the browser address bar, set Microphone to **Allow**, and refresh.
8. **Known limitations**: SpeechRecognition requires Google Chrome or Microsoft Edge with active internet connection.

---

### 1.2 The Typed-Command Box (?debug=1)
1. **Name & Purpose**: Typed-Command Input Box — Allows testing every router intent, parameter extraction, and execution flow without requiring a physical microphone.
2. **STATUS**: **Working** (Verified via `client/ui/DebugPanel.tsx` and POST `/api/route`).
3. **How to reach it**: 
   - Screen: Add `?debug=1` to the URL (`http://localhost:4000/?debug=1`) or click the "Debug" button in TopBar.
   - Voice command: *"debug dikhao"*.
4. **Exact phrases to type**:
   - Hindi: *"Sharma ji, do hazaar ka, ek hazaar advance, char din ke baad pay karna hai"*
   - Hinglish: *"Sharma ji 2000 ka 1000 advance 4 din baad"*
   - English: *"Sharma ji total 2000 advance 1000 pay in 4 days"*
5. **Expected result**:
   - Pill caption: Updates with typed input.
   - Screen: Floating dark panel at bottom right shows session state, interim/final transcript, and full router JSON.
   - Spoken aloud: Generates read-back audio prompt through TTS.
   - Database change: Same execution as voice.
6. **How to confirm**: The debug console prints router intent (`order.new`), extracted numbers (`2000`, `1000`, `1000`), and real ISO date.
7. **Common failure & fix**:
   - Failure: Panel not visible.
   - Fix: Check URL query parameter `?debug=1` or click "Debug" chip in top bar.
8. **Known limitations**: Typed input bypasses ambient noise and pronunciation challenges.

---

### 1.3 Starting a Voice Session (Double Shift & Ctrl+Space)
1. **Name & Purpose**: Hands-Free Voice Session Start — Wakes up the assistant without touching the screen.
2. **STATUS**: **Working** (Verified in `client/voice/hotkey.ts` event listeners).
3. **How to reach it**: Press **Shift twice quickly** (<400ms) or press **Ctrl+Space** anywhere on the app.
4. **Exact phrases to say once active**:
   - Hindi: *"Bolo"*
   - Hinglish: *"Haan suniye"*
   - English: *"Hello Zubaan"*
5. **Expected result**:
   - Pill caption: `Sun rahe hain...`
   - Screen: The 44px Wispr-Flow style voice pill slides up from bottom with white animated waveform bars.
   - Spoken aloud: None until speech finishes (to prevent app from hearing itself).
   - Database change: None.
6. **How to confirm**: Pill is visible; top nav live session dot glows saffron.
7. **Common failure & fix**:
   - Failure: Pressing Shift too slowly (>400ms) or holding Shift down.
   - Fix: Quick double tap on either left or right Shift key, or use fallback `Ctrl+Space`.
8. **Known limitations**: Browser tab must have focus to capture keyboard events.

---

### 1.4 The Voice Pill Controls (Cancel X and Confirm Check)
1. **Name & Purpose**: Pill Quick Action Buttons — 32px circular buttons on the pill for immediate cancel/reject (X) or confirm/finalize (Check).
2. **STATUS**: **Working** (Verified in `client/ui/VoicePill.tsx`).
3. **How to reach it**: Visible on the floating voice pill during any active session.
4. **Exact phrases to say (as voice alternatives)**:
   - Hindi: *"haan"* (confirm) / *"nahi"* (cancel)
   - Hinglish: *"theek hai"* (confirm) / *"galat hai"* (cancel)
   - English: *"confirm"* (confirm) / *"cancel"* (cancel)
5. **Expected result**:
   - Pill caption: `Confirmed.` or `Cancelled.`
   - Screen: Pending draft proposal card disappears; action applies or aborts.
   - Spoken aloud: *"Ho gaya"* or *"Radd kiya gaya"*.
   - Database change: Updates proposal status to `confirmed` or `rejected`.
6. **How to confirm**: If confirmed, a new row appears in the Promise Ledger. If rejected, ledger remains untouched.
7. **Common failure & fix**:
   - Failure: Clicking when no proposal is active simply stops the listening session.
   - Fix: Intended design; X closes session when idle.
8. **Known limitations**: Keyboard shortcuts `Escape` (cancel) and `Enter` (confirm) perform identical actions.

---

### 1.5 New Order with Read-Back and Confirmation
1. **Name & Purpose**: Promise Ledger New Commitment — Parses multi-part business orders, cross-checks balance, computes real due dates, and reads back values before confirmation.
2. **STATUS**: **Working** (Verified in `shared/router.test.ts` and live endpoint `/api/route`).
3. **How to reach it**: From Home or Promise Ledger.
4. **Exact phrases to say**:
   - Hindi: *"Sharma ji, do hazaar ka, ek hazaar advance, char din ke baad pay karna hai"*
   - Hinglish: *"Sharma ji, 2000 ka, 1000 advance, 4 din ke baad pay karna hai"*
   - English: *"Sharma ji, 2000 total, 1000 advance, payment in 4 days"*
5. **Expected result**:
   - Pill caption: `Sharma ji. Total 2000...`
   - Screen: White Editorial Action Card rises with giant black numbers: Total ₹2,000, Advance ₹1,000, Baaqi ₹1,000, Delivery/Payment date, and a 60-second draining progress bar.
   - Spoken aloud: *"Sharma ji. Total do hazaar rupaye. Advance ek hazaar rupaye. Baaki ek hazaar rupaye. Paisa dene ki tareekh <date>. Sahi hai?"*
   - Database change: When user says *"haan"*, inserts row in `commitments` (status `private_note`, current_version `1`), and writes `created` event with `prev_hash: 'GENESIS'` and SHA-256 hash in `events`.
6. **How to confirm**: Check Promise Ledger (`/promise-ledger`) row count increases; Home stats "To collect" increases by ₹1,000.
7. **Common failure & fix**:
   - Failure: Advance exceeds total amount.
   - Fix: Assistant flags `balance_mismatch` and asks for clarification.
8. **Known limitations**: If neither payment nor delivery keyword is mentioned, date defaults to payment due date.

---

### 1.6 Rejecting a Proposal
1. **Name & Purpose**: Draft Abort — Safely discards a pending proposal without saving incorrect numbers or altering records.
2. **STATUS**: **Working** (Verified in `server/assistant.ts` and POST `/api/proposals/:id/reject`).
3. **How to reach it**: Say *"nahi"* while an Editorial Action Card is pending.
4. **Exact phrases to say**:
   - Hindi: *"nahi"* / *"galat hai"*
   - Hinglish: *"cancel karo"*
   - English: *"no"* / *"cancel"*
5. **Expected result**:
   - Pill caption: `Cancelled.`
   - Screen: Action card smoothly dismisses.
   - Spoken aloud: *"Radd kiya gaya."*
   - Database change: Proposal row marked `status = 'rejected'`; 0 rows added to `commitments`.
6. **How to confirm**: Check Promise Ledger; no new record is inserted.
7. **Common failure & fix**:
   - Failure: Background noise mistaken for speech.
   - Fix: Click the red "Nahi (Cancel)" button on the Action Card.
8. **Known limitations**: Proposal expires automatically after 60 seconds of silence.

---

### 1.7 Recording a Payment
1. **Name & Purpose**: Payment Recording — Deducts customer outstanding balance and creates an auditable versioned event in the hash chain.
2. **STATUS**: **Working** (Verified in `shared/router.test.ts` and POST `/api/route`).
3. **How to reach it**: From any screen.
4. **Exact phrases to say**:
   - Hindi: *"Sharma ji ne 500 aur diye"*
   - Hinglish: *"Sharma ji ne 500 payment diya"*
   - English: *"Sharma ji paid 500 rupees"*
5. **Expected result**:
   - Pill caption: `Sharma ji ne 500 diye. Jama karein?`
   - Screen: Editorial Action Card shows green payment of ₹500 with readback prompt.
   - Spoken aloud: *"Sharma ji ne paanch sau rupaye diye. Jama karein?"*
   - Database change: Upon *"haan"*, updates `commitments` balance (e.g. ₹1000 -> ₹500, version 2), appends `payment` event with previous hash linked.
6. **How to confirm**: In Promise Ledger, Sharma ji's Baaqi drops to ₹500; version badge shows v2.
7. **Common failure & fix**:
   - Failure: Payment exceeds outstanding balance.
   - Fix: App caps balance at 0.
8. **Known limitations**: Requires customer to have an existing commitment in the system.

---

### 1.8 Deadline & Date Change
1. **Name & Purpose**: Delivery Rescheduling — Modifies delivery date and notifies customer.
2. **STATUS**: **Working** (Verified in `shared/router.test.ts` and `shared/dates.test.ts`).
3. **How to reach it**: From any screen.
4. **Exact phrases to say**:
   - Hindi: *"Sharma ji ka delivery Friday kar do"*
   - Hinglish: *"Sharma ji ka delivery kal kar do"*
   - English: *"Change delivery for Sharma ji to Friday"*
5. **Expected result**:
   - Pill caption: `Sharma ji ka delivery date...`
   - Screen: Action card displays new delivery date.
   - Spoken aloud: *"Sharma ji ka delivery date update kar rahe hain. Sahi hai?"*
   - Database change: Updates `delivery_date` in commitments table.
6. **How to confirm**: Check Sharma ji row in Promise Ledger; delivery date updates to upcoming Friday.
7. **Common failure & fix**:
   - Failure: Unrecognized date format.
   - Fix: Use standard words like *kal*, *parso*, *Friday tak*, *agle hafte*.
8. **Known limitations**: Ambiguous dates prompt the user for clarification.

---

### 1.9 History, Replay & Tamper-Evident Verify
1. **Name & Purpose**: Audit & Hash Chain Verification — Replays events and recomputes `SHA256(prev_hash + canonical_json + audio_sha + timestamp)` across every version.
2. **STATUS**: **Working** (Verified in `server/hashchain.test.ts` with 5 passing tests and live `/api/commitments/:id/verify`).
3. **How to reach it**: 
   - Screen: Go to Promise Ledger, click **"History & Verify"** on any customer row.
   - Voice command: *"verify karo"* or *"Sharma ji ki history"*.
4. **Exact phrases to say**:
   - Hindi: *"verify karo"*
   - Hinglish: *"Sharma ji ki history dikhao"*
   - English: *"verify record"*
5. **Expected result**:
   - Pill caption: `Verifying...`
   - Screen: Full version history (v1, v2) displays payloads and previous hashes; green banner: *"✓ Valid: Tamper-evident record intact. All SHA-256 hashes match."*
   - Spoken aloud: *"Record sahi hai — sabhi hash mail khate hain."*
   - Database change: Recomputes chain in memory; no data changed.
6. **How to confirm**: Test tamper detection: editing any field directly in SQLite causes verify to return `valid: false, brokenAtVersion: X`.
7. **Common failure & fix**:
   - Failure: "Broken hash chain".
   - Fix: Indicates database row was modified outside the append-only event pipeline.
8. **Known limitations**: Requires at least 1 event in the chain.

---

### 1.10 Customer Sending (Link & WhatsApp Prefilled)
1. **Name & Purpose**: One-Tap WhatsApp Dispatch — Packages order details into a scoped guest token and launches WhatsApp prefilled chat.
2. **STATUS**: **Working** (Verified in `client/src/App.tsx` lastCreatedSendLink).
3. **How to reach it**: Automatically triggers after any order confirmation, or say *"Sharma ji ko bhejo"*.
4. **Exact phrases to say**:
   - Hindi: *"Sharma ji ko bhejo"*
   - Hinglish: *"Sharma ji ko link send karo"*
   - English: *"send to Sharma ji"*
5. **Expected result**:
   - Pill caption: `Link ready`
   - Screen: Top-right notification card displays guest link and button *"WhatsApp mein bhejne ke liye ek tap"*.
   - Spoken aloud: *"WhatsApp link taiyar hai."*
   - Database change: Creates token in `guest_tokens` scoped strictly to that commitment ID.
6. **How to confirm**: Clicking the button opens `wa.me/?text=...` with prefilled message containing `http://localhost:4000/c/<token>`.
7. **Common failure & fix**:
   - Failure: Popup blocked.
   - Fix: Allow popups for localhost, or click the direct copy link button.
8. **Known limitations**: Zubaan never claims automatic WhatsApp sending (requires user tap per WhatsApp platform terms).

---

### 1.11 Customer Guest Portal (/c/:token)
1. **Name & Purpose**: Zero-Install Customer Voice Approval — Customer hears audio summary, hears consent notice, and confirms/declines by voice.
2. **STATUS**: **Working** (Verified in `client/src/GuestPage.tsx` and POST `/api/guest/:token/respond`).
3. **How to reach it**: Open `http://localhost:4000/c/demo-gupta-token` in a private window.
4. **Exact phrases for the customer to speak**:
   - Hindi: *"haan"* (approve) / *"nahi"* (decline)
   - Hinglish: *"sahi hai"* / *"galat hai"*
   - English: *"yes"* / *"no"*
5. **Expected result**:
   - Pill caption: `Summary bol rahe hain...`
   - Screen: Displays item, total, advance, balance; plays consent line *"Aapki awaaz is record mein save hogi"*.
   - Spoken aloud: Reads complete Hindi order summary, then listens.
   - Database change: Saying *"haan"* updates commitment status to `acknowledged` (*"Dono ne maana"*). Saying *"nahi"* updates to `disputed`. Updates broadcast live to owner screen via Server-Sent Events.
6. **How to confirm**: On owner dashboard (`localhost:4000`), Gupta ji's status badge flips to green *"Dono ne maana"*.
7. **Common failure & fix**:
   - Failure: Invalid token (404).
   - Fix: Use a valid token from `guest_tokens` table or run Demo Reset.
8. **Known limitations**: Scoped to exactly one commitment ID; accessing another record returns 404.

---

### 1.12 Navigation by Voice with Row Inversion
1. **Name & Purpose**: Voice-Driven Command Center Navigation — Navigates between screens while providing visual 600ms row inversion feedback.
2. **STATUS**: **Working** (Verified in `client/ui/IntelligenceLayer.tsx` and `client/src/App.tsx`).
3. **How to reach it**: Say navigation phrase from any screen.
4. **Exact phrases to say**:
   - Hindi: *"ChainMind kholiye"*
   - Hinglish: *"FutureSight pe jao"*
   - English: *"go to Promise Ledger"*
5. **Expected result**:
   - Pill caption: `<Module> khol raha hoon`
   - Screen: The corresponding Intelligence Layer row inverts to white background with black text for 600ms, then transitions to full module view.
   - Spoken aloud: *"ChainMind khol raha hoon."*
   - Database change: None.
6. **How to confirm**: Screen changes to target module; back button (*"Peeche jao"*) returns to Home.
7. **Common failure & fix**:
   - Failure: Module name mispronounced.
   - Fix: Say *"home"* or *"peeche jao"* to reset.
8. **Known limitations**: Only supported modules in the system can be navigated to.

---

### 1.13 Voice Language Switch
1. **Name & Purpose**: Instant Dialect & Locale Transition — Switches speech recognition, spoken TTS replies, and UI copy simultaneously.
2. **STATUS**: **Working** (Verified in `shared/router.test.ts` lang.switch tests).
3. **How to reach it**: From any screen.
4. **Exact phrases to say**:
   - Hindi: *"sab kuch Hindi mein karo"*
   - Hinglish: *"switch to English"*
   - English: *"kannada mein bolo"*
5. **Expected result**:
   - Pill caption: `Language: hi-IN`
   - Screen: TopNav language chip changes; hero text and descriptions update.
   - Spoken aloud: *"Bhasha badal di gayi hai."*
   - Database change: None (client session configuration).
6. **How to confirm**: Say a number or date; assistant responds in selected language.
7. **Common failure & fix**:
   - Failure: Unsupported language code.
   - Fix: Supported locales are `hi-IN`, `en-IN`, `kn-IN`, `mr-IN`.
8. **Known limitations**: TTS voice depends on browser/OS installed voice packages.

---

### 1.14 Help Command by Voice
1. **Name & Purpose**: Contextual Command Help — Explains available actions for the active screen.
2. **STATUS**: **Working** (Verified in `shared/router.test.ts` help intent).
3. **How to reach it**: From any screen.
4. **Exact phrases to say**:
   - Hindi: *"kya kar sakte ho?"*
   - Hinglish: *"help chahiye"*
   - English: *"help"*
5. **Expected result**:
   - Pill caption: `Help`
   - Screen: Command hint bar highlights available phrases.
   - Spoken aloud: *"Aap naya order, payment ya kisi bhi module ka naam bol sakte hain."*
   - Database change: None.
6. **How to confirm**: Spoken help guidance plays through speakers.
7. **Common failure & fix**:
   - Failure: Ambient noise cut off.
   - Fix: Speak clearly after starting the voice session.
8. **Known limitations**: Voice hints are screen-dependent.

---

### 1.15 ChainMind (Dependency Delay & Risk Propagation)
1. **Name & Purpose**: Parts Tracking & Risk Impact — Links supply dependencies (parts, materials) to customer promises and marks delays.
2. **STATUS**: **Working** (Verified in `client/modules/ChainMind.tsx` and GET/POST `/api/dependencies`).
3. **How to reach it**: Click "ChainMind" on Home or say *"ChainMind kholiye"*.
4. **Exact phrases to say**:
   - Hindi: *"brake pad nahi aaya"*
   - Hinglish: *"Rahul ki bike ke liye brake pad chahiye"*
   - English: *"brake pad is delayed"*
5. **Expected result**:
   - Pill caption: `Brake pad delay mark karein?`
   - Screen: Red risk alert banner shows affected orders; dependency status flips to `delayed`.
   - Spoken aloud: *"Brake pad delayed mark karein?"*
   - Database change: Updates `dependencies` table `status = 'delayed'`.
6. **How to confirm**: FutureSight risk count on Home increments; red impact card shows WhatsApp alert link for Rahul.
7. **Common failure & fix**:
   - Failure: Dependency name not specified.
   - Fix: Explicitly state the item (e.g. *brake pad*, *chain*, *fabric*).
8. **Known limitations**: Requires dependency item to be linked to customer order.

---

### 1.16 FutureSight (Early Risk Forecasts)
1. **Name & Purpose**: Predictive Delay Prevention — Alerts the shop owner to delivery conflicts early with reasons labeled *"Anumaan"*.
2. **STATUS**: **Working** (Verified in `server/integration.test.ts` test #4).
3. **How to reach it**: Click "FutureSight" on Home or say *"FutureSight kholiye"*.
4. **Exact phrases to say**:
   - Hindi: *"kis order mein risk hai"*
   - Hinglish: *"kaun kaun se kaam ruke hain"*
   - English: *"which orders are at risk"*
5. **Expected result**:
   - Pill caption: `Risk dekh raha hoon...`
   - Screen: Displays ranked cards citing delayed dependencies: *"Anumaan: Rahul ka order risk mein ho sakta hai kyunki Brake pad delayed hai."*
   - Spoken aloud: *"Items at risk show kar raha hoon."*
   - Database change: None (analytical read query).
6. **How to confirm**: Every risk card displays the exact underlying data source used.
7. **Common failure & fix**:
   - Failure: Empty list.
   - Fix: Normal when all dependencies and deliveries are on schedule.
8. **Known limitations**: Never guarantees lateness; strictly uses the term *"Anumaan"*.

---

### 1.17 VisualPromise (Design & Spec Agreement)
1. **Name & Purpose**: Pre-Work Spec Confirmation — Records collar, cut, sleeve, fabric, and finish details before work starts.
2. **STATUS**: **Working** (Verified in `client/modules/VisualPromise.tsx` and router spec rules).
3. **How to reach it**: Click "VisualPromise" on Home or say *"VisualPromise kholo"*.
4. **Exact phrases to say**:
   - Hindi: *"Kurte ka collar round, sleeve full, colour blue"*
   - Hinglish: *"colour maroon kar do"*
   - English: *"spec create collar round sleeve full colour blue"*
5. **Expected result**:
   - Pill caption: `Spec: collar round, sleeve full...`
   - Screen: Spec card generated with revision history and status `draft` / `agreed`.
   - Spoken aloud: *"Kurte ki specification card ban gayi hai."*
   - Database change: Inserts record in `specs` and `spec_revisions` tables.
6. **How to confirm**: Spec card appears on VisualPromise page with current revision number.
7. **Common failure & fix**:
   - Failure: Unrecognized garment attribute.
   - Fix: Use standard tailoring attributes (collar, sleeve, colour, fabric).
8. **Known limitations**: Photo upload is optional and not required for voice agreement.

---

### 1.18 DisputeTwin (Version Conflict & Resolution)
1. **Name & Purpose**: Neutral Account Reconciliation — Presents owner and customer accounts side-by-side with recordings; never decides who is right.
2. **STATUS**: **Working** (Verified in `client/modules/DisputeTwin.tsx` and GET `/api/disputes`).
3. **How to reach it**: Click "DisputeTwin" on Home or say *"Gupta ji ka dispute dikhao"*.
4. **Exact phrases to say**:
   - Hindi: *"Gupta ji ka dispute dikhao"*
   - Hinglish: *"resolution propose karo"*
   - English: *"show dispute for Gupta ji"*
5. **Expected result**:
   - Pill caption: `Dispute dikha raha hoon`
   - Screen: Left panel shows Owner Account (advance 500, balance 2500); Right panel shows Customer Account (advance 1500, balance 1500) with differing fields highlighted.
   - Spoken aloud: *"Dispute show kar raha hoon."*
   - Database change: Clicking "Dispute Band Karo" updates dispute status to `resolved`.
6. **How to confirm**: Seed data contains Sharma ji disputed coat pant; dispute resolves upon confirmation.
7. **Common failure & fix**:
   - Failure: No active disputes.
   - Fix: Customer rejecting a guest link automatically creates an open dispute.
8. **Known limitations**: Zubaan provides transparent side-by-side audit without picking a winner.

---

### 1.19 ServiceDNA (Past Asset Maintenance History)
1. **Name & Purpose**: Vehicle & Asset Repair Ledger — Answers past service history questions for repeat customers.
2. **STATUS**: **Working** (Verified in `client/modules/ServiceDNA.tsx` and GET `/api/service-entries`).
3. **How to reach it**: Click "ServiceDNA" on Home or say *"Rahul ki bike ki history"*.
4. **Exact phrases to say**:
   - Hindi: *"Rahul ki bike ki history"*
   - Hinglish: *"Rahul splendor last kab aayi thi"*
   - English: *"show service history for Rahul"*
5. **Expected result**:
   - Pill caption: `Service history Rahul`
   - Screen: Displays vehicle card: Splendor Plus, date `2026-11-20`, work done *"Chain set badla, engine oil change"*, parts used, cost ₹1,800, next service due `2027-02-20`.
   - Spoken aloud: *"Rahul ki bike ki service history mil gayi."*
   - Database change: None (read query).
6. **How to confirm**: Card appears with complete work notes and past cost.
7. **Common failure & fix**:
   - Failure: Customer has no registered assets.
   - Fix: Query by customer name first.
8. **Known limitations**: Assets currently linked to vehicles/machines.

---

### 1.20 Daily Hisaab (Financial Accounting)
1. **Name & Purpose**: Daily Accounting Summary — Computes collected advances, outstanding receivables, and booked business directly from database records.
2. **STATUS**: **Working** (Verified in `client/modules/DailyHisaab.tsx` and router intent `hisaab`).
3. **How to reach it**: Click "Daily Hisaab" on Home or say *"aaj ka hisaab"*.
4. **Exact phrases to say**:
   - Hindi: *"aaj ka hisaab"*
   - Hinglish: *"daily hisaab dikhao"*
   - English: *"show daily hisaab"*
5. **Expected result**:
   - Pill caption: `Aaj ka hisaab`
   - Screen: 3 prominent cards: Jama Raashi (collected advances), Baaqi Raashi (receivables), and Total Booked.
   - Spoken aloud: *"Aaj ka hisaab compute kar diya hai."*
   - Database change: None (aggregate computation).
6. **How to confirm**: Numbers match the sum of active commitment advances and balances.
7. **Common failure & fix**:
   - Failure: No orders exist.
   - Fix: Values will legitimately display ₹0.
8. **Known limitations**: Does not compute GST or act as a tax invoice per specification.

---

### 1.21 Settings & Instant Demo Reset
1. **Name & Purpose**: Configuration & Seed Restoration — Restores canonical hackathon scenario (Ramesh tailor, Sharma ji, Gupta ji, Rahul Splendor) with valid hash chains.
2. **STATUS**: **Working** (Verified via POST `/api/demo-reset`).
3. **How to reach it**: Click "Settings" in Left Rail or navigate to Settings.
4. **Exact phrases to say**:
   - Hindi: *"settings kholo"*
   - Hinglish: *"demo reset karo"*
   - English: *"open settings"*
5. **Expected result**:
   - Pill caption: `Settings`
   - Screen: Provider config, silence thresholds, and red "Reset Demo Data" button.
   - Spoken aloud: *"Demo data restore kar diya gaya hai."*
   - Database change: Wipes and cleanly repopulates SQLite with seed data.
6. **How to confirm**: Home stats immediately restore to 3 promises, 1 risk, ₹6,500 to collect.
7. **Common failure & fix**:
   - Failure: Accidental reset.
   - Fix: Demo reset is intended for repeatable hackathon demonstrations.
8. **Known limitations**: Erases unseeded scratch orders.

---

### 1.22 Document Picture-in-Picture Floating Pill
1. **Name & Purpose**: Always-on-Top Desktop Widget — Displays session state, live waveform, and stop button in a 320x110 window when switching tabs.
2. **STATUS**: **Working** (Verified in `client/voice/pip.ts` using `window.documentPictureInPicture`).
3. **How to reach it**: Start a voice session, then switch to another browser tab or minimize Chrome.
4. **Exact action**: Switch away from the Zubaan tab while listening is active.
5. **Expected result**:
   - Pill caption: `PiP window opened`
   - Screen: A small 320x110 always-on-top window floats on desktop with red stop button and live transcript text.
   - Spoken aloud: None.
   - Database change: None.
6. **How to confirm**: Floating window stays visible above code editors or other browser windows.
7. **Common failure & fix**:
   - Failure: PiP window blocked by browser.
   - Fix: Requires Google Chrome with Document Picture-in-Picture enabled (Chrome 116+).
8. **Known limitations**: Not supported on Firefox or mobile browsers.

---

## 2. 10-Minute Rapid Test Order

Run these in sequence to test the entire system in under 10 minutes:

1. **0:00 - 1:00 (/voice-test)**: Navigate to `http://localhost:4000/voice-test`. Click "Run Diagnostics". Verify all 8 checks PASS.
2. **1:00 - 2:30 (Wake-up & Order Creation)**: Tap **Shift twice**. Say *"Sharma ji, 2000 ka, 1000 advance, 4 din ke baad pay karna hai"*. Confirm giant numbers in white Action Card. Say *"haan"*.
3. **2:30 - 3:30 (Sending & WhatsApp)**: Notice top-right card with link. Click "WhatsApp mein bhejne ke liye ek tap". Verify prefilled message.
4. **3:30 - 5:00 (Customer Guest Voice Confirmation)**: Open `http://localhost:4000/c/demo-gupta-token` in Incognito. Click "Awaaz se Sunein". Say *"haan"*. Switch back to owner tab; verify Gupta ji flips to *"Dono ne maana"*.
5. **5:00 - 6:00 (Payment & Balance Reduction)**: Tap **Shift twice**. Say *"Sharma ji ne 500 aur diye"*. Say *"haan"*. Verify Sharma ji's balance drops to ₹500.
6. **6:00 - 7:00 (Tamper-Evident History & Verify)**: Open Promise Ledger -> "History & Verify". Verify green banner: *"✓ Valid: Tamper-evident record intact"*.
7. **7:00 - 8:00 (ChainMind & FutureSight Propagation)**: Tap **Shift twice**. Say *"brake pad nahi aaya"*. Confirm delay. Go to FutureSight; verify Rahul's bike is flagged under *"Anumaan"*.
8. **8:00 - 9:00 (ServiceDNA & DisputeTwin)**: Tap **Shift twice**. Say *"Rahul ki bike ki history"*. Verify Splendor service card. Navigate to DisputeTwin; inspect side-by-side reconciliation.
9. **9:00 - 10:00 (Daily Hisaab & Demo Reset)**: Say *"aaj ka hisaab"*. Verify sums. Open Settings -> click "Reset Demo Data" to restore clean state.

---

## 3. Everything Not Working Table (Known Gaps)

| Feature / Area | Status | Reason & Impact |
| :--- | :--- | :--- |
| **Brave / Firefox Browser Speech** | Unsupported | Brave shields and Firefox do not implement the Web Speech API `webkitSpeechRecognition`. App detects this and surfaces a WARN advising Chrome or Edge. |
| **System-wide Global OS Hotkey** | Post-Hackathon Plan | Web browsers cannot register OS-level global hotkeys when the browser is completely closed or unfocused (without Electron/Tauri). Document PiP is used as the web fallback. |
| **Automatic Direct WhatsApp API Sending** | By Design | Per WhatsApp platform rules, automated messaging without Business API templates is prohibited. Zubaan uses prefilled `wa.me/?text=...` links for 1-tap transmission. |
| **Full Offline Voice Provider** | By Design | Sarvam and Wispr Flow APIs require network access. Offline mode uses queued IndexedDB storage and browser Web Speech. |

---

## 4. Real Phone Testing Checklist

Before the finale, run these tests on a real physical Android phone:

1. **HTTPS Connection**: Microphone access on mobile requires HTTPS (use `cloudflared tunnel` or `ngrok http 4000`).
2. **Double Shift on Mobile**: Physical keyboard is absent on phones; verify that tapping the floating Mic Orb starts and stops voice sessions seamlessly.
3. **Android Chrome Duplicate Final Filter**: Verify that speaking Hindi phrases does not stutter or produce duplicate words on mobile Chrome.
4. **WhatsApp App Handoff**: Tap "WhatsApp mein bhejne ke liye ek tap" and verify that the native WhatsApp Android application opens directly.
5. **Guest Link in Mobile Chrome**: Open guest link `/c/:token` on mobile; verify audio summary plays clearly on mobile speaker and captures spoken *"haan"*.
