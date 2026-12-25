/**
 * Unseen Depth Studio — Core Engine (_engine/resolve_timeline_engine.js)
 * Works from ANY `<EP>_AUTO_EDIT` folder via RUN_BUILD.bat or:
 *   node "..\_engine\resolve_timeline_engine.js"
 *
 * 3-MODE AUTO-CHECK:
 *   Mode 1 (Best): `editorial_blueprint.md` + word-by-word `.srt`
 *                  -> Snaps every scene's Column 3 spoken line to exact SRT word times
 *                     (falls back to Column 2 timecode if any line misses in SRT)
 *   Mode 2:        `editorial_blueprint.md` ONLY -> Uses Column 2 timecodes directly
 *   Mode 3:        `.srt` ONLY -> Warns loudly and spaces frames evenly as placeholder
 */

const fs = require('fs');
const path = require('path');

const FPS = 30;
const WIDTH = 1920;
const HEIGHT = 1080;
const OUTRO_HOLD_SEC = 4.0;

const ROOT = process.cwd();
const FOLDER_NAME = path.basename(ROOT);
const EP_MATCH = FOLDER_NAME.match(/^(.+?)_AUTO_EDIT$/i);
const EP = EP_MATCH ? EP_MATCH[1].toUpperCase() : 'EP00';

const TIMELINE_NAME = `${EP}_ROUGH_CUT_AUTO`;
const FRAMES_ROOT = path.join(ROOT, `${EP}_FINAL_FRAMES`);
const OUTPUT_FCPXML = path.join(ROOT, `${TIMELINE_NAME}.fcpxml`);
const BLUEPRINT_MD = path.join(ROOT, 'editorial_blueprint.md');

const findByExt = (dir, ext) => {
  if (!fs.existsSync(dir)) return null;
  const hit = fs.readdirSync(dir).find((f) => f.toLowerCase().endsWith(ext));
  return hit ? path.join(dir, hit) : null;
};

const AUDIO_FILE = findByExt(ROOT, '.mp3');
const SRT_FILE = findByExt(ROOT, '.srt');

const toFileUrl = (p) => 'file:///' + path.resolve(p).replace(/\\/g, '/').replace(/ /g, '%20');
const toFrames = (sec) => Math.max(1, Math.round(sec * FPS));
const xmlEscape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function timeToSec(str) {
  const s = (str || '').trim().replace(',', '.');
  const parts = s.split(':').map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return Number(s) || 0;
}

function fmtSec(sec) {
  const m = Math.floor(sec / 60);
  const s = (sec % 60).toFixed(2).padStart(5, '0');
  return `${String(m).padStart(2, '0')}:${s}`;
}

const DEVA_FOLD = {
  'ख': 'क', 'घ': 'ग', 'छ': 'च', 'झ': 'ज', 'ठ': 'ट', 'ढ': 'ड',
  'थ': 'त', 'ध': 'द', 'फ': 'प', 'भ': 'ब', 'श': 'स', 'ष': 'स',
  'ण': 'न', 'ड': 'र',
};

function normalizeToken(s) {
  return (s || '')
    .toLowerCase()
    .replace(/\(transcribed by turboscribe.*?\)/gi, '')
    .replace(/[\u093C\u0901]/g, '')
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
    .trim();
}

function skeletonToken(s) {
  const base = normalizeToken(s).replace(/\p{M}/gu, '');
  let out = '';
  for (const ch of base) out += DEVA_FOLD[ch] || ch;
  return out.replace(/\s+/g, '');
}

function tokenizePhrase(s) {
  const clean = normalizeToken(s);
  if (!clean) return [];
  return clean.split(/\s+/).filter(Boolean).map((tok) => ({
    norm: tok,
    skel: skeletonToken(tok),
    isAscii: /^[a-z0-9]+$/.test(tok),
  }));
}

function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

function tokenSimilarity(a, b) {
  if (!a || !b || !a.norm || !b.norm) return 0;
  if (a.norm === b.norm) return 1.0;
  if (a.skel && b.skel && a.skel.length >= 2 && a.skel === b.skel) return 0.85;
  if (a.skel && b.skel && Math.min(a.skel.length, b.skel.length) >= 2) {
    if (a.skel.length >= 3 && b.skel.length >= 3) {
      if (a.skel.startsWith(b.skel.slice(0, 3)) || b.skel.startsWith(a.skel.slice(0, 3))) return 0.65;
    }
    const maxLen = Math.max(a.skel.length, b.skel.length);
    if (maxLen >= 3 && levenshtein(a.skel, b.skel) <= 1) return 0.65;
  }
  return 0;
}

function splitScriptColumn(rawScript) {
  const txt = (rawScript || '').replace(/[`*]/g, '').trim();
  const paren = txt.match(/\(([^()]*[a-zA-Z][^()]*)\)/);
  const enRaw = paren ? paren[1] : '';
  const hiRaw = paren ? txt.replace(paren[0], ' ') : txt;
  return {
    hiTokens: tokenizePhrase(hiRaw),
    enTokens: tokenizePhrase(enRaw),
    isOutro: /outro\s*hold/i.test(txt),
  };
}

function indexAllFrames() {
  const map = new Map();
  const list = [];
  if (!fs.existsSync(FRAMES_ROOT)) return { map, list };

  const sheets = fs.readdirSync(FRAMES_ROOT)
    .filter((d) => fs.statSync(path.join(FRAMES_ROOT, d)).isDirectory())
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  for (const sheet of sheets) {
    const dir = path.join(FRAMES_ROOT, sheet);
    const files = fs.readdirSync(dir)
      .filter((f) => /\.(png|jpg|jpeg)$/i.test(f))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    for (const file of files) {
      const full = path.join(dir, file);
      map.set(file.toLowerCase(), full);
      list.push({ file, imgPath: full });
    }
  }
  return { map, list };
}

function loadSrtWords(srtPath) {
  const content = fs.readFileSync(srtPath, 'utf-8').replace(/\r\n/g, '\n');
  const blocks = content.split(/\n\n+/);
  const words = [];

  for (const block of blocks) {
    const lines = block.trim().split('\n');
    if (lines.length < 3) continue;
    const tm = lines[1].match(/^(\d{2}:\d{2}:\d{2},\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2},\d{3})/);
    if (!tm) continue;
    const raw = lines.slice(2).join(' ').replace(/\(Transcribed by TurboScribe.*?\)/gi, '').trim();
    if (!raw) continue;
    const start = timeToSec(tm[1]);
    const end = timeToSec(tm[2]);
    const toks = tokenizePhrase(raw);
    for (const t of toks) {
      words.push({ ...t, raw, start, end });
    }
  }
  return words;
}

function parseEditorialBlueprint(mdPath, frameMap) {
  if (!fs.existsSync(mdPath)) return { isTemplate: false, items: [] };
  const content = fs.readFileSync(mdPath, 'utf-8');
  if (content.includes('<!-- TEMPLATE_PLACEHOLDER -->')) {
    return { isTemplate: true, items: [] };
  }

  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const items = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line.startsWith('|')) continue;
    const parts = line.split('|').map((c) => c.trim());
    const cols = parts.slice(1, parts[parts.length - 1] === '' ? -1 : undefined);
    if (cols.length < 2) continue;

    const cleanFile = path.basename(cols[0].replace(/[`*]/g, '').trim());
    if (!/\.(png|jpg|jpeg)$/i.test(cleanFile)) continue;

    const cleanTime = (cols[1] || '').replace(/[`*]/g, '').trim();
    const tm = cleanTime.match(/^([\d:,.]+)\s*[-–—>]+\s*([\d:,.]+)$/);
    const bpStartSec = tm ? timeToSec(tm[1]) : null;
    const bpEndSec = tm ? timeToSec(tm[2]) : null;

    const scriptInfo = splitScriptColumn(cols[2] || '');
    const imgPath = frameMap.get(cleanFile.toLowerCase()) || path.join(FRAMES_ROOT, cleanFile);
    if (!fs.existsSync(imgPath)) {
      console.warn(`[WARN] Frame missing on disk: ${cleanFile}`);
    }

    items.push({
      file: cleanFile,
      imgPath,
      bpStartSec,
      bpEndSec,
      startSec: bpStartSec,
      endSec: bpEndSec,
      ...scriptInfo,
    });
  }
  return { isTemplate: false, items };
}

function matchRowToSrt(item, words, cursor) {
  const hi = item.hiTokens;
  const en = item.enTokens;
  const k = Math.min(5, Math.max(hi.length, en.length));
  if (k === 0) return null;

  function searchRange(endIdx, minScore) {
    let best = null;
    const limit = Math.min(words.length - 1, endIdx);
    for (let i = cursor; i <= limit; i++) {
      let score = 0;
      let hitCount = 0;
      let firstHit = false;

      for (let t = 0; t < k; t++) {
        let bestSim = 0;
        const maxOff = t === 0 ? 0 : 1;
        for (let off = 0; off <= maxOff; off++) {
          const w = words[i + t + off];
          if (!w) continue;
          if (hi[t]) bestSim = Math.max(bestSim, tokenSimilarity(hi[t], w));
          if (en[t]) bestSim = Math.max(bestSim, tokenSimilarity(en[t], w));
          if (w.isAscii && en.length > 0) {
            const winStart = Math.max(0, t - 1);
            const winEnd = Math.min(en.length - 1, t + 1);
            for (let eIdx = winStart; eIdx <= winEnd; eIdx++) {
              bestSim = Math.max(bestSim, tokenSimilarity(en[eIdx], w) * 0.92);
            }
          }
        }
        if (bestSim >= 0.65) {
          score += bestSim * 3.0;
          hitCount++;
          if (t === 0) {
            score += 1.0;
            firstHit = true;
          }
        }
      }

      const distPenalty = (i - cursor) * 0.05;
      const finalScore = score - distPenalty;

      if ((finalScore >= minScore || (k <= 2 && firstHit && score >= 3.0)) && hitCount >= 1) {
        if (!best || finalScore > best.score) {
          best = { index: i, start: words[i].start, score: finalScore, preview: words.slice(i, i + 2).map((x) => x.raw).join(' ') };
        }
      }
    }
    return best;
  }

  const localHit = searchRange(cursor + 35, 3.0);
  if (localHit) return localHit;
  return searchRange(words.length - 1, 6.0);
}

(function main() {
  console.log(`=== Unseen Depth Auto-Edit Engine [${EP}] ===`);
  if (!AUDIO_FILE) throw new Error(`No .mp3 voiceover found in ${ROOT}`);

  const { map: frameMap, list: frameList } = indexAllFrames();
  const bp = parseEditorialBlueprint(BLUEPRINT_MD, frameMap);
  const srtWords = SRT_FILE ? loadSrtWords(SRT_FILE) : [];
  const srtEndSec = srtWords.length > 0 ? srtWords[srtWords.length - 1].end : 0;

  let items = bp.items;
  let mode = '';
  let totalAudioSec = 0;

  if (items.length > 0 && srtWords.length > 0) {
    mode = `Editorial Blueprint + SRT Word-Sync (${path.basename(SRT_FILE)})`;
    totalAudioSec = srtEndSec;

    let cursor = 0;
    let matched = 0;
    let fellBack = 0;
    console.log('');
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (i === 0) {
        it.startSec = 0;
        matched++;
        console.log(`  [MATCH]    ${it.file.padEnd(13)} -> ${fmtSec(0)} (start of timeline)`);
      } else if (it.isOutro || /^END_CARD/i.test(it.file)) {
        it.startSec = totalAudioSec;
        console.log(`  [OUTRO]    ${it.file.padEnd(13)} -> ${fmtSec(it.startSec)} (end card hold)`);
      } else {
        const hit = matchRowToSrt(it, srtWords, cursor);
        if (hit && hit.start > (items[i - 1].startSec ?? -1) + 0.25) {
          it.startSec = hit.start;
          cursor = hit.index + 1;
          matched++;
          console.log(`  [MATCH]    ${it.file.padEnd(13)} -> ${fmtSec(it.startSec)} ("${hit.preview}")`);
        } else {
          it.startSec = null;
          fellBack++;
          console.log(`  [FALLBACK] ${it.file.padEnd(13)} -> will use blueprint/interpolated time`);
        }
      }
    }

    for (let i = 0; i < items.length; i++) {
      if (items[i].startSec === null) {
        let p = i - 1;
        while (p >= 0 && items[p].startSec === null) p--;
        let n = i + 1;
        while (n < items.length && items[n].startSec === null) n++;
        const pT = p >= 0 ? items[p].startSec : 0;
        const nT = n < items.length ? items[n].startSec : totalAudioSec;
        items[i].startSec = pT + ((nT - pT) * (i - p)) / (n - p);
      }
    }
    console.log(`\nWord-Sync : ${matched} matched | ${fellBack} interpolated`);
  } else if (items.length > 0) {
    mode = `Editorial Blueprint Timecodes Only (editorial_blueprint.md) — ${items.length} rows`;
    const validEnds = items.map((x) => x.bpEndSec).filter((v) => v !== null);
    totalAudioSec = validEnds.length > 0 ? validEnds[validEnds.length - 1] : 147.0;
    items.forEach((it, idx) => {
      it.startSec = it.bpStartSec !== null ? it.bpStartSec : idx * (totalAudioSec / items.length);
    });
  } else if (srtWords.length > 0 && frameList.length > 0) {
    totalAudioSec = srtEndSec || 147.0;
    const step = totalAudioSec / frameList.length;
    console.warn('');
    console.warn('[WARN] editorial_blueprint.md is empty or still uses the starter template!');
    console.warn('[WARN] Without spoken script rows, the engine cannot know which words fit each frame.');
    console.warn(`[WARN] Spacing ${frameList.length} frames evenly (~${step.toFixed(2)}s each) as a ROUGH PLACEHOLDER ONLY.`);
    console.warn('');
    mode = `PLACEHOLDER EVEN SPLIT (${path.basename(SRT_FILE)} only — fill editorial_blueprint.md for exact cuts!)`;
    items = frameList.map((f, i) => ({
      file: f.file,
      imgPath: f.imgPath,
      startSec: i * step,
      endSec: (i + 1) * step,
    }));
  } else if (bp.isTemplate) {
    throw new Error('editorial_blueprint.md still contains TEMPLATE_PLACEHOLDER. Paste your real 4-column table and remove that marker line.');
  } else {
    throw new Error('Missing both filled editorial_blueprint.md and .srt + PNG frames.');
  }

  console.log(`Audio     : ${path.basename(AUDIO_FILE)}`);
  console.log(`Mode      : ${mode}`);

  const outroEndSec = totalAudioSec + OUTRO_HOLD_SEC;
  const totalAudioF = toFrames(totalAudioSec);
  const resourcesXml = [
    `    <format id="r1" name="FFVideoFormat1080p30" frameDuration="1/${FPS}s" width="${WIDTH}" height="${HEIGHT}"/>`,
    `    <asset id="r_audio" name="${xmlEscape(path.basename(AUDIO_FILE))}" src="${xmlEscape(toFileUrl(AUDIO_FILE))}" start="0s" duration="${totalAudioF}/${FPS}s" hasAudio="1" audioSources="1" audioChannels="2" audioRate="48000"/>`,
  ];
  const spineXml = [];
  let runningOffsetF = 0;

  for (let i = 0; i < items.length; i++) {
    const cur = items[i];
    const nextStartSec = i < items.length - 1 ? items[i + 1].startSec : outroEndSec;
    const nextOffsetF = Math.max(runningOffsetF + 15, toFrames(nextStartSec));
    const durF = nextOffsetF - runningOffsetF;
    const assetId = `r_img_${i + 1}`;

    resourcesXml.push(`    <asset id="${assetId}" name="${xmlEscape(cur.file)}" src="${xmlEscape(toFileUrl(cur.imgPath))}" start="0s" duration="3600s" hasVideo="1" format="r1"/>`);

    if (i === 0) {
      spineXml.push(
`            <asset-clip name="${xmlEscape(cur.file)}" offset="${runningOffsetF}/${FPS}s" ref="${assetId}" start="0s" duration="${durF}/${FPS}s" format="r1">
              <asset-clip name="${xmlEscape(path.basename(AUDIO_FILE))}" offset="0s" ref="r_audio" lane="-1" start="0s" duration="${totalAudioF}/${FPS}s"/>
            </asset-clip>`
      );
    } else {
      spineXml.push(`            <asset-clip name="${xmlEscape(cur.file)}" offset="${runningOffsetF}/${FPS}s" ref="${assetId}" start="0s" duration="${durF}/${FPS}s" format="r1"/>`);
    }

    runningOffsetF = nextOffsetF;
  }

  const fcpxml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE fcpxml>
<fcpxml version="1.9">
  <resources>
${resourcesXml.join('\n')}
  </resources>
  <library>
    <event name="${xmlEscape(TIMELINE_NAME)}">
      <project name="${xmlEscape(TIMELINE_NAME)}">
        <sequence format="r1" duration="${runningOffsetF}/${FPS}s" tcStart="0s" tcFormat="NDF" audioLayout="stereo" audioRate="48k">
          <spine>
${spineXml.join('\n')}
          </spine>
        </sequence>
      </project>
    </event>
  </library>
</fcpxml>
`;

  fs.writeFileSync(OUTPUT_FCPXML, fcpxml, 'utf-8');
  console.log(`Done!     : ${OUTPUT_FCPXML}`);
  console.log(`Clips     : ${items.length} | Audio: ${totalAudioSec.toFixed(1)}s | Timeline: ${(runningOffsetF / FPS).toFixed(1)}s`);
  console.log(`Next Step : DaVinci Resolve -> File -> Import -> Timeline... -> ${path.basename(OUTPUT_FCPXML)}`);
})();
