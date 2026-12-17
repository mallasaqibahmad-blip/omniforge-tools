function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function applyConvolution(data: Uint8ClampedArray, w: number, h: number, kernel: number[], divisor = 1, bias = 0) {
  const src = new Uint8ClampedArray(data);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      let r = 0, g = 0, b = 0;
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const idx = ((y + ky) * w + (x + kx)) * 4;
          const wt = kernel[(ky + 1) * 3 + (kx + 1)];
          r += src[idx] * wt;
          g += src[idx + 1] * wt;
          b += src[idx + 2] * wt;
        }
      }
      const out = (y * w + x) * 4;
      data[out] = Math.min(255, Math.max(0, r / divisor + bias));
      data[out + 1] = Math.min(255, Math.max(0, g / divisor + bias));
      data[out + 2] = Math.min(255, Math.max(0, b / divisor + bias));
    }
  }
}

export function createSampleImageCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 800;
  c.height = 520;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 800, 520);
  grad.addColorStop(0, '#1e1b4b');
  grad.addColorStop(0.5, '#4f46e5');
  grad.addColorStop(1, '#ec4899');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 800, 520);

  // Sun / Sphere
  const sun = ctx.createRadialGradient(560, 170, 10, 560, 170, 130);
  sun.addColorStop(0, '#fef08a');
  sun.addColorStop(0.5, '#f97316');
  sun.addColorStop(1, 'rgba(249,115,22,0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(560, 170, 130, 0, Math.PI * 2);
  ctx.fill();

  // Mountains
  ctx.fillStyle = '#312e81';
  ctx.beginPath();
  ctx.moveTo(0, 420);
  ctx.lineTo(180, 230);
  ctx.lineTo(360, 380);
  ctx.lineTo(540, 200);
  ctx.lineTo(800, 390);
  ctx.lineTo(800, 520);
  ctx.lineTo(0, 520);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(0, 460);
  ctx.lineTo(260, 310);
  ctx.lineTo(480, 430);
  ctx.lineTo(680, 300);
  ctx.lineTo(800, 440);
  ctx.lineTo(800, 520);
  ctx.lineTo(0, 520);
  ctx.closePath();
  ctx.fill();

  // Crisp badge
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(36, 36, 290, 86);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('OmniForge Sample', 54, 78);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('Upload any image or test filters live', 54, 104);
  return c;
}

export function processImageOnCanvas(
  source: HTMLImageElement | HTMLCanvasElement,
  op: string,
  params: Record<string, string | number | boolean>,
  outputMime?: string
): HTMLCanvasElement {
  const sw = source instanceof HTMLImageElement ? source.naturalWidth : source.width;
  const sh = source instanceof HTMLImageElement ? source.naturalHeight : source.height;
  const out = document.createElement('canvas');
  const ctx = out.getContext('2d')!;

  if (op === 'resize') {
    const w = Math.max(16, Math.min(4096, Number(params.width) || sw));
    const h = Math.max(16, Math.min(4096, Number(params.height) || sh));
    out.width = w;
    out.height = h;
    ctx.drawImage(source, 0, 0, w, h);
    return out;
  }

  if (op === 'scale') {
    const f = Number(params.factor) || 0.5;
    out.width = Math.max(8, Math.round(sw * f));
    out.height = Math.max(8, Math.round(sh * f));
    ctx.drawImage(source, 0, 0, out.width, out.height);
    return out;
  }

  if (op === 'cover-resize') {
    const tw = Math.max(16, Math.min(4096, Number(params.width) || 1080));
    const th = Math.max(16, Math.min(4096, Number(params.height) || 1080));
    out.width = tw;
    out.height = th;
    const scale = Math.max(tw / sw, th / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    ctx.drawImage(source, (tw - dw) / 2, (th - dh) / 2, dw, dh);
    return out;
  }

  if (op === 'rotate') {
    const deg = Number(params.angle) || 90;
    const rad = (deg * Math.PI) / 180;
    const cos = Math.abs(Math.cos(rad));
    const sin = Math.abs(Math.sin(rad));
    out.width = Math.max(1, Math.round(sw * cos + sh * sin));
    out.height = Math.max(1, Math.round(sw * sin + sh * cos));
    ctx.translate(out.width / 2, out.height / 2);
    ctx.rotate(rad);
    ctx.drawImage(source, -sw / 2, -sh / 2);
    return out;
  }

  if (op === 'flip-h' || op === 'flip-v') {
    out.width = sw;
    out.height = sh;
    ctx.translate(op === 'flip-h' ? sw : 0, op === 'flip-v' ? sh : 0);
    ctx.scale(op === 'flip-h' ? -1 : 1, op === 'flip-v' ? -1 : 1);
    ctx.drawImage(source, 0, 0);
    return out;
  }

  if (op === 'circle-crop') {
    const size = Math.min(sw, sh);
    out.width = size;
    out.height = size;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(source, (sw - size) / 2, (sh - size) / 2, size, size, 0, 0, size, size);
    return out;
  }

  if (op === 'rounded') {
    const r = Math.min(sw / 2, sh / 2, Math.max(0, Number(params.radius) || 40));
    out.width = sw;
    out.height = sh;
    ctx.beginPath();
    ctx.roundRect(0, 0, sw, sh, r);
    ctx.clip();
    ctx.drawImage(source, 0, 0);
    return out;
  }

  if (op === 'border') {
    const b = Math.max(2, Number(params.size) || 32);
    out.width = sw + b * 2;
    out.height = sh + b * 2;
    ctx.fillStyle = String(params.color || '#ffffff');
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(source, b, b);
    return out;
  }

  if (op === 'polaroid') {
    const pad = Math.round(Math.min(sw, sh) * 0.06);
    const bot = Math.round(Math.min(sw, sh) * 0.22);
    out.width = sw + pad * 2;
    out.height = sh + pad + bot;
    ctx.fillStyle = '#fafafa';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(source, pad, pad);
    ctx.fillStyle = '#1e293b';
    ctx.font = `600 ${Math.max(16, Math.round(bot * 0.28))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(String(params.caption || ''), out.width / 2, sh + pad + bot * 0.62);
    return out;
  }

  if (op === 'pixelate') {
    const blk = Math.max(2, Number(params.block) || 12);
    const tw = Math.max(1, Math.floor(sw / blk));
    const th = Math.max(1, Math.floor(sh / blk));
    out.width = sw;
    out.height = sh;
    const tmp = document.createElement('canvas');
    tmp.width = tw;
    tmp.height = th;
    tmp.getContext('2d')!.drawImage(source, 0, 0, tw, th);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tmp, 0, 0, tw, th, 0, 0, sw, sh);
    return out;
  }

  if (op === 'blur') {
    out.width = sw;
    out.height = sh;
    ctx.filter = `blur(${Number(params.radius) || 8}px)`;
    ctx.drawImage(source, 0, 0);
    ctx.filter = 'none';
    return out;
  }

  // Standard draw for pixel filters / overlays
  out.width = sw;
  out.height = sh;
  if (op === 'flatten' || outputMime === 'image/jpeg') {
    ctx.fillStyle = String(params.color || '#ffffff');
    ctx.fillRect(0, 0, sw, sh);
  }
  ctx.drawImage(source, 0, 0);

  if (op === 'convert' || op === 'flatten') return out;

  if (op === 'watermark') {
    const txt = String(params.text || '© OmniForge');
    const alpha = Math.max(0.05, Math.min(1, (Number(params.opacity) || 45) / 100));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = String(params.color || '#ffffff');
    const fSize = Math.max(20, Math.round(sw * 0.055));
    ctx.font = `700 ${fSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.translate(sw / 2, sh / 2);
    ctx.rotate(-Math.PI / 6);
    ctx.fillText(txt, 0, 0);
    ctx.restore();
    return out;
  }

  if (op === 'meme') {
    const fSize = Math.max(22, Math.round(sw * 0.075));
    ctx.font = `900 ${fSize}px Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = Math.max(3, fSize * 0.08);
    const top = String(params.top || '').toUpperCase();
    const bot = String(params.bottom || '').toUpperCase();
    if (top) { ctx.strokeText(top, sw / 2, fSize + 14); ctx.fillText(top, sw / 2, fSize + 14); }
    if (bot) { ctx.strokeText(bot, sw / 2, sh - 20); ctx.fillText(bot, sw / 2, sh - 20); }
    return out;
  }

  if (op === 'vignette') {
    const strength = Math.max(0.1, Math.min(1, (Number(params.strength) || 65) / 100));
    const grad = ctx.createRadialGradient(sw / 2, sh / 2, Math.min(sw, sh) * 0.25, sw / 2, sh / 2, Math.max(sw, sh) * 0.72);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, `rgba(0,0,0,${strength})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, sw, sh);
    return out;
  }

  // Pixel manipulation filters
  const imgData = ctx.getImageData(0, 0, sw, sh);
  const d = imgData.data;

  if (op === 'sharpen') {
    applyConvolution(d, sw, sh, [0, -1, 0, -1, 5, -1, 0, -1, 0]);
  } else if (op === 'emboss') {
    applyConvolution(d, sw, sh, [-2, -1, 0, -1, 1, 1, 0, 1, 2], 1, 128);
  } else if (op === 'edge') {
    applyConvolution(d, sw, sh, [-1, -1, -1, -1, 8, -1, -1, -1, -1]);
  } else {
    const darkRgb = hexToRgbTuple(String(params.dark || '#1e1b4b'));
    const lightRgb = hexToRgbTuple(String(params.light || '#38bdf8'));
    const keyRgb = hexToRgbTuple(String(params.color || '#ffffff'));
    const tol = Number(params.tolerance) || 40;
    const gammaVal = Math.max(0.2, (Number(params.gamma) || 14) / 10);
    const amt = (Number(params.amount) || 125) / 100;
    const hueShift = ((Number(params.deg) || 90) * Math.PI) / 180;

    for (let i = 0; i < d.length; i += 4) {
      let r = d[i], g = d[i + 1], b = d[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      switch (op) {
        case 'grayscale':
          r = g = b = lum;
          break;
        case 'sepia':
          d[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
          d[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
          d[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
          continue;
        case 'invert':
          r = 255 - r; g = 255 - g; b = 255 - b;
          break;
        case 'brightness':
          r *= amt; g *= amt; b *= amt;
          break;
        case 'contrast': {
          if (params.grayscale) { r = g = b = lum; }
          r = (r - 128) * amt + 128;
          g = (g - 128) * amt + 128;
          b = (b - 128) * amt + 128;
          break;
        }
        case 'saturate':
          r = lum + (r - lum) * amt;
          g = lum + (g - lum) * amt;
          b = lum + (b - lum) * amt;
          break;
        case 'hue': {
          const cosA = Math.cos(hueShift), sinA = Math.sin(hueShift);
          const nr = r * (0.213 + cosA * 0.787 - sinA * 0.213) + g * (0.715 - cosA * 0.715 - sinA * 0.715) + b * (0.072 - cosA * 0.072 + sinA * 0.928);
          const ng = r * (0.213 - cosA * 0.213 + sinA * 0.143) + g * (0.715 + cosA * 0.285 + sinA * 0.14) + b * (0.072 - cosA * 0.072 - sinA * 0.283);
          const nb = r * (0.213 - cosA * 0.213 - sinA * 0.787) + g * (0.715 - cosA * 0.715 + sinA * 0.715) + b * (0.072 + cosA * 0.928 + sinA * 0.072);
          r = nr; g = ng; b = nb;
          break;
        }
        case 'posterize': {
          const lv = Math.max(2, Number(params.levels) || 4);
          const step = 255 / (lv - 1);
          r = Math.round(r / step) * step;
          g = Math.round(g / step) * step;
          b = Math.round(b / step) * step;
          break;
        }
        case 'threshold': {
          const cut = Number(params.cutoff) || 128;
          r = g = b = lum >= cut ? 255 : 0;
          break;
        }
        case 'solarize':
          if (r > 128) r = 255 - r;
          if (g > 128) g = 255 - g;
          if (b > 128) b = 255 - b;
          break;
        case 'vintage':
          r = r * 0.9 + 24;
          g = g * 0.85 + 14;
          b = b * 0.7 + 20;
          break;
        case 'warm':
          r += 24; g += 8; b -= 18;
          break;
        case 'cool':
          r -= 16; g += 4; b += 26;
          break;
        case 'cyberpunk': {
          const t = lum / 255;
          r = 45 * (1 - t) + 236 * t;
          g = 12 * (1 - t) + 210 * t;
          b = 110 * (1 - t) + 255 * t;
          break;
        }
        case 'duotone': {
          const t = lum / 255;
          r = darkRgb[0] * (1 - t) + lightRgb[0] * t;
          g = darkRgb[1] * (1 - t) + lightRgb[1] * t;
          b = darkRgb[2] * (1 - t) + lightRgb[2] * t;
          break;
        }
        case 'grain': {
          const n = (Math.random() - 0.5) * (Number(params.amount) || 28) * 2;
          r += n; g += n; b += n;
          break;
        }
        case 'gamma':
          r = 255 * Math.pow(r / 255, 1 / gammaVal);
          g = 255 * Math.pow(g / 255, 1 / gammaVal);
          b = 255 * Math.pow(b / 255, 1 / gammaVal);
          break;
        case 'channel-r':
          g = 0; b = 0;
          break;
        case 'channel-g':
          r = 0; b = 0;
          break;
        case 'channel-b':
          r = 0; g = 0;
          break;
        case 'chroma-key': {
          const dist = Math.hypot(r - keyRgb[0], g - keyRgb[1], b - keyRgb[2]);
          if (dist < tol) d[i + 3] = 0;
          break;
        }
      }

      d[i] = Math.min(255, Math.max(0, r));
      d[i + 1] = Math.min(255, Math.max(0, g));
      d[i + 2] = Math.min(255, Math.max(0, b));
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return out;
}
