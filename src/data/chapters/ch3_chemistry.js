/** Chapter 3: Water states, pH/acid/alkali cleaning, neutralization, food-safety danger zone */
export default {
  id: 'ch3',
  index: 2,
  iconGlyph: 'water',
  docs: [
    {
      id: 'doc_3_1',
      titleGlyphs: ['water', 'temp'],
      diagram: { type: 'water_states' },
      lines: [
        ['water', 'temp', 'lt', 'd0', 'arrow', 'solid'],
        ['water', 'temp', 'gt', 'd0', 'and', 'temp', 'lt', 'd1', 'd0', 'd0', 'arrow', 'liquid'],
        ['water', 'temp', 'gt', 'd1', 'd0', 'd0', 'arrow', 'gas'],
        ['solid', 'add', 'hot', 'arrow', 'liquid', 'add', 'hot', 'arrow', 'gas'],
        ['cold', 'eq', 'temp', 'down'],
        ['hot', 'eq', 'temp', 'up'],
      ],
      puzzles: [
        {
          id: 'p_3_1',
          prompt: ['gas', 'add', 'cold', 'arrow', { slot: 0 }, 'add', 'cold', 'arrow', 'solid'],
          answer: ['liquid'],
        },
      ],
    },
    {
      id: 'doc_3_2',
      titleGlyphs: ['ph', 'acid', 'alkali'],
      diagram: { type: 'ph_cleaning' },
      lines: [
        ['ph', 'lt', 'd7', 'arrow', 'acid'],
        ['ph', 'eq', 'd7', 'arrow', 'neutral'],
        ['ph', 'gt', 'd7', 'arrow', 'alkali'],
        ['limescale', 'add', 'acid', 'arrow', 'clean'],
        ['grease', 'add', 'alkali', 'arrow', 'clean'],
        ['limescale', 'add', 'alkali', 'arrow', 'not', 'clean'],
        ['grease', 'add', 'acid', 'arrow', 'not', 'clean'],
        ['mix', 'acid', 'and', 'alkali', 'arrow', 'neutral', 'arrow', 'not', 'clean'],
      ],
      puzzles: [
        {
          id: 'p_3_2a',
          prompt: ['grease', 'add', { slot: 0 }, 'arrow', 'clean'],
          answer: ['alkali'],
        },
        {
          id: 'p_3_2b',
          prompt: ['mix', 'acid', 'and', 'alkali', 'arrow', { slot: 0 }],
          answer: ['neutral'],
        },
      ],
    },
    {
      id: 'doc_3_3',
      titleGlyphs: ['food', 'microbe', 'multiply'],
      diagram: { type: 'microbe_growth' },
      lines: [
        ['food', 'temp', 'lt', 'd4', 'arrow', 'microbe', 'down', 'arrow', 'good'],
        ['food', 'temp', 'gt', 'd1', 'd0', 'and', 'temp', 'lt', 'd6', 'd0', 'arrow', 'microbe', 'multiply', 'arrow', 'bad'],
        ['food', 'temp', 'gt', 'd7', 'd5', 'arrow', 'microbe', 'eq', 'd0', 'arrow', 'good'],
        ['temp', 'eq', 'd3', 'd5', 'arrow', 'd0', 'min', 'd1', 'microbe'],
        ['d2', 'd0', 'min', 'after', 'arrow', 'd2', 'microbe'],
        ['d4', 'd0', 'min', 'after', 'arrow', 'd4', 'microbe'],
        ['d1', 'hour', 'after', 'arrow', 'd8', 'microbe'],
      ],
      puzzles: [
        {
          id: 'p_3_3',
          prompt: [
            'food', 'temp', 'eq', 'd3', 'd5', { sep: true }, 'd2', 'hour', 'after',
            'arrow', 'd1', 'microbe', 'arrow', { slot: 0 }, { slot: 1 }, 'microbe',
          ],
          answer: ['d6', 'd4'],
        },
      ],
    },
  ],
};
