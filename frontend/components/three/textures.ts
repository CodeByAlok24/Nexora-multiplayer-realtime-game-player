import * as THREE from 'three';
import { GAMES } from '@/lib/game-catalog';
import type { GameId } from '@/lib/types';

function cssFont(varName: string, fallback: string) {
  if (typeof window === 'undefined') return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return value || fallback;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function hexToRgba(hex: string, alpha: number) {
  const c = new THREE.Color(hex);
  return `rgba(${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(c.b * 255)}, ${alpha})`;
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, startSize: number, weight: number, family: string) {
  let size = startSize;
  do {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  } while (size > 16);
  return size;
}

/** Billboard card artwork drawn on a 2D canvas, used on the floating 3D game cards. */
export function createGameCardTexture(gameId: GameId) {
  const game = GAMES[gameId];
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 400;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const display = cssFont('--font-display', '"Trebuchet MS", "Segoe UI", sans-serif');
  const mono = cssFont('--font-mono', '"Courier New", monospace');
  ctx.clearRect(0, 0, 640, 400);

  // Card border with soft neon halo
  const border = ctx.createLinearGradient(24, 20, 616, 380);
  border.addColorStop(0, game.accentSoft);
  border.addColorStop(1, game.accent);
  ctx.save();
  ctx.shadowColor = game.accent;
  ctx.shadowBlur = 26;
  ctx.strokeStyle = border;
  ctx.lineWidth = 5;
  roundRect(ctx, 18, 18, 604, 364, 34);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = hexToRgba('#FFFFFF', 0.14);
  ctx.lineWidth = 1.5;
  roundRect(ctx, 30, 30, 580, 340, 25);
  ctx.stroke();

  // Top label
  ctx.fillStyle = hexToRgba(game.accentSoft, 0.95);
  ctx.font = `600 18px ${mono}`;
  ctx.textBaseline = 'middle';
  ctx.fillText(`OFFICE ARENA  //  ${game.index}`, 56, 66);

  // Live dot
  ctx.beginPath();
  ctx.fillStyle = '#22D3EE';
  ctx.arc(566, 65, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = hexToRgba('#22D3EE', 0.35);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(566, 65, 14, 0, Math.PI * 2);
  ctx.stroke();

  // Title lines
  const lines: Record<GameId, [string, string]> = {
    'speed-quiz': ['SPEED', 'QUIZ'],
    'guess-emoji': ['GUESS THE', 'EMOJI'],
    'word-scramble': ['WORD', 'SCRAMBLE'],
  };
  const [line1, line2] = lines[gameId];
  ctx.fillStyle = '#F8FAFC';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 ${gameId === 'guess-emoji' ? 44 : 58}px ${display}`;
  ctx.fillText(line1, 54, 190);
  const grad = ctx.createLinearGradient(54, 0, 350, 0);
  grad.addColorStop(0, game.accentSoft);
  grad.addColorStop(1, '#F8FAFC');
  ctx.fillStyle = grad;
  ctx.font = `800 ${gameId === 'word-scramble' ? 50 : 62}px ${display}`;
  ctx.fillText(line2, 54, 258);

  // Footer rule + microcopy
  ctx.fillStyle = hexToRgba('#FFFFFF', 0.16);
  ctx.fillRect(56, 300, 290, 1.5);
  ctx.fillStyle = hexToRgba('#94A3B8', 0.95);
  ctx.font = `600 17px ${mono}`;
  ctx.fillText('MULTIPLAYER  ·  15 MIN BREAK', 56, 338);

  // Icon medallion
  const cx = 492;
  const cy = 206;
  const medallion = ctx.createRadialGradient(cx - 24, cy - 34, 10, cx, cy, 112);
  medallion.addColorStop(0, hexToRgba(game.accentSoft, 0.38));
  medallion.addColorStop(0.65, hexToRgba(game.accent, 0.18));
  medallion.addColorStop(1, hexToRgba(game.accent, 0.03));
  ctx.beginPath();
  ctx.fillStyle = medallion;
  ctx.arc(cx, cy, 106, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(game.accentSoft, 0.65);
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.save();
  ctx.translate(cx, cy);
  if (gameId === 'speed-quiz') {
    ctx.shadowColor = game.accentSoft;
    ctx.shadowBlur = 18;
    const bolt = ctx.createLinearGradient(-30, -60, 30, 60);
    bolt.addColorStop(0, '#FFFFFF');
    bolt.addColorStop(1, game.accentSoft);
    ctx.fillStyle = bolt;
    ctx.beginPath();
    ctx.moveTo(12, -64);
    ctx.lineTo(-38, 6);
    ctx.lineTo(-4, 6);
    ctx.lineTo(-16, 64);
    ctx.lineTo(40, -12);
    ctx.lineTo(4, -12);
    ctx.closePath();
    ctx.fill();
  } else if (gameId === 'guess-emoji') {
    ctx.shadowColor = '#F472B6';
    ctx.shadowBlur = 22;
    const face = ctx.createRadialGradient(-18, -24, 8, 0, 0, 68);
    face.addColorStop(0, '#FEF3C7');
    face.addColorStop(0.55, '#FDE047');
    face.addColorStop(1, '#F59E0B');
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.arc(0, 0, 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#1E1B4B';
    ctx.beginPath();
    ctx.ellipse(-22, -14, 8, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(22, -14, 8, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1E1B4B';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 6, 30, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
  } else {
    const tiles: Array<[string, number, number, string, number]> = [
      ['W', -40, 12, '#8B5CF6', -0.16],
      ['O', 2, -8, '#3B82F6', 0.03],
      ['R', 42, 16, '#22D3EE', 0.16],
    ];
    tiles.forEach(([letter, x, y, color, rotation]) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.shadowColor = color;
      ctx.shadowBlur = 16;
      const tile = ctx.createLinearGradient(0, -42, 0, 42);
      tile.addColorStop(0, 'rgba(255,255,255,0.95)');
      tile.addColorStop(1, color);
      ctx.fillStyle = tile;
      roundRect(ctx, -30, -40, 60, 80, 14);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#080B18';
      ctx.font = `800 48px ${display}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(letter, 0, 4);
      ctx.restore();
    });
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export interface NameplateOptions {
  rank: number;
  name: string;
  score: number;
  color: string;
  occupied: boolean;
  label?: string;
}

/** Opaque nameplate used on the 3D podium. */
export function createNameplateTexture({ rank, name, score, color, occupied, label }: NameplateOptions) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 280;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const display = cssFont('--font-display', '"Trebuchet MS", "Segoe UI", sans-serif');
  const mono = cssFont('--font-mono', '"Courier New", monospace');
  ctx.clearRect(0, 0, 640, 280);

  const bg = ctx.createLinearGradient(0, 0, 640, 280);
  bg.addColorStop(0, occupied ? '#17203A' : '#0E1427');
  bg.addColorStop(1, occupied ? '#0B1020' : '#090D1B');
  ctx.fillStyle = bg;
  roundRect(ctx, 10, 10, 620, 260, 30);
  ctx.fill();
  ctx.strokeStyle = occupied ? hexToRgba(color, 0.8) : 'rgba(148,163,184,0.24)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Rank badge
  const badge = ctx.createLinearGradient(36, 48, 156, 168);
  badge.addColorStop(0, occupied ? hexToRgba(color, 0.38) : 'rgba(148,163,184,0.12)');
  badge.addColorStop(1, occupied ? hexToRgba(color, 0.1) : 'rgba(148,163,184,0.04)');
  ctx.fillStyle = badge;
  ctx.beginPath();
  ctx.arc(98, 110, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = occupied ? hexToRgba(color, 0.9) : 'rgba(148,163,184,0.28)';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = occupied ? '#F8FAFC' : '#64748B';
  ctx.font = `800 64px ${display}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(rank), 98, 114);
  ctx.textAlign = 'left';

  // Rank label / status
  ctx.font = `600 20px ${mono}`;
  ctx.fillStyle = occupied ? hexToRgba(color, 0.95) : '#64748B';
  const rankWord = rank === 1 ? '1ST PLACE' : rank === 2 ? '2ND PLACE' : '3RD PLACE';
  ctx.fillText(label ?? (occupied ? rankWord : 'OPEN SLOT'), 182, 64);

  // Name
  ctx.textBaseline = 'alphabetic';
  const safeName = occupied ? name : 'Waiting for a rival';
  const size = fitText(ctx, safeName, 408, 52, 700, display);
  ctx.font = `700 ${size}px ${display}`;
  ctx.fillStyle = occupied ? '#F8FAFC' : 'rgba(148,163,184,0.55)';
  ctx.fillText(safeName, 180, 142);

  // Divider
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(182, 172, 404, 2);

  // Score
  ctx.font = `600 20px ${mono}`;
  ctx.fillStyle = 'rgba(148,163,184,0.9)';
  ctx.fillText('SCORE', 182, 220);
  ctx.font = `700 34px ${mono}`;
  ctx.fillStyle = occupied ? '#F8FAFC' : '#475569';
  ctx.fillText(occupied ? `${score.toLocaleString('en-US')} PTS` : '—', 276, 224);

  // Corner ticks
  ctx.strokeStyle = occupied ? hexToRgba(color, 0.65) : 'rgba(148,163,184,0.2)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(560, 196);
  ctx.lineTo(600, 196);
  ctx.lineTo(600, 236);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** Soft radial glow sprite, tinted by material color. */
export function createGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.18, 'rgba(255,255,255,0.65)');
  grad.addColorStop(0.45, 'rgba(255,255,255,0.2)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/** Faint radial ground shadow / ambient glow disc. */
export function createDiscGlowTexture(color: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);
  const c = new THREE.Color(color);
  const rgb = `${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(c.b * 255)}`;
  const grad = ctx.createRadialGradient(128, 128, 4, 128, 128, 126);
  grad.addColorStop(0, `rgba(${rgb},0.85)`);
  grad.addColorStop(0.35, `rgba(${rgb},0.34)`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/** Scanline holo panel used for floating telemetry in the lobby scene. */
export function createHoloPanelTexture(kicker: string, title: string, accent: string, seed = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);
  const display = cssFont('--font-display', '"Trebuchet MS", "Segoe UI", sans-serif');
  const mono = cssFont('--font-mono', '"Courier New", monospace');
  ctx.clearRect(0, 0, 512, 256);

  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, hexToRgba(accent, 0.26));
  grad.addColorStop(1, hexToRgba(accent, 0.04));
  ctx.fillStyle = grad;
  roundRect(ctx, 8, 8, 496, 240, 26);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(accent, 0.7);
  ctx.lineWidth = 3;
  ctx.stroke();

  // scan lines
  ctx.save();
  roundRect(ctx, 8, 8, 496, 240, 26);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 1;
  for (let y = 8; y < 252; y += 7) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = hexToRgba(accent, 0.95);
  ctx.font = `600 20px ${mono}`;
  ctx.textBaseline = 'middle';
  ctx.fillText(kicker.toUpperCase(), 42, 62);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = `700 46px ${display}`;
  ctx.fillText(title, 42, 124);

  // telemetry bars
  const widths = [180, 250, 140, 300, 210];
  widths.forEach((w, i) => {
    const y = 172 + i * 13;
    const wobble = ((seed * 37 + i * 53) % 70) - 35;
    ctx.fillStyle = i % 2 === 0 ? hexToRgba(accent, 0.75) : 'rgba(248,250,252,0.3)';
    roundRect(ctx, 42, y, Math.max(40, w + wobble), 5, 3);
    ctx.fill();
  });

  // node motif right
  const cx = 420;
  const cy = 150;
  ctx.strokeStyle = hexToRgba(accent, 0.75);
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F8FAFC';
  [[cx - 42, cy], [cx + 42, cy], [cx, cy - 42], [cx, cy + 42]].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
