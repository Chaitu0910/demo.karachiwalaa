import * as THREE from 'three';

/**
 * Generates a subtle procedural frosting bump map simulating hand-troweled spatula swirls.
 */
export function createFrostingBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    // Subtle horizontal trowel ridges
    for (let y = 0; y < size; y += 6) {
      const wave = Math.sin((y / size) * Math.PI * 18) * 18 + Math.cos(y * 0.25) * 9;
      const lum = Math.max(90, Math.min(170, Math.round(128 + wave)));
      ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
      ctx.fillRect(0, y, size, 4);
    }

    // Soft micro-noise for whipped cream texture
    for (let i = 0; i < 6500; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 0.7 + Math.random() * 1.8;
      const v = Math.random() > 0.5 ? 150 : 108;
      ctx.fillStyle = `rgba(${v},${v},${v},0.16)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates a porous crumb bump map for exposed sponge layers inside exploded view.
 */
export function createSpongeBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#909090';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 0.6 + Math.random() * 2.1;
      const dark = 40 + Math.floor(Math.random() * 65);
      ctx.fillStyle = `rgba(${dark},${dark},${dark},0.55)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Dark charcoal marble veining texture for the luxury cake pedestal stand.
 */
export function createMarbleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#1D1E22');
    grad.addColorStop(0.5, '#25262B');
    grad.addColorStop(1, '#191A1E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle stone speckles
    for (let i = 0; i < 3200; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const a = 0.03 + Math.random() * 0.05;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.4})`;
      ctx.fillRect(x, y, 2, 2);
    }

    // Delicate antique-gold & slate marble veins
    const drawVein = (color: string, width: number, seed: number) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      let x = (seed * 97) % size;
      let y = 0;
      ctx.moveTo(x, y);
      while (y < size) {
        x += Math.sin(y * 0.025 + seed) * 7 + (Math.random() - 0.45) * 6;
        y += 8 + Math.random() * 6;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    };
    for (let v = 0; v < 7; v++) {
      drawVein('rgba(235, 226, 208, 0.08)', 1.2 + Math.random() * 1.6, v * 1.7 + 0.5);
    }
    for (let v = 0; v < 4; v++) {
      drawVein('rgba(212, 168, 84, 0.14)', 0.9 + Math.random() * 1.1, v * 2.9 + 1.1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates a soft radial contact shadow decal beneath the pedestal stand.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.06,
      size / 2,
      size / 2,
      size * 0.5
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.34)');
    grad.addColorStop(0.82, 'rgba(0, 0, 0, 0.08)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

/**
 * Generates a subtle scored chocolate wafer bar texture for KitKat crown pieces.
 */
export function createWaferTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5D331B';
    ctx.fillRect(0, 0, w, h);

    // Subtle beveled segments
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#442310');
    grad.addColorStop(0.18, '#6B3B20');
    grad.addColorStop(0.82, '#64371D');
    grad.addColorStop(1, '#3D1F0E');
    ctx.fillStyle = grad;
    ctx.fillRect(4, 4, w - 8, h - 8);

    // Horizontal emboss bars
    for (let y = 26; y < h - 20; y += 38) {
      ctx.fillStyle = 'rgba(25, 10, 4, 0.32)';
      ctx.fillRect(14, y, w - 28, 3);
      ctx.fillStyle = 'rgba(210, 155, 110, 0.16)';
      ctx.fillRect(14, y + 3, w - 28, 2);
    }

    // Center diamond crest
    ctx.strokeStyle = 'rgba(212, 168, 84, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 92, w - 40, 72);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates a crisp live-inscribed chocolate/fondant cake plaque texture.
 */
export function createPlaqueTexture(
  message: string,
  diet: string,
  bgHex: string,
  textHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);

    // Subtle sheen gradient
    const sheen = ctx.createLinearGradient(0, 0, w, h);
    sheen.addColorStop(0, 'rgba(255,255,255,0.10)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0.0)');
    sheen.addColorStop(1, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);

    // Double filigree border
    ctx.strokeStyle = textHex;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(28, 28, w - 56, h - 56);
    ctx.globalAlpha = 1;

    // Corner dots
    const corners = [
      [34, 34],
      [w - 34, 34],
      [34, h - 34],
      [w - 34, h - 34],
    ];
    ctx.fillStyle = textHex;
    corners.forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Main inscription message
    const trimmed = message.trim();
    const displayText = trimmed.length > 0 ? trimmed : 'Karachiwala Bakers';
    ctx.fillStyle = textHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Fit long text across 1 or 2 lines gracefully
    const words = displayText.split(/\s+/);
    let lines: string[] = [];
    if (displayText.length <= 16 || words.length <= 1) {
      lines = [displayText.slice(0, 22)];
    } else {
      const mid = Math.ceil(words.length / 2);
      lines = [
        words.slice(0, mid).join(' ').slice(0, 24),
        words.slice(mid).join(' ').slice(0, 24),
      ];
    }

    if (lines.length === 1) {
      const fontSize = displayText.length > 14 ? 42 : 52;
      ctx.font = `italic 600 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(lines[0], w / 2, h / 2 - 6);
    } else {
      ctx.font = `italic 600 40px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(lines[0], w / 2, h / 2 - 30);
      ctx.fillText(lines[1], w / 2, h / 2 + 18);
    }

    // Quiet bottom hallmark line
    ctx.globalAlpha = 0.78;
    ctx.font = `500 18px "Outfit", sans-serif`;
    ctx.fillText(
      trimmed.length > 0
        ? `EST. 1964  ·  ${diet.toUpperCase()}`
        : `HANDCRAFTED  ·  ${diet.toUpperCase()}`,
      w / 2,
      h - 52
    );
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}
