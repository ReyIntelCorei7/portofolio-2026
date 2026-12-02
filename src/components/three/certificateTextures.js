import * as THREE from 'three';

const textureCache = new Map();
const orientedUrlCache = new Map();

function loadHtmlImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = encodeURI(src);
  });
}

function renderOrientedCanvas(img, rotateDeg, maxDim) {
  const rad = (rotateDeg * Math.PI) / 180;
  const swap = Math.abs(rotateDeg) === 90 || Math.abs(rotateDeg) === 270;
  const rawW = swap ? img.naturalHeight : img.naturalWidth;
  const rawH = swap ? img.naturalWidth : img.naturalHeight;

  const scale = Math.min(1, maxDim / Math.max(rawW, rawH));
  const outW = Math.max(1, Math.round(rawW * scale));
  const outH = Math.max(1, Math.round(rawH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.save();
  ctx.translate(outW / 2, outH / 2);
  ctx.rotate(rad);
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  return canvas;
}

/**
 * Loads, orients, and downscales a certificate image into a GPU-friendly THREE.CanvasTexture.
 */
export async function getCertificateTexture(src, rotateDeg = 0, maxDim = 960) {
  const key = `${src}|${rotateDeg}|${maxDim}`;
  if (textureCache.has(key)) {
    return textureCache.get(key);
  }

  const promise = loadHtmlImage(src).then((img) => {
    const canvas = renderOrientedCanvas(img, rotateDeg, maxDim);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    return texture;
  });

  textureCache.set(key, promise);
  return promise;
}

/**
 * Produces an upright high-resolution object/data URL for the Lightbox Modal inspector.
 */
export async function getOrientedPreviewUrl(src, rotateDeg = 0, maxDim = 1600) {
  if (!rotateDeg) return encodeURI(src);
  const key = `${src}|${rotateDeg}|${maxDim}`;
  if (orientedUrlCache.has(key)) {
    return orientedUrlCache.get(key);
  }

  const promise = loadHtmlImage(src).then((img) => {
    const canvas = renderOrientedCanvas(img, rotateDeg, maxDim);
    return canvas.toDataURL('image/jpeg', 0.9);
  });

  orientedUrlCache.set(key, promise);
  return promise;
}
