/**
 * Safe persistence layer with in-memory fallback for restricted iframes.
 * Never throws if localStorage is blocked or full.
 */

const STORAGE_KEY = 'rosetta_archive_state_v1';

/** @type {Record<string, string>} */
const memoryStore = {};

function safeGetItem(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : null;
  }
}

function safeSetItem(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    memoryStore[key] = value;
  }
}

function detectInitialTheme() {
  try {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
  } catch {
    // ignore
  }
  return 'dark';
}

export function createDefaultState() {
  return {
    version: 1,
    notes: /** @type {Record<string, string>} */ ({}),
    tags: /** @type {Record<string, number>} */ ({}),
    solved: /** @type {Record<string, string[]>} */ ({}),
    activeChapter: 0,
    activeView: 'archive', // 'archive' | 'lexicon'
    theme: detectInitialTheme(),
    sound: true,
    endingSeen: false,
  };
}

export function loadState() {
  const base = createDefaultState();
  const raw = safeGetItem(STORAGE_KEY);
  if (!raw) return base;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return base;
    return {
      version: 1,
      notes: parsed.notes && typeof parsed.notes === 'object' ? { ...parsed.notes } : {},
      tags: parsed.tags && typeof parsed.tags === 'object' ? { ...parsed.tags } : {},
      solved: parsed.solved && typeof parsed.solved === 'object' ? { ...parsed.solved } : {},
      activeChapter: Number.isInteger(parsed.activeChapter) && parsed.activeChapter >= 0 ? parsed.activeChapter : 0,
      activeView: parsed.activeView === 'lexicon' ? 'lexicon' : 'archive',
      theme: parsed.theme === 'light' || parsed.theme === 'dark' ? parsed.theme : base.theme,
      sound: typeof parsed.sound === 'boolean' ? parsed.sound : true,
      endingSeen: Boolean(parsed.endingSeen),
    };
  } catch {
    return base;
  }
}

export function saveState(state) {
  try {
    safeSetItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore serialization issues
  }
}

export function exportStateJson(state) {
  return JSON.stringify(state, null, 2);
}

export function parseImportedState(rawJson) {
  const parsed = JSON.parse(rawJson);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('invalid');
  }
  const base = createDefaultState();
  return {
    version: 1,
    notes: parsed.notes && typeof parsed.notes === 'object' ? sanitizeStringMap(parsed.notes) : {},
    tags: parsed.tags && typeof parsed.tags === 'object' ? sanitizeNumberMap(parsed.tags) : {},
    solved: parsed.solved && typeof parsed.solved === 'object' ? sanitizeStringArrayMap(parsed.solved) : {},
    activeChapter: Number.isInteger(parsed.activeChapter) && parsed.activeChapter >= 0 ? parsed.activeChapter : 0,
    activeView: parsed.activeView === 'lexicon' ? 'lexicon' : 'archive',
    theme: parsed.theme === 'light' || parsed.theme === 'dark' ? parsed.theme : base.theme,
    sound: typeof parsed.sound === 'boolean' ? parsed.sound : true,
    endingSeen: Boolean(parsed.endingSeen),
  };
}

function sanitizeStringMap(obj) {
  /** @type {Record<string, string>} */
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === 'string' && v.trim() !== '') out[k] = v;
  }
  return out;
}

function sanitizeNumberMap(obj) {
  /** @type {Record<string, number>} */
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (Number.isInteger(v) && v >= 1 && v <= 5) out[k] = v;
  }
  return out;
}

function sanitizeStringArrayMap(obj) {
  /** @type {Record<string, string[]>} */
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (Array.isArray(v) && v.every((x) => typeof x === 'string')) out[k] = v;
  }
  return out;
}
