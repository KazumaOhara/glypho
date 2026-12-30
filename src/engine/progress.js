import { GLYPHS, GLYPH_MAP } from '../data/glyphs.js';
import { CHAPTERS } from '../data/chapters/index.js';

/**
 * Returns array of all glyph IDs explicitly referenced inside a diagram descriptor.
 * Keeps discovery/concordance/verification perfectly synchronized with diagrams.js.
 * @param {{ type: string, count?: number } | undefined} diagram
 * @returns {string[]}
 */
export function getDiagramGlyphIds(diagram) {
  if (!diagram) return [];
  switch (diagram.type) {
    case 'dots_rosetta':
      return ['eq', 'd0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9'];
    case 'dots_prompt':
      return ['eq'];
    case 'fraction_bars':
      return ['d1', 'd0', 'd2', 'd4', 'd5', 'pct', 'div', 'eq', 'half'];
    case 'compound_chart':
      return ['simple', 'compound', 'year', 'd0', 'd1', 'd2', 'd3', 'd4', 'dot', 'pct', 'add', 'value'];
    case 'rule72_table':
      return ['interest', 'year', 'd2', 'd3', 'd4', 'd6', 'd7', 'd8', 'd9', 'd1', 'pct', 'div', 'approx', 'double', 'value'];
    case 'discount_vs_points':
      return ['discount', 'points', 'pay', 'get', 'eq', 'approx', 'pct', 'dot', 'd0', 'd1', 'd2', 'd3', 'd5', 'd8', 'good', 'bad'];
    case 'water_states':
      return ['water', 'temp', 'solid', 'liquid', 'gas', 'hot', 'cold', 'd0', 'd1', 'lt', 'gt', 'arrow'];
    case 'ph_cleaning':
      return ['ph', 'acid', 'neutral', 'alkali', 'limescale', 'grease', 'clean', 'not', 'add', 'mix', 'and', 'arrow', 'd0', 'd7', 'd1', 'd4'];
    case 'microbe_growth':
      return ['food', 'temp', 'microbe', 'multiply', 'good', 'bad', 'min', 'hour', 'd0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'lt', 'gt', 'eq', 'arrow'];
    case 'outlet_power':
      return ['volt', 'amp', 'power', 'max', 'energy', 'hour', 'min', 'mul', 'eq', 'lt', 'd0', 'd1', 'd2', 'd3', 'd5', 'd8'];
    case 'heat_pump':
      return ['heat_move', 'heat_make', 'energy', 'hot', 'arrow', 'good', 'd0', 'd1', 'd3'];
    case 'thunder_dist':
      return ['thunder', 'light', 'sound', 'dist', 'sec', 'speed', 'd0', 'd1', 'd2', 'd3', 'd4', 'div', 'eq', 'approx', 'arrow'];
    case 'nutrition_cards':
      return ['carb', 'protein', 'fat', 'mass', 'kcal', 'eq', 'add', 'd0', 'd1', 'd2', 'd4', 'd5', 'd9'];
    case 'caffeine_decay':
      return ['caffeine', 'hour', 'remain', 'half', 'pct', 'dot', 'd0', 'd1', 'd2', 'd3', 'd5', 'd8', 'arrow'];
    case 'circadian_cycle':
      return ['light', 'dark', 'hormone', 'awake', 'sleep', 'up', 'down', 'good', 'bad', 'arrow'];
    case 'mean_median_bars':
      return ['group', 'mean', 'median', 'outlier', 'eq', 'd0', 'd2', 'd3', 'd4', 'd8'];
    case 'causal_and_bayes':
      return ['temp', 'food', 'cold', 'water', 'bad', 'up', 'cause', 'correlate', 'neq', 'group', 'sick', 'healthy', 'positive', 'if', 'pct', 'dot', 'mul', 'div', 'eq', 'approx', 'd0', 'd1', 'd3', 'd8', 'd9'];
    case 'cosmic_message':
      return ['we', 'you', 'message', 'observe', 'world', 'know', 'arrow'];
    default:
      return [];
  }
}

/** Collects all glyph IDs visible in a chapter (titles, diagrams, lines, prompts). */
export function getChapterGlyphIds(chapter) {
  /** @type {Set<string>} */
  const set = new Set();
  if (chapter.iconGlyph && GLYPH_MAP[chapter.iconGlyph]) set.add(chapter.iconGlyph);
  for (const doc of chapter.docs) {
    for (const id of doc.titleGlyphs || []) {
      if (GLYPH_MAP[id]) set.add(id);
    }
    for (const id of getDiagramGlyphIds(doc.diagram)) {
      if (GLYPH_MAP[id]) set.add(id);
    }
    for (const line of doc.lines || []) {
      for (const tok of line) {
        if (typeof tok === 'string' && GLYPH_MAP[tok]) set.add(tok);
      }
    }
    for (const puzzle of doc.puzzles || []) {
      for (const id of getDiagramGlyphIds(puzzle.diagram)) {
        if (GLYPH_MAP[id]) set.add(id);
      }
      for (const id of puzzle.prefix || []) {
        if (GLYPH_MAP[id]) set.add(id);
      }
      for (const tok of puzzle.prompt || []) {
        if (typeof tok === 'string' && GLYPH_MAP[tok]) set.add(tok);
      }
    }
  }
  return set;
}

export function getAllPuzzles(chapter) {
  const list = [];
  for (const doc of chapter.docs) {
    for (const p of doc.puzzles || []) list.push({ doc, puzzle: p });
  }
  return list;
}

export function getChapterProgress(chapter, solvedMap) {
  const puzzles = getAllPuzzles(chapter);
  let solved = 0;
  for (const { puzzle } of puzzles) {
    if (Array.isArray(solvedMap[puzzle.id])) solved += 1;
  }
  return { solved, total: puzzles.length, complete: puzzles.length > 0 && solved === puzzles.length };
}

/** A chapter is unlocked if index === 0 or the previous chapter is complete. */
export function getUnlockedCount(solvedMap) {
  let unlocked = 1;
  for (let i = 0; i < CHAPTERS.length - 1; i += 1) {
    if (getChapterProgress(CHAPTERS[i], solvedMap).complete) {
      unlocked = i + 2;
    } else {
      break;
    }
  }
  return Math.min(unlocked, CHAPTERS.length);
}

export function isGameComplete(solvedMap) {
  return CHAPTERS.every((ch) => getChapterProgress(ch, solvedMap).complete);
}

/**
 * Returns discovered non-UI glyphs ordered by first discovery chapter then catalog order.
 */
export function getDiscoveredGlyphs(unlockedCount) {
  /** @type {Set<string>} */
  const discovered = new Set();
  /** @type {Map<string, number>} */
  const firstChapter = new Map();

  for (let i = 0; i < unlockedCount && i < CHAPTERS.length; i += 1) {
    const chSet = getChapterGlyphIds(CHAPTERS[i]);
    for (const id of chSet) {
      discovered.add(id);
      if (!firstChapter.has(id)) firstChapter.set(id, i);
    }
  }
  // Always keep UI glyphs available in map lookups (filtered from picker unless needed)
  const ordered = GLYPHS.filter((g) => g.group !== 'ui' && discovered.has(g.id));
  return { discovered, firstChapter, ordered };
}

/**
 * Builds concordance: glyphId -> occurrences across unlocked chapters.
 */
export function buildConcordance(unlockedCount) {
  /** @type {Record<string, Array<{ chapterIdx: number, docId: string, lineIdx: number, preview: string[], kind: 'line'|'puzzle' }>>} */
  const index = {};
  const push = (id, entry) => {
    if (!index[id]) index[id] = [];
    // Avoid duplicating exact same line entry
    const list = index[id];
    const last = list[list.length - 1];
    if (last && last.docId === entry.docId && last.lineIdx === entry.lineIdx && last.kind === entry.kind) return;
    list.push(entry);
  };

  for (let c = 0; c < unlockedCount && c < CHAPTERS.length; c += 1) {
    const ch = CHAPTERS[c];
    for (const doc of ch.docs) {
      (doc.lines || []).forEach((line, lineIdx) => {
        const preview = line.filter((id) => typeof id === 'string' && GLYPH_MAP[id]);
        for (const id of preview) {
          push(id, { chapterIdx: c, docId: doc.id, lineIdx, preview, kind: 'line' });
        }
      });
      (doc.puzzles || []).forEach((puzzle, pIdx) => {
        const preview = [
          ...(puzzle.prefix || []),
          ...puzzle.prompt
            .filter((t) => !(t && typeof t === 'object' && t.sep))
            .map((t) => (typeof t === 'string' ? t : 'qmark')),
        ];
        for (const id of [...(puzzle.prefix || []), ...puzzle.prompt]) {
          if (typeof id === 'string' && GLYPH_MAP[id]) {
            push(id, { chapterIdx: c, docId: doc.id, lineIdx: pIdx, preview, kind: 'puzzle' });
          }
        }
      });
    }
  }
  return index;
}

/** Returns puzzle progress totals across all chapters. */
export function getGlobalStats(solvedMap) {
  let solved = 0;
  let total = 0;
  for (const ch of CHAPTERS) {
    const p = getChapterProgress(ch, solvedMap);
    solved += p.solved;
    total += p.total;
  }
  return { solved, total };
}

/** Converts a non-negative integer to alien digit glyph IDs (for purely alien counters!). */
export function intToAlienDigits(n) {
  const s = String(Math.max(0, Math.floor(n)));
  return s.split('').map((ch) => `d${ch}`);
}
