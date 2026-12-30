import * as THREE from "three";
/* ---------------------------------------------------------------- prosedürel dokular */
let SEED = 1; export const seed = (v) => { SEED = v; }; export const rnd = () => (SEED = (SEED * 16807) % 2147483647) / 2147483647;
export function cnv(w, h = w) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
// Yükseklik haritasından normal map (Sobel filtresi)
export function normalFromHeight(hc, kuvvet = 2) {
  const w = hc.width, h = hc.height, src = hc.getContext("2d").getImageData(0, 0, w, h).data, out = cnv(w, h), ox = out.getContext("2d"), id = ox.createImageData(w, h), d = id.data;
  const H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y - 1) + 2 * H(x + 1, y) + H(x + 1, y + 1)) - (H(x - 1, y - 1) + 2 * H(x - 1, y) + H(x - 1, y + 1));
    const dy = (H(x - 1, y + 1) + 2 * H(x, y + 1) + H(x + 1, y + 1)) - (H(x - 1, y - 1) + 2 * H(x, y - 1) + H(x + 1, y - 1));
    let nx = -dx * kuvvet, ny = -dy * kuvvet, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const i = (y * w + x) * 4; d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = (nz * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  ox.putImageData(id, 0, 0); return out;
}
export const tex = (c, rep = 1, srgb = true) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
export function noiseFill(x, w, h, n, a, renk) { for (let i = 0; i < n; i++) { x.fillStyle = renk(); x.globalAlpha = a; x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } x.globalAlpha = 1; }
// Arnavut kaldırımı
export function cobble() {
  SEED = 7; const S = 512, al = cnv(S), hm = cnv(S), ro = cnv(S), a = al.getContext("2d"), h = hm.getContext("2d"), r = ro.getContext("2d");
  a.fillStyle = "#3d342c"; a.fillRect(0, 0, S, S); h.fillStyle = "#000"; h.fillRect(0, 0, S, S); r.fillStyle = "#fff"; r.fillRect(0, 0, S, S);
  const n = 11; for (let j = 0; j < n; j++) for (let i = 0; i < n + 1; i++) {
    const cx = (i + (j % 2) * 0.5) * S / n + (rnd() - 0.5) * 8, cy = (j + 0.5) * S / n + (rnd() - 0.5) * 6, rx = S / n * 0.44 + rnd() * 3, ry = S / n * 0.4 + rnd() * 3;
    for (const [dx, dy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) {
      const g = 140 + rnd() * 55 | 0, tone = `rgb(${g + 22},${g + 8},${g - 14})`; a.fillStyle = tone; a.beginPath(); a.ellipse(cx + dx, cy + dy, rx, ry, rnd() * 0.4, 0, 6.283); a.fill();
      const hg = h.createRadialGradient(cx + dx, cy + dy, 1, cx + dx, cy + dy, rx); hg.addColorStop(0, "#fff"); hg.addColorStop(0.7, "#bbb"); hg.addColorStop(1, "#222"); h.fillStyle = hg; h.beginPath(); h.ellipse(cx + dx, cy + dy, rx, ry, 0, 0, 6.283); h.fill();
      r.fillStyle = `rgb(${150 + rnd() * 60 | 0},0,0)`; r.beginPath(); r.ellipse(cx + dx, cy + dy, rx, ry, 0, 0, 6.283); r.fill();
    }
  }
  noiseFill(a, S, S, 9000, 0.12, () => (rnd() < 0.5 ? "#000" : "#fff"));
  return { map: tex(al, 30), normalMap: tex(normalFromHeight(hm, 2), 30, false), roughnessMap: tex(ro, 30, false) };
}
// Sıva (bina duvarı)
export function plaster(base) {
  SEED = 3; const S = 256, al = cnv(S), hm = cnv(S), a = al.getContext("2d"), h = hm.getContext("2d");
  a.fillStyle = base; a.fillRect(0, 0, S, S); h.fillStyle = "#808080"; h.fillRect(0, 0, S, S);
  for (let i = 0; i < 2500; i++) { const x = rnd() * S, y = rnd() * S, r = 1 + rnd() * 6, v = rnd(); a.globalAlpha = 0.025; a.fillStyle = v < 0.5 ? "#000" : "#fff"; a.beginPath(); a.arc(x, y, r, 0, 6.283); a.fill(); h.globalAlpha = 0.25; h.fillStyle = v < 0.5 ? "#000" : "#fff"; h.beginPath(); h.arc(x, y, r * 0.6, 0, 6.283); h.fill(); }
  a.globalAlpha = 1; h.globalAlpha = 1;
  // taş sıraları (alt kısım)
  a.fillStyle = "rgba(60,40,20,.18)"; for (let y = S * 0.8; y < S; y += 14) a.fillRect(0, y, S, 2);
  return { map: tex(al, 1), normalMap: tex(normalFromHeight(hm, 1.5), 1, false) };
}
// Kiremit
export function tiles() {
  SEED = 5; const S = 256, al = cnv(S), hm = cnv(S), a = al.getContext("2d"), h = hm.getContext("2d");
  a.fillStyle = "#6b2318"; a.fillRect(0, 0, S, S); h.fillStyle = "#000"; h.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 32) for (let x = -16; x < S + 16; x += 32) { const ox = (y / 32) % 2 ? 16 : 0, g = 150 + rnd() * 50 | 0;
    const gr = a.createLinearGradient(0, y, 0, y + 32); gr.addColorStop(0, `rgb(${g + 30},${g * 0.4 | 0},${g * 0.25 | 0})`); gr.addColorStop(1, `rgb(${g * 0.55 | 0},${g * 0.2 | 0},${g * 0.12 | 0})`); a.fillStyle = gr; a.beginPath(); a.ellipse(x + ox, y + 18, 15, 18, 0, 0, Math.PI); a.fill();
    const hg = h.createLinearGradient(0, y, 0, y + 32); hg.addColorStop(0, "#fff"); hg.addColorStop(1, "#333"); h.fillStyle = hg; h.beginPath(); h.ellipse(x + ox, y + 18, 15, 18, 0, 0, Math.PI); h.fill(); }
  return { map: tex(al, 2), normalMap: tex(normalFromHeight(hm, 2), 2, false) };
}
// Mermer (şadırvan)
export function marble() {
  SEED = 9; const S = 256, al = cnv(S), a = al.getContext("2d"); a.fillStyle = "#e9e3d6"; a.fillRect(0, 0, S, S);
  for (let k = 0; k < 14; k++) { a.strokeStyle = `rgba(120,110,100,${0.08 + rnd() * 0.15})`; a.lineWidth = 0.5 + rnd() * 2; a.beginPath(); let x = rnd() * S, y = 0; a.moveTo(x, y); while (y < S) { x += (rnd() - 0.5) * 18; y += 6 + rnd() * 10; a.lineTo(x, y); } a.stroke(); }
  return { map: tex(al, 1) };
}
// Ahşap kapı
export function wood() {
  SEED = 11; const S = 128, al = cnv(S), a = al.getContext("2d"); a.fillStyle = "#5a3418"; a.fillRect(0, 0, S, S);
  for (let x = 0; x < S; x += 2) { a.fillStyle = `rgba(${rnd() < 0.5 ? "0,0,0" : "255,200,140"},${rnd() * 0.12})`; a.fillRect(x, 0, 1 + rnd() * 2, S); }
  a.fillStyle = "rgba(0,0,0,.45)"; for (let x = 0; x < S; x += 32) a.fillRect(x, 0, 2, S); a.fillStyle = "#c9a227"; a.beginPath(); a.arc(S * 0.8, S * 0.55, 4, 0, 6.283); a.fill();
  return { map: tex(al, 1) };
}
// Tente (çizgili kumaş)
export function awning(renk) { const c = cnv(128, 64), x = c.getContext("2d"); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? "#f6efdc" : renk; x.fillRect(i * 16, 0, 16, 64); } x.fillStyle = "rgba(0,0,0,.15)"; x.fillRect(0, 52, 128, 12); return tex(c, 1); }
// Tabela: yazı ve simge, kendi ışığını yayan (emissive) doku
export function tabela(ikon, ad, renk) {
  const c = cnv(512, 160), x = c.getContext("2d"); const g = x.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, "#2b1a0e"); g.addColorStop(1, "#1a0f08"); x.fillStyle = g; x.beginPath(); x.roundRect(0, 0, 512, 160, 26); x.fill();
  x.strokeStyle = "#e5b42c"; x.lineWidth = 8; x.beginPath(); x.roundRect(8, 8, 496, 144, 22); x.stroke();
  x.font = "84px serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ikon, 82, 86);
  x.fillStyle = "#ffe9a8"; let s = 54; x.font = `900 ${s}px Nunito, Arial, sans-serif`; while (x.measureText(ad).width > 340 && s > 26) { s -= 2; x.font = `900 ${s}px Nunito, Arial, sans-serif`; } x.textAlign = "left"; x.shadowColor = renk; x.shadowBlur = 18; x.fillText(ad, 140, 84);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}



// Ahşap döşeme tahtaları
export function planks() {
  SEED = 31; const S = 512, al = cnv(S), hm = cnv(S), a = al.getContext("2d"), h = hm.getContext("2d");
  const n = 8; for (let i = 0; i < n; i++) { const y = i * S / n; let x = -rnd() * 200; while (x < S) { const L = 160 + rnd() * 220, g = 95 + rnd() * 50 | 0;
    a.fillStyle = `rgb(${g + 45},${g * 0.62 | 0},${g * 0.35 | 0})`; a.fillRect(x, y, L, S / n); for (let k = 0; k < 14; k++) { a.fillStyle = `rgba(${rnd() < 0.5 ? "40,20,5" : "255,210,150"},${0.05 + rnd() * 0.08})`; a.fillRect(x, y + rnd() * S / n, L, 1 + rnd() * 2); }
    h.fillStyle = "#bbb"; h.fillRect(x + 2, y + 2, L - 4, S / n - 4); a.fillStyle = "rgba(0,0,0,.5)"; a.fillRect(x, y, 2, S / n); x += L; } a.fillStyle = "rgba(0,0,0,.55)"; a.fillRect(0, y, S, 2); }
  return { map: tex(al, 3), normalMap: tex(normalFromHeight(hm, 2), 3, false) };
}
// Kilim halı dokusu
export function kilimTex(c1 = "#a8272b", c2 = "#23305e", c3 = "#d39b2a", c4 = "#efe4cc") {
  const S = 256, c = cnv(S), x = c.getContext("2d"), P = 8; for (let y = 0; y < S / P; y++) for (let i = 0; i < S / P; i++) { const d = Math.abs((i % 16) - 8) + Math.abs((y % 16) - 8); x.fillStyle = d < 3 ? c4 : d < 5 ? c2 : d === 5 ? c3 : c1; x.fillRect(i * P, y * P, P, P); }
  x.fillStyle = c2; x.fillRect(0, 0, S, 10); x.fillRect(0, S - 10, S, 10); return tex(c, 1);
}
// Ebru deseni (tekne yüzeyi)
export function ebruTex() { SEED = 41; const S = 256, c = cnv(S), x = c.getContext("2d"); x.fillStyle = "#efe6cf"; x.fillRect(0, 0, S, S); const cs = ["#1d3f8f", "#c8302e", "#e5b42c", "#2f7d5b", "#f4ecd8"];
  for (let i = 0; i < 70; i++) { const cx = rnd() * S, cy = rnd() * S, r = 6 + rnd() * 24; x.fillStyle = cs[i % 5]; x.beginPath(); for (let a = 0; a <= 30; a++) { const t = a / 30 * 6.283; let px = cx + Math.cos(t) * r, py = cy + Math.sin(t) * r; px += Math.sin(py / 14) * 10; a ? x.lineTo(px, py) : x.moveTo(px, py); } x.fill(); } return tex(c, 1); }
// Çini karo dokusu
export function ciniTex() { const S = 256, c = cnv(S), x = c.getContext("2d"); x.fillStyle = "#fbf8f0"; x.fillRect(0, 0, S, S); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const X = i * 128 + 64, Y = j * 128 + 64; x.fillStyle = "#1f4e9c"; x.beginPath(); x.arc(X, Y, 40, 0, 6.283); x.fill(); x.fillStyle = "#1fa3a8"; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; x.beginPath(); x.ellipse(X + Math.cos(a) * 46, Y + Math.sin(a) * 46, 10, 5, a, 0, 6.283); x.fill(); } x.fillStyle = "#c8302e"; x.beginPath(); x.arc(X, Y, 14, 0, 6.283); x.fill(); } x.strokeStyle = "#1a1a1a"; x.lineWidth = 3; x.strokeRect(0, 0, S, S); x.beginPath(); x.moveTo(128, 0); x.lineTo(128, S); x.moveTo(0, 128); x.lineTo(S, 128); x.stroke(); return tex(c, 1); }
// Tezhip şemsesi
export function semseTex() { const S = 256, c = cnv(S), x = c.getContext("2d"); x.fillStyle = "#1d2f6f"; x.fillRect(0, 0, S, S); const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, "#8a6a12"); g.addColorStop(0.5, "#f3d77a"); g.addColorStop(1, "#9c7414"); x.fillStyle = g; x.translate(128, 128); for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(0, -14); x.bezierCurveTo(-20, -50, -8, -100, 0, -112); x.bezierCurveTo(8, -100, 20, -50, 0, -14); x.fill(); } x.beginPath(); x.arc(0, 0, 18, 0, 6.283); x.fill(); return tex(c, 1); }
// Oyun makinesi / stand ekranı
export function ekranTex(ikon, ad, renk) { const c = cnv(256, 320), x = c.getContext("2d"); const g = x.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, renk); g.addColorStop(1, "#1b1536"); x.fillStyle = g; x.fillRect(0, 0, 256, 320);
  for (let y = 0; y < 320; y += 4) { x.fillStyle = "rgba(0,0,0,.12)"; x.fillRect(0, y, 256, 2); } x.font = "110px serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ikon, 128, 120);
  x.fillStyle = "#fff"; let s = 30; x.font = `900 ${s}px Nunito, Arial`; const w = ad.split(" "); const L = []; let l = ""; for (const k of w) { if (x.measureText(l + " " + k).width > 220 && l) { L.push(l); l = k; } else l = l ? l + " " + k : k; } L.push(l); L.slice(0, 3).forEach((t, i) => x.fillText(t, 128, 220 + i * 34));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
// Rozet madalyonu
export function rozetTex(ic, on) { const c = cnv(256), x = c.getContext("2d"); const g = x.createRadialGradient(128, 110, 10, 128, 128, 128); if (on) { g.addColorStop(0, "#fff3c4"); g.addColorStop(0.6, "#e5b42c"); g.addColorStop(1, "#8a6a12"); } else { g.addColorStop(0, "#ccc"); g.addColorStop(1, "#666"); }
  x.fillStyle = g; x.beginPath(); x.arc(128, 128, 124, 0, 6.283); x.fill(); x.font = "120px serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.globalAlpha = on ? 1 : 0.35; x.fillText(on ? ic : "🔒", 128, 136); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
