# Unseen Depth Studio (`@UnseenDepth`) — Full Workflow & Automation

Complete production system, documentation mirror, and local Windows automation suite for **Unseen Depth | हिंदी (`@UnseenDepth.Official`)**.

- **Gemini Skill (`skill/`):** Pure Markdown (`.md`) documentation and production bibles (safe for Gemini Chat—no executable scripts).
- **Local Scripts (`automation/`):** Source of truth for runnable `.js` and `.bat` tools used on Windows (linked from `skill/05_AUTOMATION/AUTOMATION_FILE_INDEX.md`).

---

## End-to-End Studio Mind Map (Idea -> Sheet -> Expand -> Auto-Edit -> Publish)

```text
UNSEEN DEPTH STUDIO (Full Living Pipeline)
│
├── [STAGE 1] IDEA & TITLE FUNNEL
│   ├── Contradiction-embedded topic selection (Verified Topic Bank)
│   ├── Plain school-level English packaging titles
│   └── GATE 1: Topic + Title Lock
│
├── [STAGE 2] SCRIPT & MASTER VOICEOVER
│   ├── Native spoken Hinglish script (3-Angle Arena -> 5-Viewer Panel -> Hybrid Fusion)
│   ├── ElevenLabs narration ("Augustin - Narration, Relaxing")
│   ├── Output: <EP>_MASTER_VO.mp3
│   └── GATE 2: Final Audio Lock
│
├── [STAGE 3] AUDIO-LOCKED SCREENPLAY & EDITORIAL BLUEPRINT
│   ├── Optional TurboScribe export -> <EP>_MASTER_VO.srt (1 word per cue)
│   ├── Single 4-column table: editorial_blueprint.md
│   │   (Image File | Timecode | Verbatim Spoken Script Line | Scene / Visual Action)
│   └── GATE 3: Blueprint Lock (Drives BOTH Stage 4/5A & Stage 5C)
│
├── [STAGE 4] 3×3 IMAGE SHEET CREATION
│   ├── 3×3 Environment Master Sheet + 5-Shot Episode Validation
│   ├── Generate 3×3 Storyboard Contact Sheets (Sheet1.png .. Sheet7.png)
│   │   (7 sheets × 9 panels = ~63 frames matching editorial_blueprint.md)
│   ├── Mark each approved sheet LOCKED in 04_EDITORIAL_NOTE_TIMELINE.md
│   └── GATE 4: All Sheets Approved
│
├── [STAGE 5A] AUTO-EXPAND & SAVE FRAMES (Local Windows Automation)
│   ├── Script: automation/stage5a_auto_expand/chatgpt_worker_v16_2.js
│   ├── Engine: Brave remote-debugging (CDP) + Playwright
│   ├── Action: Expands each panel from 3×3 Sheet1..Sheet7 into 16:9 Full HD PNGs
│   ├── Saved To: UNSEEN_DEPTH_AUTO_EDIT/<EP>_AUTO_EDIT/<EP>_FINAL_FRAMES/
│   │             ├── Sheet1/ (S01A.png ... S05A.png)
│   │             ├── Sheet2/ ... Sheet6/
│   │             └── Sheet7/ (... END_CARD.png)
│   ├── Stage 5A-2: Selective 2.5D Living-Card I2V (Omni Flash 1.2, 720p, 4.0s)
│   └── Stage 5A-3: 16:9 Packaging Thumbnail (1280×720)
│
├── [STAGE 5B] LONG-FORM SEO & EDITORIAL PACK
│   └── Clean .md pack (YouTube Long-Form + Facebook Video, chapters, sources, tags,
│       and full 4-column editorial_blueprint.md without <!-- TEMPLATE_PLACEHOLDER -->)
│
├── [STAGE 5C] AUTO-EDIT -> DAVINCI RESOLVE TIMELINE (Local Windows Automation)
│   ├── One-Time PC Setup: Install Node.js LTS + DaVinci Resolve
│   │   (Zero Python / Zero Whisper / Zero ffmpeg)
│   ├── Installer: automation/stage5c_auto_edit/UnseenDepth_AutoEdit_Setup.bat
│   ├── Shared Engine: automation/stage5c_auto_edit/_engine/resolve_timeline_engine.js
│   │   (Created ONCE in _engine/ — never duplicated per episode)
│   │
│   ├── Per-Episode Workspace: <EP>_AUTO_EDIT/
│   │   ├── RUN_BUILD.bat                  (Double-click: colored pre-flight check + build)
│   │   ├── <EP>_MASTER_VO.mp3             (Required: A1 voiceover)
│   │   ├── editorial_blueprint.md         (Required: filled 4-column table)
│   │   ├── <EP>_MASTER_VO.srt             (Optional: 1-word TurboScribe SRT for exact snap)
│   │   ├── <EP>_FINAL_FRAMES/Sheet1..7/   (Required: PNGs from Stage 5A)
│   │   └── <EP>_ROUGH_CUT_AUTO.fcpxml     (Auto-generated output)
│   │
│   ├── 3-Mode Auto-Check Matching:
│   │   ├── Mode 1 (Best): editorial_blueprint.md + 1-word .srt -> phonetic word snap
│   │   ├── Mode 2 (Fallback): editorial_blueprint.md only -> Column 2 timecodes
│   │   └── Mode 3 (Placeholder): .srt only -> loud [WARN] + even split
│   │
│   ├── DaVinci Resolve Import:
│   │   ├── Open CLEAN project or isolated bin (avoids .mp4/.png name cross-links)
│   │   ├── File -> Import -> Timeline... -> <EP>_ROUGH_CUT_AUTO.fcpxml
│   │   ├── Track V1: Sequential <asset-clip> PNGs (duration="3600s", min 15 frames)
│   │   ├── Track A1: <EP>_MASTER_VO.mp3 from 00:00:00:00
│   │   └── Outro: +4.0s hold on END_CARD.png
│   └── GATE 5: Master 16:9 Edit & Export
│
└── [STAGE 6] POST-EDIT 9:16 SHORTS & REELS (After 16:9 Master Export Only)
    ├── Turn 6A: Visual prompts (3-Color Cover + Clean-Plate background)
    ├── Turn 6B: Short-form SEO pack (zero chapters, zero sources)
    └── GATE 6: Publish Shorts & Reels
