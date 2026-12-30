/**
 * @typedef {Object} GlyphDef
 * @property {string} id
 * @property {'digit'|'logic'|'time'|'finance'|'chem'|'physics'|'health'|'stats'|'ui'} group
 * @property {string} svg Inner SVG markup for viewBox="0 0 48 48"
 * @property {string[]} def Alien-to-alien lexicon definition (glyph IDs only)
 */

/** @type {GlyphDef[]} */
export const GLYPHS = [
  // ── Digits (11) ──────────────────────────────────────────────────────────
  {
    id: 'd0',
    group: 'digit',
    svg: '<path d="M12 8V40"/><circle cx="27" cy="24" r="9"/>',
    def: ['d1', 'sub', 'd1'],
  },
  {
    id: 'd1',
    group: 'digit',
    svg: '<path d="M12 8V40M12 24H33"/>',
    def: ['d0', 'add', 'd1'],
  },
  {
    id: 'd2',
    group: 'digit',
    svg: '<path d="M12 8V40M12 18H33M12 30H33"/>',
    def: ['d1', 'add', 'd1'],
  },
  {
    id: 'd3',
    group: 'digit',
    svg: '<path d="M12 8V40M12 14H33M12 24H33M12 34H33"/>',
    def: ['d2', 'add', 'd1'],
  },
  {
    id: 'd4',
    group: 'digit',
    svg: '<path d="M12 8V40M12 15H33V33H12"/>',
    def: ['d2', 'add', 'd2'],
  },
  {
    id: 'd5',
    group: 'digit',
    svg: '<path d="M12 8V40"/><path d="M12 9H35L27 19H12Z" fill="currentColor"/>',
    def: ['d4', 'add', 'd1'],
  },
  {
    id: 'd6',
    group: 'digit',
    svg: '<path d="M12 8V40M12 28H33"/><path d="M12 9H35L27 19H12Z" fill="currentColor"/>',
    def: ['d5', 'add', 'd1'],
  },
  {
    id: 'd7',
    group: 'digit',
    svg: '<path d="M12 8V40M12 26H33M12 35H33"/><path d="M12 9H35L27 19H12Z" fill="currentColor"/>',
    def: ['d5', 'add', 'd2'],
  },
  {
    id: 'd8',
    group: 'digit',
    svg: '<path d="M12 8V40M12 24H33M12 31H33M12 38H33"/><path d="M12 9H35L27 19H12Z" fill="currentColor"/>',
    def: ['d5', 'add', 'd3'],
  },
  {
    id: 'd9',
    group: 'digit',
    svg: '<path d="M12 8V40M12 24H33V38H12"/><path d="M12 9H35L27 19H12Z" fill="currentColor"/>',
    def: ['d5', 'add', 'd4'],
  },
  {
    id: 'dot',
    group: 'digit',
    svg: '<path d="M24 31L29 36L24 41L19 36Z" fill="currentColor"/>',
    def: ['d1', 'div', 'd1', 'd0'],
  },

  // ── Operators & Logic (17) ───────────────────────────────────────────────
  {
    id: 'eq',
    group: 'logic',
    svg: '<path d="M11 19H37M11 29H37"/>',
    def: ['same', 'value'],
  },
  {
    id: 'neq',
    group: 'logic',
    svg: '<path d="M11 19H37M11 29H37M15 38L33 10"/>',
    def: ['not', 'eq'],
  },
  {
    id: 'add',
    group: 'logic',
    svg: '<path d="M24 11V37M11 24H37"/>',
    def: ['d1', 'add', 'd1', 'eq', 'd2'],
  },
  {
    id: 'sub',
    group: 'logic',
    svg: '<path d="M11 24H37"/>',
    def: ['d2', 'sub', 'd1', 'eq', 'd1'],
  },
  {
    id: 'mul',
    group: 'logic',
    svg: '<path d="M14 14L34 34M34 14L14 34"/>',
    def: ['d2', 'mul', 'd3', 'eq', 'd6'],
  },
  {
    id: 'div',
    group: 'logic',
    svg: '<path d="M11 24H37"/><circle cx="24" cy="14" r="2.8" fill="currentColor"/><circle cx="24" cy="34" r="2.8" fill="currentColor"/>',
    def: ['d6', 'div', 'd2', 'eq', 'd3'],
  },
  {
    id: 'gt',
    group: 'logic',
    svg: '<path d="M14 12L34 24L14 36"/>',
    def: ['d5', 'gt', 'd2', 'arrow', 'true'],
  },
  {
    id: 'lt',
    group: 'logic',
    svg: '<path d="M34 12L14 24L34 36"/>',
    def: ['d2', 'lt', 'd5', 'arrow', 'true'],
  },
  {
    id: 'approx',
    group: 'logic',
    svg: '<path d="M10 19Q17 13 24 19T38 19M10 29Q17 23 24 29T38 29"/>',
    def: ['d1', 'd0', 'd0', 'approx', 'd9', 'd9'],
  },
  {
    id: 'pct',
    group: 'logic',
    svg: '<path d="M13 36L35 12"/><circle cx="15" cy="15" r="4.5"/><circle cx="33" cy="33" r="4.5"/>',
    def: ['d1', 'div', 'd1', 'd0', 'd0'],
  },
  {
    id: 'arrow',
    group: 'logic',
    svg: '<path d="M9 24H37M28 15L38 24L28 33"/>',
    def: ['before', 'arrow', 'after'],
  },
  {
    id: 'true',
    group: 'logic',
    svg: '<circle cx="24" cy="24" r="14"/><circle cx="24" cy="24" r="5" fill="currentColor"/>',
    def: ['d1', 'eq', 'd1', 'arrow', 'true'],
  },
  {
    id: 'false',
    group: 'logic',
    svg: '<circle cx="24" cy="24" r="14"/><path d="M14 34L34 14"/>',
    def: ['not', 'true'],
  },
  {
    id: 'not',
    group: 'logic',
    svg: '<rect x="11" y="11" width="26" height="26" rx="3"/><path d="M11 37L37 11"/>',
    def: ['not', 'true', 'eq', 'false'],
  },
  {
    id: 'and',
    group: 'logic',
    svg: '<circle cx="18" cy="24" r="9"/><circle cx="30" cy="24" r="9"/><path d="M24 17V31"/>',
    def: ['true', 'and', 'true', 'arrow', 'true'],
  },
  {
    id: 'if',
    group: 'logic',
    svg: '<path d="M24 9L38 24L24 39L10 24Z"/><circle cx="24" cy="24" r="3" fill="currentColor"/>',
    def: ['if', 'true', 'arrow', 'know'],
  },
  {
    id: 'qmark',
    group: 'logic',
    svg: '<path d="M16 17A8 8 0 1 1 28 24L24 27V31"/><circle cx="24" cy="38" r="2.2" fill="currentColor"/>',
    def: ['not', 'know'],
  },

  // ── Magnitude & Time (15) ────────────────────────────────────────────────
  {
    id: 'same',
    group: 'time',
    svg: '<rect x="10" y="16" width="11" height="16"/><rect x="27" y="16" width="11" height="16"/>',
    def: ['not', 'neq'],
  },
  {
    id: 'up',
    group: 'time',
    svg: '<path d="M24 39V11M14 21L24 11L34 21"/>',
    def: ['d1', 'arrow', 'd2'],
  },
  {
    id: 'down',
    group: 'time',
    svg: '<path d="M24 9V37M14 27L24 37L34 27"/>',
    def: ['not', 'up'],
  },
  {
    id: 'max',
    group: 'time',
    svg: '<path d="M10 10H38M24 39V16M15 25L24 16L33 25"/>',
    def: ['up', 'eq', 'max'],
  },
  {
    id: 'half',
    group: 'time',
    svg: '<circle cx="24" cy="24" r="13"/><path d="M24 11A13 13 0 0 0 24 37Z" fill="currentColor"/>',
    def: ['d1', 'div', 'd2'],
  },
  {
    id: 'double',
    group: 'time',
    svg: '<path d="M16 14L24 24L16 34L8 24ZM32 14L40 24L32 34L24 24Z"/>',
    def: ['mul', 'd2'],
  },
  {
    id: 'total',
    group: 'time',
    svg: '<rect x="10" y="10" width="28" height="28" rx="3"/><circle cx="18" cy="18" r="2.6" fill="currentColor"/><circle cx="30" cy="18" r="2.6" fill="currentColor"/><circle cx="18" cy="30" r="2.6" fill="currentColor"/><circle cx="30" cy="30" r="2.6" fill="currentColor"/>',
    def: ['d1', 'add', 'd2', 'eq', 'total', 'd3'],
  },
  {
    id: 'time',
    group: 'time',
    svg: '<circle cx="24" cy="24" r="14"/><path d="M24 24V14M24 24L31 28"/>',
    def: ['sec', 'min', 'hour', 'day', 'year'],
  },
  {
    id: 'sec',
    group: 'time',
    svg: '<circle cx="24" cy="21" r="11"/><path d="M24 21V14"/><circle cx="24" cy="39" r="2.6" fill="currentColor"/>',
    def: ['d6', 'd0', 'sec', 'eq', 'd1', 'min'],
  },
  {
    id: 'min',
    group: 'time',
    svg: '<circle cx="24" cy="21" r="11"/><path d="M24 21V14"/><circle cx="19" cy="39" r="2.4" fill="currentColor"/><circle cx="29" cy="39" r="2.4" fill="currentColor"/>',
    def: ['d6', 'd0', 'min', 'eq', 'd1', 'hour'],
  },
  {
    id: 'hour',
    group: 'time',
    svg: '<circle cx="24" cy="21" r="11"/><path d="M24 21V14M24 21L30 24"/><circle cx="16" cy="39" r="2.2" fill="currentColor"/><circle cx="24" cy="39" r="2.2" fill="currentColor"/><circle cx="32" cy="39" r="2.2" fill="currentColor"/>',
    def: ['d2', 'd4', 'hour', 'eq', 'd1', 'day'],
  },
  {
    id: 'day',
    group: 'time',
    svg: '<path d="M9 31H39M13 31A11 11 0 0 1 35 31M24 10V15M13 15L16 18M35 15L32 18"/>',
    def: ['d2', 'd4', 'hour'],
  },
  {
    id: 'year',
    group: 'time',
    svg: '<circle cx="24" cy="24" r="15" stroke-dasharray="4 3"/><circle cx="24" cy="24" r="7"/><circle cx="39" cy="24" r="2.8" fill="currentColor"/>',
    def: ['d3', 'd6', 'd5', 'day'],
  },
  {
    id: 'before',
    group: 'time',
    svg: '<path d="M12 10V38M38 24H18M25 16L17 24L25 32"/>',
    def: ['d1', 'before', 'd2'],
  },
  {
    id: 'after',
    group: 'time',
    svg: '<path d="M36 10V38M10 24H30M23 16L31 24L23 32"/>',
    def: ['d2', 'after', 'd1'],
  },

  // ── Finance — Ch.2 (10) ──────────────────────────────────────────────────
  {
    id: 'value',
    group: 'finance',
    svg: '<path d="M24 8L37 24L24 40L11 24Z"/><path d="M24 15L30 24L24 33L18 24Z"/>',
    def: ['pay', 'eq', 'get', 'value'],
  },
  {
    id: 'pay',
    group: 'finance',
    svg: '<path d="M24 10L34 22L24 34L14 22Z"/><path d="M24 34V42M18 37L24 42L30 37"/>',
    def: ['value', 'down'],
  },
  {
    id: 'get',
    group: 'finance',
    svg: '<path d="M24 14L34 26L24 38L14 26Z"/><path d="M24 14V6M18 11L24 6L30 11"/>',
    def: ['value', 'up'],
  },
  {
    id: 'interest',
    group: 'finance',
    svg: '<path d="M10 35L19 25L27 29L37 13"/><circle cx="37" cy="13" r="3" fill="currentColor"/><path d="M10 13L18 13M14 9V17"/>',
    def: ['value', 'up', 'div', 'year'],
  },
  {
    id: 'simple',
    group: 'finance',
    svg: '<path d="M10 36L38 14M10 36H38"/>',
    def: ['interest', 'same', 'year'],
  },
  {
    id: 'compound',
    group: 'finance',
    svg: '<path d="M10 36Q28 35 37 10M10 36H38"/>',
    def: ['interest', 'mul', 'value', 'after', 'year'],
  },
  {
    id: 'discount',
    group: 'finance',
    svg: '<path d="M10 16H28L38 24L28 32H10ZM16 24H26"/><circle cx="31" cy="24" r="2" fill="currentColor"/>',
    def: ['pay', 'down', 'pct'],
  },
  {
    id: 'points',
    group: 'finance',
    svg: '<path d="M10 16H28L38 24L28 32H10Z"/><path d="M21 19V29M16 24H26"/>',
    def: ['get', 'value', 'after', 'pay'],
  },
  {
    id: 'good',
    group: 'finance',
    svg: '<path d="M24 10L38 35H10Z"/><circle cx="24" cy="27" r="2.8" fill="currentColor"/>',
    def: ['true', 'good'],
  },
  {
    id: 'bad',
    group: 'finance',
    svg: '<path d="M24 38L38 13H10ZM14 34L34 14"/>',
    def: ['not', 'good'],
  },

  // ── Chemistry & Food Safety — Ch.3 (18) ──────────────────────────────────
  {
    id: 'water',
    group: 'chem',
    svg: '<path d="M9 19Q16 12 24 19T39 19M9 30Q16 23 24 30T39 30"/>',
    def: ['temp', 'eq', 'd0', 'arrow', 'solid'],
  },
  {
    id: 'temp',
    group: 'chem',
    svg: '<path d="M20 9A4 4 0 0 1 28 9V28A7 7 0 1 1 20 28Z"/><path d="M24 22V33"/><circle cx="24" cy="34" r="3" fill="currentColor"/>',
    def: ['cold', 'arrow', 'hot'],
  },
  {
    id: 'hot',
    group: 'chem',
    svg: '<path d="M15 36Q19 28 15 21T15 10M24 36Q28 28 24 21T24 10M33 36Q37 28 33 21T33 10"/>',
    def: ['temp', 'up'],
  },
  {
    id: 'cold',
    group: 'chem',
    svg: '<path d="M24 8V40M10 16L38 32M38 16L10 32M20 12L24 15L28 12M20 36L24 33L28 36"/>',
    def: ['temp', 'down'],
  },
  {
    id: 'solid',
    group: 'chem',
    svg: '<rect x="11" y="11" width="26" height="26"/><circle cx="19" cy="19" r="2.2" fill="currentColor"/><circle cx="29" cy="19" r="2.2" fill="currentColor"/><circle cx="19" cy="29" r="2.2" fill="currentColor"/><circle cx="29" cy="29" r="2.2" fill="currentColor"/>',
    def: ['water', 'lt', 'd0', 'temp'],
  },
  {
    id: 'liquid',
    group: 'chem',
    svg: '<path d="M11 11V37H37V11M11 24Q17 19 24 24T37 24"/><circle cx="19" cy="31" r="2.2" fill="currentColor"/><circle cx="29" cy="30" r="2.2" fill="currentColor"/>',
    def: ['water', 'gt', 'd0', 'temp', 'lt', 'd1', 'd0', 'd0', 'temp'],
  },
  {
    id: 'gas',
    group: 'chem',
    svg: '<path d="M11 11H37V37H11Z" stroke-dasharray="4 4"/><circle cx="18" cy="19" r="2.2" fill="currentColor"/><circle cx="31" cy="17" r="2.2" fill="currentColor"/><circle cx="25" cy="30" r="2.2" fill="currentColor"/>',
    def: ['water', 'gt', 'd1', 'd0', 'd0', 'temp'],
  },
  {
    id: 'ph',
    group: 'chem',
    svg: '<path d="M9 30H39M24 30V18M17 18L24 11L31 18"/>',
    def: ['d0', 'acid', 'd7', 'neutral', 'd1', 'd4', 'alkali'],
  },
  {
    id: 'acid',
    group: 'chem',
    svg: '<path d="M10 34H38M24 34L13 14M13 14H23"/><circle cx="18" cy="23" r="2.5" fill="currentColor"/>',
    def: ['ph', 'lt', 'd7'],
  },
  {
    id: 'alkali',
    group: 'chem',
    svg: '<path d="M10 34H38M24 34L35 14M25 14H35"/><circle cx="30" cy="23" r="2.5" fill="currentColor"/>',
    def: ['ph', 'gt', 'd7'],
  },
  {
    id: 'neutral',
    group: 'chem',
    svg: '<path d="M10 34H38M24 34V12"/><circle cx="24" cy="12" r="3.5" fill="currentColor"/>',
    def: ['ph', 'eq', 'd7'],
  },
  {
    id: 'mix',
    group: 'chem',
    svg: '<path d="M11 14L24 27L37 14M24 27V39"/><circle cx="19" cy="12" r="2.5"/><circle cx="29" cy="12" r="2.5"/>',
    def: ['acid', 'add', 'alkali', 'arrow', 'neutral'],
  },
  {
    id: 'limescale',
    group: 'chem',
    svg: '<path d="M10 14H26V22M10 36Q17 28 24 34T38 30"/><circle cx="20" cy="27" r="2" fill="currentColor"/><circle cx="28" cy="25" r="1.8" fill="currentColor"/><circle cx="34" cy="34" r="2.2" fill="currentColor"/>',
    def: ['limescale', 'add', 'acid', 'arrow', 'clean'],
  },
  {
    id: 'grease',
    group: 'chem',
    svg: '<path d="M14 25C10 15 24 8 31 15C40 16 40 31 30 34C23 40 10 34 14 25Z"/><circle cx="22" cy="23" r="2.4" fill="currentColor"/>',
    def: ['grease', 'add', 'alkali', 'arrow', 'clean'],
  },
  {
    id: 'clean',
    group: 'chem',
    svg: '<path d="M24 8L27 21L40 24L27 27L24 40L21 27L8 24L21 21Z"/>',
    def: ['not', 'grease', 'and', 'not', 'limescale'],
  },
  {
    id: 'food',
    group: 'chem',
    svg: '<path d="M9 28H39A15 11 0 0 1 9 28ZM24 10V18M17 12V19M31 12V19"/>',
    def: ['body', 'energy'],
  },
  {
    id: 'microbe',
    group: 'chem',
    svg: '<circle cx="24" cy="24" r="9"/><path d="M24 9V15M24 33V39M9 24H15M33 24H39M13 13L18 18M35 13L30 18M13 35L18 30M35 35L30 30"/>',
    def: ['food', 'temp', 'd1', 'd0', 'arrow', 'd6', 'd0', 'multiply'],
  },
  {
    id: 'multiply',
    group: 'chem',
    svg: '<circle cx="15" cy="24" r="6"/><circle cx="33" cy="15" r="5"/><circle cx="33" cy="33" r="5"/><path d="M21 21L28 17M21 27L28 31"/>',
    def: ['d1', 'arrow', 'd2', 'arrow', 'd4', 'arrow', 'd8'],
  },

  // ── Physics & Waves — Ch.4 (12) ──────────────────────────────────────────
  {
    id: 'energy',
    group: 'physics',
    svg: '<path d="M27 8L12 26H24L21 40L36 22H24Z"/>',
    def: ['power', 'mul', 'hour'],
  },
  {
    id: 'power',
    group: 'physics',
    svg: '<circle cx="24" cy="24" r="14"/><path d="M26 13L18 24H25L22 35L30 24H23Z"/>',
    def: ['volt', 'mul', 'amp'],
  },
  {
    id: 'volt',
    group: 'physics',
    svg: '<path d="M12 13L24 37L36 13M18 13H30"/>',
    def: ['power', 'div', 'amp'],
  },
  {
    id: 'amp',
    group: 'physics',
    svg: '<path d="M12 36L24 11L36 36M16 27H32"/>',
    def: ['power', 'div', 'volt'],
  },
  {
    id: 'breaker',
    group: 'physics',
    svg: '<rect x="12" y="10" width="24" height="28" rx="2"/><path d="M18 30L30 16M18 18H30" stroke-dasharray="3 3"/><circle cx="18" cy="30" r="2.2" fill="currentColor"/><circle cx="30" cy="18" r="2.2" fill="currentColor"/>',
    def: ['power', 'gt', 'max', 'arrow', 'breaker'],
  },
  {
    id: 'heat_move',
    group: 'physics',
    svg: '<rect x="9" y="15" width="9" height="18"/><rect x="30" y="15" width="9" height="18"/><path d="M18 24H29M24 19L29 24L24 29"/>',
    def: ['energy', 'd1', 'd0', 'd0', 'arrow', 'hot', 'd3', 'd0', 'd0'],
  },
  {
    id: 'heat_make',
    group: 'physics',
    svg: '<rect x="12" y="11" width="24" height="26" rx="3"/><path d="M18 31Q21 24 18 18M24 31Q27 24 24 18M30 31Q33 24 30 18"/>',
    def: ['energy', 'd3', 'd0', 'd0', 'arrow', 'hot', 'd3', 'd0', 'd0'],
  },
  {
    id: 'light',
    group: 'physics',
    svg: '<circle cx="24" cy="24" r="6"/><path d="M24 7V13M24 35V41M7 24H13M35 24H41M12 12L16 16M36 12L32 16M12 36L16 32M36 36L32 32"/>',
    def: ['speed', 'gt', 'sound'],
  },
  {
    id: 'sound',
    group: 'physics',
    svg: '<path d="M10 24Q15 10 20 24T30 24T39 24"/>',
    def: ['d3', 'd4', 'd0', 'div', 'sec'],
  },
  {
    id: 'dist',
    group: 'physics',
    svg: '<path d="M9 17V31M39 17V31M9 24H39M16 19L9 24L16 29M32 19L39 24L32 29"/>',
    def: ['speed', 'mul', 'time'],
  },
  {
    id: 'speed',
    group: 'physics',
    svg: '<path d="M8 16H26M12 24H38M8 32H22M31 18L39 24L31 30"/>',
    def: ['dist', 'div', 'time'],
  },
  {
    id: 'thunder',
    group: 'physics',
    svg: '<path d="M14 22A8 8 0 0 1 28 17A7 7 0 0 1 35 26H14A5 5 0 0 1 14 22ZM25 26L19 34H25L21 41"/>',
    def: ['light', 'before', 'sound'],
  },

  // ── Health & Sleep — Ch.5 (12) ───────────────────────────────────────────
  {
    id: 'body',
    group: 'health',
    svg: '<circle cx="24" cy="12" r="5"/><path d="M24 17V31M13 22H35M24 31L16 40M24 31L32 40"/>',
    def: ['food', 'and', 'sleep', 'arrow', 'body', 'good'],
  },
  {
    id: 'mass',
    group: 'health',
    svg: '<path d="M10 35H38M14 35L18 20H30L34 35M21 20A3 3 0 0 1 27 20"/>',
    def: ['carb', 'd1', 'mass', 'eq', 'd4', 'kcal'],
  },
  {
    id: 'kcal',
    group: 'health',
    svg: '<path d="M24 9C31 18 35 22 35 29A11 11 0 1 1 13 29C13 22 18 19 20 15C21 18 23 19 24 9Z"/>',
    def: ['body', 'energy'],
  },
  {
    id: 'carb',
    group: 'health',
    svg: '<path d="M24 9L37 16.5V31.5L24 39L11 31.5V16.5Z"/>',
    def: ['d1', 'mass', 'eq', 'd4', 'kcal'],
  },
  {
    id: 'protein',
    group: 'health',
    svg: '<circle cx="13" cy="24" r="5"/><circle cx="24" cy="16" r="5"/><circle cx="35" cy="24" r="5"/><path d="M17 21L20 19M28 19L31 21M18 26H30"/>',
    def: ['d1', 'mass', 'eq', 'd4', 'kcal'],
  },
  {
    id: 'fat',
    group: 'health',
    svg: '<path d="M12 10V38M12 14H36M12 24H36M12 34H36"/><circle cx="12" cy="14" r="2.5" fill="currentColor"/><circle cx="12" cy="24" r="2.5" fill="currentColor"/><circle cx="12" cy="34" r="2.5" fill="currentColor"/>',
    def: ['d1', 'mass', 'eq', 'd9', 'kcal'],
  },
  {
    id: 'sleep',
    group: 'health',
    svg: '<path d="M29 10A14 14 0 1 0 38 30A10 10 0 1 1 29 10Z"/>',
    def: ['dark', 'arrow', 'hormone', 'up', 'arrow', 'sleep'],
  },
  {
    id: 'awake',
    group: 'health',
    svg: '<path d="M9 24Q24 10 39 24Q24 38 9 24Z"/><circle cx="24" cy="24" r="4.5" fill="currentColor"/>',
    def: ['not', 'sleep'],
  },
  {
    id: 'caffeine',
    group: 'health',
    svg: '<path d="M12 16H31V28A9 9 0 0 1 13 28ZM31 19H35A4 4 0 0 1 35 26H31M18 11V14M25 11V14"/>',
    def: ['d5', 'hour', 'arrow', 'half', 'remain'],
  },
  {
    id: 'dark',
    group: 'health',
    svg: '<circle cx="24" cy="24" r="14" fill="currentColor"/><circle cx="30" cy="19" r="5" fill="var(--bg)"/>',
    def: ['not', 'light'],
  },
  {
    id: 'hormone',
    group: 'health',
    svg: '<path d="M14 18L24 12L34 18V30L24 36L14 30Z"/><circle cx="24" cy="24" r="3" fill="currentColor"/><path d="M24 12V6M34 30L40 34"/>',
    def: ['dark', 'arrow', 'hormone', 'up'],
  },
  {
    id: 'remain',
    group: 'health',
    svg: '<path d="M11 11H37V37H11Z" stroke-dasharray="4 3"/><path d="M11 26H37V37H11Z" fill="currentColor"/>',
    def: ['after', 'time', 'value'],
  },

  // ── Statistics & Ending — Ch.6 (16) ──────────────────────────────────────
  {
    id: 'group',
    group: 'stats',
    svg: '<circle cx="15" cy="16" r="3.5"/><circle cx="33" cy="16" r="3.5"/><circle cx="24" cy="24" r="3.5"/><circle cx="15" cy="33" r="3.5"/><circle cx="33" cy="33" r="3.5"/>',
    def: ['total', 'group'],
  },
  {
    id: 'mean',
    group: 'stats',
    svg: '<path d="M10 24H38M15 35V14M24 35V28M33 35V19"/>',
    def: ['total', 'div', 'group'],
  },
  {
    id: 'median',
    group: 'stats',
    svg: '<path d="M10 35H38M14 35V26M24 35V11M34 35V17"/><circle cx="24" cy="11" r="2.8" fill="currentColor"/>',
    def: ['half', 'group', 'value'],
  },
  {
    id: 'outlier',
    group: 'stats',
    svg: '<path d="M9 36H39"/><circle cx="12" cy="30" r="2.2" fill="currentColor"/><circle cx="17" cy="29" r="2.2" fill="currentColor"/><circle cx="22" cy="31" r="2.2" fill="currentColor"/><circle cx="37" cy="12" r="3.5"/>',
    def: ['outlier', 'arrow', 'mean', 'up'],
  },
  {
    id: 'cause',
    group: 'stats',
    svg: '<circle cx="13" cy="24" r="4.5" fill="currentColor"/><path d="M18 24H33M27 17L35 24L27 31"/><circle cx="37" cy="24" r="3"/>',
    def: ['before', 'cause', 'after'],
  },
  {
    id: 'correlate',
    group: 'stats',
    svg: '<circle cx="13" cy="24" r="4"/><circle cx="35" cy="24" r="4"/><path d="M18 24H30" stroke-dasharray="3 3"/><path d="M22 18L17 24L22 30M26 18L31 24L26 30"/>',
    def: ['correlate', 'neq', 'cause'],
  },
  {
    id: 'test',
    group: 'stats',
    svg: '<circle cx="21" cy="21" r="10"/><path d="M28 28L39 39M16 21H26M21 16V26"/>',
    def: ['test', 'arrow', 'positive', 'and', 'not', 'positive'],
  },
  {
    id: 'positive',
    group: 'stats',
    svg: '<rect x="10" y="10" width="28" height="28" rx="4"/><path d="M24 16V32M16 24H32"/>',
    def: ['test', 'arrow', 'positive'],
  },
  {
    id: 'sick',
    group: 'stats',
    svg: '<circle cx="24" cy="24" r="13"/><path d="M18 18L30 30M30 18L18 30"/>',
    def: ['body', 'bad'],
  },
  {
    id: 'healthy',
    group: 'stats',
    svg: '<circle cx="24" cy="24" r="13"/><path d="M16 24L22 30L33 18"/>',
    def: ['not', 'sick'],
  },
  {
    id: 'know',
    group: 'stats',
    svg: '<circle cx="24" cy="24" r="12"/><path d="M24 12V6M24 42V36M6 24H12M36 24H42"/><circle cx="24" cy="24" r="4" fill="currentColor"/>',
    def: ['not', 'qmark'],
  },
  {
    id: 'observe',
    group: 'stats',
    svg: '<path d="M8 24Q24 9 40 24Q24 39 8 24Z"/><circle cx="24" cy="24" r="6"/><circle cx="24" cy="24" r="2.2" fill="currentColor"/>',
    def: ['observe', 'arrow', 'know'],
  },
  {
    id: 'world',
    group: 'stats',
    svg: '<circle cx="24" cy="24" r="15"/><ellipse cx="24" cy="24" rx="15" ry="6"/><path d="M24 9V39"/>',
    def: ['total', 'observe'],
  },
  {
    id: 'message',
    group: 'stats',
    svg: '<path d="M10 15H38V33H10ZM10 15L24 25L38 15M18 10Q24 5 30 10"/>',
    def: ['we', 'arrow', 'you', 'know'],
  },
  {
    id: 'you',
    group: 'stats',
    svg: '<circle cx="24" cy="17" r="6"/><path d="M12 37A12 10 0 0 1 36 37M24 23V30"/>',
    def: ['observe', 'message'],
  },
  {
    id: 'we',
    group: 'stats',
    svg: '<circle cx="17" cy="17" r="5"/><circle cx="31" cy="17" r="5"/><path d="M8 36A10 9 0 0 1 26 36M22 36A10 9 0 0 1 40 36"/>',
    def: ['we', 'message', 'world'],
  },

  // ── UI System Glyphs (7) ─────────────────────────────────────────────────
  {
    id: 'ui_chapter',
    group: 'ui',
    svg: '<rect x="10" y="10" width="12" height="12"/><rect x="26" y="10" width="12" height="12"/><rect x="10" y="26" width="12" height="12"/><rect x="26" y="26" width="12" height="12"/>',
    def: ['group', 'message'],
  },
  {
    id: 'ui_archive',
    group: 'ui',
    svg: '<path d="M11 11H37V37H11ZM16 19H32M16 25H32M16 31H26"/>',
    def: ['message', 'world'],
  },
  {
    id: 'ui_lexicon',
    group: 'ui',
    svg: '<path d="M10 12H24V38H10ZM24 12H38V38H24M14 20H20M14 26H20M28 20H34M28 26H34"/>',
    def: ['total', 'know'],
  },
  {
    id: 'ui_verify',
    group: 'ui',
    svg: '<path d="M24 8L38 24L24 40L10 24ZM17 24L22 29L31 18"/>',
    def: ['true', 'qmark'],
  },
  {
    id: 'ui_clear',
    group: 'ui',
    svg: '<path d="M14 14L34 34M34 14L14 34"/>',
    def: ['arrow', 'd0'],
  },
  {
    id: 'ui_theme',
    group: 'ui',
    svg: '<circle cx="24" cy="24" r="13"/><path d="M24 11A13 13 0 0 1 24 37Z" fill="currentColor"/>',
    def: ['light', 'and', 'dark'],
  },
  {
    id: 'ui_save',
    group: 'ui',
    svg: '<path d="M12 10H32L38 16V38H12ZM18 10V20H30V10M18 38V28H30V38"/>',
    def: ['remain', 'know'],
  },
];

/** @type {Record<string, GlyphDef>} */
export const GLYPH_MAP = Object.fromEntries(GLYPHS.map((g) => [g.id, g]));

/** Set of glyph IDs that represent digits/decimal point for auto-tightening */
export const DIGIT_IDS = new Set([
  'd0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9', 'dot',
]);

/**
 * Returns inline SVG string for a glyph ID.
 * @param {string} id
 * @param {string} [extraClass]
 */
export function renderGlyphSvg(id, extraClass = '') {
  const g = GLYPH_MAP[id];
  if (!g) return '';
  return `<svg class="ra-svg ${extraClass}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${g.svg}</svg>`;
}
