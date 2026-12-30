/** Chapter 5: Macronutrients (4/4/9 kcal), caffeine half-life, circadian light & sleep */
export default {
  id: 'ch5',
  index: 4,
  iconGlyph: 'body',
  docs: [
    {
      id: 'doc_5_1',
      titleGlyphs: ['carb', 'protein', 'fat', 'kcal'],
      diagram: { type: 'nutrition_cards' },
      lines: [
        ['body', 'energy', 'eq', 'kcal'],
        ['d1', 'mass', 'carb', 'eq', 'd4', 'kcal'],
        ['d1', 'mass', 'protein', 'eq', 'd4', 'kcal'],
        ['d1', 'mass', 'fat', 'eq', 'd9', 'kcal'],
        ['d1', 'd0', 'mass', 'carb', 'add', 'd5', 'mass', 'protein', 'add', 'd1', 'd0', 'mass', 'fat'],
        ['eq', 'd4', 'd0', 'add', 'd2', 'd0', 'add', 'd9', 'd0', 'eq', 'd1', 'd5', 'd0', 'kcal'],
      ],
      puzzles: [
        {
          id: 'p_5_1',
          prompt: [
            'carb', 'd2', 'd0', 'mass', { sep: true },
            'protein', 'd1', 'd0', 'mass', { sep: true },
            'fat', 'd1', 'd0', 'mass',
            'arrow', 'total', 'eq', { slot: 0 }, { slot: 1 }, { slot: 2 }, 'kcal',
          ],
          answer: ['d2', 'd1', 'd0'],
        },
      ],
    },
    {
      id: 'doc_5_2',
      titleGlyphs: ['caffeine', 'half', 'remain'],
      diagram: { type: 'caffeine_decay' },
      lines: [
        ['caffeine', 'd5', 'hour', 'after', 'arrow', 'half', 'remain'],
        ['d0', 'hour', 'd1', 'd0', 'd0', 'pct'],
        ['d5', 'hour', 'd5', 'd0', 'pct', 'remain'],
        ['d1', 'd0', 'hour', 'd2', 'd5', 'pct', 'remain'],
        ['d1', 'd5', 'hour', 'd1', 'd2', 'dot', 'd5', 'pct', 'remain'],
        ['d1', 'd8', 'hour', 'd1', 'd0', 'd0', 'caffeine', 'arrow', 'd2', 'd3', 'hour', 'd5', 'd0', 'remain'],
      ],
      puzzles: [
        {
          id: 'p_5_2',
          prompt: [
            'd1', 'd4', 'hour', 'd2', 'd0', 'd0', 'caffeine',
            'arrow', 'd2', 'd4', 'hour', { slot: 0 }, { slot: 1 }, 'remain',
          ],
          answer: ['d5', 'd0'],
        },
      ],
    },
    {
      id: 'doc_5_3',
      titleGlyphs: ['dark', 'hormone', 'sleep'],
      diagram: { type: 'circadian_cycle' },
      lines: [
        ['not', 'light', 'eq', 'dark'],
        ['not', 'sleep', 'eq', 'awake'],
        ['light', 'up', 'arrow', 'hormone', 'down', 'arrow', 'awake'],
        ['dark', 'arrow', 'hormone', 'up', 'arrow', 'sleep', 'good'],
        ['before', 'sleep', 'light', 'up', 'arrow', 'sleep', 'bad'],
      ],
      puzzles: [
        {
          id: 'p_5_3',
          prompt: [
            'before', 'sleep', 'light', 'down',
            'arrow', 'hormone', { slot: 0 },
            'arrow', 'sleep', { slot: 1 },
          ],
          answer: ['up', 'good'],
        },
      ],
    },
  ],
};
