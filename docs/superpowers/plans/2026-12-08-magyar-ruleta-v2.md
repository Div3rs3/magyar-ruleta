# Magyar Ruleta v2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A browser game (iPhone Safari + laptop Edge/Chrome) that records a Hungarian reading session and 10 roulette noun practices built from an authentic Hungarian Wikipedia text.

**Architecture:** Static site on GitHub Pages. `lib.js` holds pure logic (tested in Node). `services.js` holds network + device code (Wikipedia, Gemini, recorder). `index.html` holds look and screen flow, reusing the original file's style, roulette, tiny TV and effects.

**Tech Stack:** Plain HTML/CSS/JS (no build step), MediaDevices + MediaRecorder, Wikipedia Action API (`origin=*`), Gemini API `generateContent` (free key), Node's built-in `node --test` for tests.

**Spec:** `docs/superpowers/specs/2026-12-08-magyar-ruleta-design.md`

## Global Constraints

- Hosted at https://div3rs3.github.io/magyar-ruleta/ ; `index.html` is the game, `device-test.html` stays.
- No paid services; no libraries from outside except Google Fonts already used.
- Reading text = original Wikipedia sentences, never rewritten; parts ≈150 / 100 / 150 words, cut at sentence ends.
- Exactly 10 practices per session; each has a question, 3 options (A/B/C), exactly one correct, and a noun that appears in the part.
- Practice types by level — A1: meaning, plural (-k), article (a/az), where? (-ban/-ben); A2 adds -ba/-be, -ból/-ből, object -t, my/your -m/-d; B1 adds -on/-en/-ön, -ra/-re, -ról/-ről, -nál/-nél, -hoz/-hez/-höz, -tól/-től, -val/-vel.
- Gemini key stored only in `localStorage` key `mr_gemini_key`; never rendered after saving.
- Source line under the text: `Source: Wikipedia — <title> (CC BY-SA)` linking to the article.

## Review Focus

1. Gemini returns broken JSON or ≠10 practices → retry once, then a clear "Try again" message (test in Task 1: `validatePractices`).
2. Article shorter than the requested part → use what exists; if a part would be empty, start the next article from search results (test in Task 1: `splitIntoParts`).
3. Topic with no Wikipedia hit → message "No Hungarian article found for this topic, try another word" (test in Task 2 with mocked fetch).
4. Gemini 429 / quota → message naming the daily free limit, keep the session (test in Task 2).
5. Permission refused or screen recording unsupported → game still runs; tiny TV shows the reason and the iPhone Control Center steps (manual check in Task 4).

---

### Task 1: Pure logic (`lib.js`)

**Files:** Create `lib.js`, `tests/lib.test.js`

**Interfaces — Produces (global `MR` object in browser, `module.exports` in Node):**
- `splitIntoParts(text: string, sizes = [150,100,150]): string[]` — sentence-boundary cuts, each part ≥ 1 sentence.
- `nextPart(progress: {title, part} | null, partsCount: number): number` — 0-based index of the part to read; returns -1 when all parts are used.
- `pickSlice(done: boolean[], rand = Math.random): number` — index of a random not-done slice; -1 when all done.
- `validatePractices(list: any, partText: string): {ok: boolean, error?: string}`
- `chooseModel(names: string[]): string|null` — prefer names containing `flash` but not `pro`/`image`/`tts`; newest by version number.
- `scoreTxt(session): string` and `emailBody(session): string` — session = `{date, topic, level, title, url, part, text, translation, results:[{type, noun, question, given, correct, ok}]}`.

- [ ] Step 1: Write tests: split of a 420-word, 30-sentence text gives 3 parts with word counts within ±25 of 150/100/150 and no part ending mid-sentence; 60-word text gives 1 part; `pickSlice` never returns a done index and returns -1 for all-done; `validatePractices` rejects 9 items, an item with 2 options, an item with 0 or 2 correct, and a noun absent from the part; `chooseModel(['gemini-2.5-pro','gemini-2.5-flash','gemini-3.8-flash','gemini-3.8-flash-image'])` → `'gemini-3.8-flash'`; `scoreTxt` contains a header line `date\ttopic\tlevel\tpart\ttype\tnoun\tgiven\tcorrect\tresult` and `Total: 7/10` for 7 ok.
- [ ] Step 2: `node --test tests/` → FAIL (lib.js missing).
- [ ] Step 3: Implement `lib.js` (UMD-style: attach to `window.MR` or `module.exports`).
- [ ] Step 4: `node --test tests/` → all PASS.
- [ ] Step 5: Commit `feat: pure game logic with tests`.

### Task 2: Services (`services.js`)

**Files:** Create `services.js`, `tests/services.test.js`

**Interfaces — Consumes:** `MR.validatePractices`, `MR.chooseModel`. **Produces** (`window.MRS`):
- `geminiModel(key): Promise<string>` — lists models, uses `chooseModel`, caches in `localStorage.mr_model`.
- `gemini(key, prompt, {json:true}): Promise<any>` — `generateContent` with `responseMimeType: application/json`; throws `Error('QUOTA')` on 429, `Error('KEY')` on 400/403.
- `searchTerm(key, topic, level): Promise<string>` — Gemini returns `{term}`: a Hungarian Wikipedia search phrase.
- `fetchArticle(term): Promise<{title, url, text}>` — `generator=search&gsrlimit=3&prop=extracts&explaintext=1` on hu.wikipedia.org with `origin=*`; picks the longest result ≥ 60 words; throws `Error('NOTFOUND')`.
- `makePractices(key, part, level): Promise<{translation, practices}>` — one Gemini call; prompt lists the level's practice types from Global Constraints, requires JSON `{translation, practices:[{type, noun, question, options:[3], answer:0-2}]}` in English UI language with Hungarian forms; validates with `validatePractices`, retries once.

- [ ] Step 1: Tests with a stub `fetch`: 429 → `QUOTA`; empty search → `NOTFOUND`; invalid practices then valid → resolves after one retry; invalid twice → rejects `BADJSON`.
- [ ] Step 2: Run → FAIL. Step 3: Implement. Step 4: Run → PASS.
- [ ] Step 5: Live check from the sandbox is not possible (no key, network allowlist): note it for Task 4. Commit `feat: wikipedia + gemini services`.

### Task 3: Recorder (`services.js`, same file)

**Interfaces — Produces:** `MRS.startRecording(videoEl): Promise<{mode:'page'|'camera-only', reason?}>`, `MRS.stopRecording(filenameBase): Promise<void>` (downloads `.webm`/`.mp4` by the recorder's mimeType).
- Camera+mic via `getUserMedia({video:{facingMode:'user'}, audio:true})`, camera shown muted in tiny TV.
- Screen via `getDisplayMedia({video:true})` when present; record screen video + mic audio together. If absent or refused → `camera-only` (no file; iPhone Control Center steps shown).
- [ ] Step 1: Implement; Step 2: verify by hand on laptop with `device-test`-style button in index (Task 4). Commit `feat: session recorder`.

### Task 4: Screens and flow (`index.html`)

**Files:** Replace `index.html` (keep `device-test.html`).
**Consumes:** everything from Tasks 1–3.

Screens exactly as spec "Flow (screens)" 1–7. Reuse from the original upload: colours/fonts, `.hungary-bar`, roulette drawing + easing, tiny TV, `.answer-btn` states, confetti and tomato effects. Roulette: 10 slices labelled with practice type short names; done slices drawn grey; spin result forced to `pickSlice(done)`. Progress per topic+level saved in `localStorage.mr_progress` (`{"<topic>|<level>": {title, url, part}}`). End screen: score table, "Email me" (`mailto:` with `emailBody`, address saved in `localStorage.mr_email`, address also shown as text), "Save TXT" (`scoreTxt`), "New session".

- [ ] Step 1: Build page; open locally in headless Chromium (Playwright) with stubbed `MRS` returning a fixed article + 10 practices; script plays a full session; assert end screen shows `Total:` and 10 grey slices; screenshot at 390×844 and 1280×800 and inspect.
- [ ] Step 2: Commit + push `feat: Magyar Ruleta v2 game`.
- [ ] Step 3: Kevin's real test — laptop then iPhone, with his key: one full session; reports which steps worked. Fix, push, repeat.
