import { GLYPHS, GLYPH_MAP, DIGIT_IDS, renderGlyphSvg } from '../data/glyphs.js';
import { CHAPTERS } from '../data/chapters/index.js';
import {
  loadState,
  saveState,
  createDefaultState,
  exportStateJson,
  parseImportedState,
} from '../engine/storage.js';
import {
  getChapterGlyphIds,
  getChapterProgress,
  getUnlockedCount,
  getDiscoveredGlyphs,
  buildConcordance,
  getGlobalStats,
  isGameComplete,
  intToAlienDigits,
} from '../engine/progress.js';
import { playSound } from '../engine/audio.js';
import { renderDiagram } from './diagrams.js';

// Universal geometric icon paths (zero text, zero letters)
const ICON_LOCK = '<svg class="ra-svg ra-svg-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const ICON_SOUND_ON = '<svg class="ra-svg ra-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const ICON_SOUND_OFF = '<svg class="ra-svg ra-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>';
const ICON_SEARCH = '<svg class="ra-svg ra-svg-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
const ICON_PEN = '<svg class="ra-svg ra-svg-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
const ICON_PEN_OFF = '<svg class="ra-svg ra-svg-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7" stroke-dasharray="3 3"/></svg>';
const ICON_EXPORT = '<svg class="ra-svg ra-svg-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-4-4m4 4l4-4"/><path d="M4 17v3h16v-3"/></svg>';
const ICON_IMPORT = '<svg class="ra-svg ra-svg-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3m0 0L8 7m4-4l4 4"/><path d="M4 17v3h16v-3"/></svg>';
const ICON_RESET = '<svg class="ra-svg ra-svg-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>';
const ICON_BACKSPACE = '<svg class="ra-svg ra-svg-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 5H9l-7 7 7 7h12V5z"/><path d="M12 9l5 6M17 9l-5 6"/></svg>';
const ICON_CLOSE = '<svg class="ra-svg ra-svg-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const ICON_CHECK = '<svg class="ra-svg ra-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>';
const ICON_STAR = '<svg class="ra-svg ra-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M19.1 4.9l-2.8 2.8M7.7 16.3l-2.8 2.8"/></svg>';

const TAG_NUMS = [1, 2, 3, 4, 5];

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isCoarsePointer() {
  try {
    return window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}

export function mountRosettaArchive(root) {
  let state = loadState();
  let selectedGlyph = null;
  let sheetOpen = false;
  let activePuzzleId = null;
  let activeSlotIdx = 0;
  /** @type {Record<string, (string|null)[]>} */
  const drafts = {};
  /** @type {Record<string, 'ok'|'err'|''>} */
  const feedback = {};
  let pickerTab = 'chapter'; // 'chapter' | 'all'
  let pickerQuery = '';
  let lexQuery = '';
  let lexChapter = -1; // -1 = all
  let lexTag = 0; // 0 = all, 1..5 = color tag
  let lexAnnoFilter = 'all'; // 'all' | 'done' | 'empty'
  let modal = null; // null | 'save' | 'ending'
  let resetArmed = false;
  let toastTimer = null;
  let toastGlyph = '';
  let toastKind = 'ok';
  let flashTarget = null; // { docId, lineIdx, kind }
  let activeDocId = null;
  let importInputEl = null;
  let inspectorAnchor = null; // { top, bottom, centerX } in document coordinates
  let modalTopPx = 72;

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
  }
  applyTheme();

  function persist() {
    saveState(state);
  }

  function clampActiveChapter() {
    const unlocked = getUnlockedCount(state.solved);
    if (state.activeChapter >= unlocked) state.activeChapter = unlocked - 1;
    if (state.activeChapter < 0) state.activeChapter = 0;
  }

  function ensureDraft(puzzle) {
    if (!drafts[puzzle.id]) {
      if (Array.isArray(state.solved[puzzle.id])) {
        drafts[puzzle.id] = [...state.solved[puzzle.id]];
      } else {
        drafts[puzzle.id] = Array(puzzle.answer.length).fill(null);
      }
    }
    return drafts[puzzle.id];
  }

  function showToast(glyphId, kind = 'ok') {
    toastGlyph = glyphId;
    toastKind = kind;
    if (toastTimer) clearTimeout(toastTimer);
    renderToastOnly();
    toastTimer = setTimeout(() => {
      toastGlyph = '';
      renderToastOnly();
    }, 1800);
  }

  function renderToastOnly() {
    const existing = root.querySelector('.ra-toast');
    if (existing) existing.remove();
    if (!toastGlyph) return;
    const el = document.createElement('div');
    el.className = 'ra-toast';
    if (toastKind === 'err') {
      el.style.borderColor = 'var(--err)';
      el.style.color = 'var(--err)';
    }
    el.innerHTML = `${toastKind === 'ok' ? ICON_CHECK : ICON_CLOSE}${renderGlyphSvg(toastGlyph, 'ra-svg-sm')}`;
    root.appendChild(el);
  }

  /** Helper: renders a single interactive glyph button */
  function tok(id, opts = {}) {
    if (!GLYPH_MAP[id]) return '';
    const note = state.notes[id] || '';
    const tag = state.tags[id] || 0;
    const classes = ['ra-tok'];
    if (opts.compact) classes.push('ra-tok-compact');
    if (tag) classes.push(`tag-${tag}`);
    if (selectedGlyph === id) classes.push('is-selected');
    const dot = tag ? `<span class="ra-tok-dot tag-dot-${tag}"></span>` : '';
    const ruby = note ? `<span class="ra-tok-ruby">${escapeHtml(note)}</span>` : '<span class="ra-tok-ruby"></span>';
    const sizeCls = opts.size ? `ra-svg-${opts.size}` : '';
    return `<button type="button" class="${classes.join(' ')}" data-glyph-id="${id}">${dot}${renderGlyphSvg(id, sizeCls)}${ruby}</button>`;
  }

  /** Helper: renders a glyph sequence with automatic ligature grouping for consecutive digits */
  function seq(ids, opts = {}) {
    const parts = [];
    let i = 0;
    while (i < ids.length) {
      const cur = ids[i];
      if (typeof cur === 'object' && cur !== null && cur.sep) {
        parts.push('<span class="ra-sep" aria-hidden="true"></span>');
        i += 1;
      } else if (typeof cur === 'string' && DIGIT_IDS.has(cur)) {
        const group = [];
        while (i < ids.length && typeof ids[i] === 'string' && DIGIT_IDS.has(ids[i])) {
          group.push(tok(ids[i], opts));
          i += 1;
        }
        if (group.length > 1) {
          parts.push(`<span class="ra-num-group">${group.join('')}</span>`);
        } else {
          parts.push(group[0]);
        }
      } else {
        parts.push(tok(cur, opts));
        i += 1;
      }
    }
    return `<span class="ra-seq ${opts.tight ? 'ra-seq-tight' : ''}">${parts.join('')}</span>`;
  }

  /** Updates live note ruby across the entire DOM without losing focus/IME inside inspector input */
  function syncGlyphMetaInDom(id) {
    const note = state.notes[id] || '';
    const tag = state.tags[id] || 0;
    const escaped = escapeHtml(note);

    root.querySelectorAll(`[data-glyph-id="${id}"]`).forEach((el) => {
      for (const n of TAG_NUMS) el.classList.toggle(`tag-${n}`, tag === n);
      const ruby = el.querySelector('.ra-tok-ruby');
      if (ruby) ruby.innerHTML = escaped;
      let dot = el.querySelector('.ra-tok-dot');
      if (tag) {
        if (!dot) {
          dot = document.createElement('span');
          el.prepend(dot);
        }
        dot.className = `ra-tok-dot tag-dot-${tag}`;
      } else if (dot) {
        dot.remove();
      }
    });

    root.querySelectorAll(`[data-filled-id="${id}"]`).forEach((el) => {
      const ruby = el.querySelector('.ra-tok-ruby');
      if (ruby) ruby.innerHTML = escaped;
    });

    root.querySelectorAll(`[data-pick-id="${id}"]`).forEach((el) => {
      const ruby = el.querySelector('.ra-tok-ruby');
      if (ruby) ruby.innerHTML = escaped;
    });

    root.querySelectorAll(`[data-lex-id="${id}"]`).forEach((el) => {
      for (const n of TAG_NUMS) el.classList.toggle(`tag-${n}`, tag === n);
      const noteEl = el.querySelector('.ra-lex-note');
      if (noteEl) noteEl.innerHTML = escaped;
      let dot = el.querySelector('.ra-tok-dot');
      if (tag) {
        if (!dot) {
          dot = document.createElement('span');
          el.prepend(dot);
        }
        dot.className = `ra-tok-dot tag-dot-${tag}`;
      } else if (dot) {
        dot.remove();
      }
    });

    const box = root.querySelector('.ra-insp-glyph-box');
    if (box && selectedGlyph === id) {
      for (const n of TAG_NUMS) box.classList.toggle(`tag-${n}`, tag === n);
    }
    const barGlyph = root.querySelector('.ra-insp-bar-glyph');
    if (barGlyph && selectedGlyph === id) {
      for (const n of TAG_NUMS) barGlyph.classList.toggle(`tag-${n}`, tag === n);
    }
  }

  function setLinkedHighlight(id) {
    root.querySelectorAll('.is-linked').forEach((el) => el.classList.remove('is-linked'));
    if (!id) return;
    root.querySelectorAll(`[data-glyph-id="${id}"]`).forEach((el) => el.classList.add('is-linked'));
  }

  function renderHeader(unlockedCount) {
    const complete = isGameComplete(state.solved);
    const chButtons = CHAPTERS.map((ch, idx) => {
      const unlocked = idx < unlockedCount;
      const prog = getChapterProgress(ch, state.solved);
      const cls = ['ra-ch-btn'];
      if (state.activeView === 'archive' && state.activeChapter === idx) cls.push('is-active');
      if (prog.complete) cls.push('is-complete');
      const pips = Array.from({ length: prog.total }, (_, i) => `<span class="ra-pip ${i < prog.solved ? 'is-done' : ''}"></span>`).join('');
      return `
        <button type="button" class="${cls.join(' ')}" data-action="select-chapter" data-chapter-idx="${idx}" ${unlocked ? '' : 'disabled'}>
          <span class="ra-ch-row">
            ${unlocked ? renderGlyphSvg(ch.iconGlyph, 'ra-svg-xs') : ICON_LOCK}
            ${renderGlyphSvg(`d${idx + 1}`, 'ra-svg-xs')}
          </span>
          <span class="ra-ch-pips">${pips}</span>
        </button>`;
    }).join('');

    return `
      <header class="ra-header">
        <div class="ra-header-left">
          <button type="button" class="ra-brand" data-action="go-archive">
            ${renderGlyphSvg('world', 'ra-svg-sm')}
          </button>
          <nav class="ra-header-chapters">${chButtons}</nav>
        </div>
        <div class="ra-header-right">
          <button type="button" class="ra-icon-btn ${state.activeView === 'archive' ? 'is-active' : ''}" data-action="go-archive">
            ${renderGlyphSvg('ui_archive', 'ra-svg-sm')}
          </button>
          <button type="button" class="ra-icon-btn ${state.activeView === 'lexicon' ? 'is-active' : ''}" data-action="go-lexicon">
            ${renderGlyphSvg('ui_lexicon', 'ra-svg-sm')}
          </button>
          ${complete ? `<button type="button" class="ra-icon-btn is-ok" data-action="open-ending">${ICON_STAR}</button>` : ''}
          <button type="button" class="ra-icon-btn" data-action="toggle-theme">
            ${renderGlyphSvg('ui_theme', 'ra-svg-sm')}
          </button>
          <button type="button" class="ra-icon-btn ${state.sound ? '' : 'is-muted'}" data-action="toggle-sound">
            ${state.sound ? ICON_SOUND_ON : ICON_SOUND_OFF}
          </button>
          <button type="button" class="ra-icon-btn" data-action="open-save">
            ${renderGlyphSvg('ui_save', 'ra-svg-sm')}
          </button>
        </div>
      </header>`;
  }

  function renderPicker(chapter, unlockedCount) {
    const chSet = getChapterGlyphIds(chapter);
    const { ordered } = getDiscoveredGlyphs(unlockedCount);
    const q = pickerQuery.trim().toLowerCase();

    let candidates = ordered.filter((g) => (pickerTab === 'chapter' ? chSet.has(g.id) : true));
    if (q) {
      candidates = ordered.filter((g) => (state.notes[g.id] || '').toLowerCase().includes(q));
    }

    const items = candidates.map((g) => {
      const note = state.notes[g.id] || '';
      const tag = state.tags[g.id] || 0;
      return `
        <button type="button" class="ra-pick-btn ${tag ? `tag-${tag}` : ''}" data-action="pick-glyph" data-pick-id="${g.id}">
          ${renderGlyphSvg(g.id, 'ra-svg-sm')}
          <span class="ra-tok-ruby">${escapeHtml(note)}</span>
        </button>`;
    }).join('');

    return `
      <div class="ra-picker" data-picker-root="1">
        <div class="ra-picker-bar">
          <div class="ra-picker-tabs">
            <button type="button" class="ra-icon-btn ${pickerTab === 'chapter' && !q ? 'is-active' : ''}" data-action="picker-tab" data-tab="chapter">
              ${renderGlyphSvg('ui_chapter', 'ra-svg-xs')}
            </button>
            <button type="button" class="ra-icon-btn ${pickerTab === 'all' && !q ? 'is-active' : ''}" data-action="picker-tab" data-tab="all">
              ${renderGlyphSvg('total', 'ra-svg-xs')}
            </button>
            <label class="ra-note-row">
              ${ICON_SEARCH}
              <input type="text" class="ra-input" data-role="picker-search" value="${escapeHtml(pickerQuery)}" autocomplete="off" spellcheck="false" />
            </label>
          </div>
          <div class="ra-picker-tabs">
            <button type="button" class="ra-icon-btn" data-action="slot-backspace">${ICON_BACKSPACE}</button>
            <button type="button" class="ra-icon-btn" data-action="close-picker">${ICON_CLOSE}</button>
          </div>
        </div>
        <div class="ra-picker-grid">${items}</div>
      </div>`;
  }

  function renderPuzzle(chapter, puzzle, docId, pIdx, unlockedCount) {
    const solvedArr = state.solved[puzzle.id];
    const isSolved = Array.isArray(solvedArr);
    const draft = ensureDraft(puzzle);
    const isActive = !isSolved && activePuzzleId === puzzle.id;
    const fb = feedback[puzzle.id] || '';
    const allFilled = draft.every((x) => typeof x === 'string' && x.length > 0);
    const isFlashed = flashTarget && flashTarget.docId === docId && flashTarget.lineIdx === pIdx && flashTarget.kind === 'puzzle';

    const prefixHtml = puzzle.prefix ? seq(puzzle.prefix, { compact: true }) : '';
    const diagHtml = puzzle.diagram ? renderDiagram(puzzle.diagram, { tok, seq }) : '';

    // Group prompt tokens cleanly while rendering interactive slots
    const promptParts = [];
    let i = 0;
    const pTokens = puzzle.prompt || [];
    while (i < pTokens.length) {
      const t = pTokens[i];
      if (typeof t === 'object' && t !== null && t.sep) {
        promptParts.push('<span class="ra-sep" aria-hidden="true"></span>');
        i += 1;
      } else if (typeof t === 'string' && DIGIT_IDS.has(t)) {
        const group = [];
        while (i < pTokens.length && typeof pTokens[i] === 'string' && DIGIT_IDS.has(pTokens[i])) {
          group.push(tok(pTokens[i], { compact: true }));
          i += 1;
        }
        promptParts.push(group.length > 1 ? `<span class="ra-num-group">${group.join('')}</span>` : group[0]);
      } else if (typeof t === 'object' && t !== null && Number.isInteger(t.slot)) {
        const sIdx = t.slot;
        const val = isSolved ? solvedArr[sIdx] : draft[sIdx];
        const sCls = ['ra-slot'];
        if (val) sCls.push('is-filled');
        if (isSolved) sCls.push('is-solved');
        else if (isActive && activeSlotIdx === sIdx) sCls.push('is-active');
        const note = val ? (state.notes[val] || '') : '';
        promptParts.push(`
          <button type="button" class="${sCls.join(' ')}" data-action="focus-slot" data-puzzle-id="${puzzle.id}" data-slot-idx="${sIdx}" ${val ? `data-filled-id="${val}"` : ''} ${isSolved ? 'disabled' : ''}>
            ${val ? `${renderGlyphSvg(val, 'ra-svg-sm')}${note ? `<span class="ra-tok-ruby">${escapeHtml(note)}</span>` : '<span class="ra-tok-ruby"></span>'}` : renderGlyphSvg('qmark', 'ra-svg-xs')}
          </button>`);
        i += 1;
      } else {
        promptParts.push(tok(t, { compact: true }));
        i += 1;
      }
    }

    const cls = ['ra-puzzle'];
    if (isSolved) cls.push('is-solved');
    if (fb === 'err') cls.push('is-error');
    if (isFlashed) cls.push('is-flash');

    return `
      <div class="${cls.join(' ')}" data-puzzle-id="${puzzle.id}" data-anchor="puzzle-${docId}-${pIdx}">
        ${diagHtml}
        <div class="ra-puzzle-row">
          <div class="ra-puzzle-prompt">
            ${prefixHtml}
            ${promptParts.join('')}
          </div>
          <div class="ra-puzzle-actions">
            ${!isSolved && draft.some(Boolean)
              ? `<button type="button" class="ra-icon-btn" data-action="clear-puzzle" data-puzzle-id="${puzzle.id}">${renderGlyphSvg('ui_clear', 'ra-svg-xs')}</button>`
              : ''}
            <button type="button" class="ra-verify-btn" data-action="verify-puzzle" data-puzzle-id="${puzzle.id}" ${isSolved || !allFilled ? 'disabled' : ''}>
              ${isSolved ? ICON_CHECK : renderGlyphSvg('ui_verify', 'ra-svg-sm')}
            </button>
          </div>
        </div>
        ${isActive ? renderPicker(chapter, unlockedCount) : ''}
      </div>`;
  }

  function renderArchiveView(unlockedCount) {
    const ch = CHAPTERS[state.activeChapter];
    const prog = getChapterProgress(ch, state.solved);
    const gStats = getGlobalStats(state.solved);

    const docTabs = ch.docs.map((d, i) => {
      const done = (d.puzzles || []).every((p) => Array.isArray(state.solved[p.id]));
      const cls = ['ra-doc-tab'];
      if (activeDocId === d.id) cls.push('is-active');
      if (done) cls.push('is-done');
      return `
        <button type="button" class="${cls.join(' ')}" data-action="scroll-doc" data-doc-id="${d.id}">
          ${seq([`d${state.activeChapter + 1}`, 'dot', `d${i + 1}`], { compact: true })}
          ${done ? `<span class="ra-doc-dot is-solved"></span>` : `<span class="ra-doc-dot"></span>`}
        </button>`;
    }).join('');

    const docsHtml = ch.docs.map((doc, dIdx) => {
      const diagHtml = doc.diagram ? renderDiagram(doc.diagram, { tok, seq }) : '';
      const linesHtml = (doc.lines || []).map((line, lIdx) => {
        const isFlashed = flashTarget && flashTarget.docId === doc.id && flashTarget.lineIdx === lIdx && flashTarget.kind === 'line';
        return `
          <div class="ra-line ${isFlashed ? 'is-flash' : ''}" data-anchor="line-${doc.id}-${lIdx}">
            <span class="ra-line-marker"></span>
            ${seq(line)}
          </div>`;
      }).join('');
      const puzzlesHtml = (doc.puzzles || []).map((p, pIdx) => renderPuzzle(ch, p, doc.id, pIdx, unlockedCount)).join('');
      const dots = (doc.puzzles || []).map((p) => `<span class="ra-doc-dot ${Array.isArray(state.solved[p.id]) ? 'is-solved' : ''}"></span>`).join('');

      return `
        <article class="ra-doc" id="doc-${doc.id}">
          <div class="ra-doc-head">
            <div class="ra-ch-row" style="gap:10px;min-width:0;flex-wrap:wrap;">
              <span class="ra-doc-index">${seq([`d${state.activeChapter + 1}`, 'dot', `d${dIdx + 1}`], { compact: true })}</span>
              ${seq(doc.titleGlyphs || [], { tight: true })}
            </div>
            <div class="ra-doc-status">${dots}</div>
          </div>
          ${diagHtml}
          <div class="ra-lines">${linesHtml}</div>
          <div class="ra-puzzles">${puzzlesHtml}</div>
        </article>`;
    }).join('');

    return `
      <main class="ra-main">
        <div class="ra-chapter-head">
          <div class="ra-chapter-id">
            <span class="ra-chapter-badge">
              ${renderGlyphSvg(ch.iconGlyph, 'ra-svg-md')}
              ${renderGlyphSvg(`d${state.activeChapter + 1}`, 'ra-svg-md')}
            </span>
            <span class="ra-progress-pill">
              ${seq(intToAlienDigits(prog.solved), { compact: true })}
              ${renderGlyphSvg('div', 'ra-svg-xs')}
              ${seq(intToAlienDigits(prog.total), { compact: true })}
            </span>
            <span class="ra-progress-pill" style="opacity:0.75;">
              ${renderGlyphSvg('total', 'ra-svg-xs')}
              ${seq(intToAlienDigits(gStats.solved), { compact: true })}
              ${renderGlyphSvg('div', 'ra-svg-xs')}
              ${seq(intToAlienDigits(gStats.total), { compact: true })}
            </span>
          </div>
          <div class="ra-doc-tabs">${docTabs}</div>
        </div>
        <div class="ra-doc-list">${docsHtml}</div>
      </main>`;
  }

  function renderLexiconView(unlockedCount) {
    const { ordered, firstChapter } = getDiscoveredGlyphs(unlockedCount);
    const q = lexQuery.trim().toLowerCase();

    const filtered = ordered.filter((g) => {
      if (lexChapter >= 0 && firstChapter.get(g.id) !== lexChapter) return false;
      if (lexTag > 0 && (state.tags[g.id] || 0) !== lexTag) return false;
      const note = state.notes[g.id] || '';
      if (lexAnnoFilter === 'done' && !note) return false;
      if (lexAnnoFilter === 'empty' && note) return false;
      if (q && !note.toLowerCase().includes(q)) return false;
      return true;
    });

    const chFilters = [
      `<button type="button" class="ra-icon-btn ${lexChapter === -1 ? 'is-active' : ''}" data-action="lex-chapter" data-ch="-1">${renderGlyphSvg('total', 'ra-svg-xs')}</button>`,
      ...Array.from({ length: unlockedCount }, (_, i) => `
        <button type="button" class="ra-icon-btn ${lexChapter === i ? 'is-active' : ''}" data-action="lex-chapter" data-ch="${i}">${renderGlyphSvg(`d${i + 1}`, 'ra-svg-xs')}</button>
      `),
    ].join('');

    const tagFilters = [
      `<button type="button" class="ra-tag-clear ${lexTag === 0 ? 'is-active' : ''}" data-action="lex-tag" data-tag="0">${ICON_CLOSE}</button>`,
      ...TAG_NUMS.map((n) => `<button type="button" class="ra-tag-btn tag-dot-${n} ${lexTag === n ? 'is-active' : ''}" data-action="lex-tag" data-tag="${n}"></button>`),
    ].join('');

    const cards = filtered.map((g) => {
      const note = state.notes[g.id] || '';
      const tag = state.tags[g.id] || 0;
      const cls = ['ra-lex-card'];
      if (tag) cls.push(`tag-${tag}`);
      if (selectedGlyph === g.id) cls.push('is-selected');
      const defHtml = (g.def || []).map((d) => renderGlyphSvg(d, 'ra-svg-xs')).join('');
      return `
        <button type="button" class="${cls.join(' ')}" data-glyph-id="${g.id}" data-lex-id="${g.id}">
          ${tag ? `<span class="ra-tok-dot tag-dot-${tag}"></span>` : ''}
          ${renderGlyphSvg(g.id, 'ra-svg-lg')}
          <span class="ra-lex-note">${escapeHtml(note)}</span>
          <span class="ra-lex-def">${defHtml}</span>
        </button>`;
    }).join('');

    return `
      <main class="ra-main">
        <div class="ra-lex-controls">
          <div class="ra-lex-filters">
            <label class="ra-note-row">
              ${ICON_SEARCH}
              <input type="text" class="ra-input" data-role="lex-search" value="${escapeHtml(lexQuery)}" autocomplete="off" spellcheck="false" />
            </label>
            <div class="ra-tags-row">${tagFilters}</div>
            <div class="ra-ch-row" style="gap:4px;">
              <button type="button" class="ra-icon-btn ${lexAnnoFilter === 'all' ? 'is-active' : ''}" data-action="lex-anno" data-anno="all">${renderGlyphSvg('total', 'ra-svg-xs')}</button>
              <button type="button" class="ra-icon-btn ${lexAnnoFilter === 'done' ? 'is-active' : ''}" data-action="lex-anno" data-anno="done">${ICON_PEN}</button>
              <button type="button" class="ra-icon-btn ${lexAnnoFilter === 'empty' ? 'is-active' : ''}" data-action="lex-anno" data-anno="empty">${ICON_PEN_OFF}</button>
            </div>
          </div>
          <div class="ra-ch-row" style="gap:4px;overflow-x:auto;">${chFilters}</div>
        </div>
        <div class="ra-lex-grid">${cards}</div>
      </main>`;
  }

  function renderInspectorInner(unlockedCount) {
    if (!selectedGlyph || !GLYPH_MAP[selectedGlyph]) {
      return `
        <div class="ra-inspector-empty">
          ${renderGlyphSvg('observe', 'ra-svg-xl')}
          ${renderGlyphSvg('qmark', 'ra-svg-lg')}
        </div>
        <div class="ra-insp-bar">
          <span class="ra-insp-bar-glyph is-empty">${renderGlyphSvg('observe', 'ra-svg-sm')}</span>
          <input type="text" class="ra-note-input" data-role="note-input" value="" disabled autocomplete="off" spellcheck="false" />
        </div>`;
    }

    const g = GLYPH_MAP[selectedGlyph];
    const note = state.notes[selectedGlyph] || '';
    const tag = state.tags[selectedGlyph] || 0;
    const conc = buildConcordance(unlockedCount);
    const occs = (conc[selectedGlyph] || []).slice(0, 28);

    const tagDots = [
      `<button type="button" class="ra-tag-clear" data-action="set-tag" data-tag="0">${ICON_CLOSE}</button>`,
      ...TAG_NUMS.map((n) => `<button type="button" class="ra-tag-btn tag-dot-${n} ${tag === n ? 'is-active' : ''}" data-action="set-tag" data-tag="${n}"></button>`),
    ].join('');

    const defHtml = seq(g.def || [], { compact: true, tight: true });

    const occHtml = occs.map((o) => {
      const preview = o.preview.slice(0, 7).map((pid) => renderGlyphSvg(pid, 'ra-svg-xs')).join('');
      return `
        <button type="button" class="ra-occ-item" data-action="jump-occ" data-ch="${o.chapterIdx}" data-doc="${o.docId}" data-line="${o.lineIdx}" data-kind="${o.kind}">
          <span class="ra-occ-ch">${renderGlyphSvg(`d${o.chapterIdx + 1}`, 'ra-svg-xs')}</span>
          <span class="ra-occ-preview">${preview}</span>
        </button>`;
    }).join('');

    return `
      <div class="ra-insp-head">
        <div class="ra-insp-glyph-box ${tag ? `tag-${tag}` : ''}">
          ${renderGlyphSvg(g.id, 'ra-svg-xl')}
        </div>
        <div class="ra-tags-row">${tagDots}</div>
      </div>

      <div class="ra-insp-details">
        <div class="ra-insp-section ra-insp-mobile-tags">
          <div class="ra-tags-row">${tagDots}</div>
        </div>
        <div class="ra-insp-section">
          <div class="ra-ch-row" style="gap:6px;color:var(--ink-muted);">
            ${renderGlyphSvg('ui_lexicon', 'ra-svg-xs')}
            ${renderGlyphSvg('eq', 'ra-svg-xs')}
          </div>
          <div class="ra-def-box">${defHtml}</div>
        </div>
        <div class="ra-insp-section">
          <div class="ra-ch-row" style="gap:6px;color:var(--ink-muted);">
            ${renderGlyphSvg('observe', 'ra-svg-xs')}
            ${seq(intToAlienDigits(occs.length), { compact: true })}
          </div>
          <div class="ra-occ-list">${occHtml}</div>
        </div>
      </div>

      <div class="ra-insp-bar">
        <span class="ra-insp-bar-glyph ${tag ? `tag-${tag}` : ''}">${renderGlyphSvg(g.id, 'ra-svg-sm')}</span>
        <input type="text" class="ra-note-input" data-role="note-input" value="${escapeHtml(note)}" autocomplete="off" spellcheck="false" />
        <button type="button" class="ra-icon-btn ra-insp-details-btn ${sheetOpen ? 'is-active' : ''}" data-action="toggle-details">
          ${sheetOpen ? ICON_CLOSE : renderGlyphSvg('ui_lexicon', 'ra-svg-xs')}
        </button>
      </div>`;
  }

  function renderInspector(unlockedCount) {
    const asideCls = sheetOpen && selectedGlyph ? 'ra-inspector is-expanded' : 'ra-inspector';
    return `<aside class="${asideCls}" data-role="inspector">${renderInspectorInner(unlockedCount)}</aside>`;
  }

  function renderSaveModal() {
    return `
      <div class="ra-backdrop" data-action="close-modal">
        <div class="ra-modal" data-stop-prop="1">
          <div class="ra-modal-head">
            <span class="ra-ch-row" style="gap:6px;color:var(--accent);">
              ${renderGlyphSvg('ui_save', 'ra-svg-md')}
            </span>
            <button type="button" class="ra-icon-btn" data-action="close-modal">${ICON_CLOSE}</button>
          </div>
          <div class="ra-modal-grid">
            <button type="button" class="ra-modal-action" data-action="export-save">
              ${ICON_EXPORT}
              ${renderGlyphSvg('up', 'ra-svg-xs')}
            </button>
            <button type="button" class="ra-modal-action" data-action="import-save">
              ${ICON_IMPORT}
              ${renderGlyphSvg('down', 'ra-svg-xs')}
            </button>
            <button type="button" class="ra-modal-action ${resetArmed ? 'is-armed' : ''}" data-action="reset-save">
              ${ICON_RESET}
              ${resetArmed ? renderGlyphSvg('qmark', 'ra-svg-xs') : renderGlyphSvg('ui_clear', 'ra-svg-xs')}
            </button>
          </div>
        </div>
      </div>`;
  }

  function renderEndingModal() {
    const gStats = getGlobalStats(state.solved);
    const nodes = CHAPTERS.map((ch, idx) => {
      const angle = (idx / CHAPTERS.length) * Math.PI * 2 - Math.PI / 2;
      const cx = Math.round(220 + Math.cos(angle) * 116);
      const cy = Math.round(140 + Math.sin(angle) * 86);
      return { cx, cy, icon: ch.iconGlyph };
    });
    const edges = nodes.map((n, i) => {
      const next = nodes[(i + 1) % nodes.length];
      return `<line x1="${n.cx}" y1="${n.cy}" x2="${next.cx}" y2="${next.cy}" stroke="var(--accent)" stroke-opacity="0.45" stroke-width="1.5"/>`;
    }).join('');
    const spokes = nodes.map((n) => `<line x1="220" y1="140" x2="${n.cx}" y2="${n.cy}" stroke="var(--ok)" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="4 4"/>`).join('');
    const stars = nodes.map((n, i) => `
      <circle cx="${n.cx}" cy="${n.cy}" r="18" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.8" class="ra-star-pulse" style="animation-delay:${i * 0.35}s"/>
      <g transform="translate(${n.cx - 11},${n.cy - 11})" color="var(--accent)">
        <svg viewBox="0 0 48 48" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">${GLYPH_MAP[n.icon].svg}</svg>
      </g>`).join('');

    return `
      <div class="ra-backdrop" data-action="close-modal">
        <div class="ra-modal ra-ending-modal" data-stop-prop="1">
          <div class="ra-modal-head" style="width:100%;">
            <span class="ra-ch-row" style="gap:6px;color:var(--ok);">
              ${ICON_STAR}
              ${seq(['we', 'message', 'you'], { compact: true })}
            </span>
            <button type="button" class="ra-icon-btn" data-action="close-modal">${ICON_CLOSE}</button>
          </div>
          <svg class="ra-starmap" viewBox="0 0 440 280" aria-hidden="true">
            <circle cx="220" cy="140" r="96" fill="none" stroke="currentColor" stroke-opacity="0.08" stroke-dasharray="3 5"/>
            <circle cx="220" cy="140" r="32" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="2"/>
            ${edges}
            ${spokes}
            ${stars}
            <circle cx="220" cy="140" r="8" fill="var(--ok)" class="ra-star-pulse"/>
          </svg>
          <div>${seq(['we', 'message', 'eq', 'total', 'true'], { tight: true })}</div>
          <div class="ra-progress-pill" style="color:var(--ok);border-color:var(--ok);">
            ${seq(intToAlienDigits(gStats.solved), { compact: true })}
            ${renderGlyphSvg('div', 'ra-svg-xs')}
            ${seq(intToAlienDigits(gStats.total), { compact: true })}
            ${ICON_CHECK}
          </div>
        </div>
      </div>`;
  }

  function render() {
    clampActiveChapter();
    const unlockedCount = getUnlockedCount(state.solved);

    // Preserve active input focus & cursor when re-rendering picker/lexicon search
    const activeEl = document.activeElement;
    const activeRole = activeEl && activeEl.dataset ? activeEl.dataset.role : null;
    const selStart = activeEl && typeof activeEl.selectionStart === 'number' ? activeEl.selectionStart : null;

    root.innerHTML = `
      ${renderHeader(unlockedCount)}
      <div class="ra-workspace">
        ${state.activeView === 'lexicon' ? renderLexiconView(unlockedCount) : renderArchiveView(unlockedCount)}
        ${renderInspector(unlockedCount)}
      </div>
      ${modal === 'save' ? renderSaveModal() : modal === 'ending' ? renderEndingModal() : ''}
    `;

    // Re-attach hidden file input for JSON import
    if (!importInputEl) {
      importInputEl = document.createElement('input');
      importInputEl.type = 'file';
      importInputEl.accept = 'application/json';
      importInputEl.style.display = 'none';
      importInputEl.addEventListener('change', (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            state = parseImportedState(String(reader.result || ''));
            applyTheme();
            persist();
            Object.keys(drafts).forEach((k) => delete drafts[k]);
            activePuzzleId = null;
            selectedGlyph = null;
            modal = null;
            playSound('unlock', state.sound);
            render();
            showToast('ui_save', 'ok');
          } catch {
            playSound('verify_fail', state.sound);
            showToast('bad', 'err');
          }
          importInputEl.value = '';
        };
        reader.readAsText(file);
      });
    }
    root.appendChild(importInputEl);

    if (toastGlyph) renderToastOnly();

    if (activeRole) {
      const next = root.querySelector(`[data-role="${activeRole}"]`);
      if (next) {
        try { next.focus({ preventScroll: true }); } catch { next.focus(); }
        if (selStart !== null && typeof next.setSelectionRange === 'function') {
          try { next.setSelectionRange(selStart, selStart); } catch {}
        }
      }
    }

    syncStickyTop();
    positionOverlays();
  }

  function syncStickyTop() {
    const headerEl = root.querySelector('.ra-header');
    if (headerEl) {
      root.style.setProperty('--sticky-top', `${headerEl.offsetHeight}px`);
    }
  }

  function positionOverlays() {
    if (!modal) return;
    const backdrop = root.querySelector('.ra-backdrop');
    if (!backdrop) return;
    const docW = document.documentElement.clientWidth || window.innerWidth;
    const docH = Math.max(document.documentElement.scrollHeight, window.innerHeight);
    const headerEl = root.querySelector('.ra-header');
    const headerH = headerEl ? headerEl.offsetHeight : 60;
    const isTallAutoFrame = window.innerHeight > 1100 && docH <= window.innerHeight + 80;
    if (isTallAutoFrame || docW <= 900) {
      backdrop.classList.add('is-anchored');
      const top = Math.max(headerH + 16, Math.min(modalTopPx, Math.max(headerH + 16, docH - 360)));
      backdrop.style.setProperty('--modal-top', `${Math.round(top)}px`);
    } else {
      backdrop.classList.remove('is-anchored');
    }
  }

  function updateInspectorInPlace() {
    const unlockedCount = getUnlockedCount(state.solved);
    root.querySelectorAll('.is-selected').forEach((el) => el.classList.remove('is-selected'));
    if (selectedGlyph) {
      root.querySelectorAll(`[data-glyph-id="${selectedGlyph}"]`).forEach((el) => el.classList.add('is-selected'));
    }
    const insp = root.querySelector('[data-role="inspector"]');
    if (insp) {
      insp.classList.toggle('is-expanded', Boolean(sheetOpen && selectedGlyph));
      insp.innerHTML = renderInspectorInner(unlockedCount);
    }
  }

  function selectGlyph(id, shouldFocusNote = true) {
    if (!GLYPH_MAP[id]) return;
    selectedGlyph = id;
    playSound('click', state.sound);
    updateInspectorInPlace();
    if (shouldFocusNote && !isCoarsePointer()) {
      const noteEl = root.querySelector('[data-role="note-input"]');
      if (noteEl) {
        try { noteEl.focus({ preventScroll: true }); } catch { noteEl.focus(); }
        const len = noteEl.value.length;
        try { noteEl.setSelectionRange(len, len); } catch {}
      }
    }
  }

  function findPuzzleById(pid) {
    for (const ch of CHAPTERS) {
      for (const doc of ch.docs) {
        for (const p of doc.puzzles || []) {
          if (p.id === pid) return { chapter: ch, doc, puzzle: p };
        }
      }
    }
    return null;
  }

  function verifyActivePuzzle(pid) {
    const found = findPuzzleById(pid);
    if (!found) return;
    const { chapter, puzzle } = found;
    if (Array.isArray(state.solved[pid])) return;
    const draft = ensureDraft(puzzle);
    if (!draft.every(Boolean)) return;

    const ok = draft.length === puzzle.answer.length && draft.every((g, i) => g === puzzle.answer[i]);
    if (ok) {
      const prevUnlocked = getUnlockedCount(state.solved);
      const prevComplete = isGameComplete(state.solved);
      state.solved[pid] = [...draft];
      feedback[pid] = 'ok';
      activePuzzleId = null;
      persist();
      const nextUnlocked = getUnlockedCount(state.solved);
      const nowComplete = isGameComplete(state.solved);

      if (nowComplete && !prevComplete) {
        state.endingSeen = true;
        persist();
        modal = 'ending';
        playSound('unlock', state.sound);
      } else if (nextUnlocked > prevUnlocked) {
        playSound('unlock', state.sound);
        showToast(CHAPTERS[nextUnlocked - 1].iconGlyph, 'ok');
      } else {
        playSound('verify_ok', state.sound);
        showToast('true', 'ok');
      }
      render();
      // Brief visual feedback pulse on chapter completion
      void chapter;
    } else {
      feedback[pid] = 'err';
      playSound('verify_fail', state.sound);
      const el = root.querySelector(`.ra-puzzle[data-puzzle-id="${pid}"]`);
      if (el) {
        el.classList.remove('is-error');
        void el.offsetWidth;
        el.classList.add('is-error');
        setTimeout(() => {
          feedback[pid] = '';
          el.classList.remove('is-error');
        }, 420);
      }
    }
  }

  function placeGlyphInActiveSlot(glyphId) {
    if (!activePuzzleId) return;
    const found = findPuzzleById(activePuzzleId);
    if (!found) return;
    const { puzzle } = found;
    if (Array.isArray(state.solved[puzzle.id])) return;
    const draft = ensureDraft(puzzle);
    draft[activeSlotIdx] = glyphId;
    playSound('slot', state.sound);
    // Advance to next empty slot (or next slot)
    const nextEmpty = draft.findIndex((x, i) => i > activeSlotIdx && !x);
    if (nextEmpty !== -1) {
      activeSlotIdx = nextEmpty;
    } else {
      const anyEmpty = draft.findIndex((x) => !x);
      if (anyEmpty !== -1) activeSlotIdx = anyEmpty;
    }
    render();
  }

  function backspaceActiveSlot() {
    if (!activePuzzleId) return;
    const found = findPuzzleById(activePuzzleId);
    if (!found) return;
    const draft = ensureDraft(found.puzzle);
    if (draft[activeSlotIdx]) {
      draft[activeSlotIdx] = null;
    } else if (activeSlotIdx > 0) {
      activeSlotIdx -= 1;
      draft[activeSlotIdx] = null;
    }
    playSound('click', state.sound);
    render();
  }

  // ── Event Delegation ──────────────────────────────────────────────────────
  root.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-glyph-id]');
    if (t) setLinkedHighlight(t.dataset.glyphId);
  });
  root.addEventListener('pointerout', (e) => {
    const t = e.target.closest('[data-glyph-id]');
    if (t) setLinkedHighlight(null);
  });

  root.addEventListener('input', (e) => {
    const role = e.target && e.target.dataset ? e.target.dataset.role : '';
    if (role === 'note-input' && selectedGlyph) {
      const val = e.target.value;
      if (val.trim()) state.notes[selectedGlyph] = val;
      else delete state.notes[selectedGlyph];
      persist();
      syncGlyphMetaInDom(selectedGlyph);
    } else if (role === 'picker-search') {
      pickerQuery = e.target.value;
      updatePickerGridOnly();
    } else if (role === 'lex-search') {
      lexQuery = e.target.value;
      updateLexGridOnly();
    }
  });

  function updatePickerGridOnly() {
    const grid = root.querySelector('.ra-picker-grid');
    if (!grid) return;
    const unlockedCount = getUnlockedCount(state.solved);
    const ch = CHAPTERS[state.activeChapter];
    const chSet = getChapterGlyphIds(ch);
    const { ordered } = getDiscoveredGlyphs(unlockedCount);
    const q = pickerQuery.trim().toLowerCase();
    const candidates = q
      ? ordered.filter((g) => (state.notes[g.id] || '').toLowerCase().includes(q))
      : ordered.filter((g) => (pickerTab === 'chapter' ? chSet.has(g.id) : true));
    grid.innerHTML = candidates.map((g) => {
      const note = state.notes[g.id] || '';
      const tag = state.tags[g.id] || 0;
      return `
        <button type="button" class="ra-pick-btn ${tag ? `tag-${tag}` : ''}" data-action="pick-glyph" data-pick-id="${g.id}">
          ${renderGlyphSvg(g.id, 'ra-svg-sm')}
          <span class="ra-tok-ruby">${escapeHtml(note)}</span>
        </button>`;
    }).join('');
  }

  function updateLexGridOnly() {
    const grid = root.querySelector('.ra-lex-grid');
    if (!grid) return;
    const unlockedCount = getUnlockedCount(state.solved);
    const { ordered, firstChapter } = getDiscoveredGlyphs(unlockedCount);
    const q = lexQuery.trim().toLowerCase();
    const filtered = ordered.filter((g) => {
      if (lexChapter >= 0 && firstChapter.get(g.id) !== lexChapter) return false;
      if (lexTag > 0 && (state.tags[g.id] || 0) !== lexTag) return false;
      const note = state.notes[g.id] || '';
      if (lexAnnoFilter === 'done' && !note) return false;
      if (lexAnnoFilter === 'empty' && note) return false;
      if (q && !note.toLowerCase().includes(q)) return false;
      return true;
    });
    grid.innerHTML = filtered.map((g) => {
      const note = state.notes[g.id] || '';
      const tag = state.tags[g.id] || 0;
      const cls = ['ra-lex-card'];
      if (tag) cls.push(`tag-${tag}`);
      if (selectedGlyph === g.id) cls.push('is-selected');
      const defHtml = (g.def || []).map((d) => renderGlyphSvg(d, 'ra-svg-xs')).join('');
      return `
        <button type="button" class="${cls.join(' ')}" data-glyph-id="${g.id}" data-lex-id="${g.id}">
          ${tag ? `<span class="ra-tok-dot tag-dot-${tag}"></span>` : ''}
          ${renderGlyphSvg(g.id, 'ra-svg-lg')}
          <span class="ra-lex-note">${escapeHtml(note)}</span>
          <span class="ra-lex-def">${defHtml}</span>
        </button>`;
    }).join('');
  }

  root.addEventListener('click', (e) => {
    const actionEl = e.target.closest('[data-action]');
    const glyphEl = e.target.closest('[data-glyph-id]');

    // Clicking backdrop closes modal (ignoring clicks inside modal card)
    if (actionEl && actionEl.dataset.action === 'close-modal') {
      if (e.target.closest('[data-stop-prop="1"]') && !e.target.closest('.ra-icon-btn')) {
        return;
      }
      modal = null;
      resetArmed = false;
      playSound('click', state.sound);
      render();
      return;
    }

    if (actionEl) {
      const act = actionEl.dataset.action;
      switch (act) {
        case 'select-chapter': {
          const idx = Number(actionEl.dataset.chapterIdx);
          if (idx < getUnlockedCount(state.solved)) {
            state.activeChapter = idx;
            state.activeView = 'archive';
            activePuzzleId = null;
            activeDocId = null;
            persist();
            playSound('click', state.sound);
            render();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
          return;
        }
        case 'go-archive':
          state.activeView = 'archive';
          persist();
          playSound('click', state.sound);
          render();
          return;
        case 'go-lexicon':
          state.activeView = 'lexicon';
          persist();
          playSound('click', state.sound);
          render();
          return;
        case 'toggle-theme':
          state.theme = state.theme === 'dark' ? 'light' : 'dark';
          applyTheme();
          persist();
          playSound('click', state.sound);
          return;
        case 'toggle-sound':
          state.sound = !state.sound;
          persist();
          playSound('click', state.sound);
          render();
          return;
        case 'open-save': {
          const r = actionEl.getBoundingClientRect();
          modalTopPx = Math.max(72, r.bottom + window.scrollY + 12);
          modal = 'save';
          resetArmed = false;
          playSound('click', state.sound);
          render();
          return;
        }
        case 'open-ending': {
          const r = actionEl.getBoundingClientRect();
          modalTopPx = Math.max(72, r.bottom + window.scrollY + 12);
          modal = 'ending';
          playSound('unlock', state.sound);
          render();
          return;
        }
        case 'scroll-doc': {
          const docId = actionEl.dataset.docId;
          activeDocId = docId;
          render();
          const el = document.getElementById(`doc-${docId}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          playSound('click', state.sound);
          return;
        }
        case 'focus-slot': {
          const pid = actionEl.dataset.puzzleId;
          const sIdx = Number(actionEl.dataset.slotIdx);
          activePuzzleId = pid;
          activeSlotIdx = sIdx;
          playSound('click', state.sound);
          render();
          return;
        }
        case 'pick-glyph': {
          placeGlyphInActiveSlot(actionEl.dataset.pickId);
          return;
        }
        case 'picker-tab': {
          pickerTab = actionEl.dataset.tab;
          pickerQuery = '';
          playSound('click', state.sound);
          render();
          return;
        }
        case 'slot-backspace':
          backspaceActiveSlot();
          return;
        case 'close-picker':
          activePuzzleId = null;
          playSound('click', state.sound);
          render();
          return;
        case 'clear-puzzle': {
          const pid = actionEl.dataset.puzzleId;
          const found = findPuzzleById(pid);
          if (found && !Array.isArray(state.solved[pid])) {
            drafts[pid] = Array(found.puzzle.answer.length).fill(null);
            activeSlotIdx = 0;
            playSound('click', state.sound);
            render();
          }
          return;
        }
        case 'verify-puzzle':
          verifyActivePuzzle(actionEl.dataset.puzzleId);
          return;
        case 'toggle-details':
          sheetOpen = !sheetOpen;
          playSound('click', state.sound);
          updateInspectorInPlace();
          return;
        case 'set-tag': {
          if (!selectedGlyph) return;
          const tag = Number(actionEl.dataset.tag);
          if (tag >= 1 && tag <= 5) state.tags[selectedGlyph] = tag;
          else delete state.tags[selectedGlyph];
          persist();
          playSound('note', state.sound);
          syncGlyphMetaInDom(selectedGlyph);
          updateInspectorInPlace();
          return;
        }
        case 'jump-occ': {
          const chIdx = Number(actionEl.dataset.ch);
          const docId = actionEl.dataset.doc;
          const lineIdx = Number(actionEl.dataset.line);
          const kind = actionEl.dataset.kind;
          state.activeChapter = chIdx;
          state.activeView = 'archive';
          activeDocId = docId;
          sheetOpen = false;
          flashTarget = { docId, lineIdx, kind };
          persist();
          playSound('click', state.sound);
          render();
          requestAnimationFrame(() => {
            const target = root.querySelector(`[data-anchor="${kind}-${docId}-${lineIdx}"]`);
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
          });
          setTimeout(() => {
            flashTarget = null;
          }, 1300);
          return;
        }
        case 'lex-chapter':
          lexChapter = Number(actionEl.dataset.ch);
          playSound('click', state.sound);
          render();
          return;
        case 'lex-tag':
          lexTag = Number(actionEl.dataset.tag);
          playSound('click', state.sound);
          render();
          return;
        case 'lex-anno':
          lexAnnoFilter = actionEl.dataset.anno;
          playSound('click', state.sound);
          render();
          return;
        case 'export-save': {
          try {
            const blob = new Blob([exportStateJson(state)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'rosetta-archive-save.json';
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            playSound('verify_ok', state.sound);
            showToast('ui_save', 'ok');
          } catch {
            playSound('verify_fail', state.sound);
          }
          return;
        }
        case 'import-save':
          if (importInputEl) importInputEl.click();
          return;
        case 'reset-save':
          if (!resetArmed) {
            resetArmed = true;
            playSound('click', state.sound);
            render();
            return;
          }
          state = createDefaultState();
          applyTheme();
          persist();
          Object.keys(drafts).forEach((k) => delete drafts[k]);
          selectedGlyph = null;
          activePuzzleId = null;
          sheetOpen = false;
          modal = null;
          resetArmed = false;
          playSound('verify_fail', state.sound);
          render();
          showToast('d0', 'ok');
          return;
        default:
          break;
      }
    }

    if (glyphEl && glyphEl.dataset.glyphId) {
      selectGlyph(glyphEl.dataset.glyphId, true);
    }
  });

  // Keyboard shortcuts when editing puzzle slots or notes
  window.addEventListener('keydown', (e) => {
    const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
    const inInput = tag === 'input' || tag === 'textarea';

    if (inInput && e.target.dataset && e.target.dataset.role === 'note-input' && e.key === 'Enter' && !e.isComposing) {
      e.target.blur();
      return;
    }

    if (e.key === 'Escape') {
      if (modal) {
        modal = null;
        resetArmed = false;
        render();
      } else if (activePuzzleId) {
        activePuzzleId = null;
        render();
      } else if (sheetOpen) {
        sheetOpen = false;
        updateInspectorInPlace();
      }
      return;
    }

    if (inInput || !activePuzzleId) return;
    const found = findPuzzleById(activePuzzleId);
    if (!found || Array.isArray(state.solved[activePuzzleId])) return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      backspaceActiveSlot();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      activeSlotIdx = Math.max(0, activeSlotIdx - 1);
      render();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      activeSlotIdx = Math.min(found.puzzle.answer.length - 1, activeSlotIdx + 1);
      render();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      verifyActivePuzzle(activePuzzleId);
    }
  });

  window.addEventListener('resize', () => {
    syncStickyTop();
    positionOverlays();
  });

  // Guard against mobile browsers forcing scroll jumps when focusing the note input
  let lockedScrollY = null;
  let unlockTimer = null;
  const clearScrollLock = () => {
    lockedScrollY = null;
    if (unlockTimer) {
      clearTimeout(unlockTimer);
      unlockTimer = null;
    }
  };
  const restoreLockedScroll = () => {
    if (lockedScrollY === null) return;
    if (Math.abs(window.scrollY - lockedScrollY) > 2) {
      window.scrollTo({ top: lockedScrollY, behavior: 'instant' });
    }
  };
  window.addEventListener('touchmove', clearScrollLock, { passive: true });
  window.addEventListener('wheel', clearScrollLock, { passive: true });
  root.addEventListener('pointerdown', (e) => {
    if (e.target && e.target.dataset && e.target.dataset.role === 'note-input') {
      lockedScrollY = window.scrollY;
      if (unlockTimer) clearTimeout(unlockTimer);
      unlockTimer = setTimeout(clearScrollLock, 420);
    }
  });
  root.addEventListener('focusin', (e) => {
    if (e.target && e.target.dataset && e.target.dataset.role === 'note-input') {
      if (lockedScrollY === null) lockedScrollY = window.scrollY;
      requestAnimationFrame(restoreLockedScroll);
      setTimeout(restoreLockedScroll, 90);
      setTimeout(restoreLockedScroll, 240);
      if (unlockTimer) clearTimeout(unlockTimer);
      unlockTimer = setTimeout(clearScrollLock, 420);
    }
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', restoreLockedScroll);
  }

  render();
}
