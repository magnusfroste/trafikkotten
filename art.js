// Pictures drawn in code: the pedestrian signal (red standing man at the top, green walking man at the
// bottom – shape and place tell them apart, not only colour) and the street for the crossing scenes.

const STAND = `<circle cx="0" cy="-21" r="6"/><path d="M-6,-13h12v19h-12z"/><path d="M-10.5,-12h3.5v16h-3.5z"/><path d="M7,-12h3.5v16h-3.5z"/><path d="M-6,5h5v21h-5z"/><path d="M1,5h5v21h-5z"/>`;
const WALK = `<circle cx="2" cy="-21" r="6"/><path d="M-4,-13L6,-13L4,6L-6,6Z"/><path d="M0,3L5.5,3L15,24L9,26Z"/><path d="M-6,3L-0.5,3L-8,26L-14,23Z"/><path d="M5,-12L9,-13L15,2L11,3Z"/><path d="M-3,-12L1,-12L-8,1L-11,-1Z"/>`;

// The signal head: two lamps in a dark box. lit: 'red' | 'green' | null
export function signalHead(lit, { x = 0, y = 0, scale = 1, ids = false } = {}) {
  const red = lit === 'red' ? '#ff4b3e' : '#4a4a4a';
  const green = lit === 'green' ? '#35e27f' : '#4a4a4a';
  const glow = (on, c) => (on ? `<circle r="38" fill="${c}" opacity="0.18"/>` : '');
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <rect x="0" y="0" width="100" height="200" rx="16" fill="#23262b" stroke="#111" stroke-width="4"/>
    <g transform="translate(50 52)" ${ids ? 'class="lamp lamp-red"' : ''}>
      <circle r="38" fill="#111"/>${glow(lit === 'red', '#ff4b3e')}
      <g fill="${red}" transform="scale(1.25)">${STAND}</g>
    </g>
    <g transform="translate(50 148)" ${ids ? 'class="lamp lamp-green"' : ''}>
      <circle r="38" fill="#111"/>${glow(lit === 'green', '#35e27f')}
      <g fill="${green}" transform="scale(1.25)">${WALK}</g>
    </g>
  </g>`;
}

// A signal on its own, for a picture card
export function signalCard(lit) {
  return `<svg viewBox="-10 -10 120 220" role="img" aria-hidden="true">${signalHead(lit)}</svg>`;
}

// The street seen from the pavement: a road with two lanes and a zebra crossing.
export function street({ signal = false } = {}) {
  const stripes = Array.from({ length: 6 }, (_, i) => `<rect x="150" y="${92 + i * 22}" width="100" height="12" rx="2" fill="#f7f7f2"/>`).join('');
  return `
    <rect x="0" y="0" width="400" height="300" fill="#dff1f7"/>
    <rect x="0" y="40" width="400" height="44" fill="#9fd08a"/>
    <path d="M20,40 q0-24 18-30 q18 6 18 30z" fill="#5fa35a" stroke="#2f5d33" stroke-width="3"/>
    <rect x="34" y="40" width="7" height="16" fill="#7a5233"/>
    <path d="M330 44 v-26 l22 -14 l22 14 v26z" fill="#f1c27d" stroke="#6b4a2b" stroke-width="3"/>
    <rect x="346" y="26" width="12" height="18" fill="#6b4a2b"/>
    <rect x="0" y="84" width="400" height="8" fill="#c9c6bc"/>
    <rect x="0" y="92" width="400" height="128" fill="#6c7078"/>
    <path d="M0 156 H400" stroke="#f7f7f2" stroke-width="4" stroke-dasharray="22 18"/>
    ${stripes}
    <rect x="0" y="220" width="400" height="10" fill="#b8b4a8"/>
    <rect x="0" y="230" width="400" height="70" fill="#e4e0d4"/>
    ${signal ? `<rect x="306" y="104" width="10" height="160" fill="#5b6068"/>` : ''}
  `;
}

// The push button box on the pole: a round button the child presses
export function pushBox(pressed) {
  return `<g class="push" transform="translate(290 188)">
    <rect x="0" y="0" width="42" height="56" rx="8" fill="#f2c230" stroke="#4a3b0c" stroke-width="3"/>
    <circle cx="21" cy="32" r="12" fill="${pressed ? '#ff8a3d' : '#2b2b2b'}" stroke="#111" stroke-width="2"/>
    <rect x="8" y="7" width="26" height="9" rx="3" fill="${pressed ? '#ff8a3d' : '#5a4a16'}"/>
  </g>`;
}

// The start screen: a small street with a green walking man
export function startScene() {
  return `<svg viewBox="0 0 400 300" role="img" aria-hidden="true">${street({ signal: true })}${signalHead('green', { x: 286, y: 10, scale: 0.5 })}</svg>`;
}
