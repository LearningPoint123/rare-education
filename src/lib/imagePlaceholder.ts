/**
 * Lightweight inline SVG blur placeholder for Next.js <Image placeholder="blur">
 * Eliminates layout flash and improves perceived loading with zero extra network requests.
 */
const SHIMMER_SVG = `<svg width="64" height="48" viewBox="0 0 64 48" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f1f5f9" offset="0%"/><stop stop-color="#e2e8f0" offset="50%"/><stop stop-color="#f1f5f9" offset="100%"/></linearGradient></defs><rect width="64" height="48" fill="url(#g)"/></svg>`;

export const IMAGE_BLUR_DATA_URL = `data:image/svg+xml;base64,${
  typeof Buffer !== "undefined"
    ? Buffer.from(SHIMMER_SVG).toString("base64")
    : ""
}`;
