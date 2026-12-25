# Stage 5A-1 — ChatGPT Image Generation & Storyboard Extraction Automation (`chatgpt_worker_v16_2.js`)

Complete brand-new PC setup guide, architecture, operational workflow, and full historical debugging memory (`v1` -> `v16.2`) for extracting 16:9 Full HD storyboard frames from 3x3 grid sheets in ChatGPT via a live logged-in **Brave Browser** session (`--remote-debugging-port=9222`) using **Node.js + `playwright-core`**.

## 1. Where This Fits in the UDS Pipeline
- **Stage 5A-1:** Automated Frame Extraction (`chatgpt_worker_v16_2.js`) -> Extracts `63/63` full-resolution `16:9` PNG panels from `Sheet1.png`–`Sheet7.png`.
- **Stage 5A-2:** Selective `2.5D Living-Card` I2V (`Omni Flash 1.2`, `720p`, `4.0s`, ambient-only SFX; never over-freeze characters as motionless cutouts).
- **Stage 5A-3:** `16:9` Packaging Thumbnail (`1280x720`).
- **Stage 5B:** Clean `.md` Long-Form SEO Pack & Lean 4-Column Editorial Note (`Devanagari` + `Roman Hinglish`).
- **Stage 5C:** Automated Rough-Cut Timeline Builder (`Whisper word-timestamps -> .fcpxml` for DaVinci Resolve).

## 2. Brand-New Windows PC Setup (Step-by-Step)
### A. Software to Install
1. **Node.js LTS** (v20+ / v24+ recommended) — check with `node -v`.
2. **Brave Browser** — installed at `C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe`.
3. **Playwright Core** (`playwright-core`) — installed locally via `npm install` inside the worker folder.

### B. One-Click Automated Setup (`setup_windows.bat`)
Place `setup_windows.bat`, `run_worker.bat`, `package.json`, and `chatgpt_worker_v16_2.js` in the same folder, then double-click `setup_windows.bat`:
- Checks Node.js; installs `OpenJS.NodeJS.LTS` via `winget` if missing (close & re-run so PATH refreshes).
- Checks Brave Browser; installs `Brave.Brave` via `winget` if missing.
- Runs `npm install` to install `playwright-core`.
- Creates default workspace folders (`EP03_FINAL_FRAMES`, `sheets`).

### C. Required `package.json`
`main`: `"chatgpt_worker_v16_2.js"`, `scripts.start`: `"node chatgpt_worker_v16_2.js"`, `dependencies`: `{ "playwright-core": "^1.49.0" }`.

### D. One-Click Launcher (`run_worker.bat`)
Always run via `run_worker.bat` (`cd /d "%~dp0"` then `node chatgpt_worker_v16_2.js`) so Windows executes Node inside the project directory rather than opening `.js` in VS Code.

## 3. Running an Episode (EP03 / EP04+)
1. Open Brave Browser once and sign in to `https://chatgpt.com/` so session cookies persist.
2. Put your reference files in the worker folder: `Stick Man Charactar sheet New.png` and `Sheet1.png` through `Sheet7.png`.
3. For a new episode (e.g., `EP04`), open `chatgpt_worker_v16_2.js` and change `EPISODE_NAME = 'EP04';` — the script automatically creates `EP04_Storyboard\EP04_Sheet_1` through `EP04_Sheet_7` upfront.
4. Double-click `run_worker.bat`. Smart Disk Audit prints `[COMPLETED]` (`9/9 saved`) vs. `[REMAINING]` sheets.
5. Enter parallel sheet count (e.g., `1`, `2`, or `3`) and comma-separated sheet numbers (e.g., `6, 7`).

## 4. Core Architecture & Debugging Rules (`v1` -> `v16.2`)
- **Auto-Brave Debug Launcher (`ensureBraveDebugSession()`):** Checks HTTP port `9222`. If closed, kills stale `brave.exe` processes (`taskkill /F /IM brave.exe /T`) and spawns Brave with `--remote-debugging-port=9222 --restore-last-session`.
- **1-Tab-Per-Sheet Isolation (`claimedPages`):** Each selected sheet runs in its own dedicated ChatGPT tab so parallel tabs never collide.
- **Verified Dual-File Upload (`attachBothSheetsVerified()`):** Hydrates the composer, attaches `SheetX.png` and `Stick Man Charactar sheet New.png`, and verifies `count >= 2` preview thumbnails before sending Round 1.
- **Baseline Upload URL Blacklist (`seenSrcBlacklist`):** Snapshots all existing image URLs before and immediately after pressing Enter so uploaded 16:9 reference sheets are never saved as outputs.
- **DOM-Locked Latest-Turn Inspector (`inspectLatestAssistantTurn()`):** Never use `page.on('response')` network interception in parallel runs (causes cross-round carousel bleed and duplicates). Scope strictly to `[data-message-author-role="assistant"]` + parent `[data-testid^="conversation-turn"]`, sort by rendered area (`rw * rh`) to pick the primary hero frame, and blacklist all turn URLs once the Stop button clears.
- **4-Layer Full-Res PNG Downloader (`saveCleanFullResImage()`):** (1) Authenticated in-page `fetch(..., { credentials: 'include' })`, (2) Playwright `context.request.get()`, (3) Native ChatGPT Download button click, (4) Full-resolution `<canvas>` pixel extraction (`naturalWidth x naturalHeight`). Never use `el.screenshot()` (captures the floating "Ask ChatGPT" composer bar over the frame).
- **Strict Fidelity Lock in Prompts:** Explicitly instruct ChatGPT: *"if no character appears in that panel, DO NOT add any character"* to prevent character hallucinations inside B-roll panels.