# Magyar Ruleta v2 — design

Date: 2026-12-08 · Owner: Kevin · Status: waiting for approval

## Why
Kevin (non-native Hungarian learner) records himself reading authentic Hungarian text aloud and
practising nouns, as learning videos for TikTok. The game must run on his iPhone (Safari) and laptop (Edge/Chrome).

## Goals
- One session = setup → reading → 10 noun practices on a roulette → session ends.
- The whole session is recorded: screen + microphone, face shown in the tiny TV.
- Authentic text: original sentences from Hungarian Wikipedia, not rewritten.
- Results kept: reading + score table emailed to Kevin, score saved as a TXT file.

## Non-goals (for now)
- A counter/history of all past sessions (later).
- Typing answers or speech recognition.
- Paid services of any kind.

## Anti-goals (failure even if it "works")
- Sending anything on camera that Kevin did not choose (no API key visible on screen).
- Rewritten/"fake" Hungarian presented as authentic.

## Constraints (tested 2026-12-08, both devices all green)
- Camera, mic, page screen recording, Wikipedia fetch, mailto, TXT download: work on iPhone Safari (https) and laptop Edge (file and https).
- Claude artifacts block camera/mic/screen/fetch → game is a normal HTML file hosted on GitHub Pages:
  https://div3rs3.github.io/magyar-ruleta/
- AI = Gemini API free tier (key tested OK). Google Search grounding is not free → the page fetches Wikipedia itself; Gemini only splits text, translates, writes practices.

## Approaches considered
1. Claude artifact asking Claude directly — rejected: sandbox blocks camera/mic/screen/fetch.
2. Copy-paste prompt to Claude app each session — rejected by Kevin: tedious, visible on camera.
3. Lesson packs prepared in chat — rejected by Kevin: wants to type any topic.
4. **Chosen: standalone HTML on GitHub Pages + Wikipedia + free Gemini key.** Automatic, free, works on both devices.

## Flow (screens)
1. **Start** — button "Start recording". Asks camera + mic (+ screen on supported devices). Tiny TV appears with 🔴 REC.
   If page screen recording fails on a device, show the iPhone Control Center fallback steps.
2. **Setup** — what I want to learn, topic (free text), level (A1/A2/B1) → "Saved". Key box only on first use (stored on device, never shown again).
3. **Loading** — Gemini turns topic into a Hungarian Wikipedia search term → page fetches article → text split into parts
   (≈150 / 100 / 150 words, original sentences). Part number advances each new session on the same topic.
4. **Reading** — Hungarian part (scrolls if long), English translation below, "Source: Wikipedia, [title], CC BY-SA" link. Button "Ready to continue?"
5. **Roulette** — 10 slices = 10 practices; tap centre to spin; lands only on undone slices; done slices turn grey.
6. **Answer** — question + A/B/C; correct → green + confetti; wrong → red + tomatoes, correct one shown. Back to roulette.
7. **End** — after practice 10: recording stops, video file saved, score table shown, buttons "Email me" (reading + score) and "Save TXT".

## Noun practice types by level
- A1: meaning, plural (-k), article (a/az), where? (-ban/-ben)
- A2: + where to / from (-ba/-be, -ból/-ből), object (-t), my/your (-m/-d)
- B1: + -on/-en/-ön, -ra/-re, -ról/-ről, -nál/-nél, -hoz/-hez/-höz, -tól/-től, with (-val/-vel)
All practices use nouns that appear in the part being read.

## Builder's calls (Kevin can correct)
- Reuse the current file's look, roulette, tiny TV, confetti/tomatoes.
- Gemini model chosen automatically from free "flash" models the key can see.
- Score TXT columns: date, topic, level, part, practice type, noun, your answer, correct answer, ✓/✗, total.
- If Gemini fails (limit reached), show a clear message and a "Try again" button.

## Update 2026-12-08 01:30 — lessons mode (no API)
- Gemini key kept failing → Kevin chose no API. Ready-made lessons in `lessons.js`, written in chat.
- Themes: everyday topics chosen by Kevin.
- Texts: original Hungarian Wikipedia sentences (CC BY-SA), ≤45 words; 10 A1 noun practices with explanations.
- Setup: 🎲 Random lesson (prefers unplayed, then lowest best score) or pick from list.
- Learning log: every session saved on the device (`mr_history`); "My progress" screen; TXT export with nouns to review.

## Update 2026-12-08 02:15 — v3 Phase 1: topic games + spaced repetition
- Home: streak, points, words mastered; "Review today"; topics with progress bars; readings; tools.
- Topic "Személyi adatok · Personal data": 3 chunks × 8 words (own selection), each word with emoji picture and plural/object/possessive forms.
- Chunk path: 1 Meet (picture + device Hungarian voice) → 2 Match pairs → 3 Roulette (meaning / in Hungarian / listen) → 4 Word forms.
- Spaced repetition: Leitner boxes 1–5, gaps 1/2/4/8/16 days; mastered = box 4+.
- Log: every answer in `mr_log`; Export CSV (all devices); laptop Edge/Chrome can link ONE csv file that is updated after each activity.
- Recording is optional (● Record video).
- Next phases: sentence builder, reading with tap-to-gloss, mastery check; more topics.

## Update 2026-12-08 02:40 — Phase 2
- Step 5 in each part: sentence builder (tap words into order, hear the sentence).
- Topic reading: authentic Wikipedia text; tap any word for its meaning (glossed, spoken); English translation hidden behind a toggle; 3 comprehension questions.
- Mastery check: unlocks when every word of the topic has been learned; 12 mixed questions; 80% = topic badge 🏆.
- Repository history reset to one clean commit (Kevin's request).
