// The TVs in the pull simulator's full reveal, drawn frame by frame on a canvas:
// one screen of static for each search, never more, so nobody miscounts their
// S-Ranks. Each picks up its own rank in turn, then the best one takes the
// screen. Everything follows from the time `t` in ms. The colours are the
// game's: S gold, A purple, B blue.
export const WALL_MS = 3400;
const FIRST = 500;
const FLIP = 1950;
const ZOOM = 2750;
const COLOR = { S: ['#ff8a12', '#ffd84a'], A: ['#8a2be8', '#e07bff'], B: ['#1f62e8', '#6fc4ff'] };
const clamp = (v) => Math.max(0, Math.min(1, v));

function rng(seed) {
  let s = seed || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

let noise;
function noiseFrames() {
  if (noise) return noise;
  const r = rng(99);
  noise = Array.from({ length: 6 }, () => {
    const c = document.createElement('canvas');
    c.width = 72;
    c.height = 54;
    const x = c.getContext('2d');
    const d = x.createImageData(72, 54);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = 40 + r() * 190;
      d.data[i] = v;
      d.data[i + 1] = v;
      d.data[i + 2] = v + 12;
      d.data[i + 3] = 255;
    }
    x.putImageData(d, 0, 0);
    return c;
  });
  return noise;
}

export function drawWall(c, w, h, t, ranks, seed) {
  const frames = noiseFrames();
  const r = rng(seed + 11);
  // Stacked in a pyramid, as in the game: ten make rows of 4, 3, 2 and 1. They
  // light up from the bottom row, and the best rank waits at the top.
  const best = ranks.includes('S') ? 'S' : ranks.includes('A') ? 'A' : 'B';
  const stack = [...ranks];
  stack.splice(stack.lastIndexOf(best), 1);
  stack.push(best);
  const cells = stack.length;
  const centre = cells - 1;
  const rows = Math.ceil((Math.sqrt(8 * cells + 1) - 1) / 2);
  const place = [];
  for (let row = 0; row < rows; row += 1)
    for (let n = 0; n < rows - row; n += 1) place.push([n - (rows - row - 1) / 2, (rows - 1) / 2 - row]);

  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#07080d';
  c.fillRect(0, 0, w, h);

  const cw = Math.min((w * 0.96) / rows, ((h * 0.86) / rows) * 1.18, w * 0.8, h * 0.8);
  const ch = cw / 1.18;
  const zoom = clamp((t - ZOOM) / (WALL_MS - ZOOM));
  // far enough in for the best screen to cover the view
  const fill = Math.max(w / (cw * 0.7), h / (ch * 0.74)) * 1.15;
  const s = 0.94 + 0.06 * clamp(t / FLIP) + zoom ** 3 * fill;
  const mx = place[centre][0] * cw;
  const my = place[centre][1] * ch;
  const shake = t > FLIP && t < FLIP + 260 ? (1 - (t - FLIP) / 260) * cw * 0.05 : 0;
  // the best screen lights up the room
  const pull = clamp((t - FLIP) / 250);
  if (pull > 0) {
    const room = c.createRadialGradient(w / 2 + mx, h / 2 + my, 0, w / 2 + mx, h / 2 + my, Math.max(w, h) * 0.6);
    room.addColorStop(0, COLOR[best][0]);
    room.addColorStop(1, 'rgba(7,8,13,0)');
    c.globalAlpha = 0.7 * pull;
    c.fillStyle = room;
    c.fillRect(0, 0, w, h);
    c.globalAlpha = 1;
  }
  c.translate(w / 2 + Math.sin(t * 0.9) * shake, h / 2 + Math.cos(t * 1.1) * shake);
  c.scale(s, s);
  c.translate(-(mx - cw * 0.05) * clamp(zoom * 1.6), -my * clamp(zoom * 1.6));

  const flipped = t >= FLIP;
  for (let i = 0; i < cells; i += 1) {
    const x = (place[i][0] - 0.5) * cw;
    const y = (place[i][1] - 0.5) * ch;
    const k1 = r();
    const k2 = r();
    const pad = cw * 0.035;
    // the case
    c.fillStyle = ['#2b2e38', '#363a45', '#23252d', '#403a36'][Math.floor(k1 * 4)];
    c.beginPath();
    c.roundRect(x + pad, y + pad, cw - pad * 2, ch - pad * 2, cw * 0.07);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.12)';
    c.lineWidth = cw * 0.008;
    c.stroke();
    // knobs and speaker
    const px = x + cw * 0.84;
    c.fillStyle = '#15161c';
    for (let n = 0; n < 4; n += 1) c.fillRect(px, y + ch * (0.6 + n * 0.06), cw * 0.085, ch * 0.025);
    c.fillStyle = '#8d93a3';
    c.beginPath();
    c.arc(px + cw * 0.042, y + ch * 0.27, cw * 0.032, 0, 7);
    c.arc(px + cw * 0.042, y + ch * 0.44, cw * 0.024, 0, 7);
    c.fill();
    // the screen
    const sx = x + cw * 0.1;
    const sy = y + ch * 0.13;
    const sw = cw * 0.7;
    const sh = ch * 0.74;
    c.save();
    c.beginPath();
    c.roundRect(sx, sy, sw, sh, cw * 0.075);
    c.fillStyle = '#05060a';
    c.fill();
    c.clip();
    const on = FIRST + i * 120;
    const lit = t >= on;
    const turn = flipped && i === centre;
    if (lit) {
      const [a, b] = COLOR[stack[i]];
      const g = c.createRadialGradient(sx + sw / 2, sy + sh / 2, 0, sx + sw / 2, sy + sh / 2, sw * 0.75);
      g.addColorStop(0, b);
      g.addColorStop(1, a);
      c.fillStyle = g;
      c.fillRect(sx, sy, sw, sh);
      if (turn) {
        // rays turning behind the letter
        c.save();
        c.translate(sx + sw / 2, sy + sh / 2);
        c.rotate(t / 900 + k2 * 3);
        c.fillStyle = 'rgba(255,255,255,.22)';
        for (let n = 0; n < 8; n += 1) {
          c.beginPath();
          c.moveTo(0, 0);
          c.arc(0, 0, sw, (n * Math.PI) / 4, (n * Math.PI) / 4 + 0.36);
          c.fill();
        }
        c.restore();
      }
      const letter = stack[i];
      const pop = turn ? 1 : 1 + (1 - clamp((t - on) / 180)) * 0.9;
      c.font = `900 ${sh * 0.78 * pop}px "Big Shoulders Display", Impact, sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = sw * 0.07;
      c.strokeStyle = 'rgba(10,8,20,.85)';
      c.strokeText(letter, sx + sw / 2, sy + sh * 0.54);
      c.fillStyle = '#fff';
      c.fillText(letter, sx + sw / 2, sy + sh * 0.54);
      if (!turn && t - on < 200) {
        c.fillStyle = `rgba(255,255,255,${1 - (t - on) / 200})`;
        c.fillRect(sx, sy, sw, sh);
      }
    } else {
      const warm = clamp((t - k1 * 420) / 120);
      if (warm > 0) {
        c.imageSmoothingEnabled = false;
        c.globalAlpha = 0.5 * warm;
        c.drawImage(frames[(Math.floor(t / 55) + i * 5) % frames.length], sx, sy, sw, sh);
        c.globalAlpha = 1;
        const roll = ((t * (0.1 + k2 * 0.15) + k1 * 500) % 260) / 200;
        c.fillStyle = 'rgba(255,255,255,.14)';
        c.fillRect(sx, sy + sh * roll, sw, sh * 0.12);
        // switching on: one bright line opening up
        if (warm < 1) {
          c.fillStyle = `rgba(255,255,255,${1 - warm})`;
          c.fillRect(sx, sy + (sh / 2) * (1 - warm), sw, sh * warm);
        }
      }
    }
    // the others step back while the best one takes over
    if (pull > 0 && i !== centre && stack[i] !== 'S') {
      c.fillStyle = `rgba(0,0,0,${0.55 * pull})`;
      c.fillRect(sx, sy, sw, sh);
    }
    c.fillStyle = 'rgba(0,0,0,.2)';
    for (let n = 0; n < 12; n += 1) c.fillRect(sx, sy + (n / 12) * sh, sw, sh / 30);
    const gl = c.createLinearGradient(sx, sy, sx + sw, sy + sh);
    gl.addColorStop(0, 'rgba(255,255,255,.2)');
    gl.addColorStop(0.35, 'rgba(255,255,255,0)');
    c.fillStyle = gl;
    c.fillRect(sx, sy, sw, sh);
    c.restore();
  }

  c.setTransform(1, 0, 0, 1, 0, 0);
  const vg = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.hypot(w, h) * 0.58);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,.5)');
  c.fillStyle = vg;
  c.fillRect(0, 0, w, h);
  if (flipped && t < FLIP + 220) {
    c.fillStyle = `rgba(255,255,255,${0.75 * (1 - (t - FLIP) / 220)})`;
    c.fillRect(0, 0, w, h);
  }
  if (zoom > 0.6) {
    c.globalAlpha = (zoom - 0.6) / 0.4;
    c.fillStyle = COLOR[best][1];
    c.fillRect(0, 0, w, h);
    c.globalAlpha = 1;
  }
}
