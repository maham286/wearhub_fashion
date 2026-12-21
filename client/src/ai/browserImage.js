// Browser-only helpers: File/URL -> ImageData, with a cache of catalogue descriptors.
import { describeImage } from "./imageDescriptor.js";

export function loadImageData(source, maxSide = 256) {
  return new Promise((resolve, reject) => {
    const url = typeof source === "string" ? source : URL.createObjectURL(source);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, w, h);
      try {
        const { data } = ctx.getImageData(0, 0, w, h);
        resolve({ data, width: w, height: h, url });
      } catch (e) { reject(e); }
    };
    img.onerror = () => reject(new Error("Could not read that image."));
    img.src = url;
  });
}

const cache = new Map();
export async function productDescriptors(products) {
  const out = [];
  for (const p of products) {
    const k = `${p.id}|${String(p.image).slice(0, 80)}`;
    if (!cache.has(k)) {
      try { cache.set(k, describeImage(await loadImageData(p.image, 160))); }
      catch { cache.set(k, null); }
    }
    if (cache.get(k)) out.push({ product: p, descriptor: cache.get(k) });
  }
  return out;
}
