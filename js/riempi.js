// Secchiello: riempimento a scansione in pixel reali del canvas
export function riempi(ctx, x0, y0, [r, g, b], tolleranza = 100) {
  const { width: w, height: h } = ctx.canvas;
  if (x0 < 0 || y0 < 0 || x0 >= w || y0 >= h) return false;

  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const i0 = (y0 * w + x0) * 4;
  const tr = d[i0], tg = d[i0 + 1], tb = d[i0 + 2];
  if (Math.abs(tr - r) + Math.abs(tg - g) + Math.abs(tb - b) < 12) return false;

  const visto = new Uint8Array(w * h);
  const simile = (p) => {
    const i = p * 4;
    return Math.max(Math.abs(d[i] - tr), Math.abs(d[i + 1] - tg), Math.abs(d[i + 2] - tb)) <= tolleranza;
  };
  const colora = (p) => {
    const i = p * 4;
    d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
    visto[p] = 1;
  };
  const libero = (p) => !visto[p] && simile(p);

  const pila = [x0, y0];
  while (pila.length) {
    const y = pila.pop();
    let x = pila.pop();
    let p = y * w + x;
    if (!libero(p)) continue;
    while (x > 0 && libero(p - 1)) { x--; p--; }
    let sopra = false, sotto = false;
    while (x < w && libero(p)) {
      colora(p);
      if (y > 0) {
        if (libero(p - w)) { if (!sopra) { pila.push(x, y - 1); sopra = true; } } else sopra = false;
      }
      if (y < h - 1) {
        if (libero(p + w)) { if (!sotto) { pila.push(x, y + 1); sotto = true; } } else sotto = false;
      }
      x++; p++;
    }
  }
  ctx.putImageData(img, 0, 0);
  return true;
}

export function hexInRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
