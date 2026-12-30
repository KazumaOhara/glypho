import { intToAlienDigits } from '../engine/progress.js';

/**
 * Renders dot blocks grouped in 10s so players deduce base-10 positional notation visually.
 * @param {number} count
 */
function renderDotCluster(count) {
  if (count === 0) {
    return '<div class="ra-dot-cluster-wrap"><span class="ra-dot-empty"></span></div>';
  }
  const tens = Math.floor(count / 10);
  const rem = count % 10;
  let html = '<div class="ra-dot-cluster-wrap">';
  for (let t = 0; t < tens; t += 1) {
    html += `<div class="ra-ten-box">${'<span class="ra-dot"></span>'.repeat(10)}</div>`;
  }
  if (rem > 0) {
    html += `<div class="ra-rem-box">${'<span class="ra-dot"></span>'.repeat(rem)}</div>`;
  }
  html += '</div>';
  return html;
}

/**
 * Renders an interactive diagram for a document or puzzle.
 * ZERO Arabic numerals, ZERO ASCII letters/units — every value uses interactive alien glyphs.
 *
 * @param {{ type: string, count?: number }} diagram
 * @param {{
 *   tok: (id: string, opts?: { compact?: boolean, size?: string }) => string,
 *   seq: (ids: string[], opts?: { compact?: boolean, tight?: boolean }) => string,
 * }} h
 * @returns {string}
 */
export function renderDiagram(diagram, h) {
  if (!diagram) return '';
  const { tok, seq } = h;
  const num = (n, opts = { compact: true }) => seq(intToAlienDigits(n), opts);

  switch (diagram.type) {
    case 'dots_rosetta': {
      const samples = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 20];
      const cells = samples.map((n) => `
        <div class="ra-dot-cell">
          ${renderDotCluster(n)}
          <div class="ra-dot-pair">
            ${tok('eq', { compact: true })}
            ${num(n, { compact: true })}
          </div>
        </div>
      `).join('');
      return `<div class="ra-diagram"><div class="ra-dots-grid">${cells}</div></div>`;
    }

    case 'dots_prompt': {
      return `<div class="ra-diagram"><div class="ra-dot-prompt-box">${renderDotCluster(diagram.count || 0)}</div></div>`;
    }

    case 'fraction_bars': {
      const rows = [
        { parts: 2, fill: 1, label: ['d1', 'div', 'd2', 'eq', 'd5', 'd0', 'pct'] },
        { parts: 4, fill: 1, label: ['d1', 'div', 'd4', 'eq', 'd2', 'd5', 'pct'] },
        { parts: 10, fill: 1, label: ['d1', 'div', 'd1', 'd0', 'eq', 'd1', 'd0', 'pct'] },
      ];
      return `
        <div class="ra-diagram">
          <div class="ra-frac-list">
            ${rows.map((r) => `
              <div class="ra-frac-row">
                <div>${seq(r.label, { compact: true })}</div>
                <div class="ra-frac-bar">
                  ${Array.from({ length: r.parts }, (_, i) => `<span class="ra-frac-seg ${i < r.fill ? 'is-fill' : ''}"></span>`).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>`;
    }

    case 'compound_chart': {
      return `
        <div class="ra-diagram">
          <div class="ra-chart-row">
            <div class="ra-legend-row">
              <span class="ra-legend-item"><span class="ra-swatch ra-swatch-muted"></span>${seq(['simple', 'add', 'd1', 'd0', 'pct', 'div', 'year'], { compact: true })}</span>
              <span class="ra-legend-item"><span class="ra-swatch ra-swatch-accent"></span>${seq(['compound', 'add', 'd1', 'd0', 'pct', 'div', 'year'], { compact: true })}</span>
            </div>
            <svg class="ra-diag-svg" viewBox="0 0 420 150" aria-hidden="true">
              <line x1="36" y1="126" x2="394" y2="126" stroke="currentColor" stroke-opacity="0.25" stroke-width="1.5"/>
              <line x1="36" y1="22" x2="36" y2="126" stroke="currentColor" stroke-opacity="0.25" stroke-width="1.5"/>
              <line x1="36" y1="90" x2="394" y2="90" stroke="currentColor" stroke-opacity="0.08" stroke-dasharray="4 4"/>
              <line x1="36" y1="54" x2="394" y2="54" stroke="currentColor" stroke-opacity="0.08" stroke-dasharray="4 4"/>
              <!-- Simple: 100 -> 110 -> 120 -> 130 -->
              <polyline points="50,112 160,92 270,72 380,52" fill="none" stroke="var(--ink-muted)" stroke-width="2.5" stroke-dasharray="6 4"/>
              <circle cx="50" cy="112" r="4" fill="var(--ink-muted)"/>
              <circle cx="160" cy="92" r="4" fill="var(--ink-muted)"/>
              <circle cx="270" cy="72" r="4" fill="var(--ink-muted)"/>
              <circle cx="380" cy="52" r="4" fill="var(--ink-muted)"/>
              <!-- Compound: 100 -> 110 -> 121 -> 133.1 -->
              <path d="M50,112 Q215,96 380,28" fill="none" stroke="var(--accent)" stroke-width="3"/>
              <circle cx="50" cy="112" r="4.5" fill="var(--accent)"/>
              <circle cx="160" cy="92" r="4.5" fill="var(--accent)"/>
              <circle cx="270" cy="64" r="4.5" fill="var(--accent)"/>
              <circle cx="380" cy="28" r="5" fill="var(--accent)"/>
            </svg>
            <div class="ra-table-grid">
              <div class="ra-table-cell">
                ${seq(['d0', 'year'], { compact: true })}
                ${num(100)}
              </div>
              <div class="ra-table-cell">
                ${seq(['d1', 'year'], { compact: true })}
                ${num(110)}
              </div>
              <div class="ra-table-cell">
                ${seq(['d2', 'year'], { compact: true })}
                <span class="ra-ch-row"><span class="ra-swatch ra-swatch-muted"></span>${num(120)}</span>
                <span class="ra-ch-row"><span class="ra-swatch ra-swatch-accent"></span>${num(121)}</span>
              </div>
              <div class="ra-table-cell">
                ${seq(['d3', 'year'], { compact: true })}
                <span class="ra-ch-row"><span class="ra-swatch ra-swatch-muted"></span>${num(130)}</span>
                <span class="ra-ch-row"><span class="ra-swatch ra-swatch-accent"></span>${seq(['d1', 'd3', 'd3', 'dot', 'd1'], { compact: true })}</span>
              </div>
            </div>
          </div>
        </div>`;
    }

    case 'rule72_table': {
      const pairs = [
        [3, 24],
        [6, 12],
        [8, 9],
        [9, 8],
        [12, 6],
      ];
      return `
        <div class="ra-diagram">
          <div class="ra-chart-row">
            <div class="ra-legend-row">
              ${seq(['double', 'value', 'arrow', 'year', 'approx', 'd7', 'd2', 'div', 'interest'], { compact: true })}
            </div>
            <div class="ra-table-grid">
              ${pairs.map(([r, y]) => `
                <div class="ra-table-cell">
                  ${seq([...intToAlienDigits(r), 'pct'], { compact: true })}
                  ${tok('arrow', { compact: true })}
                  ${seq([...intToAlienDigits(y), 'year'], { compact: true })}
                </div>
              `).join('')}
            </div>
          </div>
        </div>`;
    }

    case 'discount_vs_points': {
      return `
        <div class="ra-diagram">
          <div class="ra-grid-2">
            <div class="ra-mini-panel">
              ${seq(['d2', 'd0', 'pct', 'discount', 'good'], { compact: true })}
              <svg class="ra-diag-svg" viewBox="0 0 180 42" aria-hidden="true">
                <rect x="8" y="8" width="164" height="10" rx="3" fill="var(--surface)" stroke="var(--hairline-strong)"/>
                <rect x="8" y="8" width="131" height="10" rx="3" fill="var(--ok)"/>
                <rect x="8" y="25" width="164" height="10" rx="3" fill="var(--accent)" opacity="0.7"/>
              </svg>
              ${seq(['pay', 'd8', 'd0', 'div', 'get', 'd1', 'd0', 'd0'], { compact: true })}
              ${seq(['eq', 'd8', 'd0', 'pct'], { compact: true })}
            </div>
            <div class="ra-mini-panel">
              ${seq(['d2', 'd0', 'pct', 'points', 'bad'], { compact: true })}
              <svg class="ra-diag-svg" viewBox="0 0 180 42" aria-hidden="true">
                <rect x="8" y="8" width="136" height="10" rx="3" fill="var(--err)"/>
                <rect x="8" y="25" width="164" height="10" rx="3" fill="var(--accent)" opacity="0.7"/>
              </svg>
              ${seq(['pay', 'd1', 'd0', 'd0', 'div', 'get', 'd1', 'd2', 'd0'], { compact: true })}
              ${seq(['approx', 'd8', 'd3', 'dot', 'd3', 'pct'], { compact: true })}
            </div>
          </div>
        </div>`;
    }

    case 'water_states': {
      return `
        <div class="ra-diagram">
          <div class="ra-chart-row">
            <svg class="ra-diag-svg" viewBox="0 0 420 58" aria-hidden="true">
              <defs>
                <linearGradient id="raTempGrad" x1="0" x2="1">
                  <stop offset="0%" stop-color="var(--tag-5)"/>
                  <stop offset="50%" stop-color="var(--ok)"/>
                  <stop offset="100%" stop-color="var(--err)"/>
                </linearGradient>
              </defs>
              <rect x="20" y="24" width="380" height="12" rx="6" fill="url(#raTempGrad)" opacity="0.8"/>
              <line x1="146" y1="12" x2="146" y2="48" stroke="var(--ink)" stroke-width="2"/>
              <line x1="274" y1="12" x2="274" y2="48" stroke="var(--ink)" stroke-width="2"/>
            </svg>
            <div class="ra-thermo-zones">
              <div class="ra-mini-panel">${seq(['lt', 'd0', 'temp'], { compact: true })}${tok('solid')}</div>
              <div class="ra-mini-panel">${seq(['d0', 'arrow', 'd1', 'd0', 'd0', 'temp'], { compact: true })}${tok('liquid')}</div>
              <div class="ra-mini-panel">${seq(['gt', 'd1', 'd0', 'd0', 'temp'], { compact: true })}${tok('gas')}</div>
            </div>
          </div>
        </div>`;
    }

    case 'ph_cleaning': {
      return `
        <div class="ra-diagram">
          <div class="ra-chart-row">
            <div>
              <div class="ra-ph-bar"></div>
              <div class="ra-ph-ticks">
                ${seq(['d0', 'acid'], { compact: true })}
                ${seq(['d7', 'neutral'], { compact: true })}
                ${seq(['d1', 'd4', 'alkali'], { compact: true })}
              </div>
            </div>
            <div class="ra-grid-3">
              <div class="ra-mini-panel">
                ${seq(['limescale', 'add', 'acid'], { compact: true })}
                ${seq(['arrow', 'clean'], { compact: true })}
              </div>
              <div class="ra-mini-panel">
                ${seq(['grease', 'add', 'alkali'], { compact: true })}
                ${seq(['arrow', 'clean'], { compact: true })}
              </div>
              <div class="ra-mini-panel">
                ${seq(['mix', 'acid', 'and', 'alkali'], { compact: true })}
                ${seq(['arrow', 'neutral', 'not', 'clean'], { compact: true })}
              </div>
            </div>
          </div>
        </div>`;
    }

    case 'microbe_growth': {
      return `
        <div class="ra-diagram">
          <div class="ra-chart-row">
            <svg class="ra-diag-svg" viewBox="0 0 420 110" aria-hidden="true">
              <line x1="24" y1="92" x2="396" y2="92" stroke="currentColor" stroke-opacity="0.25" stroke-width="1.5"/>
              <path d="M24,88 L80,82 Q155,8 235,12 Q305,22 335,88 L396,90" fill="var(--err)" fill-opacity="0.2" stroke="var(--err)" stroke-width="2.5"/>
              <line x1="82" y1="16" x2="82" y2="94" stroke="var(--ok)" stroke-width="1.5" stroke-dasharray="4 3"/>
              <line x1="335" y1="16" x2="335" y2="94" stroke="var(--ok)" stroke-width="1.5" stroke-dasharray="4 3"/>
            </svg>
            <div class="ra-thermo-zones">
              <div class="ra-mini-panel">${seq(['lt', 'd4', 'temp', 'good'], { compact: true })}</div>
              <div class="ra-mini-panel">${seq(['d1', 'd0', 'arrow', 'd6', 'd0', 'bad', 'multiply'], { compact: true })}</div>
              <div class="ra-mini-panel">${seq(['gt', 'd7', 'd5', 'temp', 'd0', 'good'], { compact: true })}</div>
            </div>
          </div>
        </div>`;
    }

    case 'outlet_power': {
      const items = [10, 30, 800, 1000, 1200];
      return `
        <div class="ra-diagram">
          <div class="ra-chart-row">
            <div class="ra-legend-row">
              ${seq(['d1', 'd0', 'd0', 'volt', 'mul', 'd1', 'd5', 'amp', 'eq', 'd1', 'd5', 'd0', 'd0', 'power', 'eq', 'max'], { compact: true })}
            </div>
            <div class="ra-grid-5">
              ${items.map((w) => `
                <div class="ra-mini-panel">
                  <svg viewBox="0 0 40 24" width="38" height="22" aria-hidden="true">
                    <rect x="4" y="8" width="32" height="10" rx="2" fill="var(--surface)" stroke="var(--hairline-strong)"/>
                    <rect x="4" y="8" width="${Math.max(2, Math.round((w / 1500) * 32))}" height="10" rx="2" fill="${w >= 1000 ? 'var(--err)' : w >= 600 ? 'var(--accent)' : 'var(--ok)'}"/>
                  </svg>
                  ${seq([...intToAlienDigits(w), 'power'], { compact: true })}
                </div>
              `).join('')}
            </div>
          </div>
        </div>`;
    }

    case 'heat_pump': {
      return `
        <div class="ra-diagram">
          <div class="ra-grid-2">
            <div class="ra-mini-panel">
              ${seq(['heat_move', 'good'], { compact: true })}
              <svg class="ra-diag-svg" viewBox="0 0 180 48" aria-hidden="true">
                <rect x="8" y="10" width="44" height="12" rx="3" fill="var(--accent)"/>
                <rect x="8" y="28" width="132" height="12" rx="3" fill="var(--ok)"/>
              </svg>
              ${seq(['d1', 'd0', 'd0', 'energy', 'arrow', 'd3', 'd0', 'd0', 'hot'], { compact: true })}
            </div>
            <div class="ra-mini-panel">
              ${tok('heat_make', { compact: true })}
              <svg class="ra-diag-svg" viewBox="0 0 180 48" aria-hidden="true">
                <rect x="8" y="10" width="132" height="12" rx="3" fill="var(--err)"/>
                <rect x="8" y="28" width="132" height="12" rx="3" fill="var(--ink-muted)"/>
              </svg>
              ${seq(['d3', 'd0', 'd0', 'energy', 'arrow', 'd3', 'd0', 'd0', 'hot'], { compact: true })}
            </div>
          </div>
        </div>`;
    }

    case 'thunder_dist': {
      return `
        <div class="ra-diagram">
          <div class="ra-chart-row">
            <svg class="ra-diag-svg" viewBox="0 0 420 92" aria-hidden="true">
              <path d="M50 38A16 16 0 0 1 78 28A14 14 0 0 1 94 46H50A10 10 0 0 1 50 38Z" fill="none" stroke="var(--ink)" stroke-width="2.2"/>
              <path d="M72 46L62 62H74L64 78" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>
              <line x1="100" y1="36" x2="352" y2="36" stroke="var(--accent)" stroke-width="2"/>
              <path d="M100 58Q114 44 128 58T156 58T184 58T212 58T240 58T268 58T296 58T324 58T352 58" fill="none" stroke="var(--tag-5)" stroke-width="2"/>
              <circle cx="372" cy="40" r="7" fill="none" stroke="var(--ink)" stroke-width="2.2"/>
              <path d="M372 47V70M360 55H384M372 70L362 84M372 70L382 84" fill="none" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round"/>
            </svg>
            <div class="ra-legend-row">
              ${seq(['d1', 'sec', 'sound', 'eq', 'd3', 'd4', 'd0', 'dist'], { compact: true })}
              ${seq(['d3', 'sec', 'sound', 'eq', 'd1', 'd0', 'd2', 'd0', 'dist'], { compact: true })}
            </div>
          </div>
        </div>`;
    }

    case 'nutrition_cards': {
      return `
        <div class="ra-diagram">
          <div class="ra-grid-3">
            <div class="ra-mini-panel">${tok('carb')}${seq(['d1', 'mass', 'eq', 'd4', 'kcal'], { compact: true })}</div>
            <div class="ra-mini-panel">${tok('protein')}${seq(['d1', 'mass', 'eq', 'd4', 'kcal'], { compact: true })}</div>
            <div class="ra-mini-panel">${tok('fat')}${seq(['d1', 'mass', 'eq', 'd9', 'kcal'], { compact: true })}</div>
          </div>
        </div>`;
    }

    case 'caffeine_decay': {
      const steps = [
        { h: 0, p: '100', w: 100 },
        { h: 5, p: '50', w: 50 },
        { h: 10, p: '25', w: 25 },
        { h: 15, p: '12.5', w: 12.5 },
      ];
      return `
        <div class="ra-diagram">
          <div class="ra-chart-row">
            <svg class="ra-diag-svg" viewBox="0 0 420 118" aria-hidden="true">
              <line x1="32" y1="100" x2="394" y2="100" stroke="currentColor" stroke-opacity="0.25" stroke-width="1.5"/>
              <path d="M40,18 Q130,62 160,59 T280,80 T390,90" fill="none" stroke="var(--accent)" stroke-width="2.5"/>
              <circle cx="40" cy="18" r="4.5" fill="var(--accent)"/>
              <circle cx="160" cy="59" r="4.5" fill="var(--accent)"/>
              <circle cx="280" cy="80" r="4.5" fill="var(--accent)"/>
              <circle cx="390" cy="90" r="4.5" fill="var(--accent)"/>
            </svg>
            <div class="ra-table-grid">
              ${steps.map((s) => `
                <div class="ra-table-cell">
                  ${seq([...intToAlienDigits(s.h), 'hour'], { compact: true })}
                  ${s.p.includes('.')
                    ? seq(['d1', 'd2', 'dot', 'd5', 'pct'], { compact: true })
                    : seq([...intToAlienDigits(Number(s.p)), 'pct'], { compact: true })}
                </div>
              `).join('')}
            </div>
          </div>
        </div>`;
    }

    case 'circadian_cycle': {
      return `
        <div class="ra-diagram">
          <div class="ra-grid-2">
            <div class="ra-mini-panel">
              ${tok('light')}
              ${seq(['hormone', 'down', 'arrow', 'awake'], { compact: true })}
            </div>
            <div class="ra-mini-panel">
              ${tok('dark')}
              ${seq(['hormone', 'up', 'arrow', 'sleep', 'good'], { compact: true })}
            </div>
          </div>
        </div>`;
    }

    case 'mean_median_bars': {
      const renderBars = (vals, maxH, medIdx, outIdx) => `
        <div class="ra-bar-group">
          ${vals.map((v, i) => `
            <div class="ra-bar-col">
              <div class="ra-bar-rect ${i === outIdx ? 'is-outlier' : i === medIdx ? 'is-med' : ''}" style="height:${Math.max(8, Math.round((v / maxH) * 76))}px"></div>
            </div>
          `).join('')}
        </div>`;
      return `
        <div class="ra-diagram">
          <div class="ra-grid-2">
            <div class="ra-mini-panel">
              ${renderBars([2, 3, 3, 4, 8], 10, 2, -1)}
              ${seq(['mean', 'eq', 'd4'], { compact: true })}
              ${seq(['median', 'eq', 'd3'], { compact: true })}
            </div>
            <div class="ra-mini-panel">
              ${renderBars([2, 3, 3, 4, 88], 88, 2, 4)}
              ${seq(['mean', 'eq', 'd2', 'd0', 'outlier'], { compact: true })}
              ${seq(['median', 'eq', 'd3'], { compact: true })}
            </div>
          </div>
        </div>`;
    }

    case 'causal_and_bayes': {
      return `
        <div class="ra-diagram">
          <div class="ra-grid-2">
            <div class="ra-mini-panel">
              ${seq(['temp', 'up'], { compact: true })}
              <svg viewBox="0 0 180 42" width="160" height="38" aria-hidden="true">
                <path d="M90 4L40 34M90 4L140 34" stroke="var(--accent)" stroke-width="2.2" fill="none"/>
                <line x1="56" y1="36" x2="124" y2="36" stroke="var(--err)" stroke-width="1.8" stroke-dasharray="4 4"/>
              </svg>
              ${seq(['food', 'cold', 'correlate', 'neq', 'cause', 'water', 'bad'], { compact: true })}
            </div>
            <div class="ra-mini-panel">
              ${seq(['group', 'd1', 'd0', 'd0', 'd0'], { compact: true })}
              <div class="ra-legend-row">
                ${seq(['sick', 'd1', 'd0', 'arrow', 'd9', 'positive'], { compact: true })}
              </div>
              <div class="ra-legend-row">
                ${seq(['healthy', 'd9', 'd9', 'd0', 'arrow', 'd9', 'd9', 'positive'], { compact: true })}
              </div>
              ${seq(['if', 'positive', 'arrow', 'sick', 'approx', 'd8', 'dot', 'd3', 'pct'], { compact: true })}
            </div>
          </div>
        </div>`;
    }

    case 'cosmic_message': {
      return `
        <div class="ra-diagram">
          <div class="ra-chart-row">
            <svg class="ra-diag-svg" viewBox="0 0 420 90" aria-hidden="true">
              <circle cx="62" cy="45" r="22" fill="none" stroke="var(--accent)" stroke-width="2.4"/>
              <ellipse cx="62" cy="45" rx="34" ry="8" fill="none" stroke="var(--accent)" stroke-opacity="0.55" stroke-width="1.4"/>
              <circle cx="358" cy="45" r="22" fill="none" stroke="var(--ok)" stroke-width="2.4"/>
              <path d="M104 45Q210 10 318 45" fill="none" stroke="var(--ink-muted)" stroke-width="1.8" stroke-dasharray="5 5"/>
              <path d="M104 45Q210 80 318 45" fill="none" stroke="var(--ink-muted)" stroke-width="1.8" stroke-dasharray="5 5"/>
              <circle cx="210" cy="45" r="5" fill="var(--accent)" class="ra-star-pulse"/>
            </svg>
            <div class="ra-legend-row">
              ${seq(['we', 'message', 'arrow', 'you', 'observe', 'arrow', 'know'], { compact: true })}
            </div>
          </div>
        </div>`;
    }

    default:
      return '';
  }
}
