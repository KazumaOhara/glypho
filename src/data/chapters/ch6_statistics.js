/** Chapter 6: Mean vs median, correlation vs causation, false positive paradox, final message */
export default {
  id: 'ch6',
  index: 5,
  iconGlyph: 'message',
  docs: [
    {
      id: 'doc_6_1',
      titleGlyphs: ['mean', 'neq', 'median'],
      diagram: { type: 'mean_median_bars' },
      lines: [
        ['group', 'd2', { sep: true }, 'd3', { sep: true }, 'd3', { sep: true }, 'd4', { sep: true }, 'd8', 'arrow', 'mean', 'eq', 'd4', { sep: true }, 'median', 'eq', 'd3'],
        ['group', 'd2', { sep: true }, 'd3', { sep: true }, 'd3', { sep: true }, 'd4', { sep: true }, 'd8', 'd8', 'arrow', 'mean', 'eq', 'd2', 'd0', { sep: true }, 'median', 'eq', 'd3'],
        ['d8', 'd8', 'eq', 'outlier', 'arrow', 'mean', 'up', { sep: true }, 'median', 'same'],
      ],
      puzzles: [
        {
          id: 'p_6_1a',
          prompt: ['group', 'd1', { sep: true }, 'd2', { sep: true }, 'd5', { sep: true }, 'd6', { sep: true }, 'd8', 'd6', 'arrow', 'mean', 'eq', { slot: 0 }, { slot: 1 }],
          answer: ['d2', 'd0'],
        },
        {
          id: 'p_6_1b',
          prompt: ['group', 'd1', { sep: true }, 'd2', { sep: true }, 'd5', { sep: true }, 'd6', { sep: true }, 'd8', 'd6', 'arrow', 'median', 'eq', { slot: 0 }],
          answer: ['d5'],
        },
      ],
    },
    {
      id: 'doc_6_2',
      titleGlyphs: ['correlate', 'cause', 'test'],
      diagram: { type: 'causal_and_bayes' },
      lines: [
        ['temp', 'up', 'cause', 'food', 'cold', 'up'],
        ['temp', 'up', 'cause', 'water', 'bad', 'up'],
        ['food', 'cold', 'correlate', 'water', 'bad', 'arrow', 'correlate', 'neq', 'cause'],
        ['group', 'd1', 'd0', 'd0', 'd0', 'eq', 'd1', 'd0', 'sick', 'add', 'd9', 'd9', 'd0', 'healthy'],
        ['sick', 'd1', 'd0', 'mul', 'd9', 'd0', 'pct', 'positive', 'eq', 'd9', 'positive'],
        ['healthy', 'd9', 'd9', 'd0', 'mul', 'd1', 'd0', 'pct', 'positive', 'eq', 'd9', 'd9', 'positive'],
        ['total', 'positive', 'eq', 'd9', 'add', 'd9', 'd9', 'eq', 'd1', 'd0', 'd8', 'positive'],
        ['if', 'test', 'positive', 'arrow', 'sick', 'eq', 'd9', 'div', 'd1', 'd0', 'd8', 'approx', 'd8', 'dot', 'd3', 'pct'],
      ],
      puzzles: [
        {
          id: 'p_6_2a',
          prompt: ['correlate', 'eq', 'cause', 'arrow', { slot: 0 }],
          answer: ['false'],
        },
        {
          id: 'p_6_2b',
          prompt: [
            'group', 'd1', 'd0', 'd0', 'd0', { sep: true },
            'sick', 'd1', 'd0', 'd0', 'mul', 'd9', 'd0', 'pct', { sep: true },
            'healthy', 'd9', 'd0', 'd0', 'mul', 'd1', 'd0', 'pct',
            'arrow', 'total', 'positive', 'eq', { slot: 0 }, { slot: 1 }, { slot: 2 },
          ],
          answer: ['d1', 'd8', 'd0'],
        },
        {
          id: 'p_6_2c',
          prompt: [
            'sick', 'd1', 'd0', 'd0', { sep: true },
            'healthy', 'd9', 'd0', 'd0', { sep: true },
            'if', 'positive', 'arrow', 'sick', 'eq', { slot: 0 }, { slot: 1 }, 'pct',
          ],
          answer: ['d5', 'd0'],
        },
      ],
    },
    {
      id: 'doc_6_3',
      titleGlyphs: ['we', 'message', 'you'],
      diagram: { type: 'cosmic_message' },
      lines: [
        ['d1', 'add', 'd1', 'eq', 'd2', 'arrow', 'true'],
        ['time', 'mul', 'compound', 'interest', 'arrow', 'value', 'up'],
        ['acid', 'add', 'alkali', 'arrow', 'neutral', 'and', 'temp', 'd1', 'd0', 'arrow', 'd6', 'd0', 'bad'],
        ['volt', 'mul', 'amp', 'eq', 'power', 'and', 'light', 'before', 'sound'],
        ['carb', 'd4', 'protein', 'd4', 'fat', 'd9', 'and', 'dark', 'arrow', 'sleep', 'good'],
        ['outlier', 'arrow', 'mean', 'up', 'and', 'correlate', 'neq', 'cause'],
        ['we', 'observe', 'world'],
        ['we', 'message', 'you'],
        ['you', 'observe', 'message', 'arrow', 'you', 'know'],
      ],
      puzzles: [
        {
          id: 'p_6_3a',
          prompt: ['thunder', 'light', 'd2', 'sec', 'after', 'sound', 'arrow', 'dist', 'eq', { slot: 0 }, { slot: 1 }, { slot: 2 }],
          answer: ['d6', 'd8', 'd0'],
        },
        {
          id: 'p_6_3b',
          prompt: ['d1', 'd0', 'mass', 'fat', 'eq', { slot: 0 }, { slot: 1 }, 'kcal'],
          answer: ['d9', 'd0'],
        },
        {
          id: 'p_6_3c',
          prompt: ['you', 'observe', 'world', 'arrow', 'you', { slot: 0 }],
          answer: ['know'],
        },
      ],
    },
  ],
};
