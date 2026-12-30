/** Chapter 2: Time, simple vs compound interest, Rule of 72, discount vs points */
export default {
  id: 'ch2',
  index: 1,
  iconGlyph: 'interest',
  docs: [
    {
      id: 'doc_2_1',
      titleGlyphs: ['time', 'simple', 'compound'],
      diagram: { type: 'compound_chart' },
      lines: [
        ['d6', 'd0', 'sec', 'eq', 'd1', 'min'],
        ['d6', 'd0', 'min', 'eq', 'd1', 'hour'],
        ['d2', 'd4', 'hour', 'eq', 'd1', 'day'],
        ['d3', 'd6', 'd5', 'day', 'eq', 'd1', 'year'],
        ['d1', 'year', 'before', 'arrow', 'd1', 'year', 'after'],
        ['value', 'd1', 'd0', 'd0', 'add', 'simple', 'interest', 'd1', 'd0', 'pct', 'div', 'year'],
        ['d3', 'year', 'after', 'eq', 'd1', 'd3', 'd0'],
        ['value', 'd1', 'd0', 'd0', 'add', 'compound', 'interest', 'd1', 'd0', 'pct', 'div', 'year'],
        ['d3', 'year', 'after', 'eq', 'd1', 'd3', 'd3', 'dot', 'd1'],
        ['compound', 'gt', 'simple', 'arrow', 'true'],
      ],
      puzzles: [
        {
          id: 'p_2_1',
          prompt: [
            'value', 'd1', 'd0', 'd0', { sep: true },
            'compound', 'interest', 'add', 'd2', 'd0', 'pct', 'div', 'year', { sep: true },
            'd2', 'year', 'after', 'eq', { slot: 0 }, { slot: 1 }, { slot: 2 },
          ],
          answer: ['d1', 'd4', 'd4'],
        },
      ],
    },
    {
      id: 'doc_2_2',
      titleGlyphs: ['d7', 'd2', 'double', 'value'],
      diagram: { type: 'rule72_table' },
      lines: [
        ['compound', 'interest', 'add', 'd6', 'pct', 'div', 'year', 'arrow', 'double', 'value', 'approx', 'd1', 'd2', 'year'],
        ['compound', 'interest', 'add', 'd8', 'pct', 'div', 'year', 'arrow', 'double', 'value', 'approx', 'd9', 'year'],
        ['compound', 'interest', 'add', 'd9', 'pct', 'div', 'year', 'arrow', 'double', 'value', 'approx', 'd8', 'year'],
        ['compound', 'interest', 'add', 'd3', 'pct', 'div', 'year', 'arrow', 'double', 'value', 'approx', 'd2', 'd4', 'year'],
        ['compound', 'interest', 'add', 'd1', 'd2', 'pct', 'div', 'year', 'arrow', 'double', 'value', 'approx', 'd6', 'year'],
        ['year', 'approx', 'd7', 'd2', 'div', 'interest'],
      ],
      puzzles: [
        {
          id: 'p_2_2',
          prompt: [
            'compound', 'interest', 'add', 'd4', 'pct', 'div', 'year',
            'arrow', 'double', 'value', 'approx', { slot: 0 }, { slot: 1 }, 'year',
          ],
          answer: ['d1', 'd8'],
        },
      ],
    },
    {
      id: 'doc_2_3',
      titleGlyphs: ['discount', 'neq', 'points'],
      diagram: { type: 'discount_vs_points' },
      lines: [
        ['d2', 'd0', 'pct', 'discount', 'arrow', 'pay', 'd8', 'd0', 'get', 'd1', 'd0', 'd0', 'eq', 'd8', 'd0', 'pct'],
        ['d2', 'd0', 'pct', 'points', 'arrow', 'pay', 'd1', 'd0', 'd0', 'get', 'd1', 'd2', 'd0', 'approx', 'd8', 'd3', 'dot', 'd3', 'pct'],
        ['d2', 'd0', 'pct', 'discount', 'gt', 'd2', 'd0', 'pct', 'points', 'arrow', 'good'],
        ['d5', 'd0', 'pct', 'discount', 'eq', 'd1', 'd0', 'd0', 'pct', 'points'],
        ['pay', 'd5', 'd0', 'div', 'd1', 'd0', 'd0', 'eq', 'd5', 'd0', 'pct'],
        ['pay', 'd1', 'd0', 'd0', 'div', 'd2', 'd0', 'd0', 'eq', 'd5', 'd0', 'pct'],
        ['d1', 'd0', 'pct', 'discount', 'approx', 'd1', 'd1', 'dot', 'd1', 'pct', 'points'],
        ['d2', 'd0', 'pct', 'points', 'eq', 'd2', 'd0', 'pct', 'discount', 'arrow', 'bad'],
      ],
      puzzles: [
        {
          id: 'p_2_3',
          prompt: ['d2', 'd0', 'pct', 'discount', 'eq', { slot: 0 }, { slot: 1 }, 'pct', 'points'],
          answer: ['d2', 'd5'],
        },
      ],
    },
  ],
};
