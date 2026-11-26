import * as THREE from 'three';
import { JayProfile } from '../data/profile';

const CARD_TEX_W = 1280;
const CARD_TEX_H = 1920;

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function applyFinePaperGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  alpha = 0.032
) {
  const step = 4;
  ctx.save();
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const frac = n - Math.floor(n);
      if (frac > 0.55) {
        ctx.fillStyle = `rgba(15, 61, 62, ${alpha * (frac - 0.5)})`;
        ctx.fillRect(x, y, step, step);
      } else if (frac < 0.25) {
        ctx.fillStyle = `rgba(255, 252, 245, ${alpha * 1.1})`;
        ctx.fillRect(x, y, step, step);
      }
    }
  }
  ctx.restore();
}

function drawStudioSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  strokeColor: string,
  accentColor: string
) {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.76, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(0, -radius * 1.12);
    ctx.lineTo(0, -radius * 0.6);
    ctx.strokeStyle = i % 2 === 0 ? accentColor : strokeColor;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = strokeColor;
  ctx.font = `800 ${Math.round(radius * 0.42)}px "Syne", "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('JS', 0, 2);
  ctx.restore();
}

function drawWrappedLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let y = startY;

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function ensureCardFontsLoaded() {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load('700 48px "Syne"'),
      document.fonts.load('800 48px "Syne"'),
      document.fonts.load('600 24px "Plus Jakarta Sans"'),
      document.fonts.load('700 24px "Plus Jakarta Sans"'),
      document.fonts.load('800 24px "Plus Jakarta Sans"'),
      document.fonts.load('600 24px "JetBrains Mono"'),
    ]);
  } catch {
    // Continue cleanly
  }
  await document.fonts.ready;
}

export async function createFrontCardTexture(profile: JayProfile): Promise<THREE.CanvasTexture> {
  await ensureCardFontsLoaded();

  const canvas = document.createElement('canvas');
  canvas.width = CARD_TEX_W;
  canvas.height = CARD_TEX_H;
  const ctx = canvas.getContext('2d')!;

  // 1. Warm ivory stock
  ctx.fillStyle = '#f3efe6';
  ctx.fillRect(0, 0, CARD_TEX_W, CARD_TEX_H);
  applyFinePaperGrain(ctx, CARD_TEX_W, CARD_TEX_H, 0.035);

  // 2. Signature burnt-copper left spine
  ctx.fillStyle = '#c87842';
  ctx.fillRect(0, 0, 30, CARD_TEX_H);

  // 3. Outer border rule
  ctx.strokeStyle = 'rgba(30, 58, 46, 0.28)';
  ctx.lineWidth = 3;
  drawRoundedRectPath(ctx, 56, 48, CARD_TEX_W - 104, CARD_TEX_H - 96, 26);
  ctx.stroke();

  // 4. Slot ring outline
  ctx.strokeStyle = 'rgba(200, 120, 66, 0.55)';
  ctx.lineWidth = 2.5;
  drawRoundedRectPath(ctx, CARD_TEX_W / 2 - 116, 68, 232, 72, 36);
  ctx.stroke();

  // 5. Large header strip
  ctx.fillStyle = '#0f3d3e';
  ctx.font = '800 34px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CREDENTIAL', 92, 190);

  ctx.fillStyle = '#c87842';
  ctx.font = '700 34px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(profile.editionCode, CARD_TEX_W - 92, 190);

  ctx.strokeStyle = 'rgba(15, 61, 62, 0.26)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(92, 218);
  ctx.lineTo(CARD_TEX_W - 92, 218);
  ctx.stroke();

  // 6. Larger Portrait Frame with Jay's Face
  const photoX = 92;
  const photoY = 248;
  const photoW = 700;
  const photoH = 810;

  ctx.save();
  drawRoundedRectPath(ctx, photoX, photoY, photoW, photoH, 18);
  ctx.clip();

  const img = profile.photoUrl ? await loadImage(profile.photoUrl) : null;
  if (img) {
    const imgRatio = img.width / img.height;
    const frameRatio = photoW / photoH;
    let drawW = photoW;
    let drawH = photoH;
    let offsetX = photoX;
    let offsetY = photoY;
    if (imgRatio > frameRatio) {
      drawW = photoH * imgRatio;
      offsetX = photoX - (drawW - photoW) / 2;
    } else {
      drawH = photoW / imgRatio;
      // Bias slightly upward for portrait head framing
      offsetY = photoY - (drawH - photoH) * 0.28;
    }
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  } else {
    const grad = ctx.createLinearGradient(photoX, photoY, photoX + photoW, photoY + photoH);
    grad.addColorStop(0, '#0f3d3e');
    grad.addColorStop(1, '#1e3a2e');
    ctx.fillStyle = grad;
    ctx.fillRect(photoX, photoY, photoW, photoH);

    ctx.fillStyle = '#f3efe6';
    ctx.font = '800 180px "Syne", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('JS', photoX + photoW * 0.5, photoY + photoH * 0.5);
  }
  ctx.restore();

  ctx.strokeStyle = '#0f3d3e';
  ctx.lineWidth = 5;
  drawRoundedRectPath(ctx, photoX, photoY, photoW, photoH, 18);
  ctx.stroke();

  // 7. Right column studio seal & bold credentials summary
  const rightColX = 995;
  drawStudioSeal(ctx, rightColX, 400, 128, '#0f3d3e', '#c87842');

  ctx.save();
  ctx.translate(rightColX, 740);
  ctx.fillStyle = '#1e3a2e';
  ctx.font = '800 38px "Syne", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('2× WIN', 0, -40);
  ctx.fillStyle = '#0f3d3e';
  ctx.font = '800 32px "Syne", sans-serif';
  ctx.fillText('GCP · AWS', 0, 16);
  ctx.fillStyle = '#c87842';
  ctx.font = '700 30px "JetBrains Mono", monospace';
  ctx.fillText('19 BADGES', 0, 72);
  ctx.fillText('63 SKILLS', 0, 114);
  ctx.restore();

  // 8. Full-width Bold Name Block
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = '#1e3a2e';
  ctx.font = '800 156px "Syne", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(profile.firstName.toUpperCase(), 92, 1200);

  ctx.fillStyle = '#0f3d3e';
  ctx.font = '800 156px "Syne", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(profile.lastName.toUpperCase(), 92, 1344);

  ctx.strokeStyle = 'rgba(30, 58, 46, 0.3)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(92, 1398);
  ctx.lineTo(CARD_TEX_W - 92, 1398);
  ctx.stroke();

  // 9. Bold Full-Width Role & Descriptor
  ctx.fillStyle = '#1e3a2e';
  ctx.font = '800 44px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(profile.headline.toUpperCase(), 92, 1474);

  ctx.fillStyle = '#c87842';
  ctx.font = '800 31px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(profile.descriptor.toUpperCase(), 92, 1534);

  // 10. Bold Bottom Bar
  ctx.fillStyle = '#0f3d3e';
  drawRoundedRectPath(ctx, 92, 1605, CARD_TEX_W - 184, 195, 16);
  ctx.fill();

  ctx.fillStyle = '#c87842';
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillText('LINKEDIN', 132, 1674);

  ctx.fillStyle = '#f3efe6';
  ctx.font = '800 40px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(profile.linkedinHandle, 132, 1742);

  const totalCount = profile.entries.length;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#c87842';
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillText('CERTS', CARD_TEX_W - 132, 1674);
  ctx.fillStyle = '#f3efe6';
  ctx.font = '800 46px "Syne", sans-serif';
  ctx.fillText(`${String(totalCount).padStart(2, '0')}`, CARD_TEX_W - 132, 1744);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

export async function createBackCardTexture(profile: JayProfile): Promise<THREE.CanvasTexture> {
  await ensureCardFontsLoaded();

  const canvas = document.createElement('canvas');
  canvas.width = CARD_TEX_W;
  canvas.height = CARD_TEX_H;
  const ctx = canvas.getContext('2d')!;

  const bgGrad = ctx.createLinearGradient(0, 0, CARD_TEX_W, CARD_TEX_H);
  bgGrad.addColorStop(0, '#1e3a2e');
  bgGrad.addColorStop(1, '#0f3d3e');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CARD_TEX_W, CARD_TEX_H);
  applyFinePaperGrain(ctx, CARD_TEX_W, CARD_TEX_H, 0.025);

  // Right copper spine
  ctx.fillStyle = '#c87842';
  ctx.fillRect(CARD_TEX_W - 30, 0, 30, CARD_TEX_H);

  // Outer border
  ctx.strokeStyle = 'rgba(243, 239, 230, 0.24)';
  ctx.lineWidth = 3;
  drawRoundedRectPath(ctx, 48, 48, CARD_TEX_W - 104, CARD_TEX_H - 96, 26);
  ctx.stroke();

  // Slot ring outline
  ctx.strokeStyle = 'rgba(200, 120, 66, 0.5)';
  ctx.lineWidth = 2.5;
  drawRoundedRectPath(ctx, CARD_TEX_W / 2 - 116, 68, 232, 72, 36);
  ctx.stroke();

  const padX = 92;
  const maxWidth = CARD_TEX_W - 210;

  // Header
  ctx.fillStyle = '#c87842';
  ctx.font = '700 30px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('REVERSE // BIO', padX, 194);

  // Compact seal positioned in upper-right beside name (leaves full lower canvas for big bio text!)
  drawStudioSeal(ctx, CARD_TEX_W - 196, 332, 86, '#f3efe6', '#c87842');

  // Bold Name
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f3efe6';
  ctx.font = '800 124px "Syne", sans-serif';
  ctx.fillText(profile.firstName.toUpperCase(), padX, 324);
  ctx.fillText(profile.lastName.toUpperCase(), padX, 444);

  ctx.strokeStyle = 'rgba(200, 120, 66, 0.7)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(padX, 492);
  ctx.lineTo(CARD_TEX_W - 106, 492);
  ctx.stroke();

  // LARGE, FULL-CARD Bio Text filling the whole card cleanly
  const segments = profile.statement
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  let y = 564;
  ctx.font = '800 50px "Plus Jakarta Sans", sans-serif';
  const lineH = 66;

  segments.forEach((seg, idx) => {
    const isAccent =
      seg.includes('Hackathon') ||
      seg.includes('Smart Helmet') ||
      seg.includes('ColorCal');
    ctx.fillStyle = isAccent ? '#df9866' : '#f3efe6';

    ctx.fillRect(padX, y - 24, 12, 12);
    y = drawWrappedLines(ctx, seg, padX + 32, y, maxWidth - 32, lineH);
    y += idx === segments.length - 1 ? 10 : 18;
  });

  // Certified issuer strip near bottom
  ctx.fillStyle = 'rgba(243, 239, 230, 0.12)';
  drawRoundedRectPath(ctx, padX, 1554, CARD_TEX_W - 200, 90, 12);
  ctx.fill();
  ctx.fillStyle = '#c87842';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    'COGNIZANT  ·  UDEMY  ·  MICROSOFT  ·  AWS  ·  GOOGLE CLOUD  ·  FORAGE',
    (padX + (CARD_TEX_W - 108)) / 2,
    1608
  );

  // Bottom signature bar
  ctx.strokeStyle = 'rgba(243, 239, 230, 0.24)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(padX, 1690);
  ctx.lineTo(CARD_TEX_W - 108, 1690);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f3efe6';
  ctx.font = '800 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(profile.linkedinHandle, padX, 1766);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#c87842';
  ctx.font = '700 30px "JetBrains Mono", monospace';
  ctx.fillText('CLICK TO FLIP', CARD_TEX_W - 108, 1766);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

export function createLanyardFabricTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 256;
  const h = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  cCtx.fillStyle = '#da8246';
  cCtx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  const ribH = 6;
  for (let y = 0; y < h; y += ribH) {
    const isLight = (y / ribH) % 2 === 0;
    cCtx.fillStyle = isLight ? 'rgba(246, 174, 118, 0.42)' : 'rgba(148, 76, 30, 0.35)';
    cCtx.fillRect(0, y, w, ribH / 2);

    bCtx.fillStyle = isLight ? '#d8d8d8' : '#424242';
    bCtx.fillRect(0, y, w, ribH / 2);
  }

  for (let x = 0; x < w; x += 8) {
    cCtx.fillStyle = 'rgba(110, 56, 20, 0.16)';
    cCtx.fillRect(x, 0, 2, h);
  }

  cCtx.fillStyle = '#1e3a2e';
  cCtx.fillRect(0, 0, 12, h);
  cCtx.fillRect(w - 12, 0, 12, h);
  cCtx.fillStyle = '#f3efe6';
  for (let y = 6; y < h; y += 22) {
    cCtx.fillRect(16, y, 4, 10);
    cCtx.fillRect(w - 20, y, 4, 10);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 7);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1, 7);

  return { map, bumpMap };
}
