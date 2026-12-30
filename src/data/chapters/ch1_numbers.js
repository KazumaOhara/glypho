/** Chapter 1: Number system, arithmetic, logic, fractions, and proportions */
export default {
  id: 'ch1',
  index: 0,
  iconGlyph: 'd1',
  docs: [
    {
      id: 'doc_1_1',
      titleGlyphs: ['d0', 'arrow', 'd9'],
      diagram: { type: 'dots_rosetta' },
      lines: [
        ['d0', 'eq', 'd0'],
        ['d1', 'd0', 'eq', 'd9', 'add', 'd1'],
        ['d1', 'd2', 'eq', 'd1', 'd0', 'add', 'd2'],
        ['d2', 'd0', 'eq', 'd1', 'd0', 'add', 'd1', 'd0'],
      ],
      puzzles: [
        {
          id: 'p_1_1a',
          diagram: { type: 'dots_prompt', count: 15 },
          prompt: [{ slot: 0 }, { slot: 1 }],
          prefix: ['eq'],
          answer: ['d1', 'd5'],
        },
        {
          id: 'p_1_1b',
          diagram: { type: 'dots_prompt', count: 27 },
          prompt: [{ slot: 0 }, { slot: 1 }],
          prefix: ['eq'],
          answer: ['d2', 'd7'],
        },
      ],
    },
    {
      id: 'doc_1_2',
      titleGlyphs: ['add', 'sub', 'mul', 'div'],
      lines: [
        ['d2', 'add', 'd3', 'eq', 'd5'],
        ['d9', 'sub', 'd4', 'eq', 'd5'],
        ['d3', 'mul', 'd4', 'eq', 'd1', 'd2'],
        ['d1', 'd8', 'div', 'd3', 'eq', 'd6'],
        ['d7', 'gt', 'd3', 'arrow', 'true'],
        ['d7', 'lt', 'd3', 'arrow', 'false'],
        ['d4', 'neq', 'd5', 'arrow', 'true'],
        ['d4', 'eq', 'd4', 'arrow', 'same'],
        ['not', 'true', 'eq', 'false'],
        ['not', 'false', 'eq', 'true'],
        ['d1', 'add', 'qmark', 'eq', 'd4', 'arrow', 'qmark', 'eq', 'd3'],
      ],
      puzzles: [
        {
          id: 'p_1_2a',
          prompt: ['d8', 'mul', 'd7', 'sub', 'd6', 'eq', { slot: 0 }, { slot: 1 }],
          answer: ['d5', 'd0'],
        },
        {
          id: 'p_1_2b',
          prompt: ['d4', 'd2', 'div', 'd6', 'lt', 'd5', 'arrow', { slot: 0 }],
          answer: ['false'],
        },
      ],
    },
    {
      id: 'doc_1_3',
      titleGlyphs: ['pct', 'half', 'double'],
      diagram: { type: 'fraction_bars' },
      lines: [
        ['d1', 'div', 'd2', 'eq', 'd0', 'dot', 'd5', 'eq', 'd5', 'd0', 'pct', 'eq', 'half'],
        ['d1', 'div', 'd4', 'eq', 'd0', 'dot', 'd2', 'd5', 'eq', 'd2', 'd5', 'pct'],
        ['d1', 'div', 'd1', 'd0', 'eq', 'd0', 'dot', 'd1', 'eq', 'd1', 'd0', 'pct'],
        ['d1', 'div', 'd3', 'approx', 'd0', 'dot', 'd3', 'd3', 'approx', 'd3', 'd3', 'pct'],
        ['double', 'd2', 'd5', 'eq', 'd5', 'd0'],
        ['d1', 'd0', 'arrow', 'd2', 'd0', 'eq', 'up'],
        ['d2', 'd0', 'arrow', 'd1', 'd0', 'eq', 'down'],
        ['total', 'd1', 'd0', 'add', 'd2', 'd0', 'add', 'd3', 'd0', 'eq', 'd6', 'd0'],
      ],
      puzzles: [
        {
          id: 'p_1_3a',
          prompt: ['d2', 'd0', 'd0', 'mul', 'd1', 'd5', 'pct', 'eq', { slot: 0 }, { slot: 1 }],
          answer: ['d3', 'd0'],
        },
        {
          id: 'p_1_3b',
          prompt: ['d3', 'div', 'd4', 'eq', { slot: 0 }, { slot: 1 }, 'pct'],
          answer: ['d7', 'd5'],
        },
      ],
    },
  ],
};
