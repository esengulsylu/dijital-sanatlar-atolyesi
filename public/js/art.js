// Atölyenin kendi üretken (algoritmik) çizimleri — telifli görsel kullanılmaz
const PAL = ["#ff3d8b", "#33e1ff", "#ffc83d", "#7cf29c", "#a98bff", "#ff8a3d"];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function fit(cv) {
  const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.max(1, r.width * d); cv.height = Math.max(1, r.height * d);
  const cx = cv.getContext("2d"); cx.setTransform(d, 0, 0, d, 0, 0); return [cx, r.width, r.height];
}

/* Arka plan: ışıl ışıl çiçek bahçesi (ekran boyunca) */
export function garden(cv) {
  let cx, W, H, petals = [], streams = [], t = 0, raf;
  const make = () => {
    [cx, W, H] = fit(cv);
    const R = rng(7);
    petals = Array.from({ length: Math.min(70, Math.round(W * H / 16000)) }, () => ({ x: R() * W, y: H * 0.45 + R() * H * 0.6, r: 3 + R() * 9, c: PAL[Math.floor(R() * PAL.length)], p: R() * 6.28, s: 0.3 + R() }));
    streams = Array.from({ length: Math.round(W / 24) }, () => ({ x: R() * W, l: 60 + R() * H * 0.5, c: PAL[Math.floor(R() * 3)], sp: 0.4 + R() * 1.2, o: R() * H }));
  };
  const draw = () => {
    cx.fillStyle = "#0e0a24"; cx.fillRect(0, 0, W, H);
    const g = cx.createRadialGradient(W * 0.5, H * 0.35, 10, W * 0.5, H * 0.35, Math.max(W, H) * 0.7);
    g.addColorStop(0, "rgba(120,60,255,.35)"); g.addColorStop(1, "rgba(14,10,36,0)");
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    cx.globalCompositeOperation = "lighter";
    for (const s of streams) {
      const y = (s.o + t * s.sp * 40) % (H + s.l) - s.l;
      const gr = cx.createLinearGradient(0, y, 0, y + s.l);
      gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, s.c + "55");
      cx.strokeStyle = gr; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(s.x, y); cx.lineTo(s.x, y + s.l); cx.stroke();
    }
    for (const p of petals) {
      const k = 0.6 + 0.4 * Math.sin(t * p.s + p.p);
      cx.fillStyle = p.c + "22"; cx.beginPath(); cx.arc(p.x, p.y, p.r * 2.4 * k, 0, 6.283); cx.fill(); // yumuşak parıltı
      cx.fillStyle = p.c + "cc";
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * 6.283 + t * 0.2 * p.s;
        cx.beginPath(); cx.ellipse(p.x + Math.cos(a) * p.r * k, p.y + Math.sin(a) * p.r * k, p.r * 0.6 * k, p.r * 0.35 * k, a, 0, 6.283); cx.fill();
      }
    }
    cx.globalCompositeOperation = "source-over";
  };
  // Okul bilgisayarlarını yormamak için saniyede yaklaşık 20 kare; sekme gizliyken durur
  let last = 0;
  const loop = (ts) => { raf = requestAnimationFrame(loop); if (document.hidden || ts - last < 50) return; last = ts; t += 0.05; draw(); };
  const ro = new ResizeObserver(() => { make(); draw(); }); ro.observe(cv);
  make(); draw(); if (!reduce) raf = requestAnimationFrame(loop);
  return () => { cancelAnimationFrame(raf); ro.disconnect(); };
}

/* Kart görselleri: her biri bir dijital sanat türünü andıran özgün çizim */
const STYLES = {
  flow(cx, W, H, R) { // veri akışı (Refik Anadol tarzını andıran, özgün)
    cx.fillStyle = "#120b2e"; cx.fillRect(0, 0, W, H); cx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 700; i++) {
      let x = R() * W, y = R() * H; cx.strokeStyle = PAL[i % 4] + "40"; cx.beginPath(); cx.moveTo(x, y);
      for (let j = 0; j < 25; j++) { const a = Math.sin(x * 0.012) * 2 + Math.cos(y * 0.015) * 2; x += Math.cos(a) * 3; y += Math.sin(a) * 3; cx.lineTo(x, y); }
      cx.stroke();
    }
    cx.globalCompositeOperation = "source-over";
  },
  squares(cx, W, H, R) { // döndürülmüş kareler (Molnár tarzını andıran, özgün)
    cx.fillStyle = "#fff8e6"; cx.fillRect(0, 0, W, H); cx.strokeStyle = "#1b1536"; cx.lineWidth = 1.5;
    const s = 22;
    for (let y = s; y < H - s / 2; y += s * 1.3) for (let x = s; x < W - s / 2; x += s * 1.3) {
      if (R() < 0.08) continue;
      cx.save(); cx.translate(x, y); cx.rotate((R() - 0.5) * (x / W) * 1.2); cx.strokeRect(-s / 2, -s / 2, s, s); cx.restore();
    }
  },
  bars(cx, W, H, R) { // animasyon kareleri
    if (W < 80 || H < 80) return;
    cx.fillStyle = "#ffe9d6"; cx.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) {
      const x = 12 + i * (W - 24) / 6, w = (W - 24) / 6 - 8;
      cx.fillStyle = "#1b1536"; cx.fillRect(x, 20, w, H - 40);
      cx.fillStyle = "#fff"; cx.fillRect(x + 4, 28, w - 8, H - 56);
      const by = H - 50 - Math.abs(Math.sin(i / 5 * 3.14)) * (H - 100);
      cx.fillStyle = "#ff8a3d"; cx.beginPath(); cx.arc(x + w / 2, by, Math.min(w, 30) / 3, 0, 6.28); cx.fill();
    }
  },
  circles(cx, W, H, R) { // yumuşak 3B küreler
    cx.fillStyle = "#e8fff0"; cx.fillRect(0, 0, W, H);
    for (let i = 0; i < 14; i++) {
      const x = R() * W, y = R() * H, r = 12 + R() * 36, c = PAL[i % PAL.length];
      const g = cx.createRadialGradient(x - r / 3, y - r / 3, r / 8, x, y, r); g.addColorStop(0, "#fff"); g.addColorStop(0.35, c); g.addColorStop(1, "#1b1536");
      cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, 6.28); cx.fill();
    }
  },
  pixels(cx, W, H, R) { // piksel sanatı
    const n = 14, s = Math.ceil(W / n);
    for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) { cx.fillStyle = PAL[Math.floor(R() * PAL.length)]; cx.globalAlpha = 0.35 + R() * 0.65; cx.fillRect(x, y, s - 1, s - 1); }
    cx.globalAlpha = 1;
  },
  kilim(cx, W, H, R) { // kilim bandı
    cx.fillStyle = "#e8455b"; cx.fillRect(0, 0, W, H);
    const s = H / 2.2;
    for (let x = -s; x < W + s; x += s) {
      cx.fillStyle = "#fbf3e2"; cx.beginPath(); cx.moveTo(x, H / 2); cx.lineTo(x + s / 2, H / 2 - s / 2); cx.lineTo(x + s, H / 2); cx.lineTo(x + s / 2, H / 2 + s / 2); cx.fill();
      cx.fillStyle = "#3b6fd8"; cx.beginPath(); cx.moveTo(x + s / 4, H / 2); cx.lineTo(x + s / 2, H / 2 - s / 4); cx.lineTo(x + 3 * s / 4, H / 2); cx.lineTo(x + s / 2, H / 2 + s / 4); cx.fill();
    }
  },
  ebru(cx, W, H, R) { // ebru dalgaları
    cx.fillStyle = "#f4ecd8"; cx.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) {
      cx.fillStyle = PAL[i % PAL.length] + "cc"; cx.beginPath();
      const y0 = (i / 9) * H;
      cx.moveTo(0, y0);
      for (let x = 0; x <= W; x += 8) cx.lineTo(x, y0 + Math.sin(x / 30 + i) * 14 + Math.sin(x / 11) * 4);
      cx.lineTo(W, H); cx.lineTo(0, H); cx.fill();
    }
  },
};
export function paint(cv, style, seed = 1) {
  const go = () => { const [cx, W, H] = fit(cv); (STYLES[style] || STYLES.pixels)(cx, W, H, rng(seed)); };
  requestAnimationFrame(go);
  new ResizeObserver(go).observe(cv);
}
export const BAND_STYLES = ["flow", "kilim", "ebru", "squares", "pixels", "circles", "bars"];

/* Konfeti */
export function confetti() {
  if (reduce) return;
  const cv = document.createElement("canvas"); cv.className = "confetti"; document.body.appendChild(cv);
  const [cx, W, H] = fit(cv);
  const ps = Array.from({ length: 160 }, () => ({ x: W / 2 + (Math.random() - 0.5) * 200, y: H * 0.35, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4, c: PAL[Math.floor(Math.random() * PAL.length)], r: Math.random() * 6.28, s: 6 + Math.random() * 6 }));
  let n = 0;
  const loop = () => {
    cx.clearRect(0, 0, W, H);
    for (const p of ps) { p.vy += 0.4; p.x += p.vx; p.y += p.vy; p.r += 0.2; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.restore(); }
    if (++n < 140) requestAnimationFrame(loop); else cv.remove();
  };
  loop();
}
