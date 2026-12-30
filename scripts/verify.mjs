import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GLYPHS, GLYPH_MAP, DIGIT_IDS } from '../src/data/glyphs.js';
import { CHAPTERS } from '../src/data/chapters/index.js';
import { getChapterGlyphIds, getDiagramGlyphIds } from '../src/engine/progress.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const errors = [];
const warnings = [];

const isSep = (tok) => Boolean(tok && typeof tok === 'object' && tok.sep === true);

function checkDigitRuns(tokens, label) {
  let run = [];
  const flush = () => {
    const digitCount = run.filter((id) => id !== 'dot').length;
    if (digitCount > 4) {
      const value = run.map((id) => (id === 'dot' ? '.' : id.slice(1))).join('');
      if (value !== '300000000') {
        errors.push(`${label} has suspicious consecutive digit run (${digitCount} digits): "${value}"`);
      }
    }
    run = [];
  };
  for (const tok of tokens || []) {
    if (typeof tok === 'string' && DIGIT_IDS.has(tok)) {
      run.push(tok);
    } else {
      flush();
    }
  }
  flush();
}

// 1. Glyph table uniqueness & integrity
const seenIds = new Set();
for (const g of GLYPHS) {
  if (!g.id || typeof g.id !== 'string') {
    errors.push(`Glyph missing valid id: ${JSON.stringify(g)}`);
    continue;
  }
  if (seenIds.has(g.id)) errors.push(`Duplicate glyph id: ${g.id}`);
  seenIds.add(g.id);

  if (!g.svg || !g.svg.trim()) errors.push(`Glyph ${g.id} has empty svg`);
  if (!Array.isArray(g.def) || g.def.length === 0) {
    errors.push(`Glyph ${g.id} has empty def`);
  } else {
    for (const ref of g.def) {
      if (!GLYPH_MAP[ref]) errors.push(`Glyph ${g.id}.def references unknown glyph "${ref}"`);
    }
  }
  // Ensure no rendered human text in svg/def
  if (/[\u3040-\u30ff\u3400-\u9fff]/.test(g.svg)) {
    errors.push(`Glyph ${g.id}.svg contains Japanese characters`);
  }
  if (/<text[\s>]/i.test(g.svg)) {
    errors.push(`Glyph ${g.id}.svg contains <text> element`);
  }
}

// 2. Chapter integrity & answer reachability
const cumulativeDiscovered = new Set();
const allPuzzleIds = new Set();
const allDocIds = new Set();

for (const ch of CHAPTERS) {
  if (!GLYPH_MAP[ch.iconGlyph]) {
    errors.push(`Chapter ${ch.id} iconGlyph "${ch.iconGlyph}" does not exist`);
  }
  const chGlyphs = getChapterGlyphIds(ch);
  for (const id of chGlyphs) cumulativeDiscovered.add(id);

  for (const doc of ch.docs) {
    if (allDocIds.has(doc.id)) errors.push(`Duplicate doc id: ${doc.id}`);
    allDocIds.add(doc.id);

    for (const id of doc.titleGlyphs || []) {
      if (!GLYPH_MAP[id]) errors.push(`Doc ${doc.id} titleGlyph "${id}" unknown`);
    }
    for (const id of getDiagramGlyphIds(doc.diagram)) {
      if (!GLYPH_MAP[id]) errors.push(`Doc ${doc.id} diagram references unknown glyph "${id}"`);
    }
    for (const [lIdx, line] of (doc.lines || []).entries()) {
      for (const tok of line) {
        if (isSep(tok)) continue;
        if (typeof tok !== 'string' || !GLYPH_MAP[tok]) {
          errors.push(`Doc ${doc.id} line ${lIdx} unknown token ${JSON.stringify(tok)}`);
        }
      }
      checkDigitRuns(line, `Doc ${doc.id} line ${lIdx}`);
    }
    for (const puzzle of doc.puzzles || []) {
      if (allPuzzleIds.has(puzzle.id)) errors.push(`Duplicate puzzle id: ${puzzle.id}`);
      allPuzzleIds.add(puzzle.id);

      for (const id of getDiagramGlyphIds(puzzle.diagram)) {
        if (!GLYPH_MAP[id]) errors.push(`Puzzle ${puzzle.id} diagram unknown glyph "${id}"`);
      }
      for (const id of puzzle.prefix || []) {
        if (!GLYPH_MAP[id]) errors.push(`Puzzle ${puzzle.id} prefix unknown glyph "${id}"`);
      }
      const slotIndices = new Set();
      for (const tok of puzzle.prompt || []) {
        if (isSep(tok)) continue;
        if (typeof tok === 'string') {
          if (!GLYPH_MAP[tok]) errors.push(`Puzzle ${puzzle.id} prompt unknown glyph "${tok}"`);
        } else if (tok && Number.isInteger(tok.slot)) {
          slotIndices.add(tok.slot);
        } else {
          errors.push(`Puzzle ${puzzle.id} invalid prompt token: ${JSON.stringify(tok)}`);
        }
      }
      checkDigitRuns(puzzle.prompt, `Puzzle ${puzzle.id} prompt`);
      if (!Array.isArray(puzzle.answer) || puzzle.answer.length === 0) {
        errors.push(`Puzzle ${puzzle.id} has empty answer`);
      } else {
        if (slotIndices.size !== puzzle.answer.length) {
          errors.push(`Puzzle ${puzzle.id} slot count (${slotIndices.size}) != answer length (${puzzle.answer.length})`);
        }
        for (let i = 0; i < puzzle.answer.length; i += 1) {
          const ans = puzzle.answer[i];
          if (!slotIndices.has(i)) errors.push(`Puzzle ${puzzle.id} missing slot index ${i}`);
          if (!GLYPH_MAP[ans]) errors.push(`Puzzle ${puzzle.id} answer unknown glyph "${ans}"`);
          if (!cumulativeDiscovered.has(ans)) {
            errors.push(`Puzzle ${puzzle.id} answer "${ans}" is NOT yet discovered in or before ${ch.id}`);
          }
        }
      }
    }
  }
}

// 3. Warn if any non-UI glyph never appears in any chapter
const unused = GLYPHS.filter((g) => g.group !== 'ui' && !cumulativeDiscovered.has(g.id));
if (unused.length > 0) {
  warnings.push(`Unused non-UI glyphs (not appearing in any chapter): ${unused.map((g) => g.id).join(', ')}`);
}

// 4. Scan index.html and src/ui/*.js for zero-human-text compliance
const uiFiles = [
  path.join(rootDir, 'index.html'),
  path.join(rootDir, 'src/ui/app.js'),
  path.join(rootDir, 'src/ui/diagrams.js'),
];
for (const file of uiFiles) {
  const rel = path.relative(rootDir, file);
  const content = fs.readFileSync(file, 'utf8');
  // Strip JS line/block comments before scanning Japanese / HTML text leaks
  const stripped = rel.endsWith('.html')
    ? content.replace(/<!--[\s\S]*?-->/g, '')
    : content.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

  if (/[\u3040-\u30ff\u3400-\u9fff]/.test(stripped)) {
    errors.push(`${rel} contains Japanese characters outside comments`);
  }
  if (/\btitle\s*=/i.test(stripped)) {
    errors.push(`${rel} contains title= tooltip attribute`);
  }
  if (/\bplaceholder\s*=/i.test(stripped)) {
    errors.push(`${rel} contains placeholder= attribute`);
  }
  if (/\baria-label\s*=/i.test(stripped)) {
    errors.push(`${rel} contains aria-label= attribute`);
  }
  if (/<text[\s>]/i.test(stripped)) {
    errors.push(`${rel} contains SVG <text> element`);
  }
}

// 5. Verify no raw human text inside index.html <title>
const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
if (titleMatch && /[A-Za-z0-9\u3040-\u9fff]/.test(titleMatch[1])) {
  errors.push(`index.html <title> contains human characters: "${titleMatch[1]}"`);
}

console.log(`Checked ${GLYPHS.length} glyphs, ${CHAPTERS.length} chapters, ${allDocIds.size} docs, ${allPuzzleIds.size} puzzles.`);
if (warnings.length > 0) {
  for (const w of warnings) console.warn(`WARN: ${w}`);
}
if (errors.length > 0) {
  for (const e of errors) console.error(`ERROR: ${e}`);
  process.exit(1);
}
console.log('ALL CHECKS PASSED.');
