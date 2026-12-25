---
name: STAGE_5C_AUTO_EDIT_SETUP
description: Complete Unseen Depth Studio Stage 5C automated DaVinci Resolve rough-cut editing system — standalone UnseenDepth_AutoEdit_Setup.bat, centralized _engine/resolve_timeline_engine.js, 3-mode editorial_blueprint.md + SRT auto-check, full troubleshooting history, and EP04+ SOP.
---

# STAGE 5C: Automated DaVinci Resolve Rough-Cut Pipeline (Unseen Depth)

This document is the **complete, locked reference** for **Unseen Depth Studio (`@UnseenDepth`)** Stage 5C — turning storyboard PNGs + master voiceover audio into a ready-to-edit **DaVinci Resolve `.fcpxml` 1.9 timeline** with **zero Python, zero Whisper, and zero ffmpeg**.

---

## 1. Visual Architecture & Zero-Duplication Mind Map

```text
UNSEEN_DEPTH_AUTO_EDIT/                  [Keep this ONE master folder forever]
  |
  |-- STEP 0: ONE-TIME PC SETUP (New Laptop / New PC only)
  |     |-- 1. Install Node.js LTS       [Runs _engine/resolve_timeline_engine.js]
  |     |-- 2. Install DaVinci Resolve   [Imports the generated .fcpxml timeline]
  |     +-- (NO Python / NO Whisper / NO ffmpeg required)
  |
  |-- UnseenDepth_AutoEdit_Setup.bat     [ALL-IN-ONE standalone installer & generator]
  |
  |-- _engine/                           [PERMANENT SHARED ENGINE - created once]
  |     |-- resolve_timeline_engine.js   [3-Mode Word-Sync + Editorial Blueprint engine]
  |     |-- README_MINDMAP.txt           [Visual directory mind map]
  |     +-- RUN_COMMAND.txt              [Manual CMD fallback command]
  |
  +-- EP04_AUTO_EDIT/                    [EPISODE WORKSPACE - auto-created per episode]
        |-- RUN_BUILD.bat                [Double-click for colored pre-flight check + build]
        |-- EP04_MASTER_VO.mp3           [REQUIRED: ElevenLabs voiceover audio]
        |-- editorial_blueprint.md       [REQUIRED for real cuts: 4-col downloadable .md]
        |-- EP04_MASTER_VO.srt           [OPTIONAL: TurboScribe 1-word-per-cue SRT]
        |-- EP04_ROUGH_CUT_AUTO.fcpxml   [AUTO-GENERATED after RUN_BUILD.bat succeeds]
        +-- EP04_FINAL_FRAMES/           [REQUIRED: Extracted PNGs from Stage 5A]
              |-- Sheet1/                [S01A.png ... S05A.png]
              |-- Sheet2/                [...]
              +-- Sheet7/                [... END_CARD.png]
```

**Why this separation exists:**
- `_engine/resolve_timeline_engine.js` lives in **one place only** — never duplicated inside episode folders.
- `RUN_BUILD.bat` lives **inside each episode folder** so it already knows which episode to build via `process.cwd()`, pointing up to `..\_engine\resolve_timeline_engine.js`.
- `UnseenDepth_AutoEdit_Setup.bat` is a **single self-contained file** (stores all payloads below `exit /b 0` using `:: ===PAYLOAD:...===` markers extracted cleanly via PowerShell UTF-8 so spaces, quotes, `<`, `>`, `&`, and `|` never break Windows CMD).

---

## 2. Step-by-Step Guide (New PC or New Episode)

### Step 0 — One-Time Setup (New Laptop / New PC)
1. Install **Node.js LTS** (v20+ / v24+).
2. Install **DaVinci Resolve**.
   - Nothing else is required (Python, `faster-whisper`, and `ffmpeg` were permanently retired from Stage 5C).

### Step 1 — Create the New Episode Workspace
1. Place **`UnseenDepth_AutoEdit_Setup.bat`** inside your master folder.
2. Double-click it and enter the Episode ID (supports `EP04`, `EP05`, `06`, `EP40`, etc.).
3. The script automatically creates:
   - `_engine\resolve_timeline_engine.js`
   - `_engine\README_MINDMAP.txt`
   - `_engine\RUN_COMMAND.txt`
   - `<EP>_AUTO_EDIT\RUN_BUILD.bat`
   - `<EP>_AUTO_EDIT\editorial_blueprint.md` (starter template with `<!-- TEMPLATE_PLACEHOLDER -->`)
   - `<EP>_AUTO_EDIT\<EP>_FINAL_FRAMES\Sheet1` through `Sheet7`

### Step 2 — Drop Your Episode Files
Inside `<EP>_AUTO_EDIT\`:
1. **`<EP>_MASTER_VO.mp3`** — Final ElevenLabs voiceover (required so Resolve places it on `A1`).
2. **`<EP>_FINAL_FRAMES\Sheet1..Sheet7\*.png`** — All extracted storyboard frames from Stage 5A.
3. **`editorial_blueprint.md`** — Replace the starter template with the real **4-column downloadable `.md` table** (`Image File | Timecode | Verbatim Spoken Script Line | Scene / Visual Action`) and remove `<!-- TEMPLATE_PLACEHOLDER -->`.
4. **`<EP>_MASTER_VO.srt`** *(Optional, recommended for exact millisecond sync)* — Export from TurboScribe set to **1 word per cue**.

### Step 3 — Run the Colored Pre-Flight Check & Build
1. Double-click **`<EP>_AUTO_EDIT\RUN_BUILD.bat`**.
2. Review the colored status lines:
   - **Green `[DETECTED]`:** Voiceover `.mp3`, filled `editorial_blueprint.md`, `.srt`, PNG frame count, and `_engine\resolve_timeline_engine.js`.
   - **Yellow `[TEMPLATE]` / Warning:** `editorial_blueprint.md` still contains `<!-- TEMPLATE_PLACEHOLDER -->`.
   - **Red `[MISSING]`:** Missing required asset (prints exact folder path, stops safely without crashing).
3. *(Manual CMD fallback if ever needed):*
   ```cmd
   node "..\_engine\resolve_timeline_engine.js"
   ```
4. Output generated: **`<EP>_ROUGH_CUT_AUTO.fcpxml`**.

### Step 4 — Import Into DaVinci Resolve
1. Open **DaVinci Resolve** -> switch to the **Edit** page.
2. Go to **`File -> Import -> Timeline...`** (or `Ctrl + Shift + I`).
3. Select **`<EP>_ROUGH_CUT_AUTO.fcpxml`** and leave **"Automatically import source clips into media pool"** checked.
4. Confirm:
   - **Track `A1`:** `<EP>_MASTER_VO.mp3` starting at `00:00:00:00`.
   - **Track `V1`:** All frames placed sequentially back-to-back from `00:00:00:00` to end card (+4.0s outro hold).
5. *(Editor handoff safety):* Duplicate the timeline and lock every track except `V1` before letting someone adjust visuals.

---

## 3. The 3-Mode Auto-Check Engine (`resolve_timeline_engine.js`)

| Priority | Condition | Engine Behavior |
| :--- | :--- | :--- |
| **Mode 1 (Best)** | Filled `editorial_blueprint.md` + word-by-word `.srt` | Reads **Column 3** (`Verbatim Spoken Script Line`: Devanagari Hindi + Hinglish/English parens) and snaps every scene cut to the exact SRT word timestamp using Unicode-safe normalization, nukta/chandrabindu stripping, Devanagari phonetic folding (`ख->क`, `घ->ग`, `छ->च`, `झ->ज`, `ठ->ट`, `ढ->ड`, `थ->त`, `ध->द`, `फ->प`, `भ->ब`, `श/ष->स`, `ण->न`, `ड->र`), and Levenshtein distance <= 1 fallback. Logs `[MATCH]` / `[FALLBACK]` / `[OUTRO]` per scene. Interpolates smoothly if any single cue misses. |
| **Mode 2 (Zero-SRT Fallback)** | Filled `editorial_blueprint.md` only (no `.srt`) | Uses **Column 2** exact timecodes (`MM:SS.ms-MM:SS.ms`) directly. Zero TurboScribe dependency. |
| **Mode 3 (Placeholder Only)** | `.srt` only (no filled `editorial_blueprint.md`) | Prints a loud `[WARN]` that no script rows exist, then divides total SRT duration evenly across frames as a rough placeholder only. |

---

## 4. FCPXML 1.9 Technical Specification (Locked)

- **Canvas / Frame Rate:** `1920x1080`, `30fps` (`FFVideoFormat1080p30`, `frameDuration="1/30s"`).
- **Still Image Assets:** Every PNG `<asset>` **must** declare `duration="3600s"` (never `0s` — Resolve ignores `0s` stills on import).
- **Spine Structure:** Use `<asset-clip>` directly on `<spine>` with strictly sequential offset accumulation (`runningOffsetF += durF`, minimum `15` frames per clip) so zero gaps, overlaps, or skipped frames occur.
- **Audio Track Placement:** Attach `<EP>_MASTER_VO.mp3` inside the **first** `<asset-clip>` on `lane="-1"` at `offset="0s"` so Resolve places it cleanly on Track `A1`.
- **Outro Hold:** Automatically appends **`+4.0s`** after the end of voiceover for `END_CARD.png`.

---

## 5. Debugging History & Pitfalls (Do Not Repeat)

1. **Local Whisper `small` vs. TurboScribe SRT:** Local Whisper `small` produced accurate timestamps but misspelled Hinglish (`सेकिन`, `चान`, `आर्टेफिशल हाद`). TurboScribe 1-word `.srt` mixes clean English words with readable Hindi. Always keep **1 word per cue** so rapid 2–3 word cuts stay exact.
2. **Hardcoded Anchors Retired:** Never hardcode episode-specific anchor words inside `resolve_timeline_engine.js`. Always keep anchors in `editorial_blueprint.md` Column 3.
3. **Why Flat ~2.3s Cuts Happened in Testing:** When `editorial_blueprint.md` still had `<!-- TEMPLATE_PLACEHOLDER -->`, the engine fell into Mode 3 and split `147.2s / 63 ~= 2.34s` evenly. Always remove the placeholder line and verify `[DETECTED] editorial_blueprint.md (filled 4-column table)`.
4. **CMD Batch Crash Fix:** Never put unescaped `(` or `)` inside `if (...)` blocks in `.bat` files — it breaks the block and flashes CMD closed before `pause`. Use PowerShell `[IO.File]::WriteAllText` with `:: ===PAYLOAD:...===` markers or `goto` labels.
5. **Resolve Media Cross-Link Quirk:** If a frame named `S01A.png` or `S01B.png` shares a base name with an existing `.mp4` clip inside the same DaVinci Resolve project, Resolve may auto-link the `.mp4` onto `V1`. Import `.fcpxml` timelines into a **clean project** or **isolated bin**.
6. **PowerShell Path Spaces:** Pass paths into PowerShell via environment variables (`$env:SETUP_FILE`, `$env:BASE_DIR`, `$env:EP_ID`) so folder names containing spaces (e.g., `New folder`) never break extraction.
7. **FCPXML `0s` Still Bug:** Never use `duration="0s"` on PNG `<asset>` tags or bare `<video>` tags after a `<gap>` in FCPXML 1.9 — DaVinci Resolve drops them and leaves `V1` empty. Always use `duration="3600s"` with `<asset-clip>`.

---

## 6. Planned Next Upgrade (Transitions & Smooth Zooms)

- **Transitions:** Add non-repetitive transition pacing (e.g., hook burst -> 30s/50s breathing gaps -> occasional clusters) using `<transition>` tags once a sample DaVinci Resolve `.fcpxml` export is supplied with the user's preferred transitions and durations.
- **2% Keyframe Zooms:** Add subtle `1.00 -> 1.02` `<adjust-transform>` scale keyframes every 3–4 frames gap (verify linear vs. Bezier behavior in the sample Resolve `.fcpxml` export first).
