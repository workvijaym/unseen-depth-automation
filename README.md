# Unseen Depth Automation (`@UnseenDepth`)

Local Windows automation scripts for **Unseen Depth Studio (`UDS` v6.3.0)**—kept here on GitHub as the single source of truth so the Gemini `uds` skill remains pure Markdown (`.md`) without triggering executable-script blocks.

---

## Repository Structure

| Path | Stage | Role |
| :--- | :--- | :--- |
| `stage5a/chatgpt_worker_v16_2.js` | **Stage 5A-1** | DOM-locked parallel Brave/Playwright CDP script for extracting 16:9 Full HD PNG panels from 3×3 storyboard contact sheets (`Sheet1`–`Sheet7`). |
| `stage5c/UnseenDepth_AutoEdit_Setup.bat` | **Stage 5C** | All-in-one standalone Windows installer and episode workspace generator (embeds UTF-8 PowerShell payload extraction). |
| `stage5c/_engine/resolve_timeline_engine.js` | **Stage 5C** | Shared 3-mode Node.js engine that builds DaVinci Resolve `.fcpxml` 1.9 timelines with **zero Python, zero Whisper, and zero ffmpeg**. |

---

## Stage 5C Quick Start (EP04+ Rough-Cut Auto-Edit)

### Prerequisites (One-Time PC Setup)
1. Install **Node.js LTS** (v20+ / v24+).
2. Install **DaVinci Resolve**.
   - Python, `faster-whisper`, and `ffmpeg` are not required.

### Per-Episode Workflow
1. Place `UnseenDepth_AutoEdit_Setup.bat` inside your master `UNSEEN_DEPTH_AUTO_EDIT\` folder and double-click it.
2. Enter the Episode ID (e.g., `EP04`, `EP05`, `06`). It creates:
   - `_engine\resolve_timeline_engine.js`, `README_MINDMAP.txt`, and `RUN_COMMAND.txt` *(created once and shared across all episodes—never duplicated per episode)*
   - `<EP>_AUTO_EDIT\RUN_BUILD.bat`, starter `editorial_blueprint.md`, and `<EP>_FINAL_FRAMES\Sheet1`–`Sheet7\`
3. Drop your episode assets into `<EP>_AUTO_EDIT\`:
   - `<EP>_MASTER_VO.mp3` — Final voiceover audio (`A1`)
   - `<EP>_FINAL_FRAMES\Sheet1..Sheet7\*.png` — Extracted Stage 5A frames
   - `editorial_blueprint.md` — Real 4-column table (`Image File | Timecode | Verbatim Spoken Script Line | Scene / Visual Action`) with `<!-- TEMPLATE_PLACEHOLDER -->` removed
   - `<EP>_MASTER_VO.srt` *(optional, recommended)* — TurboScribe export set to **1 word per cue**
4. Double-click `<EP>_AUTO_EDIT\RUN_BUILD.bat`, verify the green `[DETECTED]` pre-flight checks, and generate `<EP>_ROUGH_CUT_AUTO.fcpxml`.
   - Manual CMD fallback: `node "..\_engine\resolve_timeline_engine.js"`
5. Open **DaVinci Resolve** → create a **clean project or isolated bin** → `File → Import → Timeline...` → select `<EP>_ROUGH_CUT_AUTO.fcpxml`.

---

## 3-Mode Engine Behavior (`resolve_timeline_engine.js`)

| Priority | Inputs Present | Behavior |
| :--- | :--- | :--- |
| **Mode 1 (Best)** | Filled `editorial_blueprint.md` + 1-word `.srt` | Snaps Column 3 spoken lines (Devanagari + Hinglish/English parens) to exact SRT word timestamps using Unicode normalization, Devanagari phonetic folding, and Levenshtein `<= 1` fallback. Interpolates smoothly if any single cue misses. |
| **Mode 2** | Filled `editorial_blueprint.md` only | Uses Column 2 timecodes (`MM:SS.ms-MM:SS.ms`) directly. |
| **Mode 3** | `.srt` only (missing/template blueprint) | Prints a `[WARN]` and divides total SRT duration evenly across frames as a rough placeholder only. |

## Locked FCPXML 1.9 Output Spec
- **Format:** `1920x1080`, `30fps` (`FFVideoFormat1080p30`, `frameDuration="1/30s"`)
- **Still Images:** `duration="3600s"` on every PNG `<asset>` (prevents Resolve from dropping `0s` stills)
- **Timeline Cuts:** Sequential `<asset-clip>` elements on `<spine>` (`runningOffsetF += durF`, minimum `15` frames per clip)
- **Audio:** `<EP>_MASTER_VO.mp3` attached to the first `<asset-clip>` on `lane="-1"` at `offset="0s"` (`A1`)
- **Outro:** Appends `+4.0s` hold for `END_CARD.png`

---

## Notes & Gotchas
- **Clean Resolve Project/Bin:** Import `.fcpxml` into a clean project or isolated bin so frames like `S01A.png` do not auto-link to existing `.mp4` clips with the same base name.
- **No Raw Scripts in Gemini Skills:** Update scripts directly in this repository; keep only pure `.md` documentation and links inside `uds/05_AUTOMATION/`.
