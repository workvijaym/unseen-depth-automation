# Unseen Depth Automation (`@UnseenDepth`)

Two-folder local Windows automation repository for **Unseen Depth Studio (`UDS` v6.3.0)** — containing only the executable scripts and setup docs for **Stage 5A (Sheet / Frame Expansion)** and **Stage 5C (Auto-Edit to DaVinci Resolve)**.

> The full `uds` skill (`SKILL.md`, scripts, visual bibles, topic bank, memory vault) stays separately in Gemini Skills as pure Markdown.

---

## Repository Structure (2 Folders)

```text
unseen-depth-automation/
├── README.md                                 # This overview & quick-start guide
├── .gitignore                                # Ignores heavy episode media & local outputs
│
├── 01_SHEET_EXPANSION/                       # Stage 5A-1: 3×3 Storyboard Frame Extractor
│   ├── chatgpt_worker_v16_2.js               # Brave (CDP port 9222) + Playwright extractor
│   └── STAGE_5A1_CHATGPT_IMAGE_AUTOMATION.md # PC setup, usage & v1–v16.2 debugging notes
│
└── 02_AUTO_EDIT/                             # Stage 5C: DaVinci Resolve FCPXML 1.9 Builder
    ├── UnseenDepth_AutoEdit_Setup.bat        # All-in-one standalone installer (generates _engine + episode folder)
    ├── STAGE_5C_AUTO_EDIT_SETUP.md           # Full SOP, 3-Mode engine spec, FCPXML lock & fixes
    └── _engine/
        └── resolve_timeline_engine.js        # Shared 3-mode Node.js engine (zero Python / Whisper / ffmpeg)
```

---

## Quick Start

### Folder 1: `01_SHEET_EXPANSION/` (Stage 5A-1)
- Extracts 16:9 Full HD PNG frames from 3×3 storyboard contact sheets (`Sheet1`–`Sheet7`) using Brave remote debugging (CDP port 9222) and Playwright.
- See `01_SHEET_EXPANSION/STAGE_5A1_CHATGPT_IMAGE_AUTOMATION.md` for launch commands and troubleshooting.

### Folder 2: `02_AUTO_EDIT/` (Stage 5C)
- **One-time PC setup:** Install **Node.js LTS** and **DaVinci Resolve** (no Python, Whisper, or ffmpeg needed).
- **All-in-one installer:** Place `UnseenDepth_AutoEdit_Setup.bat` inside your local `UNSEEN_DEPTH_AUTO_EDIT\` folder and double-click it. Enter your Episode ID (e.g., `EP04`, `EP05`, `06`).
- It automatically creates:
  - `_engine\resolve_timeline_engine.js` (plus `README_MINDMAP.txt` and `RUN_COMMAND.txt`) — created once and shared across all episodes
  - `<EP>_AUTO_EDIT\RUN_BUILD.bat`, starter `editorial_blueprint.md`, and `<EP>_FINAL_FRAMES\Sheet1..Sheet7\`
- Drop `<EP>_MASTER_VO.mp3`, filled 4-column `editorial_blueprint.md` (with `<!-- TEMPLATE_PLACEHOLDER -->` removed), optional 1-word TurboScribe `.srt`, and `Sheet1..Sheet7\*.png` into `<EP>_AUTO_EDIT\`.
- Double-click `RUN_BUILD.bat` to run the colored pre-flight check and generate `<EP>_ROUGH_CUT_AUTO.fcpxml`, then import it into a **clean DaVinci Resolve project or isolated bin** (`File → Import → Timeline...`).
