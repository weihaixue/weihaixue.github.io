import * as THREE from 'three';
import { createRng } from '../utils/proceduralTextures';

/**
 * Warm cream-toned procedural textures for the "little universe -> cottage -> room" journey.
 * Everything is generated at runtime, so the experience ships with zero binary assets.
 */

function createCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d')! };
}

function toTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = repeatX > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  if (repeatX > 1 || repeatY > 1) tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

const PHOTO_PALETTES: Array<{ sky: [string, string]; ground: string; sun: string }> = [
  { sky: ['#FDF0DC', '#F7D9B6'], ground: '#C9B79B', sun: '#FFF3D2' },
  { sky: ['#DCE9F2', '#F3E4D2'], ground: '#A9BFA0', sun: '#FFF6E2' },
  { sky: ['#FBE6E2', '#F7D2C7'], ground: '#C8AC97', sun: '#FFF1DE' },
  { sky: ['#E8E5F2', '#F6E3D8'], ground: '#B3AE9B', sun: '#FFF8EC' },
  { sky: ['#E3EEE4', '#F7EDD8'], ground: '#9FB894', sun: '#FFFCE8' },
];

/** Soft abstract "memory" photo — landscapes, windows and sunlight. No real people, no photos needed. */
function drawAbstractPhoto(seed: number): HTMLCanvasElement {
  const size = 320;
  const { canvas, ctx } = createCanvas(size, size);
  const rand = createRng(seed * 7919 + 13);
  const pal = PHOTO_PALETTES[Math.floor(rand() * PHOTO_PALETTES.length)];

  const sky = ctx.createLinearGradient(0, 0, 0, size);
  sky.addColorStop(0, pal.sky[0]);
  sky.addColorStop(1, pal.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, size, size);

  // Sun / window light
  const sunX = 60 + rand() * 200;
  const sunY = 50 + rand() * 90;
  const sunR = 26 + rand() * 30;
  const glow = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, sunR * 3.4);
  glow.addColorStop(0, 'rgba(255,246,222,0.95)');
  glow.addColorStop(0.35, 'rgba(255,232,196,0.42)');
  glow.addColorStop(1, 'rgba(255,232,196,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = pal.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();

  // Layered hills
  const layers = 2 + Math.floor(rand() * 2);
  for (let i = 0; i < layers; i++) {
    const baseY = size * (0.58 + i * 0.12);
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    const amp = 18 + rand() * 26;
    const freq = 0.006 + rand() * 0.005;
    const phase = rand() * 6;
    for (let x = 0; x <= size; x += 8) {
      ctx.lineTo(x, baseY + Math.sin(x * freq + phase) * amp);
    }
    ctx.lineTo(size, size);
    ctx.lineTo(0, size);
    ctx.closePath();
    ctx.fillStyle = i === 0 ? pal.ground : 'rgba(70,58,44,0.34)';
    ctx.globalAlpha = i === 0 ? 0.85 : 0.7;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Sparse light specks (fireflies / stars / dust)
  for (let i = 0; i < 26; i++) {
    const x = rand() * size;
    const y = rand() * size * 0.62;
    const r = 0.8 + rand() * 2.2;
    ctx.fillStyle = `rgba(255,250,232,${0.35 + rand() * 0.5})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Occasional window frame to hint an interior memory
  if (rand() > 0.55) {
    ctx.strokeStyle = 'rgba(255,253,246,0.7)';
    ctx.lineWidth = 7;
    ctx.strokeRect(size * 0.16, size * 0.14, size * 0.68, size * 0.5);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(size * 0.5, size * 0.14);
    ctx.lineTo(size * 0.5, size * 0.64);
    ctx.moveTo(size * 0.16, size * 0.39);
    ctx.lineTo(size * 0.84, size * 0.39);
    ctx.stroke();
  }

  // Paper grain
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(255,255,255,${rand() * 0.05})`;
    ctx.fillRect(rand() * size, rand() * size, 1.6, 1.6);
  }

  return canvas;
}

export function createAbstractPhotoTexture(seed: number): THREE.CanvasTexture {
  return toTexture(drawAbstractPhoto(seed));
}

/** Polaroid card: cream paper frame + abstract photo + handwritten caption. */
export function createPolaroidTexture(seed: number, caption: string): THREE.CanvasTexture {
  const w = 300;
  const h = 356;
  const { canvas, ctx } = createCanvas(w, h);

  const paper = ctx.createLinearGradient(0, 0, w, h);
  paper.addColorStop(0, '#FFFDF8');
  paper.addColorStop(1, '#F3EADB');
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, w, h);

  const photo = drawAbstractPhoto(seed);
  ctx.drawImage(photo, 18, 18, w - 36, w - 36);

  ctx.strokeStyle = 'rgba(160,140,116,0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, w - 36, w - 36);

  ctx.fillStyle = '#6C5A47';
  ctx.font = 'italic 22px "Georgia", "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.fillText(caption.slice(0, 10), w / 2, h - 34);

  return toTexture(canvas);
}

/** The finished résumé sheet on the desk — clicking it opens the collection museum. */
export function createResumeTexture(): THREE.CanvasTexture {
  const w = 620;
  const h = 860;
  const { canvas, ctx } = createCanvas(w, h);

  ctx.fillStyle = '#FFFDF8';
  ctx.fillRect(0, 0, w, h);

  const edge = ctx.createLinearGradient(0, 0, w, h);
  edge.addColorStop(0, 'rgba(255,255,255,0.5)');
  edge.addColorStop(1, 'rgba(214,198,175,0.24)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, w, h);

  // Header
  ctx.fillStyle = '#3A2C1F';
  ctx.font = '600 58px "Noto Serif SC", "Songti SC", "SimSun", serif';
  ctx.textAlign = 'left';
  ctx.fillText('魏海雪', 48, 96);

  ctx.fillStyle = '#8C7962';
  ctx.font = '600 22px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('R E S U M E   ·   视 觉 与 前 端', 50, 134);

  ctx.strokeStyle = '#D6C6AE';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(48, 158);
  ctx.lineTo(w - 48, 158);
  ctx.stroke();

  // Avatar-ish stamp
  ctx.beginPath();
  ctx.arc(w - 96, 92, 30, 0, Math.PI * 2);
  ctx.fillStyle = '#F8E7C6';
  ctx.fill();
  ctx.fillStyle = '#C79A55';
  ctx.font = '28px "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.fillText('★', w - 96, 102);

  // Section headings + body lines
  const sections = [
    { title: '关于我', lines: [0.86, 0.72, 0.5] },
    { title: '经历', lines: [0.78, 0.9, 0.62, 0.74] },
    { title: '作品', lines: [0.68, 0.8, 0.54] },
    { title: '联系', lines: [0.6, 0.44] },
  ];
  let y = 214;
  sections.forEach((section, si) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#54402C';
    ctx.font = '600 27px "Noto Serif SC", "Songti SC", serif';
    ctx.fillText(section.title, 52, y);
    ctx.fillStyle = '#C79A55';
    ctx.fillRect(52, y + 12, 48, 4);
    y += 48;
    section.lines.forEach((ratio, li) => {
      const lineW = (w - 120) * ratio;
      ctx.fillStyle = li === 0 ? '#D6C7AE' : '#E0D3BC';
      ctx.beginPath();
      const rr = 7;
      ctx.moveTo(52 + rr, y);
      ctx.lineTo(52 + lineW - rr, y);
      ctx.quadraticCurveTo(52 + lineW, y, 52 + lineW, y + rr);
      ctx.lineTo(52 + lineW, y + 14 - rr);
      ctx.quadraticCurveTo(52 + lineW, y + 14, 52 + lineW - rr, y + 14);
      ctx.lineTo(52 + rr, y + 14);
      ctx.quadraticCurveTo(52, y + 14, 52, y + 14 - rr);
      ctx.lineTo(52, y + rr);
      ctx.quadraticCurveTo(52, y, 52 + rr, y);
      ctx.fill();
      y += 28;
    });
    y += si === 3 ? 8 : 26;
  });

  // Call-to-action pill
  const pillY = h - 108;
  ctx.fillStyle = '#F0C462';
  ctx.beginPath();
  ctx.roundRect(52, pillY, 396, 60, 30);
  ctx.fill();
  ctx.fillStyle = '#4E3413';
  ctx.font = '600 26px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('点击打开我的作品集  →', 52 + 198, pillY + 39);

  return toTexture(canvas);
}

/** Oatmeal felt board behind the desk. */
export function createFeltBoardTexture(): THREE.CanvasTexture {
  const size = 512;
  const { canvas, ctx } = createCanvas(size, size);
  const rand = createRng(90210);

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#EADFCE');
  grad.addColorStop(0.6, '#E3D6C2');
  grad.addColorStop(1, '#D9CBB5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 14000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,252,244,0.16)' : 'rgba(150,132,108,0.12)';
    ctx.fillRect(x, y, 1.6, 1.6);
  }

  return toTexture(canvas, 1, 1);
}

/** Cream lime-washed wall with faint mottling. */
export function createCreamWallTexture(): THREE.CanvasTexture {
  const size = 512;
  const { canvas, ctx } = createCanvas(size, size);
  const rand = createRng(4477);

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#FDF7EC');
  grad.addColorStop(0.55, '#FBF3E4');
  grad.addColorStop(1, '#F6EBD8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 220; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 20 + rand() * 70;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rand() > 0.5 ? 'rgba(255,253,246,0.10)' : 'rgba(214,196,170,0.08)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return toTexture(canvas, 3, 2);
}

/** Pale oak planks for the desk top and room floor. */
export function createLightOakTexture(repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const { canvas, ctx } = createCanvas(w, h);
  const rand = createRng(88231);

  ctx.fillStyle = '#E9D3AC';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 70; i++) {
    const y = rand() * h;
    ctx.strokeStyle = rand() > 0.5
      ? `rgba(150,116,72,${0.05 + rand() * 0.09})`
      : `rgba(255,246,228,${0.10 + rand() * 0.14})`;
    ctx.lineWidth = 2 + rand() * 9;
    ctx.beginPath();
    const freq = 0.004 + rand() * 0.006;
    const amp = 2 + rand() * 8;
    const phase = rand() * Math.PI * 2;
    for (let x = 0; x <= w; x += 16) {
      const yy = y + Math.sin(x * freq + phase) * amp;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  return toTexture(canvas, repeatX, repeatY);
}

/** Warm sky dome gradient: soft blue crown fading into cream horizon. */
export function createSkyTexture(): THREE.CanvasTexture {
  const w = 64;
  const h = 512;
  const { canvas, ctx } = createCanvas(w, h);
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#8CB4D4');
  grad.addColorStop(0.3, '#BCD6E4');
  grad.addColorStop(0.58, '#F2E3CB');
  grad.addColorStop(0.84, '#FBEBD3');
  grad.addColorStop(1, '#F7E1C3');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  return toTexture(canvas);
}

/** Soft nebula cloud sprite used for the deep-space backdrop. */
export function createNebulaTexture(inner: string, outer: string): THREE.CanvasTexture {
  const size = 512;
  const { canvas, ctx } = createCanvas(size, size);
  const c = size / 2;
  const grad = ctx.createRadialGradient(c, c, 4, c, c, c);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.42, outer);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return toTexture(canvas);
}

/** Little hanging nameplate above the cottage door. */
export function createNameplateTexture(text: string): THREE.CanvasTexture {
  const w = 512;
  const h = 192;
  const { canvas, ctx } = createCanvas(w, h);

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#F6DFB4');
  grad.addColorStop(1, '#E9C68E');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(10, 10, w - 20, h - 20, 26);
  ctx.fill();

  ctx.strokeStyle = 'rgba(120,88,50,0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(20, 20, w - 40, h - 40, 20);
  ctx.stroke();

  ctx.fillStyle = '#6B4E2E';
  ctx.font = '600 54px "Noto Serif SC", "Songti SC", "SimSun", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 2);

  return toTexture(canvas);
}
