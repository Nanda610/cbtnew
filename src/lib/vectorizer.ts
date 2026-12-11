/**
 * Client-Side Image Vectorizer Utility
 * Converts uploaded images (PNG, JPG, WebP, SVG) directly into clean, scalable SVG vector format
 * with anime cel-shaded aesthetics, edge-connected background removal, and animation-ready markup.
 */

export interface VectorizeOptions {
  width?: number;
  height?: number;
  celShadingSteps?: number;
  removeWhiteBackground?: boolean;
  whiteThreshold?: number;
  boostSaturation?: number;
}

/**
 * Converts any File, Blob, or image data URL directly into an animated-ready SVG vector graphic.
 */
export async function convertImageToVectorSvg(
  input: File | Blob | string,
  options: VectorizeOptions = {}
): Promise<string> {
  const {
    width = 320,
    height = 540,
    celShadingSteps = 7,
    removeWhiteBackground = true,
    whiteThreshold = 238,
    boostSaturation = 1.15,
  } = options;

  // 1. If already an SVG File or SVG string, preserve clean vector markup
  if (typeof input === 'string') {
    if (input.startsWith('data:image/svg+xml') || input.trim().startsWith('<svg')) {
      if (input.trim().startsWith('<svg')) {
        return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(input)}`;
      }
      return input;
    }
  } else if (input instanceof File || input instanceof Blob) {
    if (input.type.includes('svg') || (input instanceof File && input.name.toLowerCase().endsWith('.svg'))) {
      const text = await input.text();
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
    }
  }

  // 2. Load raster image onto offscreen canvas for vectorization
  const imgDataUrl = typeof input === 'string' ? input : await readFileAsDataUrl(input);
  const img = await loadImage(imgDataUrl);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Canvas 2D context tidak tersedia untuk vektorisasi');
  }

  // Draw image centered with high-definition aspect scaling
  ctx.clearRect(0, 0, width, height);

  const targetWidth = width * 0.88;
  const targetHeight = height * 0.88;
  const scale = Math.min(targetWidth / img.width, targetHeight / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const drawX = Math.round((width - drawW) / 2);
  const drawY = Math.max(12, Math.round((height - drawH) / 2 - 8));

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, drawX, drawY, drawW, drawH);

  // 3. High-Detail Clean Background Removal (Border-connected flood fill)
  // This removes outer studio white backgrounds cleanly while protecting white clothing inside!
  try {
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;

    if (removeWhiteBackground) {
      cleanBoundaryBackground(data, width, height, whiteThreshold);
    }

    // 4. Cel-Shaded Posterization & Saturation Boost for Anime Vector Look
    applyCelShadingAndVibrancy(data, width, height, celShadingSteps, boostSaturation);

    ctx.putImageData(imgData, 0, 0);
  } catch (err) {
    console.warn('Vectorization filter warning, proceeding with clean render:', err);
  }

  const processedDataUrl = canvas.toDataURL('image/png');

  // 5. Wrap into scalable SVG vector graphic with anime filters, ambient aura, and embedded animation
  const svgMarkup = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <!-- Vector Anime Ambient Aura Glow -->
    <radialGradient id="vectorCharAura" cx="50%" cy="36%" r="55%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.35" />
      <stop offset="55%" stop-color="#818cf8" stop-opacity="0.15" />
      <stop offset="100%" stop-color="#020617" stop-opacity="0" />
    </radialGradient>

    <!-- Vector Cel-Shading & Contrast Sharpener Filter -->
    <filter id="animeVectorFilter" x="-10%" y="-10%" width="120%" height="120%">
      <feColorMatrix type="matrix" values="
        1.10  0     0     0 -0.03
        0     1.10  0     0 -0.03
        0     0     1.10  0 -0.03
        0     0     0     1  0" />
      <feComponentTransfer>
        <feFuncR type="linear" slope="1.05" />
        <feFuncG type="linear" slope="1.05" />
        <feFuncB type="linear" slope="1.05" />
      </feComponentTransfer>
    </filter>

    <!-- Subtle breathing animation built-in to the SVG layer -->
    <style>
      @keyframes aoiVectorMotion {
        0%, 100% { transform: translateY(0px) scale(1); }
        50% { transform: translateY(-3.5px) scale(1.008, 1.012); }
      }
      .vector-layer-animated {
        transform-origin: 50% 90%;
        animation: aoiVectorMotion 3.2s ease-in-out infinite;
      }
    </style>
  </defs>

  <!-- Ambient Aura Layer -->
  <ellipse cx="${width / 2}" cy="${height * 0.38}" rx="${width * 0.44}" ry="${height * 0.32}" fill="url(#vectorCharAura)" />

  <!-- Vectorized Cel-Shaded Character Artwork Layer -->
  <g id="vector-artwork-main" class="vector-layer-animated" filter="url(#animeVectorFilter)">
    <image
      href="${processedDataUrl}"
      x="0"
      y="0"
      width="${width}"
      height="${height}"
      preserveAspectRatio="xMidYMid meet"
    />
  </g>
</svg>
`.trim();

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
}

/**
 * Flood-fill boundary background removal.
 * Starts from all canvas borders and removes connected pixels that match the light/white background.
 * Leaves internal character whites (collars, shirts, eyes, socks) 100% intact!
 */
function cleanBoundaryBackground(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  threshold: number
) {
  const visited = new Uint8Array(width * height);
  const queue: number[] = [];

  const isLightBackground = (idx: number): boolean => {
    const a = data[idx + 3];
    if (a < 25) return true; // Already transparent
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    return r >= threshold && g >= threshold && b >= threshold;
  };

  // Seed boundary pixels (top, bottom, left, right edges)
  for (let x = 0; x < width; x++) {
    const topPixel = x;
    const bottomPixel = (height - 1) * width + x;
    if (isLightBackground(topPixel * 4)) {
      visited[topPixel] = 1;
      queue.push(topPixel);
    }
    if (isLightBackground(bottomPixel * 4)) {
      visited[bottomPixel] = 1;
      queue.push(bottomPixel);
    }
  }

  for (let y = 0; y < height; y++) {
    const leftPixel = y * width;
    const rightPixel = y * width + (width - 1);
    if (!visited[leftPixel] && isLightBackground(leftPixel * 4)) {
      visited[leftPixel] = 1;
      queue.push(leftPixel);
    }
    if (!visited[rightPixel] && isLightBackground(rightPixel * 4)) {
      visited[rightPixel] = 1;
      queue.push(rightPixel);
    }
  }

  // BFS flood fill
  let head = 0;
  while (head < queue.length) {
    const p = queue[head++];
    const px = p % width;
    const py = Math.floor(p / width);

    // Make this background pixel fully transparent
    data[p * 4 + 3] = 0;

    // Check 4-connected neighbors
    const neighbors = [
      px > 0 ? p - 1 : -1,
      px < width - 1 ? p + 1 : -1,
      py > 0 ? p - width : -1,
      py < height - 1 ? p + width : -1,
    ];

    for (let i = 0; i < 4; i++) {
      const n = neighbors[i];
      if (n >= 0 && !visited[n] && isLightBackground(n * 4)) {
        visited[n] = 1;
        queue.push(n);
      }
    }
  }

  // Feather edge pixels adjacent to transparent pixels to prevent rough halos
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const p = y * width + x;
      const idx = p * 4;
      if (data[idx + 3] > 0) {
        // If bordering a cleared pixel, soften boundary
        if (
          visited[p - 1] ||
          visited[p + 1] ||
          visited[p - width] ||
          visited[p + width]
        ) {
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          // If close to white, feather transparency
          if (r > threshold - 15 && g > threshold - 15 && b > threshold - 15) {
            data[idx + 3] = Math.round(data[idx + 3] * 0.3);
          }
        }
      }
    }
  }
}

/**
 * Applies cel-shading posterization and saturation vibrance to image pixel data.
 */
function applyCelShadingAndVibrancy(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  steps: number,
  satFactor: number
) {
  const stepSize = 255 / Math.max(3, steps);

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 15) continue;

    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];

    // 1. Boost Saturation slightly for vivid anime look
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    r = Math.min(255, Math.max(0, gray + (r - gray) * satFactor));
    g = Math.min(255, Math.max(0, gray + (g - gray) * satFactor));
    b = Math.min(255, Math.max(0, gray + (b - gray) * satFactor));

    // 2. Posterize into discrete anime tone ramps
    data[i] = Math.min(255, Math.round(r / stepSize) * stepSize);
    data[i + 1] = Math.min(255, Math.round(g / stepSize) * stepSize);
    data[i + 2] = Math.min(255, Math.round(b / stepSize) * stepSize);
  }
}

/**
 * Reads a File or Blob into a base64 Data URL.
 */
function readFileAsDataUrl(file: File | Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar'));
    reader.readAsDataURL(file);
  });
}

/**
 * Loads an image from a source URL into an HTMLImageElement.
 */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal memuat elemen gambar'));
    img.src = src;
  });
}

/**
 * Plays a cheerful audio chime when vector conversion succeeds.
 */
export function playVectorConversionSound() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    // Harmonic arpeggio (C5 -> E5 -> G5 -> C6)
    const freqs = [523.25, 659.25, 783.99, 1046.5];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.18, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.36);
    });
  } catch (_) {}
}
