/** Chapter 4: Electricity (V/A/W/Wh/breaker), heat pump vs heater, thunder distance */
export default {
  id: 'ch4',
  index: 3,
  iconGlyph: 'energy',
  docs: [
    {
      id: 'doc_4_1',
      titleGlyphs: ['volt', 'mul', 'amp', 'eq', 'power'],
      diagram: { type: 'outlet_power' },
      lines: [
        ['d1', 'd0', 'd0', 'volt', 'mul', 'd1', 'd5', 'amp', 'eq', 'd1', 'd5', 'd0', 'd0', 'power', 'eq', 'max'],
        ['d1', 'd2', 'd0', 'd0', 'power', 'add', 'd8', 'd0', 'd0', 'power', 'gt', 'max', 'arrow', 'breaker'],
        ['energy', 'eq', 'power', 'mul', 'hour'],
        ['d1', 'd2', 'd0', 'd0', 'power', 'mul', 'd1', 'd0', 'min', 'eq', 'd2', 'd0', 'd0', 'energy'],
        ['d3', 'd0', 'power', 'mul', 'd1', 'd0', 'hour', 'eq', 'd3', 'd0', 'd0', 'energy'],
        ['d2', 'd0', 'd0', 'energy', 'lt', 'd3', 'd0', 'd0', 'energy'],
      ],
      puzzles: [
        {
          id: 'p_4_1a',
          prompt: ['d1', 'd0', 'd0', 'd0', 'power', 'add', 'd8', 'd0', 'd0', 'power', 'gt', 'max', 'arrow', { slot: 0 }],
          answer: ['breaker'],
        },
        {
          id: 'p_4_1b',
          prompt: ['d6', 'd0', 'd0', 'power', 'mul', 'd3', 'd0', 'min', 'eq', { slot: 0 }, { slot: 1 }, { slot: 2 }, 'energy'],
          answer: ['d3', 'd0', 'd0'],
        },
      ],
    },
    {
      id: 'doc_4_2',
      titleGlyphs: ['heat_move', 'neq', 'heat_make'],
      diagram: { type: 'heat_pump' },
      lines: [
        ['heat_move', 'd1', 'd0', 'd0', 'energy', 'arrow', 'd3', 'd0', 'd0', 'hot'],
        ['heat_make', 'd3', 'd0', 'd0', 'energy', 'arrow', 'd3', 'd0', 'd0', 'hot'],
        ['heat_move', 'gt', 'heat_make', 'arrow', 'good'],
      ],
      puzzles: [
        {
          id: 'p_4_2',
          prompt: ['heat_move', 'd9', 'd0', 'd0', 'hot', 'arrow', { slot: 0 }, { slot: 1 }, { slot: 2 }, 'energy'],
          answer: ['d3', 'd0', 'd0'],
        },
      ],
    },
    {
      id: 'doc_4_3',
      titleGlyphs: ['thunder', 'light', 'sound'],
      diagram: { type: 'thunder_dist' },
      lines: [
        ['speed', 'eq', 'dist', 'div', 'time'],
        ['light', 'speed', 'approx', 'd3', 'd0', 'd0', 'd0', 'd0', 'd0', 'd0', 'd0', 'd0', 'dist', 'div', 'sec'],
        ['sound', 'speed', 'eq', 'd3', 'd4', 'd0', 'dist', 'div', 'sec'],
        ['thunder', 'light', 'd1', 'sec', 'after', 'sound', 'arrow', 'dist', 'eq', 'd3', 'd4', 'd0'],
        ['thunder', 'light', 'd3', 'sec', 'after', 'sound', 'arrow', 'dist', 'eq', 'd1', 'd0', 'd2', 'd0'],
      ],
      puzzles: [
        {
          id: 'p_4_3',
          prompt: ['thunder', 'light', 'd5', 'sec', 'after', 'sound', 'arrow', 'dist', 'eq', { slot: 0 }, { slot: 1 }, { slot: 2 }, { slot: 3 }],
          answer: ['d1', 'd7', 'd0', 'd0'],
        },
      ],
    },
  ],
};
