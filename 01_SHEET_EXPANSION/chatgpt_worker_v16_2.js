const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');
const readline = require('readline');
const { spawn, execSync } = require('child_process');
const http = require('http');

// ================= CONFIGURATION (EPISODE-READY) =================
// For future episodes (e.g., EP04), simply change EPISODE_NAME to 'EP04' and update ALL_SHEETS codes.
const EPISODE_NAME = 'EP03';
const BASE_OUTPUT_DIR = EPISODE_NAME === 'EP03'
  ? path.join(__dirname, 'EP03_FINAL_FRAMES')
  : path.join(__dirname, `${EPISODE_NAME}_Storyboard`);

const CHAR_SHEET = path.join(__dirname, 'Stick Man Charactar sheet New.png');
const BRAVE_EXE_PATH = 'C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe';
const DEBUG_PORT = 9222;
const BROWSER_DEBUG_URL = `http://127.0.0.1:${DEBUG_PORT}`;
const MAX_WAIT_PER_ROUND_MS = 180000;
const MIN_VALID_FILE_BYTES = 25000;

const getSheetFolderName = (num) =>
  EPISODE_NAME === 'EP03' ? `Sheet${num}` : `${EPISODE_NAME}_Sheet_${num}`;

const ALL_SHEETS = [
  {
    sheetNumber: 1,
    sheetFolder: getSheetFolderName(1),
    sheetFile: path.join(__dirname, 'Sheet1.png'),
    panels: [
      { pos: 'Panel 1 (top-left)',      code: 'S01A', name: 'S01A.png' },
      { pos: 'Panel 2 (top-center)',    code: 'S01B', name: 'S01B.png' },
      { pos: 'Panel 3 (top-right)',     code: 'S02A', name: 'S02A.png' },
      { pos: 'Panel 4 (middle-left)',   code: 'S02B', name: 'S02B.png' },
      { pos: 'Panel 5 (center)',        code: 'S03A', name: 'S03A.png' },
      { pos: 'Panel 6 (middle-right)',  code: 'S03B', name: 'S03B.png' },
      { pos: 'Panel 7 (bottom-left)',   code: 'S04A', name: 'S04A.png' },
      { pos: 'Panel 8 (bottom-center)', code: 'S04B', name: 'S04B.png' },
      { pos: 'Panel 9 (bottom-right)',  code: 'S05A', name: 'S05A.png' },
    ],
  },
  {
    sheetNumber: 2,
    sheetFolder: getSheetFolderName(2),
    sheetFile: path.join(__dirname, 'Sheet2.png'),
    panels: [
      { pos: 'Panel 1 (top-left)',      code: 'S05B', name: 'S05B.png' },
      { pos: 'Panel 2 (top-center)',    code: 'S06A', name: 'S06A.png' },
      { pos: 'Panel 3 (top-right)',     code: 'S06B', name: 'S06B.png' },
      { pos: 'Panel 4 (middle-left)',   code: 'S07A', name: 'S07A.png' },
      { pos: 'Panel 5 (center)',        code: 'S07B', name: 'S07B.png' },
      { pos: 'Panel 6 (middle-right)',  code: 'S08A', name: 'S08A.png' },
      { pos: 'Panel 7 (bottom-left)',   code: 'S08B', name: 'S08B.png' },
      { pos: 'Panel 8 (bottom-center)', code: 'S08C', name: 'S08C.png' },
      { pos: 'Panel 9 (bottom-right)',  code: 'S09A', name: 'S09A.png' },
    ],
  },
  {
    sheetNumber: 3,
    sheetFolder: getSheetFolderName(3),
    sheetFile: path.join(__dirname, 'Sheet3.png'),
    panels: [
      { pos: 'Panel 1 (top-left)',      code: 'S09B', name: 'S09B.png' },
      { pos: 'Panel 2 (top-center)',    code: 'S10A', name: 'S10A.png' },
      { pos: 'Panel 3 (top-right)',     code: 'S10B', name: 'S10B.png' },
      { pos: 'Panel 4 (middle-left)',   code: 'S11A', name: 'S11A.png' },
      { pos: 'Panel 5 (center)',        code: 'S11B', name: 'S11B.png' },
      { pos: 'Panel 6 (middle-right)',  code: 'S11C', name: 'S11C.png' },
      { pos: 'Panel 7 (bottom-left)',   code: 'S12A', name: 'S12A.png' },
      { pos: 'Panel 8 (bottom-center)', code: 'S12B', name: 'S12B.png' },
      { pos: 'Panel 9 (bottom-right)',  code: 'S13A', name: 'S13A.png' },
    ],
  },
  {
    sheetNumber: 4,
    sheetFolder: getSheetFolderName(4),
    sheetFile: path.join(__dirname, 'Sheet4.png'),
    panels: [
      { pos: 'Panel 1 (top-left)',      code: 'S13B', name: 'S13B.png' },
      { pos: 'Panel 2 (top-center)',    code: 'S13C', name: 'S13C.png' },
      { pos: 'Panel 3 (top-right)',     code: 'S14A', name: 'S14A.png' },
      { pos: 'Panel 4 (middle-left)',   code: 'S14B', name: 'S14B.png' },
      { pos: 'Panel 5 (center)',        code: 'S14C', name: 'S14C.png' },
      { pos: 'Panel 6 (middle-right)',  code: 'S14D', name: 'S14D.png' },
      { pos: 'Panel 7 (bottom-left)',   code: 'S15A', name: 'S15A.png' },
      { pos: 'Panel 8 (bottom-center)', code: 'S15B', name: 'S15B.png' },
      { pos: 'Panel 9 (bottom-right)',  code: 'S16A', name: 'S16A.png' },
    ],
  },
  {
    sheetNumber: 5,
    sheetFolder: getSheetFolderName(5),
    sheetFile: path.join(__dirname, 'Sheet5.png'),
    panels: [
      { pos: 'Panel 1 (top-left)',      code: 'S16B', name: 'S16B.png' },
      { pos: 'Panel 2 (top-center)',    code: 'S16C', name: 'S16C.png' },
      { pos: 'Panel 3 (top-right)',     code: 'S17A', name: 'S17A.png' },
      { pos: 'Panel 4 (middle-left)',   code: 'S17B', name: 'S17B.png' },
      { pos: 'Panel 5 (center)',        code: 'S17C', name: 'S17C.png' },
      { pos: 'Panel 6 (middle-right)',  code: 'S17D', name: 'S17D.png' },
      { pos: 'Panel 7 (bottom-left)',   code: 'S18A', name: 'S18A.png' },
      { pos: 'Panel 8 (bottom-center)', code: 'S18B', name: 'S18B.png' },
      { pos: 'Panel 9 (bottom-right)',  code: 'S19A', name: 'S19A.png' },
    ],
  },
  {
    sheetNumber: 6,
    sheetFolder: getSheetFolderName(6),
    sheetFile: path.join(__dirname, 'Sheet6.png'),
    panels: [
      { pos: 'Panel 1 (top-left)',      code: 'S19B', name: 'S19B.png' },
      { pos: 'Panel 2 (top-center)',    code: 'S20A', name: 'S20A.png' },
      { pos: 'Panel 3 (top-right)',     code: 'S20B', name: 'S20B.png' },
      { pos: 'Panel 4 (middle-left)',   code: 'S21A', name: 'S21A.png' },
      { pos: 'Panel 5 (center)',        code: 'S21B', name: 'S21B.png' },
      { pos: 'Panel 6 (middle-right)',  code: 'S21C', name: 'S21C.png' },
      { pos: 'Panel 7 (bottom-left)',   code: 'S22A', name: 'S22A.png' },
      { pos: 'Panel 8 (bottom-center)', code: 'S22B', name: 'S22B.png' },
      { pos: 'Panel 9 (bottom-right)',  code: 'S23A', name: 'S23A.png' },
    ],
  },
  {
    sheetNumber: 7,
    sheetFolder: getSheetFolderName(7),
    sheetFile: path.join(__dirname, 'Sheet7.png'),
    panels: [
      { pos: 'Panel 1 (top-left)',      code: 'S23B',     name: 'S23B.png' },
      { pos: 'Panel 2 (top-center)',    code: 'S23C',     name: 'S23C.png' },
      { pos: 'Panel 3 (top-right)',     code: 'S24A',     name: 'S24A.png' },
      { pos: 'Panel 4 (middle-left)',   code: 'S25A',     name: 'S25A.png' },
      { pos: 'Panel 5 (center)',        code: 'S25B',     name: 'S25B.png' },
      { pos: 'Panel 6 (middle-right)',  code: 'S26A',     name: 'S26A.png' },
      { pos: 'Panel 7 (bottom-left)',   code: 'S26B',     name: 'S26B.png' },
      { pos: 'Panel 8 (bottom-center)', code: 'S26C',     name: 'S26C.png' },
      { pos: 'Panel 9 (bottom-right)',  code: 'END_CARD', name: 'END_CARD.png' },
    ],
  },
];

// ================= STRICT FIDELITY & 1-IMAGE PROMPT BUILDERS =================
function buildFirstPrompt(panel) {
  return (
    `Look at the two attached reference images: Image 1 is the 3x3 storyboard grid, and Image 2 is the character style reference sheet. ` +
    `Extract and upscale ONLY ${panel.pos} (${panel.code}) from Image 1 into ONE single widescreen (16:9) full-bleed native Full HD image. ` +
    `STRICT FIDELITY LOCK: Do NOT alter, add, or remove any subject, object, or layout from ${panel.pos}—if no character appears in ${panel.pos}, DO NOT add any character; if a character appears, keep their exact pose, expression, and style from Image 2. ` +
    `Generate EXACTLY ONE single image output (NO 2-image options, NO variations, NO carousel, NO 3x3 grid, NO borders), and cleanly remove the small corner scene label.`
  );
}

function buildNextPrompt(panel) {
  return (
    `Now extract and upscale ONLY ${panel.pos} (${panel.code}) from the original 3x3 storyboard grid (Image 1) into ONE single widescreen (16:9) full-bleed native Full HD image. ` +
    `STRICT FIDELITY LOCK: Preserve the EXACT subjects, framing, objects, and lighting of ${panel.pos}—do NOT add any character if none is in ${panel.pos}, and do NOT repeat the previous panel. ` +
    `Generate EXACTLY ONE single image output (NO 2-image options, NO carousel, NO grid, NO borders) with the corner scene label cleanly removed.`
  );
}

// ================= AUTO-BRAVE LAUNCHER & PORT CHECK =================
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function isDebugPortOpen() {
  return new Promise((resolve) => {
    const req = http.get(`${BROWSER_DEBUG_URL}/json/version`, (res) => {
      res.resume();
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(1500, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function ensureBraveDebugSession() {
  if (await isDebugPortOpen()) {
    console.log(`[Brave Ready] Found active Brave debug session on port ${DEBUG_PORT}.`);
    return;
  }

  console.log(`[Auto-Launch] Port ${DEBUG_PORT} is not active yet. Closing background Brave processes and launching Brave in debug mode...`);
  try {
    execSync('taskkill /F /IM brave.exe /T', { stdio: 'ignore' });
  } catch (e) {}
  await sleep(1500);

  if (!fs.existsSync(BRAVE_EXE_PATH)) {
    console.error(`[ERROR] Brave executable not found at: ${BRAVE_EXE_PATH}`);
    process.exit(1);
  }

  const child = spawn(
    BRAVE_EXE_PATH,
    [`--remote-debugging-port=${DEBUG_PORT}`, '--restore-last-session'],
    { detached: true, stdio: 'ignore' }
  );
  child.unref();

  for (let attempt = 1; attempt <= 20; attempt++) {
    await sleep(1000);
    if (await isDebugPortOpen()) {
      console.log(`[Brave Ready] Brave launched and connected on port ${DEBUG_PORT} (${attempt}s).`);
      return;
    }
  }

  console.error(`[ERROR] Brave opened, but port ${DEBUG_PORT} did not respond within 20 seconds.`);
  process.exit(1);
}

// ================= CLI & DISK SCAN HELPERS =================
function askQuestion(rl, query) {
  return new Promise((resolve) => rl.question(query, (ans) => resolve(ans.trim())));
}

function isFileSaved(filePath) {
  return fs.existsSync(filePath) && fs.statSync(filePath).size >= MIN_VALID_FILE_BYTES;
}

function ensureAllEpisodeFolders() {
  fs.mkdirSync(BASE_OUTPUT_DIR, { recursive: true });
  for (const sheet of ALL_SHEETS) {
    fs.mkdirSync(path.join(BASE_OUTPUT_DIR, sheet.sheetFolder), { recursive: true });
  }
}

function scanAllSheetsStatus() {
  const report = [];
  for (const sheet of ALL_SHEETS) {
    const folderDir = path.join(BASE_OUTPUT_DIR, sheet.sheetFolder);
    const savedPanels = [];
    const missingPanels = [];

    for (const p of sheet.panels) {
      const inSheetFolder = path.join(folderDir, p.name);
      const inRootFolder = path.join(BASE_OUTPUT_DIR, p.name);
      if (isFileSaved(inSheetFolder) || isFileSaved(inRootFolder)) {
        savedPanels.push(p.code);
      } else {
        missingPanels.push(p.code);
      }
    }

    const inputExists = fs.existsSync(sheet.sheetFile);
    report.push({
      sheetNumber: sheet.sheetNumber,
      sheetFolder: sheet.sheetFolder,
      inputExists,
      savedCount: savedPanels.length,
      totalCount: sheet.panels.length,
      isComplete: savedPanels.length === sheet.panels.length,
      missingPanels,
      config: sheet,
    });
  }
  return report;
}

// ================= VERIFIED DUAL-FILE UPLOADER =================
async function attachBothSheetsVerified(page, sheetFile, charFile, labelPrefix) {
  const inputBox = page.locator('#prompt-textarea, div[contenteditable="true"]').first();
  await inputBox.waitFor({ state: 'visible', timeout: 30000 });
  await sleep(1200);

  const countAttachedPreviews = async () => {
    return await page.evaluate(() => {
      const form = document.querySelector('form') || document.body;
      const removeBtns = form.querySelectorAll('button[aria-label*="Remove"], button[aria-label*="remove"]');
      const formImgs = Array.from(form.querySelectorAll('img')).filter((img) => !img.closest('button[aria-label*="Profile"]'));
      return Math.max(removeBtns.length, formImgs.length);
    }).catch(() => 0);
  };

  const uploadInput = page.locator('input[type="file"]:not([capture])').last();
  await uploadInput.setInputFiles(sheetFile);

  for (let i = 0; i < 15; i++) {
    await sleep(500);
    if ((await countAttachedPreviews()) >= 1) break;
  }

  await uploadInput.setInputFiles(charFile);

  let attachedCount = 0;
  for (let i = 0; i < 20; i++) {
    await sleep(500);
    attachedCount = await countAttachedPreviews();
    if (attachedCount >= 2) break;
  }

  if (attachedCount < 2) {
    const multiInput = page.locator('input[type="file"][multiple]').first();
    if ((await multiInput.count()) > 0) {
      await multiInput.setInputFiles([sheetFile, charFile]);
      for (let i = 0; i < 20; i++) {
        await sleep(500);
        attachedCount = await countAttachedPreviews();
        if (attachedCount >= 2) break;
      }
    }
  }

  console.log(`${labelPrefix} Verified ${attachedCount} reference image(s) attached in composer.`);
  return attachedCount >= 2;
}

async function sendPrompt(page, text) {
  const inputBox = page.locator('#prompt-textarea, div[contenteditable="true"]').first();
  await inputBox.waitFor({ state: 'visible', timeout: 30000 });
  await inputBox.click();
  await page.keyboard.insertText(text);
  await sleep(600);
  await page.keyboard.press('Enter');
}

async function getAllImageSrcsOnPage(page) {
  return await page.evaluate(() => {
    const urls = [];
    function walk(root) {
      const imgs = root.querySelectorAll ? Array.from(root.querySelectorAll('img')) : [];
      for (const img of imgs) {
        const s = img.currentSrc || img.src || '';
        if (s) urls.push(s.split('?')[0]);
      }
      const all = root.querySelectorAll ? Array.from(root.querySelectorAll('*')) : [];
      for (const el of all) {
        if (el.shadowRoot) walk(el.shadowRoot);
      }
    }
    walk(document);
    return urls;
  }).catch(() => []);
}

// TURN-SCOPED DOM INSPECTOR:
// Inspects ONLY the latest assistant response container (not old turns in the chat)
// and returns the primary generated image URL + clean download button handle.
async function inspectLatestAssistantTurn(page, seenSrcBlacklist) {
  return await page.evaluate((blacklist) => {
    const blockedSet = new Set(blacklist);
    const bodyText = document.body.innerText || '';
    const isGenerating = !!document.querySelector('button[aria-label*="Stop"], button[data-testid="stop-button"]');

    // Scope strictly to the LAST assistant turn so parallel tabs & earlier turns can never cross-contaminate
    const assistantTurns = Array.from(document.querySelectorAll('[data-message-author-role="assistant"]'));
    const latestTurn = assistantTurns.length > 0
      ? (assistantTurns[assistantTurns.length - 1].closest('[data-testid^="conversation-turn"]') || assistantTurns[assistantTurns.length - 1])
      : document;

    const allImgs = [];
    function collectImgs(root) {
      const imgs = root.querySelectorAll ? Array.from(root.querySelectorAll('img')) : [];
      for (const img of imgs) allImgs.push(img);
      const allElems = root.querySelectorAll ? Array.from(root.querySelectorAll('*')) : [];
      for (const el of allElems) {
        if (el.shadowRoot) collectImgs(el.shadowRoot);
      }
    }
    collectImgs(latestTurn);

    const newGeneratedImgs = [];
    const seen = new Set();

    for (const img of allImgs) {
      const src = img.currentSrc || img.src || '';
      if (!src || src.startsWith('data:image/svg')) continue;

      const cleanKey = src.split('?')[0];
      if (blockedSet.has(cleanKey)) continue;
      if (img.closest('[data-message-author-role="user"]')) continue;
      if (img.closest('form')) continue;
      if ((img.alt || '').toLowerCase().includes('uploaded')) continue;
      if (img.closest('button[aria-label*="Profile"]')) continue;

      const nw = img.naturalWidth || 0;
      const nh = img.naturalHeight || 0;
      const rw = Math.round(img.getBoundingClientRect().width || 0);
      const rh = Math.round(img.getBoundingClientRect().height || 0);
      const effectiveW = nw || rw;
      const effectiveH = nh || rh;

      if (effectiveW >= 400 && effectiveH >= 200 && (effectiveW / effectiveH) >= 1.35) {
        if (seen.has(cleanKey)) continue;
        seen.add(cleanKey);
        newGeneratedImgs.push({
          src,
          cleanKey,
          complete: img.complete && nw >= 400,
          nw,
          nh,
          rw,
          rh,
        });
      }
    }

    // Sort largest rendered image first so the main hero frame beats smaller side-by-side option thumbnails
    newGeneratedImgs.sort((a, b) => (b.rw * b.rh) - (a.rw * a.rh));

    const turnText = (latestTurn.innerText || bodyText).slice(-400);

    return {
      isGenerating,
      newGeneratedImgs,
      tailText: turnText,
    };
  }, Array.from(seenSrcBlacklist)).catch(() => ({ isGenerating: false, newGeneratedImgs: [], tailText: '' }));
}

// 4-LAYER FULL-RES PNG DOWNLOADER (always saves full ~2.3 MB native PNG, never a compressed thumbnail!)
async function saveCleanFullResImage(page, imgInfo, savePath) {
  if (!imgInfo || !imgInfo.src) return false;

  // Upgrade any thumbnail/preview query param on estuary/oaiusercontent URLs to full resolution if present
  const fullResSrc = imgInfo.src.replace(/([?&])w=\d+/i, '$1w=1920');

  // Layer 1: Authenticated in-page fetch (gets exact original ~2.3 MB PNG file bytes)
  const fetchBase64 = await page.evaluate(async (targetSrc) => {
    try {
      const res = await fetch(targetSrc, { credentials: 'include' });
      if (!res.ok) return null;
      const blob = await res.blob();
      return await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result.split(',')[1]);
        reader.readAsDataURL(blob);
      });
    } catch (e) {
      return null;
    }
  }, fullResSrc).catch(() => null);

  if (fetchBase64) {
    const buf = Buffer.from(fetchBase64, 'base64');
    if (buf.length >= MIN_VALID_FILE_BYTES) {
      fs.writeFileSync(savePath, buf);
      return true;
    }
  }

  // Layer 2: Authenticated Playwright context request
  try {
    const response = await page.context().request.get(fullResSrc, { timeout: 15000 });
    if (response.ok()) {
      const buf = await response.body();
      if (buf && buf.length >= MIN_VALID_FILE_BYTES) {
        fs.writeFileSync(savePath, buf);
        return true;
      }
    }
  } catch (e) {}

  // Layer 3: Native ChatGPT Download button click (saves the exact original PNG file via Playwright download event)
  try {
    await page.bringToFront();
    const targetImg = page.locator(`img[src="${imgInfo.src}"]`).first();
    if ((await targetImg.count()) > 0) {
      await targetImg.scrollIntoViewIfNeeded();
      await sleep(300);
      await targetImg.hover();
      await sleep(300);
      const wrapper = targetImg.locator('xpath=ancestor::div[.//button][1]');
      const dlBtn = wrapper.locator('button[aria-label*="Download"], button[aria-label*="download"]').first();
      if (await dlBtn.isVisible().catch(() => false)) {
        const [download] = await Promise.all([
          page.waitForEvent('download', { timeout: 15000 }),
          dlBtn.click(),
        ]);
        await download.saveAs(savePath);
        if (isFileSaved(savePath)) return true;
      }
    }
  } catch (e) {}

  // Layer 4: Full-resolution <canvas> pixel extraction (naturalWidth x naturalHeight)
  const canvasBase64 = await page.evaluate((targetSrc) => {
    try {
      const imgs = Array.from(document.querySelectorAll('img'));
      const el = imgs.find((i) => (i.currentSrc || i.src) === targetSrc && i.complete && i.naturalWidth >= 400);
      if (!el) return null;
      const canvas = document.createElement('canvas');
      canvas.width = el.naturalWidth;
      canvas.height = el.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(el, 0, 0);
      return canvas.toDataURL('image/png').split(',')[1];
    } catch (e) {
      return null;
    }
  }, imgInfo.src).catch(() => null);

  if (canvasBase64) {
    const buf = Buffer.from(canvasBase64, 'base64');
    if (buf.length >= MIN_VALID_FILE_BYTES) {
      fs.writeFileSync(savePath, buf);
      return true;
    }
  }

  return false;
}

// Re-attaches to an existing tab for this sheet (ignoring other parallel sheets' tabs!) or opens 1 dedicated tab
async function createOrAttachSheetWorker(context, sheet, claimedPages) {
  const sheetOutputDir = path.join(BASE_OUTPUT_DIR, sheet.sheetFolder);
  fs.mkdirSync(sheetOutputDir, { recursive: true });

  const existingPages = context.pages().filter((p) => p.url().includes('chatgpt.com') && !claimedPages.has(p));
  const sheetCodes = sheet.panels.map((p) => p.code);
  let page = null;
  let hasUploadedSheets = false;

  for (const p of existingPages) {
    const text = await p.evaluate(() => document.body.innerText.slice(0, 8000)).catch(() => '');
    const matches = sheetCodes.filter((c) => new RegExp(`\\b${c}\\b`).test(text)).length;
    if (matches > 0) {
      page = p;
      hasUploadedSheets = true;
      console.log(`[1-Tab-Per-Sheet] Re-attached existing Brave tab for ${sheet.sheetFolder} (${matches} matching turn(s)).`);
      break;
    }
  }

  if (!page) {
    page = await context.newPage();
    await page.goto('https://chatgpt.com/', { waitUntil: 'domcontentloaded' });
    console.log(`[1-Tab-Per-Sheet] Opened 1 dedicated ChatGPT tab for ${sheet.sheetFolder}.`);
  }

  claimedPages.add(page);
  const seenSrcBlacklist = new Set(await getAllImageSrcsOnPage(page));

  return {
    sheet,
    sheetOutputDir,
    page,
    hasUploadedSheets,
    seenSrcBlacklist,
  };
}

// ================= MAIN PARALLEL MULTI-SHEET ORCHESTRATOR =================
(async () => {
  // Pre-create master folder and all 7 sheet subfolders upfront
  ensureAllEpisodeFolders();

  console.log('===================================================================');
  console.log(`  ${EPISODE_NAME} STORYBOARD EXTRACTOR v16 — DOM-LOCKED PARALLEL MODE`);
  console.log('===================================================================');

  const statusReport = scanAllSheetsStatus();
  const incompleteSheets = [];

  for (const item of statusReport) {
    const fileStatus = item.inputExists ? 'Sheet PNG Ready' : 'Missing Sheet PNG';
    if (item.isComplete) {
      console.log(`  [COMPLETED] Sheet ${item.sheetNumber} (${item.savedCount}/9 saved) | ${fileStatus}`);
    } else {
      console.log(`  [REMAINING] Sheet ${item.sheetNumber} (${item.savedCount}/9 saved) | Missing: ${item.missingPanels.join(', ')} | ${fileStatus}`);
      incompleteSheets.push(item);
    }
  }

  console.log('===================================================================');

  if (incompleteSheets.length === 0) {
    console.log(`\nAll 7 sheets (63/63 frames) for ${EPISODE_NAME} are already completed and verified!`);
    process.exit(0);
  }

  const remainingNums = incompleteSheets.map((s) => s.sheetNumber);
  const exampleSingle = `${remainingNums[0]}`;
  const exampleMulti = remainingNums.slice(0, 2).join(', ');

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  let selectedSheets = [];
  while (selectedSheets.length === 0) {
    const countAns = await askQuestion(
      rl,
      `\nHow many sheets do you want to run in parallel right now? (Remaining: ${remainingNums.join(', ')} | Enter a number like 1, 2, or 3): `
    );
    const batchCount = parseInt(countAns.replace(/[^0-9]/g, ''), 10);

    if (isNaN(batchCount) || batchCount < 1 || batchCount > remainingNums.length) {
      console.log(`Please enter a valid number between 1 and ${remainingNums.length}.`);
      continue;
    }

    const promptHint = batchCount === 1 ? `e.g. ${exampleSingle}` : `e.g. ${exampleMulti}`;
    const sheetAns = await askQuestion(
      rl,
      `Enter the ${batchCount} sheet number(s) separated by commas (Available: ${remainingNums.join(', ')} | ${promptHint}): `
    );
    let chosenNumbers = sheetAns.split(',').map((s) => parseInt(s.replace(/[^0-9]/g, ''), 10)).filter((n) => !isNaN(n));

    chosenNumbers = [...new Set(chosenNumbers)];
    if (chosenNumbers.length !== batchCount) {
      console.log(`You chose to run ${batchCount} sheet(s), so please enter exactly ${batchCount} valid sheet number(s).`);
      continue;
    }

    const validConfigs = [];
    let hasError = false;
    for (const num of chosenNumbers) {
      const found = statusReport.find((r) => r.sheetNumber === num);
      if (!found) {
        console.log(`Sheet ${num} does not exist (valid sheets are 1 to 7).`);
        hasError = true;
        break;
      }
      if (!fs.existsSync(found.config.sheetFile)) {
        console.log(`[Missing File] ${path.basename(found.config.sheetFile)} was not found in ${__dirname}. Place ${path.basename(found.config.sheetFile)} in the folder first!`);
        hasError = true;
        break;
      }
      validConfigs.push(found.config);
    }

    if (!hasError && validConfigs.length === batchCount) {
      selectedSheets = validConfigs;
    }
  }

  rl.close();

  console.log(`\nRunning ${selectedSheets.length} sheet(s) in parallel: ${selectedSheets.map((s) => s.sheetFolder).join(', ')}`);

  await ensureBraveDebugSession();

  const browser = await chromium.connectOverCDP(BROWSER_DEBUG_URL);
  const context = browser.contexts()[0];

  const claimedPages = new Set();
  const workers = [];
  for (const sheet of selectedSheets) {
    workers.push(await createOrAttachSheetWorker(context, sheet, claimedPages));
  }

  // Run Rounds 1 to 9 across all selected sheet tabs in parallel
  for (let step = 0; step < 9; step++) {
    console.log(`\n================ ROUND ${step + 1} / 9 ================`);
    const pendingItems = [];

    for (const w of workers) {
      const panel = w.sheet.panels[step];
      const outFile = path.join(w.sheetOutputDir, panel.name);
      const labelPrefix = `[${w.sheet.sheetFolder} | ${step + 1}/9]`;

      if (isFileSaved(outFile)) {
        console.log(`${labelPrefix} ${panel.name} verified on disk. Skipping.`);
        continue;
      }

      await w.page.bringToFront();

      for (const u of await getAllImageSrcsOnPage(w.page)) {
        w.seenSrcBlacklist.add(u);
      }

      if (!w.hasUploadedSheets) {
        console.log(`${labelPrefix} Attaching ${path.basename(w.sheet.sheetFile)} + Character Sheet in ${w.sheet.sheetFolder} tab...`);
        const attachedOk = await attachBothSheetsVerified(w.page, w.sheet.sheetFile, CHAR_SHEET, labelPrefix);
        if (!attachedOk) {
          console.error(`${labelPrefix} [ERROR] Could not verify both attachments in ${w.sheet.sheetFolder} tab.`);
          process.exit(1);
        }
        for (const u of await getAllImageSrcsOnPage(w.page)) {
          w.seenSrcBlacklist.add(u);
        }
        await sendPrompt(w.page, buildFirstPrompt(panel));
        w.hasUploadedSheets = true;
      } else {
        await sendPrompt(w.page, buildNextPrompt(panel));
      }

      console.log(`${labelPrefix} Sent strict-lock prompt for ${panel.code} (${panel.pos}).`);
      await sleep(1000);
      for (const u of await getAllImageSrcsOnPage(w.page)) {
        w.seenSrcBlacklist.add(u);
      }

      pendingItems.push({
        worker: w,
        panel,
        outFile,
        labelPrefix,
        savedToDisk: false,
        confirmedOnce: false,
      });
    }

    if (pendingItems.length === 0) continue;

    const roundStart = Date.now();
    let nextLog = roundStart + 15000;

    while (pendingItems.length > 0 && Date.now() - roundStart < MAX_WAIT_PER_ROUND_MS) {
      const elapsed = Math.round((Date.now() - roundStart) / 1000);

      for (let i = pendingItems.length - 1; i >= 0; i--) {
        const item = pendingItems[i];
        const w = item.worker;
        const state = await inspectLatestAssistantTurn(w.page, w.seenSrcBlacklist);

        // Save the full-resolution primary hero image directly from THIS tab's latest assistant turn
        if (!item.savedToDisk && state.newGeneratedImgs.length > 0 && state.newGeneratedImgs[0].complete) {
          await sleep(500);
          const ok = await saveCleanFullResImage(w.page, state.newGeneratedImgs[0], item.outFile);
          if (ok) {
            item.savedToDisk = true;
            const kbSize = Math.round(fs.statSync(item.outFile).size / 1024);
            console.log(`${item.labelPrefix} DOM FULL-RES SAVED -> ${w.sheet.sheetFolder}/${item.panel.name} (${kbSize} KB, ${elapsed}s)`);
          }
        }

        // Once saved AND ChatGPT finishes any trailing option thumbnail (Stop button cleared), blacklist all turn URLs
        if (item.savedToDisk && !state.isGenerating) {
          await sleep(500);
          const finalState = await inspectLatestAssistantTurn(w.page, w.seenSrcBlacklist);
          for (const img of finalState.newGeneratedImgs) {
            w.seenSrcBlacklist.add(img.cleanKey);
          }
          for (const u of await getAllImageSrcsOnPage(w.page)) {
            w.seenSrcBlacklist.add(u);
          }
          pendingItems.splice(i, 1);
          continue;
        }

        if (!item.savedToDisk && !item.confirmedOnce && /would you like me to generate|shall i generate|confirm/i.test(state.tailText)) {
          item.confirmedOnce = true;
          console.log(`${item.labelPrefix} Auto-confirming ${item.panel.code}...`);
          await w.page.bringToFront();
          await sendPrompt(w.page, 'Yes, generate that single 16:9 image now.');
        }
      }

      if (pendingItems.length > 0) {
        if (Date.now() >= nextLog) {
          const waitingList = pendingItems
            .map((p) => `${p.worker.sheet.sheetFolder}:${p.panel.code}${p.savedToDisk ? '(saved, finishing turn)' : ''}`)
            .join(', ');
          console.log(`[Progress ${elapsed}s] Active -> ${waitingList}`);
          nextLog = Date.now() + 15000;
        }
        await sleep(2000);
      }
    }

    if (pendingItems.length > 0) {
      for (const failed of pendingItems) {
        console.error(`[ERROR] ${failed.worker.sheet.sheetFolder}/${failed.panel.name} did not finish within 3 minutes.`);
      }
      console.error('Stopping now so no panel is skipped. Re-run to resume automatically.');
      process.exit(1);
    }
  }

  console.log(`\nALL SELECTED SHEETS FOR ${EPISODE_NAME} COMPLETED & VERIFIED!`);
  for (const w of workers) {
    console.log(`  -> ${w.sheet.sheetFolder}: ${w.sheetOutputDir}`);
  }
})();
