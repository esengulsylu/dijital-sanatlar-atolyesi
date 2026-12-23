// Ders sahneleri: her slayt için hareketli ve etkileşimli bir görsel.
// ART[key](host) bir sahne kurar ve durdurma fonksiyonu döndürür.
import { KM } from "./atolye.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const NEON = ["#ff3d8b", "#33e1ff", "#ffc83d", "#7cf29c", "#a98bff", "#ff8a3d"];
const TAU = Math.PI * 2;
const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Sahne iskeleti: tuval + isteğe bağlı kontrol satırı + ipucu satırı
function stage(host, { w = 640, h = 440, bg = "#120b2e", hint = "", controls = "" } = {}) {
  host.innerHTML = `<div class="scene"><canvas width="${w}" height="${h}" style="background:${bg}"></canvas>${controls ? `<div class="scene-ctl">${controls}</div>` : ""}${hint ? `<p class="scene-hint">${hint}</p>` : ""}</div>`;
  const cv = host.querySelector("canvas"), cx = cv.getContext("2d");
  return { cv, cx, w, h, q: (s) => host.querySelector(s), qa: (s) => [...host.querySelectorAll(s)] };
}
// Görünürken çalışan animasyon döngüsü
function loop(cv, fn) {
  let id = 0, t0 = performance.now(), on = true, vis = true;
  const io = "IntersectionObserver" in window ? new IntersectionObserver(([e]) => { vis = e.isIntersecting; }) : null; io && io.observe(cv);
  const f = (now) => { if (!on) return; if (vis && !document.hidden) fn((now - t0) / 1000); id = requestAnimationFrame(f); };
  id = requestAnimationFrame(f);
  return () => { on = false; cancelAnimationFrame(id); io && io.disconnect(); };
}
const ptr = (cv, e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }
function label(x, t, X, Y, { size = 18, col = "#fff", align = "center", weight = 800, font = "Baloo 2, Nunito, sans-serif" } = {}) { x.font = `${weight} ${size}px ${font}`; x.textAlign = align; x.textBaseline = "middle"; x.fillStyle = col; x.fillText(t, X, Y); }

/* ---------------------------------------------------------------- kilim dokuma yardımcıları */
const KC = { bg: "#a8272b", m: "#efe4cc", m2: "#23305e", edge: "#d39b2a", dark: "#4a2c1d" };
function motifGrid(key, CW, CH, col = 1) {
  const g = Array.from({ length: CH }, () => Array(CW).fill(0));
  const m = KM[key]; const mh = m.length, mw = m[0].length;
  if (key === "suyolu") { for (let r = 0; r < CH; r++) { const row = m[r % mh]; for (let x = 0; x < CW; x++) if (row[x % mw] === "1" && r % 6 < 3) g[r][x] = col; } return g; }
  const s = Math.max(1, Math.floor(Math.min((CW - 4) / mw, (CH - 6) / mh)));
  const ox = Math.floor((CW - mw * s) / 2), oy = Math.floor((CH - mh * s) / 2);
  m.forEach((row, j) => [...row].forEach((v, i) => { if (v === "1") for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) g[oy + j * s + b][ox + i * s + a] = col; }));
  for (let x = 0; x < CW; x++) { g[0][x] = g[CH - 1][x] = 3; if (x % 2 === 0) { g[1][x] = g[CH - 2][x] = 2; } }
  for (let y = 0; y < CH; y++) g[y][0] = g[y][CW - 1] = 3;
  return g;
}
function drawWeave(x, g, X, Y, P, rows, cols = [KC.bg, KC.m, KC.edge, KC.dark]) {
  const CH = g.length, CW = g[0].length;
  // çözgü (dikey ipler)
  x.strokeStyle = "#e6dcc6"; x.lineWidth = 1.5;
  for (let i = 0; i <= CW * 2; i++) { x.beginPath(); x.moveTo(X + i * P / 2, Y - 14); x.lineTo(X + i * P / 2, Y + CH * P + 14); x.stroke(); }
  for (let r = 0; r < rows; r++) {
    const y = CH - 1 - r; // aşağıdan yukarı dokunur
    for (let c = 0; c < CW; c++) {
      const X0 = X + c * P, Y0 = Y + y * P; x.fillStyle = cols[g[y][c]]; x.fillRect(X0, Y0, P + 0.5, P + 0.5);
      x.fillStyle = "rgba(255,255,255,.12)"; for (let k = 2; k < P; k += 4) x.fillRect(X0, Y0 + k, P, 1);
      x.fillStyle = "rgba(0,0,0,.10)"; for (let k = 4; k < P; k += 4) x.fillRect(X0, Y0 + k, P, 1);
    }
  }
}

/* ================================================================ SAHNELER */
export const ART = {
  /* ---------- Dijital sanat nedir: fare fırçadır */
  dijital(host) {
    const S = stage(host, { hint: "Fareni (ya da parmağını) resmin üstünde gezdir. Sen fırçasın, bilgisayar boya! Tıklarsan renk değişir." });
    const { cv, cx, w, h } = S; let mx = w / 2, my = h / 2, hue = 0, auto = true;
    const P = Array.from({ length: 420 }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: 0, vy: 0, c: Math.floor(Math.random() * 6) }));
    cv.onpointermove = (e) => { [mx, my] = ptr(cv, e); auto = false; };
    cv.onpointerdown = () => { hue = (hue + 1) % 6; };
    cx.fillStyle = "#120b2e"; cx.fillRect(0, 0, w, h);
    return loop(cv, (t) => {
      if (auto) { mx = w / 2 + Math.cos(t * 0.9) * 180; my = h / 2 + Math.sin(t * 1.3) * 110; }
      cx.fillStyle = "rgba(18,11,46,.08)"; cx.fillRect(0, 0, w, h);
      for (const p of P) {
        const a = Math.sin(p.x * 0.012 + t * 0.6) * Math.cos(p.y * 0.011 - t * 0.4) * TAU;
        const dx = mx - p.x, dy = my - p.y, d = Math.hypot(dx, dy) + 1;
        p.vx = p.vx * 0.92 + Math.cos(a) * 0.35 + dx / d * Math.min(2.2, 220 / d) * 0.25;
        p.vy = p.vy * 0.92 + Math.sin(a) * 0.35 + dy / d * Math.min(2.2, 220 / d) * 0.25;
        const ox = p.x, oy = p.y; p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w || p.y < 0 || p.y > h) { p.x = Math.random() * w; p.y = Math.random() * h; continue; }
        cx.strokeStyle = NEON[(p.c + hue) % 6]; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(ox, oy); cx.lineTo(p.x, p.y); cx.stroke();
      }
      cx.beginPath(); cx.arc(mx, my, 8 + Math.sin(t * 6) * 2, 0, TAU); cx.strokeStyle = "#fff"; cx.lineWidth = 2; cx.stroke();
    });
  },

  /* ---------- Dijital sanatın türleri: 6 canlı kutu */
  turler(host) {
    const T = [
      ["İllüstrasyon", "Bilgisayarda katman katman çizilen resim. Kitap ve oyunların çizimleri böyle yapılır."],
      ["Grafik tasarım", "Mesaj taşıyan tasarım: afiş, logo, kitap kapağı. Yazı ve şekil birlikte çalışır."],
      ["Animasyon", "Resimler art arda hızlıca gösterilince hareket ediyormuş gibi görünür. Saniyede 12-24 kare!"],
      ["Piksel sanatı", "Küçücük kareleri tek tek boyayarak yapılan resim. Eski oyunların karakterleri böyleydi."],
      ["Üretken sanat", "Sanatçı kuralı yazar, bilgisayar çizer. Kural aynı kalsa da her seferinde yeni bir resim çıkabilir."],
      ["Dijital fotoğraf", "Fotoğrafı çekip bilgisayarda renklerini, ışığını değiştirmek de bir sanattır."],
    ];
    const S = stage(host, { hint: "Bir kutuya tıkla: o türü yakından gör.", controls: `<div class="scene-info" id="tInfo"><b>6 tür, 6 canlı örnek.</b> Hepsi şu an bilgisayar tarafından çiziliyor.</div>` });
    const { cv, cx, w, h } = S; let sel = -1;
    const cell = (i) => { const W = (w - 40) / 3, H = (h - 36) / 2; return [12 + (i % 3) * (W + 8), 12 + Math.floor(i / 3) * (H + 12), W, H]; };
    cv.onpointerdown = (e) => { const [x, y] = ptr(cv, e); for (let i = 0; i < 6; i++) { const [X, Y, W, H] = cell(i); if (x > X && x < X + W && y > Y && y < Y + H) { sel = i; S.q("#tInfo").innerHTML = `<b>${T[i][0]}:</b> ${T[i][1]}`; } } };
    const pix = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"];
    return loop(cv, (t) => {
      cx.fillStyle = "#120b2e"; cx.fillRect(0, 0, w, h);
      for (let i = 0; i < 6; i++) {
        const [X, Y, W, H] = cell(i); cx.save(); rr(cx, X, Y, W, H, 14); cx.clip();
        const g = cx.createLinearGradient(X, Y, X, Y + H);
        if (i === 0) { // illüstrasyon: tepeler ve güneş
          g.addColorStop(0, "#ffb38a"); g.addColorStop(1, "#ff5f8f"); cx.fillStyle = g; cx.fillRect(X, Y, W, H);
          cx.fillStyle = "#ffe27a"; cx.beginPath(); cx.arc(X + W * 0.7, Y + H * 0.45 - Math.sin(t) * 10, 26, 0, TAU); cx.fill();
          [["#7b3fa0", 0.62, 0.9], ["#4b2a7b", 0.72, 1.3], ["#2a1650", 0.84, 1.7]].forEach(([c, b, f]) => { cx.fillStyle = c; cx.beginPath(); cx.moveTo(X, Y + H); for (let k = 0; k <= W; k += 8) cx.lineTo(X + k, Y + H * b + Math.sin(k / 40 * f + t * 0.3 * f) * 10); cx.lineTo(X + W, Y + H); cx.fill(); });
        } else if (i === 1) { // grafik tasarım
          cx.fillStyle = "#33e1ff"; cx.fillRect(X, Y, W, H);
          cx.save(); cx.translate(X + W * 0.75, Y + H * 0.6); cx.rotate(t * 0.6); cx.fillStyle = "#ffc83d"; cx.fillRect(-28, -28, 56, 56); cx.restore();
          cx.fillStyle = "#ff3d8b"; cx.beginPath(); cx.arc(X + W * 0.25, Y + H * 0.75, 22 + Math.sin(t * 2) * 4, 0, TAU); cx.fill();
          label(cx, "AFİŞ", X + 14, Y + 40, { size: 40, col: "#120b2e", align: "left", weight: 900 }); label(cx, "kısa · net · büyük", X + 16, Y + 70, { size: 14, col: "#120b2e", align: "left", weight: 700 });
        } else if (i === 2) { // animasyon: zıplayan top ve soğan kabuğu
          cx.fillStyle = "#fff6e0"; cx.fillRect(X, Y, W, H); const fr = Math.floor(t * 12) % 24;
          for (let k = 5; k >= 0; k--) { const f = (fr - k * 2 + 24) % 24, p = f / 24, bx = X + 20 + p * (W - 40), by = Y + H - 24 - Math.abs(Math.sin(p * Math.PI * 2)) * (H - 60); cx.globalAlpha = k ? 0.12 : 1; cx.fillStyle = "#ff3d8b"; cx.beginPath(); cx.ellipse(bx, by, 14, k ? 14 : 14 - (by > Y + H - 30 ? 3 : 0), 0, 0, TAU); cx.fill(); }
          cx.globalAlpha = 1; cx.fillStyle = "#120b2e"; cx.fillRect(X, Y + H - 10, W, 10); label(cx, "kare " + (fr + 1) + "/24", X + W - 12, Y + 16, { size: 13, col: "#5b5676", align: "right", weight: 700 });
        } else if (i === 3) { // piksel
          cx.fillStyle = "#1b1145"; cx.fillRect(X, Y, W, H); const s = 14 + Math.sin(t * 4) * 1.5, ox = X + W / 2 - 3.5 * s, oy = Y + H / 2 - 3 * s;
          pix.forEach((r, j) => [...r].forEach((v, k) => { if (v === "1") { cx.fillStyle = (j + k) % 5 === 0 ? "#ff8ab8" : "#ff3d8b"; cx.fillRect(ox + k * s, oy + j * s, s - 1, s - 1); } }));
          cx.strokeStyle = "rgba(255,255,255,.06)"; for (let k = 0; k < W; k += 14) { cx.beginPath(); cx.moveTo(X + k, Y); cx.lineTo(X + k, Y + H); cx.stroke(); }
        } else if (i === 4) { // üretken: lissajous
          cx.fillStyle = "#0d0a24"; cx.fillRect(X, Y, W, H); cx.lineWidth = 2;
          for (let k = 0; k < 3; k++) { cx.strokeStyle = NEON[k + 1]; cx.beginPath(); for (let s = 0; s <= 300; s++) { const u = s / 300 * TAU; const px = X + W / 2 + Math.sin(u * (3 + k) + t * 0.7) * (W * 0.38), py = Y + H / 2 + Math.sin(u * (2 + k) + t * 0.5 + k) * (H * 0.36); s ? cx.lineTo(px, py) : cx.moveTo(px, py); } cx.stroke(); }
        } else { // fotoğraf ve filtre
          const f = (Math.sin(t * 0.8) + 1) / 2; g.addColorStop(0, `hsl(${200 - f * 170},80%,${60 + f * 10}%)`); g.addColorStop(1, `hsl(${30 + f * 10},80%,60%)`); cx.fillStyle = g; cx.fillRect(X, Y, W, H);
          cx.fillStyle = "#1b2a3a"; cx.beginPath(); cx.moveTo(X, Y + H); cx.lineTo(X + W * 0.3, Y + H * 0.45); cx.lineTo(X + W * 0.5, Y + H * 0.7); cx.lineTo(X + W * 0.72, Y + H * 0.35); cx.lineTo(X + W, Y + H * 0.8); cx.lineTo(X + W, Y + H); cx.fill();
          cx.fillStyle = "rgba(255,255,255,.85)"; rr(cx, X + 10, Y + 10, 70, 22, 11); cx.fill(); label(cx, f > 0.5 ? "gün batımı" : "sabah", X + 45, Y + 21, { size: 12, col: "#120b2e", weight: 800 });
        }
        cx.restore();
        cx.lineWidth = sel === i ? 5 : 2; cx.strokeStyle = sel === i ? "#ffc83d" : "rgba(255,255,255,.25)"; rr(cx, X, Y, W, H, 14); cx.stroke();
        cx.fillStyle = "rgba(18,11,46,.78)"; rr(cx, X + 8, Y + H - 34, Math.min(W - 16, 150), 26, 13); cx.fill(); label(cx, T[i][0], X + 16, Y + H - 21, { size: 14, align: "left", weight: 800 });
      }
    });
  },

  /* ---------- Bilgisayar sanatı nasıl başladı: çizim makinesi */
  plotter(host) {
    const S = stage(host, { bg: "#f6f1e4", hint: "Eski bilgisayarlar resmi bir <b>çizim makinesine</b> (plotter) çizdirirdi. Kuralı sen değiştir: kaydırıcıyla düzensizliği seç, makine yeniden çizsin.", controls: `<label class="scene-lab">Düzensizlik <input type="range" id="pR" min="0" max="100" value="35"></label><button class="btn2" id="pGo">Yeniden çiz</button>` });
    const { cv, cx, w, h } = S; const N = 9, M = 6, sz = 44; let rnd = 0.35, seed = 1, prog = 0, lines = [];
    const build = () => { let s = seed * 9301; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; lines = []; for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const cx0 = 68 + i * 63, cy0 = 60 + j * 62, a = (R() - 0.5) * rnd * 1.6, sk = 1 - R() * rnd * 0.3; const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([u, v]) => [cx0 + (u * Math.cos(a) - v * Math.sin(a)) * sz / 2 * sk, cy0 + (u * Math.sin(a) + v * Math.cos(a)) * sz / 2 * sk]); for (let k = 0; k < 4; k++) lines.push([pts[k], pts[k + 1]]); if (R() < rnd * 0.25) lines.push([[cx0 - sz / 3, cy0 - sz / 3], [cx0 + sz / 3, cy0 + sz / 3]]); } prog = 0; };
    S.q("#pR").oninput = (e) => { rnd = e.target.value / 100; seed++; build(); };
    S.q("#pGo").onclick = () => { seed++; build(); };
    build();
    return loop(cv, () => {
      cx.fillStyle = "#f6f1e4"; cx.fillRect(0, 0, w, h);
      prog = Math.min(lines.length, prog + 0.7);
      cx.strokeStyle = "#1b1b40"; cx.lineWidth = 1.8; cx.lineCap = "round";
      const n = Math.floor(prog); let pen = [w - 30, 20];
      for (let k = 0; k <= n && k < lines.length; k++) { const [a, b] = lines[k]; const f = k < n ? 1 : prog - n; const e = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(e[0], e[1]); cx.stroke(); pen = e; }
      // çizim kolu
      cx.strokeStyle = "rgba(40,40,70,.35)"; cx.lineWidth = 6; cx.beginPath(); cx.moveTo(0, pen[1]); cx.lineTo(w, pen[1]); cx.stroke();
      cx.fillStyle = "#3b3b66"; cx.fillRect(pen[0] - 9, pen[1] - 9, 18, 18); cx.fillStyle = "#ff3d8b"; cx.beginPath(); cx.arc(pen[0], pen[1], 3.5, 0, TAU); cx.fill();
      label(cx, prog >= lines.length ? "Bitti! Aynı kural, her seferinde biraz farklı resim." : "Makine çiziyor…", w / 2, h - 20, { size: 15, col: "#5b5676", weight: 700 });
    });
  },

  /* ---------- Türkiye'den dijital sanat: veriden resim */
  veri(host) {
    const S = stage(host, { hint: "Bir veri sanatçısı gibi düşün: yazdığın her harf bir renge ve hıza dönüşüyor. Adını yaz, akışı değiştir!", controls: `<input type="text" id="vT" maxlength="18" value="DİJİTAL SANAT" aria-label="Veri olarak kullanılacak yazı"><span class="small" id="vI"></span>` });
    const { cv, cx, w, h } = S; let parts = [];
    const make = (txt) => { const s = (txt || "SANAT").toLocaleUpperCase("tr"); parts = []; [...s].forEach((ch, i) => { const c = ch.codePointAt(0); for (let k = 0; k < 40; k++) parts.push({ x: Math.random() * w, y: Math.random() * h, hue: (c * 47) % 360, sp: 0.6 + (c % 7) * 0.25, z: i }); }); S.q("#vI").textContent = `${s.length} harf → ${parts.length} parçacık`; };
    S.q("#vT").oninput = (e) => make(e.target.value); make("DİJİTAL SANAT");
    cx.fillStyle = "#05030f"; cx.fillRect(0, 0, w, h);
    return loop(cv, (t) => {
      cx.fillStyle = "rgba(5,3,15,.07)"; cx.fillRect(0, 0, w, h);
      for (const p of parts) {
        const a = (Math.sin(p.x * 0.006 + t * 0.3 + p.z) + Math.cos(p.y * 0.007 - t * 0.25)) * Math.PI;
        const ox = p.x, oy = p.y; p.x += Math.cos(a) * p.sp * 1.8; p.y += Math.sin(a) * p.sp * 1.8;
        if (p.x < 0) p.x += w; if (p.x > w) p.x -= w; if (p.y < 0) p.y += h; if (p.y > h) p.y -= h;
        if (Math.abs(p.x - ox) > 50 || Math.abs(p.y - oy) > 50) continue;
        cx.strokeStyle = `hsla(${p.hue + Math.sin(t) * 20},90%,62%,.85)`; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(ox, oy); cx.lineTo(p.x, p.y); cx.stroke();
      }
    });
  },

  /* ---------- Dijital sanatçının kuralları: kartlar */
  kurallar(host) {
    const K = [["✏️", "Kendi eserini yap", "#ff3d8b"], ["🔖", "Kaynağını söyle", "#33e1ff"], ["💛", "Emeğe saygı", "#ffc83d"], ["🔒", "Kişisel bilgini koru", "#7cf29c"]];
    host.innerHTML = `<div class="rules">${K.map(([ic, t, c], i) => `<div class="rule" style="--c:${c};animation-delay:${i * 0.15}s"><span class="ric">${ic}</span><b>${t}</b></div>`).join("")}</div><p class="scene-hint">Dört kural, dört kalkan. Alttaki soruda bir durumu kurallara göre değerlendir.</p>`;
    return () => {};
  },

  /* ---------- Motif ve desen: tekrar */
  desen(host) {
    const S = stage(host, { bg: "#2a1650", hint: "Bir <b>motif</b> tek başına durur. Onu tekrar edince <b>desen</b> olur. Düğmeye bas, motif çoğalsın!", controls: `<button class="btn" id="dGo">Tekrarla → desen yap</button><button class="btn2" id="dBack">Tek motife dön</button>` });
    const { cv, cx, w, h } = S; const g = motifGrid("goz", 11, 11); let target = 0, f = 0;
    S.q("#dGo").onclick = () => target = 1; S.q("#dBack").onclick = () => target = 0;
    return loop(cv, () => {
      f += (target - f) * 0.06; const e = ease(clamp(f, 0, 1));
      cx.fillStyle = "#2a1650"; cx.fillRect(0, 0, w, h);
      const P1 = 18, P2 = 8, P = P1 + (P2 - P1) * e, size = 11 * P;
      const n = 1 + Math.round(e * 4); // 1 → 5
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        const far = Math.max(Math.abs(i), Math.abs(j)); if (far > 0 && e < far * 0.2) continue;
        const a = far ? clamp((e - far * 0.2) / 0.3, 0, 1) : 1;
        cx.globalAlpha = a; const X = w / 2 - size / 2 + i * size * e, Y = h / 2 - size / 2 + j * size * e;
        for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) { cx.fillStyle = [KC.bg, KC.m, KC.edge, KC.dark][g[y][x]]; cx.fillRect(X + x * P, Y + y * P, P + 0.6, P + 0.6); }
      }
      cx.globalAlpha = 1; void n;
      cx.fillStyle = "rgba(18,11,46,.8)"; rr(cx, w / 2 - 70, h - 46, 140, 34, 17); cx.fill(); label(cx, e > 0.5 ? "DESEN" : "MOTİF", w / 2, h - 29, { size: 20, col: "#ffc83d" });
    });
  },

  /* ---------- Bir kilim motifi dokunuyor (motif slaytları) */
  dokuma(host, opt = {}) {
    const key = opt.key || "elibelinde";
    const S = stage(host, { bg: "#f3eee4", hint: "Kilim aşağıdan yukarı, sıra sıra dokunur. <b>Mekik</b> (sarı) renkli ipi bir sağa bir sola taşır.", controls: `<button class="btn2" id="kAgain">Yeniden dokut</button><label class="scene-lab">Hız <input type="range" id="kSp" min="1" max="10" value="4"></label>` });
    const { cv, cx, w, h } = S; const CW = 21, CH = 23, P = 16; const g = motifGrid(key, CW, CH); let rows = 3, sp = 4;
    S.q("#kAgain").onclick = () => rows = 0; S.q("#kSp").oninput = (e) => sp = +e.target.value;
    const X = (w - CW * P) / 2, Y = 30;
    return loop(cv, (t) => {
      cx.fillStyle = "#f3eee4"; cx.fillRect(0, 0, w, h);
      // tezgâh
      cx.fillStyle = "#8a5a2b"; cx.fillRect(X - 26, Y - 22, CW * P + 52, 12); cx.fillRect(X - 26, Y + CH * P + 10, CW * P + 52, 12); cx.fillRect(X - 26, Y - 22, 10, CH * P + 44); cx.fillRect(X + CW * P + 16, Y - 22, 10, CH * P + 44);
      rows = Math.min(CH, rows + sp * 0.02);
      drawWeave(cx, g, X, Y, P, Math.floor(rows));
      if (rows < CH) { // mekik
        const r = Math.floor(rows), y = Y + (CH - 1 - r) * P + P / 2, ph = (rows - r), dir = r % 2 ? -1 : 1, sx = dir > 0 ? X - 20 + ph * (CW * P + 40) : X + CW * P + 20 - ph * (CW * P + 40);
        cx.fillStyle = "#ffc83d"; cx.beginPath(); cx.ellipse(sx, y, 22, 7, 0, 0, TAU); cx.fill(); cx.strokeStyle = "#8a5a2b"; cx.lineWidth = 2; cx.stroke();
        cx.strokeStyle = KC.m; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(dir > 0 ? X : X + CW * P, y); cx.lineTo(sx, y); cx.stroke();
      } else label(cx, "Dokundu! ✓", w / 2, h - 16, { size: 16, col: "#3da35d" });
    });
  },

  /* ---------- Simetri aynası */
  ayna(host) {
    const S = stage(host, { bg: "#fbf8f0", hint: "<b>Sol yarıya</b> çiz: ayna sağ yarıyı kendisi çizer. Sağdaki küçük kutuda karonun yan yana gelince ne olduğuna bak!", controls: `<div class="pal" id="aP">${["#1f4e9c", "#c8302e", "#1fa3a8", "#2f8a4a"].map((c, i) => `<button data-c="${c}" style="background:${c}" class="${i ? "" : "on"}" aria-label="renk"></button>`).join("")}</div><button class="btn2" id="aC">Temizle</button>` });
    const { cv, cx, w, h } = S; const T = 380, ox = 20, oy = 30; const L = document.createElement("canvas"); L.width = L.height = T; const lx = L.getContext("2d"); lx.lineCap = lx.lineJoin = "round";
    let col = "#1f4e9c", last = null, demo = 0;
    S.qa("#aP button").forEach((b) => b.onclick = () => { S.qa("#aP button").forEach((x) => x.classList.remove("on")); b.classList.add("on"); col = b.dataset.c; });
    S.q("#aC").onclick = () => lx.clearRect(0, 0, T, T);
    const seg = (a, b) => { for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { lx.save(); lx.translate(T / 2, T / 2); lx.scale(sx, sy); lx.translate(-T / 2, -T / 2); lx.beginPath(); lx.moveTo(a[0], a[1]); lx.lineTo(b[0], b[1]); lx.strokeStyle = col; lx.lineWidth = 9; lx.stroke(); lx.restore(); } };
    const loc = (e) => { const [x, y] = ptr(cv, e); return [clamp(x - ox, 0, T), clamp(y - oy, 0, T)]; };
    cv.style.touchAction = "none";
    cv.onpointerdown = (e) => { last = loc(e); demo = -1; cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = (e) => { if (!last) return; const p = loc(e); seg(last, p); last = p; };
    cv.onpointerup = () => last = null;
    return loop(cv, (t) => {
      if (demo >= 0 && demo < 1) { // kendi kendine bir örnek çizer
        const a = demo * TAU, b = (demo + 0.004) * TAU, r = 120;
        seg([T / 2 - 20 - Math.abs(Math.cos(a * 2)) * r * 0.6, T / 2 - Math.sin(a) * r * 0.8], [T / 2 - 20 - Math.abs(Math.cos(b * 2)) * r * 0.6, T / 2 - Math.sin(b) * r * 0.8]); demo += 0.004;
      }
      cx.fillStyle = "#fbf8f0"; cx.fillRect(0, 0, w, h);
      cx.fillStyle = "#fff"; cx.fillRect(ox, oy, T, T); cx.drawImage(L, ox, oy);
      cx.fillStyle = "rgba(255,61,139,.06)"; cx.fillRect(ox + T / 2, oy, T / 2, T);
      cx.setLineDash([8, 6]); cx.strokeStyle = "#ffc83d"; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(ox + T / 2, oy - 8); cx.lineTo(ox + T / 2, oy + T + 8); cx.moveTo(ox - 8, oy + T / 2); cx.lineTo(ox + T + 8, oy + T / 2); cx.stroke(); cx.setLineDash([]);
      cx.strokeStyle = "#1f4e9c"; cx.lineWidth = 2; cx.strokeRect(ox, oy, T, T);
      label(cx, "sen çiz", ox + T / 4, oy - 14, { size: 14, col: "#5b5676" }); label(cx, "ayna", ox + T * 0.75, oy - 14, { size: 14, col: "#ff3d8b" });
      const s = 100, X = ox + T + 30; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { cx.fillStyle = "#fff"; cx.fillRect(X + i * s, oy + 40 + j * s, s, s); cx.drawImage(L, X + i * s, oy + 40 + j * s, s, s); cx.strokeStyle = "rgba(31,78,156,.3)"; cx.strokeRect(X + i * s, oy + 40 + j * s, s, s); }
      label(cx, "4 karo yan yana", X + s, oy + 20, { size: 14, col: "#5b5676" });
    });
  },

  /* ---------- Ebru ustasının araçları */
  araclar(host) {
    const tools = [["firca", "Fırça", "Boyayı suya serper. Boya batmaz, yüzeyde açılır."], ["biz", "Biz", "Sivri uçlu çubuk. Boyaları çekip şekil verir."], ["tarak", "Tarak", "Çok dişli araç. Bütün tekneyi bir kerede tarar."], ["kagit", "Kâğıt", "En son suya yatırılır; desen kâğıda geçer."]];
    const S = stage(host, { bg: "#e9dcc3", hint: "Araçlara sırayla bas ve ne yaptıklarını izle: önce fırça, sonra biz, sonra tarak, en son kâğıt.", controls: tools.map(([k, t]) => `<button class="btn2" data-tl="${k}">${t}</button>`).join("") + `<span class="scene-info" id="tlI">Bir araç seç.</span>` });
    const { cv, cx, w, h } = S; const TX = 60, TY = 80, TW = 520, TH = 300;
    let drops = [], warp = [], comb = 0, paper = 0, act = "", at = 0;
    const doTool = (k) => { act = k; at = 0; S.q("#tlI").innerHTML = `<b>${tools.find((x) => x[0] === k)[1]}:</b> ${tools.find((x) => x[0] === k)[2]}`;
      if (k === "firca") { paper = 0; for (let i = 0; i < 14; i++) drops.push({ x: TX + 30 + Math.random() * (TW - 60), y: TY + 30 + Math.random() * (TH - 60), r: 0, R: 16 + Math.random() * 26, c: ["#1d3f8f", "#c8302e", "#e5b42c", "#2f7d5b"][i % 4] }); }
      if (k === "biz") warp.push({ y: TY + TH * (0.3 + Math.random() * 0.4), p: 0 });
      if (k === "tarak") comb = 0.001; if (k === "kagit") paper = 0.001; };
    S.qa("[data-tl]").forEach((b) => b.onclick = () => doTool(b.dataset.tl));
    const disp = (x, y) => { let dx = 0; for (const wv of warp) { const d = Math.abs(y - wv.y); if (x < TX + wv.p * TW) dx += 40 * Math.exp(-d / 26) * Math.min(1, wv.p * 2); } if (comb) dx += Math.sin(y / 14) * 14 * Math.min(1, comb); return dx; };
    return loop(cv, (t) => {
      at += 1 / 60;
      cx.fillStyle = "#e9dcc3"; cx.fillRect(0, 0, w, h);
      cx.fillStyle = "#8a5a2b"; rr(cx, TX - 16, TY - 16, TW + 32, TH + 32, 14); cx.fill();
      cx.fillStyle = "#cfe5e8"; cx.fillRect(TX, TY, TW, TH);
      for (const d of drops) { d.r += (d.R - d.r) * 0.08; cx.fillStyle = d.c; cx.beginPath(); for (let k = 0; k <= 36; k++) { const a = k / 36 * TAU, px = d.x + Math.cos(a) * d.r, py = d.y + Math.sin(a) * d.r; const q = px + disp(px, py); k ? cx.lineTo(q, py) : cx.moveTo(q, py); } cx.fill(); }
      for (const wv of warp) wv.p = Math.min(1, wv.p + 0.012); if (comb && comb < 1) comb += 0.02;
      // araç animasyonu
      if (act === "firca" && at < 1.2) { const bx = TX + TW * (0.2 + at * 0.5), by = TY - 30 + Math.sin(at * 20) * 6; cx.strokeStyle = "#8a5a2b"; cx.lineWidth = 6; cx.beginPath(); cx.moveTo(bx, by - 50); cx.lineTo(bx, by); cx.stroke(); cx.fillStyle = "#2a1b0e"; cx.beginPath(); cx.ellipse(bx, by + 8, 8, 14, 0, 0, TAU); cx.fill(); for (let k = 0; k < 4; k++) { cx.fillStyle = "#c8302e"; cx.beginPath(); cx.arc(bx + Math.sin(k + at * 30) * 30, by + 30 + ((at * 200 + k * 30) % 80), 3, 0, TAU); cx.fill(); } }
      if (act === "biz" && warp.length && warp[warp.length - 1].p < 1) { const wv = warp[warp.length - 1], bx = TX + wv.p * TW; cx.strokeStyle = "#555"; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(bx, wv.y); cx.lineTo(bx + 10, wv.y - 70); cx.stroke(); }
      if (act === "tarak" && comb < 1) { const y = TY + comb * TH; cx.strokeStyle = "#555"; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(TX - 10, y - 40); cx.lineTo(TX + TW + 10, y - 40); cx.stroke(); for (let k = 0; k <= 20; k++) { cx.lineWidth = 2; cx.beginPath(); cx.moveTo(TX + k * TW / 20, y - 40); cx.lineTo(TX + k * TW / 20, y); cx.stroke(); } }
      if (paper) { paper = Math.min(1, paper + 0.015); cx.fillStyle = `rgba(251,246,234,${Math.min(0.95, paper < 0.5 ? paper * 2 : 0.95)})`; const lift = paper > 0.6 ? (paper - 0.6) * 2.5 : 0; cx.save(); cx.translate(TX, TY - lift * 60); cx.fillRect(0, 0, TW, TH * (paper < 0.5 ? paper * 2 : 1)); cx.restore(); if (paper >= 1) { cx.save(); cx.globalAlpha = 0.9; cx.translate(0, -60); for (const d of drops) { cx.fillStyle = d.c; cx.beginPath(); for (let k = 0; k <= 36; k++) { const a = k / 36 * TAU, px = d.x + Math.cos(a) * d.r, py = d.y + Math.sin(a) * d.r; const q = px + disp(px, py); k ? cx.lineTo(q, py) : cx.moveTo(q, py); } cx.fill(); } cx.restore(); label(cx, "Desen kâğıda geçti!", w / 2, h - 18, { size: 16, col: "#2a1b0e" }); } }
      if (!drops.length) label(cx, "Tekne hazır. Fırçaya bas!", w / 2, TY + TH / 2, { size: 20, col: "#5b5676" });
    });
  },

  /* ---------- Rumi ve hatayi çiziliyor */
  rumi(host) {
    const S = stage(host, { bg: "#14214f", hint: "Müzehhip önce kıvrımın yolunu çizer, sonra içini altınla doldurur. Fareni resmin üstüne getirirsen çiçek açar." });
    const { cv, cx, w, h } = S; let hover = 0, hv = 0;
    cv.onpointerenter = () => hover = 1; cv.onpointerleave = () => hover = 0;
    const path = (s) => { const pts = []; for (let i = 0; i <= 200 * s; i++) { const u = i / 200; const r = 120 * (1 - u * 0.75); const a = -Math.PI * 0.2 + u * Math.PI * 2.1; pts.push([w * 0.36 + Math.cos(a) * r, h * 0.55 + Math.sin(a) * r * 0.85]); } return pts; };
    return loop(cv, (t) => {
      hv += (hover - hv) * 0.05; const s = (t * 0.25) % 1.4; const p = clamp(s / 0.9, 0, 1);
      cx.fillStyle = "#14214f"; cx.fillRect(0, 0, w, h);
      const g = cx.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#8a6a12"); g.addColorStop(0.5, "#f3d77a"); g.addColorStop(1, "#b8871f");
      const pts = path(ease(p)); cx.lineCap = "round";
      for (let i = 1; i < pts.length; i++) { const u = i / 200; cx.strokeStyle = g; cx.lineWidth = 3 + (1 - u) * 20; cx.beginPath(); cx.moveTo(pts[i - 1][0], pts[i - 1][1]); cx.lineTo(pts[i][0], pts[i][1]); cx.stroke(); }
      if (p >= 1) { const e = pts[pts.length - 1]; cx.fillStyle = g; cx.beginPath(); cx.moveTo(e[0], e[1] - 14); cx.lineTo(e[0] + 26, e[1]); cx.lineTo(e[0], e[1] + 14); cx.fill(); }
      label(cx, "rumi", w * 0.36, h - 24, { size: 18, col: "#f3d77a" });
      // hatayi
      const bloom = 0.35 + hv * 0.65 + Math.sin(t * 2) * 0.04; cx.save(); cx.translate(w * 0.76, h * 0.45); cx.rotate(t * 0.15);
      for (let i = 0; i < 8; i++) { cx.save(); cx.rotate(i * TAU / 8); cx.scale(bloom, bloom); cx.beginPath(); cx.moveTo(0, 0); cx.bezierCurveTo(-26, -24, -18, -88, 0, -96); cx.bezierCurveTo(18, -88, 26, -24, 0, 0); cx.fillStyle = i % 2 ? "#c8302e" : "#2f7d5b"; cx.fill(); cx.strokeStyle = "#f3d77a"; cx.lineWidth = 3; cx.stroke(); cx.restore(); }
      cx.beginPath(); cx.arc(0, 0, 20 * bloom + 6, 0, TAU); cx.fillStyle = g; cx.fill(); cx.restore();
      label(cx, "hatayi", w * 0.76, h - 24, { size: 18, col: "#f3d77a" });
    });
  },

  /* ---------- Meşk: usta yazar, çırak tekrar eder */
  mesk(host) {
    const S = stage(host, { bg: "#f6efdc", hint: "Usta bir harf kıvrımını yazar. Çırak tekrar tekrar yazar; her denemede eli biraz daha düzelir. Buna <b>meşk</b> denir." });
    const { cv, cx, w, h } = S;
    const curve = (u, wob, seed) => { const a = u * Math.PI * 1.35; return [Math.cos(a + 0.5) * 70 + Math.sin(u * 23 + seed) * wob, Math.sin(a + 0.5) * 55 + u * 40 + Math.cos(u * 17 + seed) * wob]; };
    const ink = (ox, oy, s, wob, seed, col) => { cx.strokeStyle = col; cx.lineCap = "round"; let prev = null; for (let i = 0; i <= 80 * s; i++) { const u = i / 80; const [x, y] = curve(u, wob, seed); const P = [ox + x, oy + y]; if (prev) { cx.lineWidth = 3 + Math.abs(Math.sin(u * Math.PI)) * 14; cx.beginPath(); cx.moveTo(prev[0], prev[1]); cx.lineTo(P[0], P[1]); cx.stroke(); } prev = P; } };
    return loop(cv, (t) => {
      cx.fillStyle = "#f6efdc"; cx.fillRect(0, 0, w, h);
      cx.strokeStyle = "#d4c39a"; cx.lineWidth = 1; for (let y = 60; y < h; y += 70) { cx.beginPath(); cx.moveTo(20, y); cx.lineTo(w - 20, y); cx.stroke(); }
      const T = t % 10; const st = [[110, 150, 0, "Usta"], [260, 150, 14, "1. deneme"], [410, 150, 7, "2. deneme"], [540, 150, 2, "3. deneme"]];
      st.forEach(([x, y, wob, ad], i) => { const s = clamp((T - i * 2) / 1.8, 0, 1); if (s > 0) ink(x, y, ease(s), wob, i, i ? "#1b1b40" : "#5a1a1a"); label(cx, ad, x, 330, { size: 15, col: i ? "#5b5676" : "#8a1c1c" }); });
      cx.strokeStyle = "#c9a227"; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(30, 360); cx.lineTo(w - 30, 360); cx.stroke();
      label(cx, "Çırak, ustanın yazısına bakarak tekrar eder → her seferinde daha iyi", w / 2, 390, { size: 15, col: "#5b5676", weight: 700 });
    });
  },

  /* ---------- Çocuk hakları: dokun, öğren */
  haklar(host) {
    const H = [["Eğitim", "#3b6fd8", "Her çocuk okula gidip öğrenebilmeli."], ["Oyun", "#ff8a3d", "Her çocuğun dinlenmeye ve oynamaya hakkı var."], ["Sağlık", "#13b5a8", "Temiz su, besin ve bakım: sağlıklı büyümek."], ["Korunma", "#e8455b", "Şiddetten ve kötü davranıştan korunmak."], ["Fikrini söyleme", "#a98bff", "Seni ilgilendiren konularda sözünü söylemek."]];
    const S = stage(host, { bg: "#fff6e0", hint: "Bir çocuğa dokun: hangi hakkı taşıdığını gör.", controls: `<span class="scene-info" id="hI">5 çocuk, 5 hak.</span>` });
    const { cv, cx, w, h } = S; let sel = -1;
    cv.onpointerdown = (e) => { const [x] = ptr(cv, e); sel = clamp(Math.floor((x - 20) / ((w - 40) / 5)), 0, 4); S.q("#hI").innerHTML = `<b>${H[sel][0]} hakkı:</b> ${H[sel][2]}`; };
    return loop(cv, (t) => {
      cx.fillStyle = "#fff6e0"; cx.fillRect(0, 0, w, h);
      cx.fillStyle = "#ffe1a8"; cx.beginPath(); cx.ellipse(w / 2, h - 40, w / 2, 40, 0, 0, TAU); cx.fill();
      H.forEach(([ad, c], i) => {
        const X = 20 + (i + 0.5) * (w - 40) / 5, j = sel === i ? Math.abs(Math.sin(t * 6)) * 26 : Math.abs(Math.sin(t * 2 + i)) * 6, Y = 300 - j;
        cx.fillStyle = c; rr(cx, X - 26, Y - 60, 52, 80, 22); cx.fill();
        cx.fillStyle = "#f2c48d"; cx.beginPath(); cx.arc(X, Y - 86, 26, 0, TAU); cx.fill();
        cx.fillStyle = "#1b1536"; cx.beginPath(); cx.arc(X - 9, Y - 90, 3.5, 0, TAU); cx.arc(X + 9, Y - 90, 3.5, 0, TAU); cx.fill();
        cx.strokeStyle = "#1b1536"; cx.lineWidth = 3; cx.beginPath(); cx.arc(X, Y - 80, 10, 0.2, Math.PI - 0.2); cx.stroke();
        cx.strokeStyle = "#f2c48d"; cx.lineWidth = 9; cx.beginPath(); cx.moveTo(X - 24, Y - 46); cx.lineTo(X - 42, Y - 46 - (sel === i ? 30 : 6)); cx.moveTo(X + 24, Y - 46); cx.lineTo(X + 42, Y - 46 - (sel === i ? 30 : 6)); cx.stroke();
        cx.fillStyle = sel === i ? c : "rgba(27,21,54,.08)"; rr(cx, X - 54, 34 + (i % 2) * 44, 108, 34, 17); cx.fill(); label(cx, ad, X, 51 + (i % 2) * 44, { size: 15, col: sel === i ? "#fff" : "#1b1536" });
      });
    });
  },

  /* ---------- Afiş: göz önce nereye bakar? */
  goz(host) {
    const S = stage(host, { bg: "#1b1536", hint: "Pembe nokta bir okuyucunun gözü. İyi afişte göz önce büyük yazıya gider. Kötü afişte kararsız kalır!", controls: `<button class="btn" data-af="1">İyi afiş</button><button class="btn2" data-af="0">Kötü afiş</button>` });
    const { cv, cx, w, h } = S; let good = 1, t0 = 0;
    S.qa("[data-af]").forEach((b) => b.onclick = () => { good = +b.dataset.af; t0 = performance.now(); S.qa("[data-af]").forEach((x) => x.className = x === b ? "btn" : "btn2"); });
    const PX = 200, PY = 20, PW = 240, PH = 360;
    return loop(cv, () => {
      const t = (performance.now() - t0) / 1000;
      cx.fillStyle = "#1b1536"; cx.fillRect(0, 0, w, h);
      cx.fillStyle = good ? "#3b6fd8" : "#c9c4d8"; cx.fillRect(PX, PY, PW, PH);
      let stops;
      if (good) {
        label(cx, "OYNAMAK", PX + PW / 2, PY + 60, { size: 40, weight: 900 }); label(cx, "HAKKIM!", PX + PW / 2, PY + 104, { size: 40, weight: 900 });
        cx.fillStyle = "#ffc83d"; cx.beginPath(); cx.arc(PX + PW / 2, PY + 210, 52, 0, TAU); cx.fill(); label(cx, "küçük yazı: 20 Kasım Dünya Çocuk Hakları Günü", PX + PW / 2, PY + PH - 24, { size: 10, col: "#cfe0ff", weight: 600 });
        stops = [[PX + PW / 2, PY + 82], [PX + PW / 2, PY + 210], [PX + PW / 2, PY + PH - 24]];
      } else {
        const ws = [["oyun", 15, 40, 40], ["herkes", 13, 160, 70], ["için", 14, 60, 180], ["önemli", 12, 170, 250], ["bir", 15, 90, 300], ["hak", 13, 40, 120]];
        ws.forEach(([s, z, x, y], i) => label(cx, s, PX + x, PY + y, { size: z, col: ["#ff3d8b", "#7cf29c", "#ffc83d", "#33e1ff", "#a98bff", "#ff8a3d"][i], weight: 700 }));
        for (let i = 0; i < 6; i++) { cx.fillStyle = NEON[i]; cx.beginPath(); cx.arc(PX + 30 + (i * 53) % 190, PY + 60 + (i * 97) % 280, 12, 0, TAU); cx.fill(); }
        stops = ws.map(([, , x, y]) => [PX + x, PY + y]);
      }
      // göz izi
      const per = good ? 1.2 : 0.7, k = Math.floor(t / per), f = clamp((t % per) / (per * 0.6), 0, 1);
      for (let i = 0; i < Math.min(k + 1, stops.length); i++) { const a = i === Math.min(k, stops.length - 1) && k < stops.length ? ease(f) : 1; const from = i ? stops[i - 1] : [PX + PW + 60, PY + 20], to = stops[i % stops.length]; const x = from[0] + (to[0] - from[0]) * a, y = from[1] + (to[1] - from[1]) * a; if (i) { cx.strokeStyle = "rgba(255,61,139,.6)"; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(from[0], from[1]); cx.lineTo(x, y); cx.stroke(); } cx.fillStyle = "#ff3d8b"; cx.beginPath(); cx.arc(x, y, 12, 0, TAU); cx.fill(); label(cx, String(i + 1), x, y, { size: 13 }); }
      if (k >= stops.length + 2) t0 = performance.now();
      label(cx, good ? "1 → 2 → 3: mesaj 2 saniyede anlaşıldı" : "Göz nereye bakacağını bilemiyor…", w / 2, h - 18, { size: 15, col: good ? "#7cf29c" : "#ff8a3d", weight: 700 });
    });
  },

  /* ---------- Slogan ölçer */
  slogan(host) {
    host.innerHTML = `<div class="slg"><label for="slgI"><b>Kendi sloganını dene:</b></label><input id="slgI" maxlength="80" value="Oyun benim hakkım!"><div class="slg-meter"><i id="slgM"></i></div><p id="slgT" class="small"></p><div class="slg-poster" id="slgP"><span></span></div></div><p class="scene-hint">Yazdıkça afiş canlı değişiyor. Kelime sayısı 7'yi geçerse ölçer kırmızıya döner.</p>`;
    const I = host.querySelector("#slgI"), M = host.querySelector("#slgM"), T = host.querySelector("#slgT"), P = host.querySelector("#slgP span");
    const up = () => { const words = I.value.trim().split(/\s+/).filter(Boolean); const n = words.length; M.style.width = clamp(n / 10 * 100, 4, 100) + "%"; M.style.background = n <= 7 ? (n >= 2 ? "#3da35d" : "#ffc83d") : "#e8455b"; T.innerHTML = `${n} kelime · ${n === 0 ? "Bir şey yaz!" : n <= 7 ? "Kısa ve net. Harika!" : "Çok uzun! Kısalt."}`; P.textContent = I.value || "…"; P.style.fontSize = clamp(64 - I.value.length * 1.3, 16, 54) + "px"; };
    I.oninput = up; up(); return () => {};
  },

  /* ---------- Şekillerden karakter */
  karakter(host) {
    const S = stage(host, { bg: "#eef6ff", hint: "Şekiller uçup gelip birleşiyor: daire baş, dikdörtgen gövde. Yüz ifadesini değiştir, mesaj da değişsin!", controls: `<button class="btn" data-yz="mutlu">Mutlu</button><button class="btn2" data-yz="dusun">Düşünceli</button><button class="btn2" data-yz="sasir">Şaşkın</button><button class="btn2" id="kRe">Yeniden kur</button>` });
    const { cv, cx, w, h } = S; let yz = "mutlu", t0 = performance.now();
    S.qa("[data-yz]").forEach((b) => b.onclick = () => { yz = b.dataset.yz; S.qa("[data-yz]").forEach((x) => x.className = x === b ? "btn" : "btn2"); });
    S.q("#kRe").onclick = () => t0 = performance.now();
    const parts = [["rect", 280, 190, 80, 110, "#e8455b", -200, 100], ["rect", 238, 196, 48, 16, "#f2c48d", -100, -200], ["rect", 354, 196, 48, 16, "#f2c48d", 600, -100], ["rect", 290, 296, 20, 70, "#3b6fd8", 100, 600], ["rect", 330, 296, 20, 70, "#3b6fd8", 500, 600], ["circ", 320, 140, 46, 0, "#f2c48d", 320, -200]];
    return loop(cv, () => {
      const t = (performance.now() - t0) / 1000;
      cx.fillStyle = "#eef6ff"; cx.fillRect(0, 0, w, h);
      parts.forEach(([k, x, y, a, b, c, sx, sy], i) => { const e = ease(clamp((t - i * 0.25) / 0.8, 0, 1)); const X = sx + (x - sx) * e, Y = sy + (y - sy) * e; cx.fillStyle = c; if (k === "rect") { rr(cx, X, Y, a, b, Math.min(a, b) / 2.5); cx.fill(); } else { cx.beginPath(); cx.arc(X, Y, a, 0, TAU); cx.fill(); } });
      if (t > 1.8) {
        cx.fillStyle = "#1b1536"; cx.strokeStyle = "#1b1536"; cx.lineWidth = 4;
        const r = yz === "sasir" ? 7 : 5; cx.beginPath(); cx.arc(304, 132, r, 0, TAU); cx.arc(336, 132, r, 0, TAU); cx.fill();
        cx.beginPath(); if (yz === "mutlu") cx.arc(320, 150, 14, 0.15, Math.PI - 0.15); else if (yz === "dusun") { cx.moveTo(306, 160); cx.lineTo(334, 156); } else cx.arc(320, 160, 7, 0, TAU); cx.stroke();
        if (yz === "dusun") { cx.fillStyle = "#fff"; [[380, 90, 8], [400, 70, 12], [440, 48, 28]].forEach(([x, y, r]) => { cx.beginPath(); cx.arc(x, y, r, 0, TAU); cx.fill(); }); label(cx, "Hakkım nerede?", 440, 48, { size: 11, col: "#1b1536" }); }
        label(cx, { mutlu: "\"Hakkıma kavuştum!\"", dusun: "\"Hakkım nerede?\"", sasir: "\"Bunu bilmiyordum!\"" }[yz], w / 2, 410, { size: 20, col: "#1b1536" });
      }
      ["daire", "dikdörtgen", "ince dikdörtgen"].forEach((s, i) => label(cx, "• " + s, 40, 60 + i * 26, { size: 14, col: "#5b5676", align: "left", weight: 700 }));
    });
  },

  /* ---------- Hakkını motifle anlat */
  hakmotif(host) {
    const O = [["Korunma", "goz", "#3b6fd8", "Nazarlık: kötülükten korunma isteği"], ["Eğitim", "hayatagaci", "#3da35d", "Hayat ağacı: büyümek, geleceğe uzanmak"], ["Sağlık", "suyolu", "#13b5a8", "Su yolu: su olmadan hayat olmaz"], ["Oyun", "bereket", "#ff8a3d", "Bereket: bolluk ve neşe"]];
    const S = stage(host, { bg: "#1b1536", hint: "Bir hak seç: afiş, o hakkı anlatan motifle yeniden dokunur.", controls: O.map(([a], i) => `<button class="${i ? "btn2" : "btn"}" data-hm="${i}">${a}</button>`).join("") });
    const { cv, cx, w, h } = S; let sel = 0, t0 = performance.now();
    S.qa("[data-hm]").forEach((b) => b.onclick = () => { sel = +b.dataset.hm; t0 = performance.now(); S.qa("[data-hm]").forEach((x) => x.className = x === b ? "btn" : "btn2"); });
    return loop(cv, () => {
      const [ad, key, c, why] = O[sel]; const t = (performance.now() - t0) / 1000;
      cx.fillStyle = "#1b1536"; cx.fillRect(0, 0, w, h);
      const PX = 190, PY = 16, PW = 260, PH = 380; cx.fillStyle = c; cx.fillRect(PX, PY, PW, PH);
      label(cx, ad.toLocaleUpperCase("tr"), PX + PW / 2, PY + 50, { size: 34, weight: 900 }); label(cx, "HAKKIM", PX + PW / 2, PY + 88, { size: 34, weight: 900 });
      const g = motifGrid(key, 11, 14, 1); const P = 15; const rows = Math.min(14, Math.floor(t * 10));
      cx.save(); cx.translate(PX + PW / 2 - 82, PY + 120); drawWeave(cx, g, 0, 0, P, rows, [c, "#fff", "#ffc83d", "rgba(0,0,0,.25)"]); cx.restore();
      label(cx, why, w / 2, h - 18, { size: 15, col: "#ffc83d", weight: 700 });
    });
  },

  /* ---------- İnternetten görsel */
  telif(host) {
    const S = stage(host, { bg: "#f5f1ff", hint: "Soldaki resim başkasına ait. Kopyalayıp kendi eserin gibi kullanmak yanlış. Sağda: kendi çizdiğin her şey tamamen senin!" });
    const { cv, cx, w, h } = S;
    return loop(cv, (t) => {
      cx.fillStyle = "#f5f1ff"; cx.fillRect(0, 0, w, h);
      const T = t % 6;
      // başkasının resmi
      cx.fillStyle = "#fff"; rr(cx, 40, 60, 240, 190, 14); cx.fill(); cx.fillStyle = "#33e1ff"; cx.fillRect(56, 76, 208, 130); cx.fillStyle = "#ffc83d"; cx.beginPath(); cx.arc(110, 120, 22, 0, TAU); cx.fill(); cx.fillStyle = "#3da35d"; cx.beginPath(); cx.moveTo(56, 206); cx.lineTo(140, 140); cx.lineTo(200, 180); cx.lineTo(264, 130); cx.lineTo(264, 206); cx.fill();
      cx.fillStyle = "#1b1536"; rr(cx, 190, 216, 80, 24, 12); cx.fill(); label(cx, "© Ayşe K.", 230, 228, { size: 12 });
      if (T > 1) { const p = clamp((T - 1) / 1, 0, 1); cx.globalAlpha = 0.6; cx.fillStyle = "#fff"; rr(cx, 40 + p * 80, 60 + p * 140, 240, 190, 14); cx.fill(); cx.globalAlpha = 1; }
      if (T > 2) { cx.strokeStyle = "#e8455b"; cx.lineWidth = 12; cx.lineCap = "round"; cx.beginPath(); cx.moveTo(110, 300); cx.lineTo(210, 400); cx.moveTo(210, 300); cx.lineTo(110, 400); cx.stroke(); label(cx, "İzinsiz kopya", 160, 425, { size: 15, col: "#e8455b" }); }
      // kendi çizimi
      cx.fillStyle = "#fff"; rr(cx, 360, 60, 240, 190, 14); cx.fill(); const d = clamp((T - 2.5) / 2, 0, 1);
      cx.strokeStyle = "#ff3d8b"; cx.lineWidth = 5; cx.beginPath(); for (let i = 0; i <= 60 * d; i++) { const u = i / 60 * TAU; const x = 480 + 16 * Math.pow(Math.sin(u), 3) * 4, y = 150 - (13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u)) * 4; i ? cx.lineTo(x, y) : cx.moveTo(x, y); } cx.stroke();
      if (T > 4.5) { cx.strokeStyle = "#3da35d"; cx.lineWidth = 12; cx.beginPath(); cx.moveTo(440, 350); cx.lineTo(470, 385); cx.lineTo(530, 315); cx.stroke(); label(cx, "Kendi eserin", 485, 425, { size: 15, col: "#3da35d" }); }
    });
  },
};
