// Laboratuvarlar: öğrencinin haftalık ürününü panelin içinde yaptığı araçlar.
// LAB_FN[key](el, { save, preset, start, brief }) — save(canvas, {ad, not, lab}) eseri öğretmene gönderir.
import { senlik } from "./senlik.js";
import { shell, pal, seg, bindPal, bindSeg, pointer, wireSave, noise, STAMP, STAMP_AD, KM } from "./atolye.js";

const toast = (m) => window.toast && window.toast(m);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const LABS = [
  { key: "senlik", ad: "Bilim Şenliği Lab", renk: "#3da35d", kisa: "Bilgisayarsız, kâğıda basılan kolay deneyler: kartlarını ve veri tablonu yazdır, sonuç posterini hazırla.", ikon: "🔬" },
  { key: "usta", ad: "Sanatçı Gibi", renk: "#d7261e", kisa: "Kandinsky gibi şekillere şarkı söylet, Mondrian gibi böl, Seurat gibi nokta koy, Op Art ile gözü yanılt!", ikon: "🖼️" },
  { key: "tasarim", ad: "Tasarım Stüdyosu", renk: "#ff3d8b", kisa: "Afiş, kart, ayraç, logo, kitap kapağı, infografik… Yazı, şekil, motif ve resimle tasarla.", ikon: "🎨" },
  { key: "renk", ad: "Renk Lab", renk: "#ffc83d", kisa: "Renk çemberinde uyumlu paletini bul, okunurluğu (kontrast) ölç.", ikon: "🌈" },
  { key: "piksel", ad: "Piksel Lab", renk: "#33e1ff", kisa: "Kare kare çiz, karelerden kısa bir hareket (sprite) yap.", ikon: "👾" },
  { key: "animasyon", ad: "Animasyon Lab", renk: "#7cf29c", kisa: "Kare kare çiz, soğan kâğıdıyla önceki kareyi gör, oynat!", ikon: "🎬" },
  { key: "storyboard", ad: "Storyboard Lab", renk: "#a98bff", kisa: "Hikâyeni 6 karede planla: çiz, sahneyi ve sesi yaz.", ikon: "🗂️" },
  { key: "karakter", ad: "Karakter Lab", renk: "#ff8a3d", kisa: "Oyun karakterini parça parça tasarla, ona bir güç ve hikâye ver.", ikon: "🦸" },
  { key: "foto", ad: "Fotoğraf Lab", renk: "#13b5a8", kisa: "Fotoğrafını üçler kuralıyla kırp, ışığını ve rengini düzenle.", ikon: "📷" },
  { key: "kinetik", ad: "Kinetik Yazı Lab", renk: "#e8455b", kisa: "Kelimeleri hareket ettir: büyüsün, kaysın, zıplasın.", ikon: "🔤" },
  { key: "oyunkart", ad: "Oyun Tasarım Lab", renk: "#3b6fd8", kisa: "Kendi oyununu tasarla: kuralları, karakteri, oyun kartı.", ikon: "🎲" },
];

/* ================================================================ ortak */
function labShell(el, key, tools, help, opt = {}) {
  const a = LABS.find((x) => x.key === key);
  const S = shell(el, { renk: a.renk }, tools, (opt.brief ? `<div class="lab-brief"><b>Görevin:</b> ${opt.brief}</div>` : "") + help);
  S.q('[data-act="name"]').placeholder = opt.namePh || "Eserine bir ad ver";
  return S;
}
const sizeOf = (p) => PRESETS[p] || PRESETS.afis;
export const PRESETS = {
  afis: { w: 600, h: 848, ad: "Afiş (A4)" }, kart: { w: 840, h: 590, ad: "Tebrik kartı" }, ayrac: { w: 300, h: 900, ad: "Kitap ayracı (5x15 cm)" },
  cikartma: { w: 640, h: 640, ad: "Çıkartma" }, kapak: { w: 600, h: 900, ad: "Kitap kapağı" }, bilet: { w: 900, h: 380, ad: "Bilet" },
  logo: { w: 640, h: 640, ad: "Logo" }, infografik: { w: 600, h: 1050, ad: "İnfografik" }, sosyal: { w: 800, h: 800, ad: "Sosyal medya gönderisi" },
  kartpostal: { w: 900, h: 600, ad: "Kartpostal" }, dergi: { w: 640, h: 900, ad: "Dergi sayfası" }, ekran: { w: 1024, h: 576, ad: "Ekran / sahne fonu (16:9)" },
  rozet: { w: 640, h: 640, ad: "Rozet" }, bilgi: { w: 700, h: 990, ad: "Bilgi kartı" }, minyatur: { w: 700, h: 900, ad: "Minyatür sayfası" },
};

/* ================================================================ 1. TASARIM STÜDYOSU */
const FONTS = [["Baloo 2", "Oyunlu (Baloo)"], ["Nunito", "Yumuşak (Nunito)"], ["Georgia", "Tırnaklı (Georgia)"], ["Arial Black", "Kalın (Arial Black)"], ["Courier New", "Daktilo (Courier)"], ["Comic Sans MS", "El yazısı gibi"]];
const STICK = ["⭐", "❤️", "🌷", "🌳", "☀️", "🌙", "🎈", "🎨", "📚", "✏️", "🏆", "🎭", "🦋", "🐱", "🐶", "🐦", "🌍", "💡", "🔔", "🎵", "🇹🇷", "🕊️", "🌊", "🔥", "♻️", "💧", "🍎", "⚽", "🚦", "🏛️"];
// Minyatür ve çizim paketi: düz, gölgesiz şekiller (minyatürde derinlik yoktur)
const MINI = {
  kubbe(x, f) { x.fillStyle = f; x.beginPath(); x.moveTo(-40, 40); x.lineTo(-40, 0); x.quadraticCurveTo(-40, -40, 0, -42); x.quadraticCurveTo(40, -40, 40, 0); x.lineTo(40, 40); x.fill(); x.fillStyle = "#c9a227"; x.fillRect(-2, -56, 4, 16); x.beginPath(); x.arc(0, -58, 4, 0, TAU); x.fill(); },
  minare(x, f) { x.fillStyle = f; x.fillRect(-7, -40, 14, 90); x.beginPath(); x.moveTo(-9, -40); x.lineTo(0, -62); x.lineTo(9, -40); x.fill(); x.fillStyle = "rgba(0,0,0,.2)"; x.fillRect(-10, -8, 20, 4); },
  servi(x, f) { x.fillStyle = f; x.beginPath(); x.moveTo(0, -50); x.quadraticCurveTo(16, 0, 6, 44); x.lineTo(-6, 44); x.quadraticCurveTo(-16, 0, 0, -50); x.fill(); x.fillStyle = "#6b4226"; x.fillRect(-2, 44, 4, 8); },
  tepe(x, f) { x.fillStyle = f; x.beginPath(); x.moveTo(-50, 30); x.quadraticCurveTo(-20, -40, 10, -10); x.quadraticCurveTo(30, -30, 50, 30); x.fill(); },
  sur(x, f) { x.fillStyle = f; x.fillRect(-50, -10, 100, 40); for (let i = -50; i < 50; i += 14) x.fillRect(i, -20, 8, 10); x.fillStyle = "rgba(0,0,0,.25)"; x.beginPath(); x.arc(0, 30, 10, Math.PI, 0); x.fill(); },
  figur(x, f) { x.fillStyle = "#f2c48d"; x.beginPath(); x.arc(0, -34, 9, 0, TAU); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.ellipse(0, -46, 11, 7, 0, 0, TAU); x.fill(); x.fillStyle = f; x.beginPath(); x.moveTo(-12, -24); x.lineTo(12, -24); x.lineTo(18, 30); x.lineTo(-18, 30); x.fill(); },
  gemi(x, f) { x.fillStyle = "#6b4226"; x.beginPath(); x.moveTo(-46, 10); x.lineTo(46, 10); x.lineTo(32, 28); x.lineTo(-32, 28); x.fill(); x.fillRect(-2, -44, 4, 54); x.fillStyle = f; x.beginPath(); x.moveTo(2, -40); x.lineTo(34, 0); x.lineTo(2, 4); x.fill(); },
  dalga(x, f) { x.strokeStyle = f; x.lineWidth = 5; x.lineCap = "round"; for (let r = 0; r < 3; r++) { x.beginPath(); for (let i = -50; i <= 50; i += 2) x.lineTo(i, -16 + r * 16 + Math.sin(i / 8) * 5); x.stroke(); } },
  gunes(x, f) { x.fillStyle = f; x.beginPath(); x.arc(0, 0, 24, 0, TAU); x.fill(); for (let i = 0; i < 12; i++) { x.save(); x.rotate(i * TAU / 12); x.beginPath(); x.moveTo(-5, -30); x.lineTo(0, -48); x.lineTo(5, -30); x.fill(); x.restore(); } },
  cadir(x, f) { x.fillStyle = f; x.beginPath(); x.moveTo(-46, 36); x.lineTo(0, -40); x.lineTo(46, 36); x.fill(); x.fillStyle = "rgba(0,0,0,.25)"; x.beginPath(); x.moveTo(-10, 36); x.lineTo(0, 6); x.lineTo(10, 36); x.fill(); },
};
const MINI_AD = { kubbe: "Kubbe", minare: "Minare", servi: "Servi", tepe: "Tepe", sur: "Sur", figur: "Figür", gemi: "Gemi", dalga: "Dalga", gunes: "Güneş", cadir: "Çadır" };
const SHAPES = { rect: "Dikdörtgen", ellipse: "Daire", star: "Yıldız", tri: "Üçgen", line: "Çizgi", bubble: "Konuşma balonu", arrow: "Ok" };
const PAL = ["#1b1536", "#ffffff", "#e8455b", "#ff8a3d", "#ffc83d", "#3da35d", "#13b5a8", "#3b6fd8", "#a98bff", "#ff3d8b", "#c9a227", "#1f4e9c", "#a8272b", "#f2c48d", "#6b4226", "#9aa0a6"];

function tasarim(el, mount) {
  const pr = mount.preset || "afis"; const P = sizeOf(pr); const W = P.w, H = P.h;
  const S = labShell(el, "tasarim", `
    <div class="quick"><label>✏️ 1. Başlığını buraya yaz</label><input data-q="t1" maxlength="60" placeholder="Örnek: OYUN BENİM HAKKIM"><label>✏️ 2. Alt yazı / slogan</label><input data-q="t2" maxlength="90" placeholder="Örnek: Her çocuk oynamalı!"><p class="small muted" style="margin:4px 0 0">Yazdıkların tasarımda hemen görünür. Yazıyı sürükleyerek taşı.</p></div>
    <div class="selbox" id="selbox"><p class="small muted">Bir öğeye tıkla: rengini, yazısını, boyutunu buradan değiştir. Köşedeki pembe noktadan büyüt, üstteki yuvarlaktan döndür.</p></div>
    <h4>Boyut</h4><select data-act="preset">${Object.entries(PRESETS).map(([k, v]) => `<option value="${k}" ${k === pr ? "selected" : ""}>${v.ad}</option>`).join("")}</select>
    <h4>Ekle</h4>
    <div class="row"><button class="btn2" data-add="text">+ Yazı</button><button class="btn2" data-add="title">+ Başlık</button><button class="btn2" data-add="image">+ Resim yükle</button></div>
    <div class="tlist">${Object.entries(SHAPES).map(([k, v]) => `<button data-shape="${k}" title="${v}">${shapeIcon(k)}</button>`).join("")}</div>
    <details><summary>Motifler (çini, tezhip)</summary><div class="tlist">${Object.keys(STAMP).map((k) => `<button data-stamp="${k}" title="${STAMP_AD[k] || k}">${STAMP_AD[k] || k}</button>`).join("")}${Object.keys(KM).map((k) => `<button data-kilim="${k}" title="Kilim: ${k}">🧶 ${k}</button>`).join("")}</div></details>
    <details><summary>Minyatür paketi</summary><div class="tlist">${Object.keys(MINI).map((k) => `<button data-mini="${k}">${MINI_AD[k]}</button>`).join("")}</div></details>
    <details><summary>Çıkartmalar</summary><div class="tlist emo">${STICK.map((s) => `<button data-emo="${s}">${s}</button>`).join("")}</div></details>
    <h4>Arka plan</h4>${pal(PAL.map((c) => [c, c]), 1, "bg")}
    <div class="row" style="margin-top:4px">${seg("bgk", [["duz", "Düz"], ["gecis", "Renk geçişi"], ["desen", "Motif deseni"]])}</div>
    <label class="chk" style="margin:6px 0"><input type="checkbox" data-act="grid"><span>Üçler kuralı çizgilerini göster</span></label>`,
    `<b>Nasıl kullanılır?</b> Soldan yazı, şekil, motif ya da çıkartma ekle. Öğeyi sürükleyerek taşı. Seçili öğenin ayarları "Seçili öğe" kutusunda. Ortaya gelince pembe hizalama çizgisi çıkar.`, mount);
  const cv = S.cv; cv.width = W; cv.height = H; cv.style.maxHeight = "80vh"; const cx = cv.getContext("2d");
  let objs = JSON.parse(JSON.stringify(mount.start || starter(pr, W, H))), sel = -1, bg = "#ffffff", bg2 = "#a98bff", bgk = "duz", grid = false, guides = [];
  const hist = []; const snap = () => { hist.push(JSON.stringify({ objs, bg, bgk })); if (hist.length > 40) hist.shift(); };
  const imgs = {};
  const font = (o) => `${o.bold ? 800 : 500} ${o.size}px "${o.font}", sans-serif`;
  function lines(o) { cx.font = font(o); const words = String(o.text).split(/\s+/); const out = []; let cur = ""; for (const w of words) { const t = cur ? cur + " " + w : w; if (cx.measureText(t).width > o.w && cur) { out.push(cur); cur = w; } else cur = t; } out.push(cur); return String(o.text).includes("\n") ? String(o.text).split("\n") : out; }
  function drawObj(x, o) {
    x.save(); x.globalAlpha = o.op ?? 1; x.translate(o.x + o.w / 2, o.y + o.h / 2); x.rotate((o.rot || 0) * Math.PI / 180);
    const w = o.w, h = o.h; x.fillStyle = o.fill; x.strokeStyle = o.stroke || "transparent"; x.lineWidth = o.sw || 0;
    if (o.type === "text") {
      const L = lines(o); x.font = font(o); x.textBaseline = "top"; x.textAlign = o.align || "center"; const lh = o.size * 1.15; o.h = Math.max(lh, L.length * lh);
      const ax = o.align === "left" ? -w / 2 : o.align === "right" ? w / 2 : 0;
      L.forEach((t, i) => { const y = -o.h / 2 + i * lh; if (o.sw) { x.lineJoin = "round"; x.strokeText(t, ax, y); } x.fillText(t, ax, y); });
    } else if (o.type === "rect") { rr(x, -w / 2, -h / 2, w, h, o.rad || 0); x.fill(); if (o.sw) x.stroke(); }
    else if (o.type === "ellipse") { x.beginPath(); x.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU); x.fill(); if (o.sw) x.stroke(); }
    else if (o.type === "tri") { x.beginPath(); x.moveTo(0, -h / 2); x.lineTo(w / 2, h / 2); x.lineTo(-w / 2, h / 2); x.closePath(); x.fill(); if (o.sw) x.stroke(); }
    else if (o.type === "star") { x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.45 : 1, a = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(Math.cos(a) * w / 2 * r, Math.sin(a) * h / 2 * r); } x.closePath(); x.fill(); if (o.sw) x.stroke(); }
    else if (o.type === "line") { x.strokeStyle = o.fill; x.lineWidth = Math.max(2, h); x.lineCap = "round"; x.beginPath(); x.moveTo(-w / 2, 0); x.lineTo(w / 2, 0); x.stroke(); }
    else if (o.type === "arrow") { x.beginPath(); x.moveTo(-w / 2, -h * 0.18); x.lineTo(w * 0.15, -h * 0.18); x.lineTo(w * 0.15, -h / 2); x.lineTo(w / 2, 0); x.lineTo(w * 0.15, h / 2); x.lineTo(w * 0.15, h * 0.18); x.lineTo(-w / 2, h * 0.18); x.closePath(); x.fill(); if (o.sw) x.stroke(); }
    else if (o.type === "bubble") { rr(x, -w / 2, -h / 2, w, h * 0.8, Math.min(w, h) * 0.25); x.fill(); x.beginPath(); x.moveTo(-w * 0.2, h * 0.28); x.lineTo(-w * 0.32, h / 2); x.lineTo(-w * 0.02, h * 0.28); x.fill(); if (o.sw) { rr(x, -w / 2, -h / 2, w, h * 0.8, Math.min(w, h) * 0.25); x.stroke(); } }
    else if (o.type === "stamp") { x.scale(w / 100, h / 100); x.lineJoin = "round"; STAMP[o.key](x, o.fill, { kontur: "#1a1a1a", yesil: "#2f8a4a", ikinci: o.fill2 || "#1fa3a8", sari: "#e5b42c" }); }
    else if (o.type === "mini") { x.scale(w / 100, h / 100); MINI[o.key](x, o.fill); }
    else if (o.type === "kilim") { const m = KM[o.key], mh = m.length, mw = m[0].length, s = Math.min(w / mw, h / mh); m.forEach((r, j) => [...r].forEach((v, i) => { if (v === "1") x.fillRect(-mw * s / 2 + i * s, -mh * s / 2 + j * s, s + 0.5, s + 0.5); })); }
    else if (o.type === "emo") { x.font = `${h * 0.9}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(o.text, 0, h * 0.05); }
    else if (o.type === "image" && imgs[o.src]) { x.drawImage(imgs[o.src], -w / 2, -h / 2, w, h); }
    x.restore();
  }
  function drawBg(x) {
    if (bgk === "gecis") { const g = x.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, bg); g.addColorStop(1, bg2); x.fillStyle = g; }
    else x.fillStyle = bg;
    x.fillRect(0, 0, W, H);
    if (bgk === "desen") { const m = KM.goz, s = 5; x.fillStyle = "rgba(255,255,255,.18)"; for (let Y = 0; Y < H; Y += 50) for (let X = (Y / 50) % 2 ? 25 : 0; X < W; X += 50) m.forEach((r, j) => [...r].forEach((v, i) => { if (v === "1") x.fillRect(X + i * s, Y + j * s, s, s); })); }
  }
  function render(target = cx, ui = true) {
    drawBg(target); for (const o of objs) drawObj(target, o);
    if (!ui) return;
    if (grid) { target.strokeStyle = "rgba(255,61,139,.55)"; target.lineWidth = 1.5; target.setLineDash([6, 6]); for (const f of [1 / 3, 2 / 3]) { target.beginPath(); target.moveTo(W * f, 0); target.lineTo(W * f, H); target.moveTo(0, H * f); target.lineTo(W, H * f); target.stroke(); } target.setLineDash([]); }
    for (const [k, v] of guides) { target.strokeStyle = "#ff3d8b"; target.lineWidth = 2; target.beginPath(); if (k === "x") { target.moveTo(v, 0); target.lineTo(v, H); } else { target.moveTo(0, v); target.lineTo(W, v); } target.stroke(); }
    if (sel >= 0 && objs[sel]) { const o = objs[sel]; target.save(); target.translate(o.x + o.w / 2, o.y + o.h / 2); target.rotate((o.rot || 0) * Math.PI / 180); target.strokeStyle = "#a98bff"; target.lineWidth = 2; target.setLineDash([5, 4]); target.strokeRect(-o.w / 2 - 4, -o.h / 2 - 4, o.w + 8, o.h + 8); target.setLineDash([]); target.fillStyle = "#ff3d8b"; target.beginPath(); target.arc(o.w / 2 + 4, o.h / 2 + 4, 9, 0, TAU); target.fill(); target.fillStyle = "#33e1ff"; target.beginPath(); target.arc(0, -o.h / 2 - 26, 8, 0, TAU); target.fill(); target.beginPath(); target.moveTo(0, -o.h / 2 - 4); target.lineTo(0, -o.h / 2 - 18); target.stroke(); target.restore(); }
  }
  const local = (o, [px, py]) => { const a = -(o.rot || 0) * Math.PI / 180, dx = px - (o.x + o.w / 2), dy = py - (o.y + o.h / 2); return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)]; };
  let drag = null;
  pointer(cv, {
    down: (p) => {
      if (sel >= 0 && objs[sel]) { const o = objs[sel], [lx, ly] = local(o, p); const hs = 16 * W / cv.getBoundingClientRect().width;
        if (Math.hypot(lx - o.w / 2 - 4, ly - o.h / 2 - 4) < hs) { snap(); drag = { m: "size", o, w0: o.w, h0: o.h, s: p, fs: o.size }; return; }
        if (Math.hypot(lx, ly + o.h / 2 + 26) < hs) { snap(); drag = { m: "rot", o }; return; } }
      sel = -1; for (let i = objs.length - 1; i >= 0; i--) { const o = objs[i], [lx, ly] = local(o, p); if (Math.abs(lx) <= o.w / 2 + 4 && Math.abs(ly) <= o.h / 2 + 4) { sel = i; break; } }
      if (sel >= 0) { snap(); drag = { m: "move", o: objs[sel], dx: p[0] - objs[sel].x, dy: p[1] - objs[sel].y }; }
      panel(); render();
    },
    move: (p) => {
      if (!drag) return; const o = drag.o; guides = [];
      if (drag.m === "move") { o.x = p[0] - drag.dx; o.y = p[1] - drag.dy; const cxo = o.x + o.w / 2, cyo = o.y + o.h / 2; if (Math.abs(cxo - W / 2) < 8) { o.x = W / 2 - o.w / 2; guides.push(["x", W / 2]); } if (Math.abs(cyo - H / 2) < 8) { o.y = H / 2 - o.h / 2; guides.push(["y", H / 2]); } }
      else if (drag.m === "size") { const k = Math.max(0.15, (Math.hypot(p[0] - o.x, p[1] - o.y)) / Math.hypot(drag.s[0] - o.x, drag.s[1] - o.y)); o.w = Math.max(20, drag.w0 * k); if (o.type !== "text") o.h = Math.max(o.type === "line" ? 2 : 20, drag.h0 * k); else o.size = Math.round(clamp(drag.fs * k, 10, 260)); }
      else { const c = [o.x + o.w / 2, o.y + o.h / 2]; let r = Math.atan2(p[1] - c[1], p[0] - c[0]) * 180 / Math.PI + 90; if (Math.abs(r % 90) < 6) r = Math.round(r / 90) * 90; o.rot = Math.round(r); }
      render();
    },
    up: () => { drag = null; guides = []; render(); panel(); },
  });
  function panel() {
    const box = S.q("#selbox"); const o = objs[sel];
    if (!o) { box.innerHTML = `<p class="small muted">Bir öğeye tıkla: rengini, yazısını, boyutunu buradan değiştir. Köşedeki pembe noktadan büyüt, üstteki maviden döndür.</p>`; return; }
    box.innerHTML = `<h4 style="margin:0 0 4px">Seçili öğe</h4>
      ${o.type === "text" ? `<label style="margin:0">✏️ Yazıyı buradan değiştir:</label><textarea data-o="text" rows="2">${esc(o.text)}</textarea><select data-o="font">${FONTS.map(([f, n]) => `<option value="${f}" ${f === o.font ? "selected" : ""}>${n}</option>`).join("")}</select>
        <div class="row"><label class="chk" style="margin:0;padding:4px 8px"><input type="checkbox" data-o="bold" ${o.bold ? "checked" : ""}><span>Kalın</span></label>${seg("al", [["left", "Sol"], ["center", "Orta"], ["right", "Sağ"]], ["left", "center", "right"].indexOf(o.align || "center"))}</div>` : ""}
      ${o.type === "emo" || o.type === "image" ? "" : `<span class="small">Renk</span>${pal(PAL.map((c) => [c, c]), Math.max(0, PAL.indexOf(o.fill)), "of")}`}
      ${["text", "rect", "ellipse", "star", "tri", "bubble", "arrow"].includes(o.type) ? `<span class="small">Kenar çizgisi</span>${pal([["transparent", "yok"], ...PAL.slice(0, 8).map((c) => [c, c])], 0, "os")}` : ""}
      <label class="small">Saydamlık <input type="range" data-o="op" min="15" max="100" value="${Math.round((o.op ?? 1) * 100)}"></label>
      <div class="row"><button class="btn2" data-z="up">Öne</button><button class="btn2" data-z="down">Arkaya</button><button class="btn2" data-z="dup">Kopyala</button><button class="btn2" data-z="center">Ortala</button><button class="btn2" data-z="del" style="color:#c8102e">Sil</button></div>`;
    const up = () => render();
    if (o.type === "text") { const ta = box.querySelector('[data-o="text"]'); ta.classList.add("hl"); }
    box.querySelectorAll("[data-o]").forEach((i) => i.oninput = i.onchange = () => { const k = i.dataset.o; if (k === "bold") o.bold = i.checked; else if (k === "op") o.op = i.value / 100; else o[k] = i.value; up(); });
    bindSeg(box, "al", (v) => { o.align = v; up(); });
    bindPal(box, "of", (c) => { snap(); o.fill = c; up(); });
    bindPal(box, "os", (c) => { snap(); o.stroke = c; o.sw = c === "transparent" ? 0 : (o.type === "text" ? Math.max(2, o.size / 12) : 5); up(); });
    box.querySelectorAll("[data-z]").forEach((b) => b.onclick = () => { snap(); const z = b.dataset.z;
      if (z === "del") { objs.splice(sel, 1); sel = -1; } else if (z === "up" && sel < objs.length - 1) { [objs[sel], objs[sel + 1]] = [objs[sel + 1], objs[sel]]; sel++; } else if (z === "down" && sel > 0) { [objs[sel], objs[sel - 1]] = [objs[sel - 1], objs[sel]]; sel--; }
      else if (z === "dup") { const c = JSON.parse(JSON.stringify(o)); c.x += 24; c.y += 24; objs.push(c); sel = objs.length - 1; } else if (z === "center") { o.x = W / 2 - o.w / 2; }
      panel(); render(); });
  }
  const add = (o) => { snap(); objs.push(o); sel = objs.length - 1; panel(); render(); };
  const mid = (w, h) => ({ x: W / 2 - w / 2, y: H / 2 - h / 2, w, h });
  S.qa("[data-add]").forEach((b) => b.onclick = () => {
    const k = b.dataset.add;
    if (k === "text") add({ type: "text", text: "Yazını buraya yaz", font: "Nunito", size: Math.round(W / 20), bold: false, fill: "#1b1536", align: "center", ...mid(W * 0.7, 40) });
    else if (k === "title") add({ type: "text", text: "BAŞLIK", font: "Baloo 2", size: Math.round(W / 9), bold: true, fill: "#1b1536", align: "center", ...mid(W * 0.85, 80) });
    else { const f = document.createElement("input"); f.type = "file"; f.accept = "image/*"; f.onchange = () => { const fl = f.files[0]; if (!fl) return; const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); const s = Math.min(1, 900 / Math.max(im.width, im.height)); c.width = im.width * s; c.height = im.height * s; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); const src = c.toDataURL("image/jpeg", 0.85); const i2 = new Image(); i2.onload = () => { imgs[src] = i2; const w = W * 0.6, h = w * c.height / c.width; add({ type: "image", src, fill: "#000", ...mid(w, h) }); }; i2.src = src; }; im.src = r.result; }; r.readAsDataURL(fl); }; f.click(); }
  });
  S.qa("[data-shape]").forEach((b) => b.onclick = () => { const k = b.dataset.shape; add({ type: k, fill: k === "bubble" ? "#ffffff" : PAL[2 + objs.length % 8], stroke: k === "bubble" ? "#1b1536" : "transparent", sw: k === "bubble" ? 4 : 0, rad: k === "rect" ? 16 : 0, ...mid(k === "line" ? W * 0.5 : W * 0.3, k === "line" ? 6 : k === "arrow" ? W * 0.18 : W * 0.3) }); });
  S.qa("[data-stamp]").forEach((b) => b.onclick = () => add({ type: "stamp", key: b.dataset.stamp, fill: "#1f4e9c", ...mid(W * 0.22, W * 0.22) }));
  S.qa("[data-kilim]").forEach((b) => b.onclick = () => add({ type: "kilim", key: b.dataset.kilim, fill: "#a8272b", ...mid(W * 0.25, W * 0.25) }));
  S.qa("[data-mini]").forEach((b) => b.onclick = () => add({ type: "mini", key: b.dataset.mini, fill: { kubbe: "#3b6fd8", minare: "#f6efdc", servi: "#2f6b3f", tepe: "#c98a4b", sur: "#b08968", figur: "#c8302e", gemi: "#e5b42c", dalga: "#1f4e9c", gunes: "#e5b42c", cadir: "#c8302e" }[b.dataset.mini], ...mid(W * 0.2, W * 0.2) }));
  S.qa("[data-emo]").forEach((b) => b.onclick = () => add({ type: "emo", text: b.dataset.emo, fill: "#000", ...mid(W * 0.16, W * 0.16) }));
  bindPal(el, "bg", (c) => { snap(); if (bgk === "gecis") bg2 = c; else bg = c; render(); });
  bindSeg(el, "bgk", (v) => { snap(); bgk = v; if (v === "gecis") toast("Şimdi seçtiğin renk geçişin ikinci rengi olacak."); render(); });
  S.q('[data-act="grid"]').onchange = (e) => { grid = e.target.checked; render(); };
  S.q('[data-act="preset"]').onchange = (e) => { if (!confirmSwap()) { e.target.value = pr; return; } tasarim(el, { ...mount, preset: e.target.value, start: null }); };
  const confirmSwap = () => objs.length <= 2 || window.confirm("Boyut değişirse tasarımın sıfırlanır. Devam edilsin mi?");
  S.q('[data-act="undo"]').onclick = () => { const s = hist.pop(); if (!s) return; const o = JSON.parse(s); objs = o.objs; bg = o.bg; bgk = o.bgk; sel = -1; panel(); render(); };
  S.q('[data-act="clear"]').onclick = () => { snap(); objs = []; sel = -1; panel(); render(); };
  window.addEventListener("keydown", function kd(e) { if (!document.body.contains(cv)) { window.removeEventListener("keydown", kd); return; } if ((e.key === "Delete" || e.key === "Backspace") && sel >= 0 && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { snap(); objs.splice(sel, 1); sel = -1; panel(); render(); e.preventDefault(); } });
  // hızlı başlık alanları: ilk iki yazıya bağlıdır; yoksa oluşturur
  { const ts = objs.filter((x) => x.type === "text"); if (ts[0] && !objs.some((x) => x.role === "t1")) ts[0].role = "t1"; if (ts[1] && !objs.some((x) => x.role === "t2")) ts[1].role = "t2"; }
  const keepGap = () => { const a = objs.find((x) => x.role === "t1"), b = objs.find((x) => x.role === "t2"); if (a && b && b.y < a.y + a.h + 10 && b.y > a.y - 5) b.y = a.y + a.h + 12; };
  const qObj = (k) => { let o = objs.find((x) => x.role === k); if (!o) { const ts = objs.filter((x) => x.type === "text" && !x.role); o = ts[k === "t1" ? 0 : 1]; if (o) o.role = k; } if (!o) { o = k === "t1" ? { type: "text", role: k, text: "", font: "Baloo 2", size: Math.round(W / 9), bold: true, fill: "#1b1536", align: "center", x: W * 0.08, y: H * 0.06, w: W * 0.84, h: W / 9 } : { type: "text", role: k, text: "", font: "Nunito", size: Math.round(W / 20), bold: false, fill: "#1b1536", align: "center", x: W * 0.1, y: H * 0.22, w: W * 0.8, h: W / 20 }; objs.push(o); } return o; };
  S.qa("[data-q]").forEach((i) => { const o = objs.find((x) => x.role === i.dataset.q) || objs.filter((x) => x.type === "text")[i.dataset.q === "t1" ? 0 : 1]; if (o && !/^(BAŞLIK|Alt başlık)/.test(o.text)) i.value = o.text; i.oninput = () => { const ob = qObj(i.dataset.q); ob.text = i.value || " "; render(); keepGap(); render(); }; i.onfocus = () => { if (!i.value) { const ob = qObj(i.dataset.q); if (/^(BAŞLIK|Alt başlık|Teşekkürler|ADIN|OYUNUN ADI)/.test(ob.text)) { ob.text = " "; render(); } } }; });
  cv.ondblclick = () => { if (sel >= 0 && objs[sel]?.type === "text") { const ta = S.q('#selbox [data-o="text"]'); if (ta) { ta.focus(); ta.select(); ta.scrollIntoView({ block: "center" }); } } };
  document.fonts?.ready?.then(() => render());
  render(); panel();
  wireSave(S, mount, () => { const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); const keep = sel; sel = -1; render(x, false); sel = keep; return c; }, "tasarim");
}
function shapeIcon(k) {
  const p = { rect: `<rect x="3" y="5" width="18" height="14" rx="3"/>`, ellipse: `<circle cx="12" cy="12" r="9"/>`, star: `<path d="M12 2l3 7 7 .6-5.4 4.7 1.7 7.1L12 17.8 5.7 21.4l1.7-7.1L2 9.6 9 9z"/>`, tri: `<path d="M12 3l10 18H2z"/>`, line: `<rect x="2" y="11" width="20" height="3" rx="1.5"/>`, bubble: `<path d="M3 4h18v12H9l-5 4v-4H3z"/>`, arrow: `<path d="M2 9h12V4l8 8-8 8v-5H2z"/>` }[k];
  return `<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true">${p}</svg>`;
}
function rr(x, X, Y, W, H, R) { R = Math.min(R, W / 2, H / 2); x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }
function starter(pr, W, H) {
  const T = (text, y, size, extra = {}) => ({ type: "text", text, font: "Baloo 2", size, bold: true, fill: "#1b1536", align: "center", x: W * 0.08, y, w: W * 0.84, h: size, ...extra });
  if (pr === "ayrac") return [{ type: "rect", fill: "#1f4e9c", x: 0, y: 0, w: W, h: 120, rad: 0 }, T("Teşekkürler", 34, 40, { fill: "#fff" }), { type: "stamp", key: "lale", fill: "#c8302e", x: W / 2 - 60, y: H / 2 - 60, w: 120, h: 120 }, T("Öğretmenim", H - 120, 34)];
  if (pr === "bilet") return [{ type: "rect", fill: "#ffc83d", x: 0, y: 0, w: W * 0.72, h: H, rad: 0 }, T("OYUNUN ADI", 60, 56, { w: W * 0.6, x: W * 0.06 }), T("Tarih · Saat · Yer", 160, 26, { w: W * 0.6, x: W * 0.06, bold: false, font: "Nunito" }), { type: "line", fill: "#1b1536", x: W * 0.72, y: H / 2, w: H * 0.9, h: 4, rot: 90 }, T("BİLET", H / 2 - 30, 40, { x: W * 0.74, w: W * 0.24 })];
  if (pr === "logo" || pr === "rozet") return [{ type: "ellipse", fill: "#a98bff", x: W * 0.15, y: H * 0.15, w: W * 0.7, h: H * 0.7 }, T("ADIN", H / 2 - 40, 70, { fill: "#fff" })];
  if (pr === "infografik") return [T("BAŞLIK", 40, 64), T("1 cümlelik açıklama", 130, 28, { bold: false, font: "Nunito" }), ...[0, 1, 2].map((i) => ({ type: "ellipse", fill: ["#e8455b", "#3b6fd8", "#3da35d"][i], x: 50, y: 240 + i * 250, w: 110, h: 110 })), ...[0, 1, 2].map((i) => T(`${i + 1}. bilgi`, 270 + i * 250, 34, { x: 190, w: W - 230, align: "left" }))];
  if (pr === "minyatur") return [{ type: "rect", fill: "#f6efdc", x: 30, y: 30, w: W - 60, h: H - 60, rad: 0, stroke: "#c9a227", sw: 8 }, { type: "mini", key: "tepe", fill: "#c98a4b", x: 60, y: H * 0.55, w: 300, h: 240 }];
  return [T("BAŞLIK", H * 0.06, Math.round(W / 9)), T("Alt başlık ya da slogan", H * 0.06 + W / 9 + 24, Math.round(W / 22), { bold: false, font: "Nunito" })];
}

/* ================================================================ 2. RENK LAB */
function renk(el, mount) {
  const S = labShell(el, "renk", `
    <h4>Uyum türü</h4>${seg("uy", [["tamamlayici", "Tamamlayıcı"], ["benzer", "Benzer"], ["uclu", "Üçlü"], ["tek", "Tek renk"]])}
    <label class="small">Açıklık <input type="range" data-act="L" min="25" max="75" value="52"></label>
    <label class="small">Canlılık <input type="range" data-act="S" min="20" max="100" value="78"></label>
    <h4>Kontrast ölçer</h4><p class="small muted">Paletinden iki renge tıkla: biri yazı, biri zemin olsun.</p><div id="kont"></div>
    <h4>Rozetin</h4><input type="text" data-act="rz" maxlength="16" value="DİJİTAL SANAT">`,
    `<b>Renk çemberi:</b> Çemberde karşı karşıya duran renkler <b>tamamlayıcıdır</b> (birbirini parlatır). Yan yana duranlar <b>benzerdir</b> (sakin ve uyumlu). Çemberde bir renge tıkla, paletin oluşsun.`, mount);
  const cv = S.cv; const W = 900, H = 560; cv.width = W; cv.height = H; const cx = cv.getContext("2d");
  let hue = 200, uy = "tamamlayici", L = 52, Sat = 78, pick = [0, 4], rz = "DİJİTAL SANAT"; const hist = [];
  const hsl = (h, s, l) => `hsl(${(h + 360) % 360},${s}%,${l}%)`;
  const palette = () => { const h = hue; const m = { tamamlayici: [[h, 0], [h, 18], [h + 180, 0], [h + 180, -18], [h, 38]], benzer: [[h - 30, 0], [h, 0], [h + 30, 0], [h, -22], [h, 36]], uclu: [[h, 0], [h + 120, 0], [h + 240, 0], [h, -26], [h, 38]], tek: [[h, -30], [h, -14], [h, 0], [h, 16], [h, 34]] }[uy]; return m.map(([hh, dl]) => hsl(hh, Sat, clamp(L + dl, 8, 94))); };
  const toRGB = (c) => { const d = document.createElement("canvas").getContext("2d"); d.fillStyle = c; d.fillRect(0, 0, 1, 1); return [...d.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  const lum = (c) => { const [r, g, b] = toRGB(c).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const R0 = 190, C0 = [230, 280];
  function render(t = cx, ui = true) {
    t.fillStyle = "#fbf9ff"; t.fillRect(0, 0, W, H);
    for (let a = 0; a < 360; a += 2) { t.beginPath(); t.moveTo(...C0); t.arc(C0[0], C0[1], R0, (a - 91) * Math.PI / 180, (a - 89) * Math.PI / 180); t.fillStyle = hsl(a, Sat, L); t.fill(); }
    t.beginPath(); t.arc(...C0, 70, 0, TAU); t.fillStyle = "#fbf9ff"; t.fill();
    const P = palette();
    const hs = { tamamlayici: [hue, hue + 180], benzer: [hue - 30, hue, hue + 30], uclu: [hue, hue + 120, hue + 240], tek: [hue] }[uy];
    t.strokeStyle = "#1b1536"; t.lineWidth = 3; t.beginPath(); hs.forEach((h, i) => { const a = (h - 90) * Math.PI / 180, p = [C0[0] + Math.cos(a) * (R0 - 30), C0[1] + Math.sin(a) * (R0 - 30)]; i ? t.lineTo(...p) : t.moveTo(...p); }); if (hs.length > 2) t.closePath(); t.stroke();
    hs.forEach((h) => { const a = (h - 90) * Math.PI / 180; t.beginPath(); t.arc(C0[0] + Math.cos(a) * (R0 - 30), C0[1] + Math.sin(a) * (R0 - 30), 14, 0, TAU); t.fillStyle = "#fff"; t.fill(); t.stroke(); });
    t.font = "800 22px 'Baloo 2'"; t.fillStyle = "#1b1536"; t.textAlign = "left"; t.fillText("Paletim", 470, 70);
    P.forEach((c, i) => { t.fillStyle = c; rr(t, 470 + i * 84, 90, 76, 110, 14); t.fill(); if (ui && pick.includes(i)) { t.lineWidth = 4; t.strokeStyle = "#1b1536"; t.stroke(); } t.font = "600 12px Nunito"; t.fillStyle = "#5b5676"; t.fillText(rgbHex(c), 474 + i * 84, 216); });
    // rozet
    const [a, b] = [P[pick[0]], P[pick[1]]]; const bx = 660, by = 390;
    t.save(); t.translate(bx, by); t.fillStyle = b; t.beginPath(); t.arc(0, 0, 130, 0, TAU); t.fill(); t.fillStyle = P[2]; for (let i = 0; i < 16; i++) { t.save(); t.rotate(i * TAU / 16); t.beginPath(); t.moveTo(-10, -128); t.lineTo(0, -108); t.lineTo(10, -128); t.fill(); t.restore(); }
    t.fillStyle = P[3]; t.beginPath(); t.arc(0, 0, 92, 0, TAU); t.fill(); t.fillStyle = b; t.beginPath(); t.arc(0, 0, 80, 0, TAU); t.fill();
    t.fillStyle = a; t.textAlign = "center"; t.textBaseline = "middle"; const fs = clamp(240 / Math.max(4, rz.length), 18, 54); t.font = `900 ${fs}px 'Baloo 2'`; t.fillText(rz, 0, 0); t.restore();
    const r = ratio(a, b); t.textAlign = "left"; t.font = "800 18px Nunito"; t.fillStyle = r >= 4.5 ? "#11703a" : r >= 3 ? "#9a6b00" : "#a3122e"; t.fillText(`Kontrast: ${r.toFixed(1)} : 1 ${r >= 4.5 ? "✓ Çok okunaklı" : r >= 3 ? "~ Büyük yazı için yeterli" : "✗ Zor okunur"}`, 470, 250);
  }
  const rgbHex = (c) => "#" + toRGB(c).map((v) => v.toString(16).padStart(2, "0")).join("");
  pointer(cv, { down: ([x, y]) => {
    const d = Math.hypot(x - C0[0], y - C0[1]); if (d < R0 && d > 70) { hist.push(hue); hue = Math.round((Math.atan2(y - C0[1], x - C0[0]) * 180 / Math.PI + 90 + 360) % 360); render(); kont(); return; }
    const i = Math.floor((x - 470) / 84); if (y > 90 && y < 200 && i >= 0 && i < 5) { pick = [pick[1], i]; render(); kont(); }
  } });
  const kont = () => { const P = palette(); const r = ratio(P[pick[0]], P[pick[1]]); S.q("#kont").innerHTML = `<div class="kprev" style="background:${P[pick[1]]};color:${P[pick[0]]}">Aa Okunuyor mu?</div><p class="small"><b>${r.toFixed(1)} : 1</b> · Kural: normal yazı için en az <b>4,5 : 1</b>.</p>`; };
  bindSeg(el, "uy", (v) => { uy = v; render(); kont(); });
  S.q('[data-act="L"]').oninput = (e) => { L = +e.target.value; render(); kont(); };
  S.q('[data-act="S"]').oninput = (e) => { Sat = +e.target.value; render(); kont(); };
  S.q('[data-act="rz"]').oninput = (e) => { rz = e.target.value.toLocaleUpperCase("tr") || " "; render(); };
  S.q('[data-act="undo"]').onclick = () => { if (hist.length) { hue = hist.pop(); render(); kont(); } };
  S.q('[data-act="clear"]').onclick = () => { hue = 200; uy = "tamamlayici"; render(); kont(); };
  document.fonts?.ready?.then(() => render());
  render(); kont();
  wireSave(S, mount, () => { const c = document.createElement("canvas"); c.width = W; c.height = H; render(c.getContext("2d"), false); return c; }, "renk");
}

/* ================================================================ 3. PİKSEL LAB */
function piksel(el, mount) {
  const COLS = ["#1b1536", "#ffffff", "#e8455b", "#ff8a3d", "#ffc83d", "#3da35d", "#13b5a8", "#3b6fd8", "#a98bff", "#ff8ab8", "#8a5a2b", "#f2c48d", "#9aa0a6", "#0d6b3a", "#7a1f2b", "transparent"];
  const S = labShell(el, "piksel", `
    <h4>Izgara</h4>${seg("n", [["16", "16×16"], ["24", "24×24"], ["32", "32×32"]])}
    <h4>Renk</h4>${pal(COLS.map((c) => [c === "transparent" ? "repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 50%/10px 10px" : c, c === "transparent" ? "Silgi" : c]), 0, "pc")}
    <h4>Araç</h4>${seg("ar", [["kalem", "Kalem"], ["kova", "Kova"], ["damla", "Damlalık"]])}
    <label class="chk" style="margin:6px 0"><input type="checkbox" data-act="ayna"><span>Ayna (sağ-sol simetri)</span></label>
    <h4>Hareket kareleri (sprite)</h4><div class="row" id="frs"></div><div class="row"><button class="btn2" data-act="fadd">+ Kare (kopyala)</button><button class="btn2" data-act="fdel">Kareyi sil</button></div>
    <div class="pxprev"><canvas id="pv" width="128" height="128"></canvas><span class="small">Önizleme · <span id="fps">4</span> kare/sn</span></div>`,
    `<b>Piksel sanatı:</b> Ekrandaki her resim küçük karelerden (piksellerden) oluşur. Kare kare boya. 2-4 kare yapıp her karede küçük bir değişiklik yaparsan karakterin hareket eder (oyunlardaki <i>sprite</i> gibi).`, mount);
  const cv = S.cv; const CW = 640; cv.width = cv.height = CW; const cx = cv.getContext("2d");
  let n = 16, col = 0, ar = "kalem", ayna = false, frames = [Array(n * n).fill(-1)], f = 0; const hist = [];
  const snap = () => { hist.push(JSON.stringify({ n, frames, f })); if (hist.length > 40) hist.shift(); };
  const cell = () => CW / n;
  function render() {
    const c = cell(); cx.clearRect(0, 0, CW, CW);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { cx.fillStyle = (i + j) % 2 ? "#f2f0f7" : "#fff"; cx.fillRect(i * c, j * c, c, c); }
    if (f > 0) { cx.globalAlpha = 0.18; frames[f - 1].forEach((v, k) => { if (v >= 0) { cx.fillStyle = COLS[v]; cx.fillRect((k % n) * c, Math.floor(k / n) * c, c, c); } }); cx.globalAlpha = 1; }
    frames[f].forEach((v, k) => { if (v >= 0 && COLS[v] !== "transparent") { cx.fillStyle = COLS[v]; cx.fillRect((k % n) * c, Math.floor(k / n) * c, c + 0.5, c + 0.5); } });
    cx.strokeStyle = "rgba(0,0,0,.07)"; for (let i = 0; i <= n; i++) { cx.beginPath(); cx.moveTo(i * c, 0); cx.lineTo(i * c, CW); cx.moveTo(0, i * c); cx.lineTo(CW, i * c); cx.stroke(); }
    if (ayna) { cx.strokeStyle = "#ff3d8b"; cx.setLineDash([6, 5]); cx.beginPath(); cx.moveTo(CW / 2, 0); cx.lineTo(CW / 2, CW); cx.stroke(); cx.setLineDash([]); }
    S.q("#frs").innerHTML = frames.map((_, i) => `<button class="${i === f ? "btn" : "btn2"}" data-f="${i}">${i + 1}</button>`).join("");
    S.qa("[data-f]").forEach((b) => b.onclick = () => { f = +b.dataset.f; render(); });
  }
  const setPx = (k, v) => { frames[f][k] = v; if (ayna) { const x = k % n, y = Math.floor(k / n); frames[f][y * n + (n - 1 - x)] = v; } };
  const fillAt = (k) => { const from = frames[f][k], to = col === 15 ? -1 : col; if (from === to) return; const st = [k]; while (st.length) { const q = st.pop(); if (q < 0 || q >= n * n || frames[f][q] !== from) continue; frames[f][q] = to; const x = q % n; st.push(q + n, q - n); if (x > 0) st.push(q - 1); if (x < n - 1) st.push(q + 1); } };
  const at = ([x, y]) => { const c = cell(); const i = Math.floor(x / c), j = Math.floor(y / c); return i >= 0 && j >= 0 && i < n && j < n ? j * n + i : -1; };
  pointer(cv, {
    down: (p) => { const k = at(p); if (k < 0) return; snap(); if (ar === "damla") { const v = frames[f][k]; if (v >= 0) { col = v; el.querySelectorAll('[data-pal="pc"] button').forEach((b, i) => b.classList.toggle("on", i === v)); } } else if (ar === "kova") fillAt(k); else setPx(k, col === 15 ? -1 : col); render(); },
    move: (p) => { if (ar !== "kalem") return; const k = at(p); if (k >= 0) { setPx(k, col === 15 ? -1 : col); render(); } },
  });
  el.querySelectorAll('[data-pal="pc"] button').forEach((b, i) => b.onclick = () => { el.querySelectorAll('[data-pal="pc"] button').forEach((x) => x.classList.remove("on")); b.classList.add("on"); col = i; });
  bindSeg(el, "ar", (v) => ar = v);
  bindSeg(el, "n", (v) => { if (frames.some((fr) => fr.some((x) => x >= 0)) && !window.confirm("Izgara değişirse çizimin silinir. Devam edilsin mi?")) return; n = +v; frames = [Array(n * n).fill(-1)]; f = 0; render(); });
  S.q('[data-act="ayna"]').onchange = (e) => { ayna = e.target.checked; render(); };
  S.q('[data-act="fadd"]').onclick = () => { if (frames.length >= 6) return toast("En fazla 6 kare."); snap(); frames.splice(f + 1, 0, frames[f].slice()); f++; render(); };
  S.q('[data-act="fdel"]').onclick = () => { if (frames.length < 2) return; snap(); frames.splice(f, 1); f = Math.max(0, f - 1); render(); };
  S.q('[data-act="undo"]').onclick = () => { const s = hist.pop(); if (!s) return; const o = JSON.parse(s); n = o.n; frames = o.frames; f = o.f; render(); };
  S.q('[data-act="clear"]').onclick = () => { snap(); frames[f] = Array(n * n).fill(-1); render(); };
  const pv = S.q("#pv"), px = pv.getContext("2d"); let pf = 0;
  const tick = setInterval(() => { if (!document.body.contains(pv)) return clearInterval(tick); pf = (pf + 1) % frames.length; const fr = frames[pf], c = 128 / n; px.fillStyle = "#fff"; px.fillRect(0, 0, 128, 128); fr.forEach((v, k) => { if (v >= 0) { px.fillStyle = COLS[v]; px.fillRect((k % n) * c, Math.floor(k / n) * c, c + 0.5, c + 0.5); } }); }, 250);
  render();
  wireSave(S, mount, () => { const sc = Math.floor(320 / n), c = document.createElement("canvas"); c.width = frames.length * n * sc + (frames.length - 1) * 20 + 40; c.height = n * sc + 40; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); frames.forEach((fr, i) => fr.forEach((v, k) => { if (v >= 0) { x.fillStyle = COLS[v]; x.fillRect(20 + i * (n * sc + 20) + (k % n) * sc, 20 + Math.floor(k / n) * sc, sc, sc); } })); return c; }, "piksel");
}

/* ================================================================ 4. ANİMASYON LAB */
function animasyon(el, mount) {
  const COLS = ["#1b1536", "#e8455b", "#ff8a3d", "#ffc83d", "#3da35d", "#13b5a8", "#3b6fd8", "#a98bff", "#ffffff"];
  const S = labShell(el, "animasyon", `
    <h4>Fırça</h4>${pal(COLS.map((c) => [c, c]), 0, "ac")}${seg("ar", [["kalem", "Kalem"], ["silgi", "Silgi"]])}
    <label class="small">Kalınlık <input type="range" data-act="sz" min="2" max="40" value="6"></label>
    <h4>Kareler</h4><div class="frstrip" id="strip"></div>
    <div class="row"><button class="btn2" data-act="add">+ Boş kare</button><button class="btn2" data-act="dup">+ Kopya kare</button><button class="btn2" data-act="del">Sil</button></div>
    <label class="chk" style="margin:6px 0"><input type="checkbox" data-act="onion" checked><span>Soğan kâğıdı (önceki kare silik görünsün)</span></label>
    <label class="small">Hız: <b id="fpsv">8</b> kare/sn <input type="range" data-act="fps" min="2" max="16" value="8"></label>
    <button class="btn" data-act="play" style="width:100%">▶ Oynat</button>`,
    `<b>Animasyon nasıl çalışır?</b> Resimler art arda hızlıca gösterilince göz onları hareket ediyormuş gibi görür. Her karede çizimini <b>biraz</b> değiştir. <i>Soğan kâğıdı</i> bir önceki kareyi silik gösterir; böylece neyi ne kadar değiştirdiğini görürsün.`, mount);
  const W = 640, H = 420; const cv = S.cv; cv.width = W; cv.height = H; const cx = cv.getContext("2d");
  const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); x.lineCap = x.lineJoin = "round"; return c; };
  let frames = [mk()], f = 0, col = COLS[0], ar = "kalem", sz = 6, onion = true, fps = 8, playing = null; const hist = [];
  const snap = () => { hist.push([f, frames[f].toDataURL()]); if (hist.length > 30) hist.shift(); };
  function render() {
    cx.fillStyle = "#fffdf6"; cx.fillRect(0, 0, W, H);
    if (onion && f > 0 && !playing) { cx.globalAlpha = 0.22; cx.drawImage(frames[f - 1], 0, 0); cx.globalAlpha = 1; }
    cx.drawImage(frames[f], 0, 0);
    cx.fillStyle = "rgba(27,21,54,.6)"; cx.font = "700 14px Nunito"; cx.fillText(`Kare ${f + 1}/${frames.length}`, 12, 22);
    strip();
  }
  function strip() { S.q("#strip").innerHTML = frames.map((c, i) => `<button class="${i === f ? "on" : ""}" data-f="${i}"><img src="${c.toDataURL("image/png")}" alt="Kare ${i + 1}"><span>${i + 1}</span></button>`).join(""); S.qa("[data-f]").forEach((b) => b.onclick = () => { stop(); f = +b.dataset.f; render(); }); }
  let last = null;
  pointer(cv, {
    down: (p) => { stop(); snap(); last = p; dot(p); },
    move: (p) => { if (!last) return; const x = frames[f].getContext("2d"); x.globalCompositeOperation = ar === "silgi" ? "destination-out" : "source-over"; x.strokeStyle = col; x.lineWidth = sz; x.beginPath(); x.moveTo(...last); x.lineTo(...p); x.stroke(); x.globalCompositeOperation = "source-over"; last = p; cx.fillStyle = "#fffdf6"; render(); },
    up: () => { last = null; strip(); },
  });
  const dot = (p) => { const x = frames[f].getContext("2d"); x.globalCompositeOperation = ar === "silgi" ? "destination-out" : "source-over"; x.fillStyle = col; x.beginPath(); x.arc(p[0], p[1], sz / 2, 0, TAU); x.fill(); x.globalCompositeOperation = "source-over"; render(); };
  const stop = () => { if (playing) { clearInterval(playing); playing = null; S.q('[data-act="play"]').textContent = "▶ Oynat"; render(); } };
  S.q('[data-act="play"]').onclick = (e) => { if (playing) return stop(); if (frames.length < 2) return toast("Önce en az 2 kare yap."); e.target.textContent = "■ Durdur"; let i = 0; playing = setInterval(() => { if (!document.body.contains(cv)) return stop(); f = i % frames.length; cx.fillStyle = "#fffdf6"; cx.fillRect(0, 0, W, H); cx.drawImage(frames[f], 0, 0); i++; }, 1000 / fps); };
  bindPal(el, "ac", (c) => col = c); bindSeg(el, "ar", (v) => ar = v);
  S.q('[data-act="sz"]').oninput = (e) => sz = +e.target.value;
  S.q('[data-act="onion"]').onchange = (e) => { onion = e.target.checked; render(); };
  S.q('[data-act="fps"]').oninput = (e) => { fps = +e.target.value; S.q("#fpsv").textContent = fps; if (playing) { stop(); S.q('[data-act="play"]').click(); } };
  S.q('[data-act="add"]').onclick = () => { if (frames.length >= 24) return toast("En fazla 24 kare."); stop(); frames.splice(f + 1, 0, mk()); f++; render(); };
  S.q('[data-act="dup"]').onclick = () => { if (frames.length >= 24) return toast("En fazla 24 kare."); stop(); const c = mk(); c.getContext("2d").drawImage(frames[f], 0, 0); frames.splice(f + 1, 0, c); f++; render(); };
  S.q('[data-act="del"]').onclick = () => { stop(); if (frames.length < 2) { frames[0] = mk(); } else { frames.splice(f, 1); f = Math.max(0, f - 1); } render(); };
  S.q('[data-act="undo"]').onclick = () => { const s = hist.pop(); if (!s) return; const [i, url] = s; const im = new Image(); im.onload = () => { const x = frames[i].getContext("2d"); x.clearRect(0, 0, W, H); x.drawImage(im, 0, 0); f = i; render(); }; im.src = url; };
  S.q('[data-act="clear"]').onclick = () => { snap(); frames[f].getContext("2d").clearRect(0, 0, W, H); render(); };
  render();
  wireSave(S, mount, () => { const cols = Math.min(4, frames.length), rows = Math.ceil(frames.length / cols), s = 0.4; const c = document.createElement("canvas"); c.width = cols * (W * s + 12) + 12; c.height = rows * (H * s + 30) + 12; const x = c.getContext("2d"); x.fillStyle = "#1b1536"; x.fillRect(0, 0, c.width, c.height); frames.forEach((fr, i) => { const X = 12 + (i % cols) * (W * s + 12), Y = 12 + Math.floor(i / cols) * (H * s + 30); x.fillStyle = "#fffdf6"; x.fillRect(X, Y, W * s, H * s); x.drawImage(fr, X, Y, W * s, H * s); x.fillStyle = "#fff"; x.font = "700 13px Nunito"; x.fillText(`Kare ${i + 1}`, X, Y + H * s + 18); }); return c; }, "animasyon");
}

/* ================================================================ 5. STORYBOARD LAB */
function storyboard(el, mount) {
  const N = 6, W = 320, H = 200;
  const S = labShell(el, "storyboard", `
    <h4>Kalem</h4>${pal(["#1b1536", "#e8455b", "#3b6fd8", "#3da35d", "#ffc83d"].map((c) => [c, c]), 0, "sc")}
    <h4>Çekim türü (seçili kare)</h4>${seg("ck", [["genel", "Genel"], ["orta", "Orta"], ["yakin", "Yakın"]])}
    <p class="small muted">Her kareye sahneyi çiz (çöp adam yeterli!), altına ne olduğunu ve ne duyulduğunu yaz.</p>`,
    `<b>Storyboard (görsel senaryo):</b> Film ve animasyonlar çekilmeden önce kâğıda kare kare planlanır. Her karede <b>ne görünüyor</b>, <b>kamera nereden bakıyor</b> ve <b>ne duyuluyor</b> yazılır. Hikâyenin bir <b>başı, ortası ve sonu</b> olmalı.`, mount);
  const st = S.q(".atl-stage"); st.innerHTML = `<div class="stage-top"><span>👉 Bitirince yeşil düğmeye bas, storyboard'un öğretmenine gitsin.</span><button class="btn bigsave" data-act="save2">✅ Bitirdim, teslim et</button></div><div class="sb">${Array.from({ length: N }, (_, i) => `<div class="sbc" data-i="${i}"><div class="sbh"><b>${i + 1}</b><span data-ckl="${i}">Genel çekim</span></div><canvas width="${W}" height="${H}"></canvas><textarea data-t="${i}" rows="2" placeholder="${["Başlangıç: Kim, nerede?", "Ne oluyor?", "Bir sorun çıkıyor", "Karakter ne yapıyor?", "Sorun çözülüyor", "Son: Mesajımız"][i]}"></textarea><input data-s="${i}" placeholder="Ses / konuşma"></div>`).join("")}</div><div class="atl-extra"></div>`;
  let col = "#1b1536", cur = 0; const ck = Array(N).fill("genel"); const hist = [];
  st.querySelectorAll(".sbc").forEach((d) => {
    const c = d.querySelector("canvas"), x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.lineCap = x.lineJoin = "round"; let last = null; const i = +d.dataset.i;
    pointer(c, { down: (p) => { cur = i; sel(); hist.push([i, c.toDataURL()]); last = p; }, move: (p) => { if (!last) return; x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); x.moveTo(...last); x.lineTo(...p); x.stroke(); last = p; }, up: () => last = null });
    d.onclick = () => { cur = i; sel(); };
  });
  const sel = () => st.querySelectorAll(".sbc").forEach((d, i) => d.classList.toggle("on", i === cur));
  bindPal(el, "sc", (c) => col = c);
  bindSeg(el, "ck", (v) => { ck[cur] = v; st.querySelector(`[data-ckl="${cur}"]`).textContent = { genel: "Genel çekim", orta: "Orta çekim", yakin: "Yakın çekim" }[v]; });
  S.q('[data-act="undo"]').onclick = () => { const s = hist.pop(); if (!s) return; const im = new Image(); im.onload = () => { const c = st.querySelectorAll(".sbc canvas")[s[0]]; c.getContext("2d").drawImage(im, 0, 0); }; im.src = s[1]; };
  S.q('[data-act="clear"]').onclick = () => { const c = st.querySelectorAll(".sbc canvas")[cur]; const x = c.getContext("2d"); hist.push([cur, c.toDataURL()]); x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); };
  sel();
  wireSave(S, mount, () => {
    const c = document.createElement("canvas"); c.width = 3 * (W + 24) + 24; c.height = 2 * (H + 110) + 24; const x = c.getContext("2d"); x.fillStyle = "#f5f1ff"; x.fillRect(0, 0, c.width, c.height);
    st.querySelectorAll(".sbc").forEach((d, i) => { const X = 24 + (i % 3) * (W + 24), Y = 24 + Math.floor(i / 3) * (H + 110); x.fillStyle = "#fff"; x.fillRect(X - 4, Y - 4, W + 8, H + 96); x.drawImage(d.querySelector("canvas"), X, Y); x.strokeStyle = "#1b1536"; x.strokeRect(X, Y, W, H); x.fillStyle = "#1b1536"; x.font = "800 14px Nunito"; x.fillText(`${i + 1} · ${{ genel: "Genel", orta: "Orta", yakin: "Yakın" }[ck[i]]} çekim`, X, Y + H + 18); x.font = "500 13px Nunito"; wrap(x, d.querySelector("textarea").value, X, Y + H + 36, W, 16, 2); x.fillStyle = "#6b5fb0"; x.fillText("🔊 " + d.querySelector("input").value.slice(0, 44), X, Y + H + 78); });
    return c;
  }, "storyboard");
}
function wrap(x, t, X, Y, W, lh, max) { const w = String(t).split(/\s+/); let line = "", n = 0; for (const s of w) { const tt = line ? line + " " + s : s; if (x.measureText(tt).width > W && line) { x.fillText(line, X, Y + n * lh); line = s; if (++n >= max) return; } else line = tt; } x.fillText(line, X, Y + n * lh); }

/* ================================================================ 6. KARAKTER LAB */
const KAR = {
  govde: { yuvarlak: "Yuvarlak", kare: "Kare", uzun: "Uzun", damla: "Damla", yildiz: "Yıldız" },
  goz: { nokta: "Nokta", iri: "İri", mutlu: "Gülen", kararli: "Kararlı", tek: "Tek göz", gozluk: "Gözlüklü" },
  agiz: { gulus: "Gülüş", kocaman: "Kocaman", sasir: "Şaşkın", dil: "Dil çıkaran", ciddi: "Ciddi", disli: "Dişli" },
  bas: { yok: "Yok", sac: "Kabarık saç", kulak: "Kedi kulağı", anten: "Anten", tac: "Taç", sapka: "Şapka", boynuz: "Koçboynuzu" },
  aksesuar: { yok: "Yok", pelerin: "Pelerin", firca: "Sihirli fırça", kalkan: "Kilim kalkan", kanat: "Kanat" },
  desen: { duz: "Düz", cizgili: "Çizgili", noktali: "Puantiyeli", kilim: "Kilim motifli" },
};
function govdeYol(x, st) { const g = st.govde; x.beginPath(); if (g === "yuvarlak") x.ellipse(0, 0, 110, 120, 0, 0, TAU); else if (g === "kare") rr(x, -110, -120, 220, 240, 40); else if (g === "uzun") rr(x, -80, -150, 160, 300, 70); else if (g === "damla") { x.moveTo(0, -150); x.bezierCurveTo(90, -60, 120, 30, 110, 60); x.arc(0, 60, 110, 0, Math.PI); x.bezierCurveTo(-120, 30, -90, -60, 0, -150); } else { for (let i = 0; i < 10; i++) { const r = i % 2 ? 80 : 150, a = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(Math.cos(a) * r, Math.sin(a) * r + 10); } x.closePath(); } }
export function charBody(x, st, t = 0, blink = false) {
    if (st.aksesuar === "pelerin") { x.fillStyle = st.c2; x.beginPath(); x.moveTo(-90, -60); x.quadraticCurveTo(-170, 80, -140, 170 + Math.sin(t * 4) * 8); x.lineTo(140, 170 + Math.cos(t * 4) * 8); x.quadraticCurveTo(170, 80, 90, -60); x.fill(); }
    if (st.aksesuar === "kanat") { x.fillStyle = "rgba(255,255,255,.85)"; for (const s of [-1, 1]) { x.save(); x.scale(s, 1); x.rotate(Math.sin(t * 8) * 0.15); x.beginPath(); x.moveTo(90, -20); x.quadraticCurveTo(220, -140, 230, 0); x.quadraticCurveTo(170, 40, 90, 30); x.fill(); x.restore(); } }
    // bacaklar
    x.fillStyle = st.c1; x.strokeStyle = "#1b1536"; x.lineWidth = 6; for (const s of [-1, 1]) { rr(x, s * 50 - 18, 100, 36, 80, 16); x.fill(); x.stroke(); }
    govdeYol(x, st); x.fillStyle = st.c1; x.fill(); x.save(); x.clip();
    if (st.desen === "cizgili") { x.fillStyle = st.c2; for (let y = -160; y < 160; y += 36) x.fillRect(-160, y, 320, 14); }
    if (st.desen === "noktali") { x.fillStyle = st.c2; for (let y = -150; y < 160; y += 40) for (let xx = -150; xx < 160; xx += 40) { x.beginPath(); x.arc(xx + (y / 40 % 2) * 20, y, 8, 0, TAU); x.fill(); } }
    if (st.desen === "kilim") { const m = KM.goz, s = 6; x.fillStyle = st.c2; for (const [ox, oy] of [[-21, 40], [-90, 60], [48, 60]]) m.forEach((r, j) => [...r].forEach((v, i) => { if (v === "1") x.fillRect(ox + i * s, oy + j * s, s, s); })); }
    x.restore(); govdeYol(x, st); x.lineWidth = 7; x.strokeStyle = "#1b1536"; x.stroke();
    // kollar
    x.strokeStyle = st.c1; x.lineWidth = 22; x.lineCap = "round"; x.beginPath(); x.moveTo(-100, 10); x.lineTo(-150, 60 + Math.sin(t * 3) * 10); x.moveTo(100, 10); x.lineTo(150, -30 + Math.cos(t * 3) * 10); x.stroke(); x.lineWidth = 6; x.strokeStyle = "#1b1536";
    if (st.aksesuar === "firca") { x.save(); x.translate(152, -34); x.rotate(-0.5); x.fillStyle = "#8a5a2b"; x.fillRect(-5, -80, 10, 90); x.fillStyle = st.c2; x.beginPath(); x.ellipse(0, -88, 12, 22, 0, 0, TAU); x.fill(); for (let i = 0; i < 6; i++) { x.fillStyle = ["#ff3d8b", "#33e1ff", "#ffc83d"][i % 3]; x.beginPath(); x.arc(Math.sin(t * 5 + i) * 30, -120 - i * 12, 4, 0, TAU); x.fill(); } x.restore(); }
    if (st.aksesuar === "kalkan") { x.save(); x.translate(-150, 60); x.fillStyle = "#a8272b"; x.beginPath(); x.moveTo(-40, -45); x.lineTo(40, -45); x.lineTo(40, 10); x.quadraticCurveTo(0, 60, -40, 10); x.closePath(); x.fill(); x.stroke(); x.fillStyle = "#efe4cc"; const m = KM.elibelinde, s = 6; m.forEach((r, j) => [...r].forEach((v, i) => { if (v === "1") x.fillRect(-21 + i * s, -36 + j * s, s, s); })); x.restore(); }
    // baş süsü
    const top = st.govde === "uzun" ? -150 : st.govde === "yildiz" ? -140 : -120;
    x.fillStyle = st.c2; x.strokeStyle = "#1b1536";
    if (st.bas === "sac") { for (let i = -4; i <= 4; i++) { x.beginPath(); x.arc(i * 22, top + 6 - Math.abs(i) * -2, 26, 0, TAU); x.fill(); x.stroke(); } }
    if (st.bas === "kulak") for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 40, top + 20); x.lineTo(s * 80, top - 50); x.lineTo(s * 95, top + 30); x.fill(); x.stroke(); }
    if (st.bas === "anten") for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 30, top + 8); x.quadraticCurveTo(s * 50, top - 40, s * 60 + Math.sin(t * 5) * 6, top - 70); x.stroke(); x.beginPath(); x.arc(s * 60 + Math.sin(t * 5) * 6, top - 74, 12, 0, TAU); x.fill(); x.stroke(); }
    if (st.bas === "tac") { x.fillStyle = "#ffc83d"; x.beginPath(); x.moveTo(-60, top + 14); x.lineTo(-60, top - 40); x.lineTo(-30, top - 10); x.lineTo(0, top - 56); x.lineTo(30, top - 10); x.lineTo(60, top - 40); x.lineTo(60, top + 14); x.closePath(); x.fill(); x.stroke(); }
    if (st.bas === "sapka") { x.beginPath(); x.ellipse(0, top + 8, 110, 20, 0, 0, TAU); x.fill(); x.stroke(); rr(x, -60, top - 70, 120, 80, 14); x.fill(); x.stroke(); }
    if (st.bas === "boynuz") for (const s of [-1, 1]) { x.lineWidth = 14; x.strokeStyle = st.c2; x.beginPath(); x.arc(s * 70, top - 6, 30, s > 0 ? Math.PI : 0, s > 0 ? Math.PI * 2.6 : -Math.PI * 1.6, s < 0); x.stroke(); x.lineWidth = 6; x.strokeStyle = "#1b1536"; }
    // yüz
    const ey = st.govde === "uzun" ? -70 : -40;
    x.fillStyle = "#fff"; x.strokeStyle = "#1b1536"; x.lineWidth = 5;
    const eye = (ex) => { const gz = st.goz;
      if (blink && gz !== "tek") { x.beginPath(); x.moveTo(ex - 16, ey); x.lineTo(ex + 16, ey); x.stroke(); return; }
      if (gz === "mutlu") { x.beginPath(); x.arc(ex, ey + 6, 16, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); return; }
      const r = gz === "iri" ? 28 : gz === "nokta" ? 10 : 20; if (gz !== "nokta") { x.beginPath(); x.arc(ex, ey, r, 0, TAU); x.fill(); x.stroke(); }
      x.fillStyle = "#1b1536"; x.beginPath(); x.arc(ex + 3, ey + 2, gz === "nokta" ? 10 : r * 0.45, 0, TAU); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(ex + 7, ey - 4, 4, 0, TAU); x.fill();
      if (gz === "kararli") { x.beginPath(); x.moveTo(ex - 22, ey - 28 + (ex > 0 ? 8 : 0)); x.lineTo(ex + 22, ey - 28 + (ex > 0 ? 0 : 8)); x.lineWidth = 7; x.stroke(); x.lineWidth = 5; }
      if (gz === "gozluk") { x.beginPath(); x.arc(ex, ey, 30, 0, TAU); x.stroke(); }
      x.fillStyle = "#fff"; };
    if (st.goz === "tek") { const r = 40; x.beginPath(); x.arc(0, ey, r, 0, TAU); x.fill(); x.stroke(); x.fillStyle = "#1b1536"; x.beginPath(); x.arc(Math.sin(t) * 10, ey + 4, 18, 0, TAU); x.fill(); }
    else { eye(-42); eye(42); if (st.goz === "gozluk") { x.beginPath(); x.moveTo(-12, ey); x.lineTo(12, ey); x.stroke(); } }
    const my = ey + 70; x.fillStyle = "#7a1f2b";
    const a = st.agiz;
    if (a === "gulus") { x.beginPath(); x.arc(0, my - 20, 30, 0.2, Math.PI - 0.2); x.stroke(); }
    else if (a === "kocaman") { x.beginPath(); x.arc(0, my - 14, 40, 0, Math.PI); x.closePath(); x.fill(); x.stroke(); x.fillStyle = "#ff8ab8"; x.beginPath(); x.ellipse(0, my + 14, 18, 9, 0, 0, TAU); x.fill(); }
    else if (a === "sasir") { x.beginPath(); x.ellipse(0, my, 14, 18, 0, 0, TAU); x.fill(); x.stroke(); }
    else if (a === "dil") { x.beginPath(); x.arc(0, my - 18, 28, 0.2, Math.PI - 0.2); x.stroke(); x.fillStyle = "#ff8ab8"; x.beginPath(); x.ellipse(10, my + 12, 12, 14, 0, 0, TAU); x.fill(); x.stroke(); }
    else if (a === "ciddi") { x.beginPath(); x.moveTo(-26, my); x.lineTo(26, my); x.stroke(); }
    else { x.fillStyle = "#fff"; rr(x, -36, my - 16, 72, 30, 10); x.fill(); x.stroke(); x.beginPath(); for (let i = -24; i <= 24; i += 12) { x.moveTo(i, my - 16); x.lineTo(i, my + 14); } x.moveTo(-36, my - 1); x.lineTo(36, my - 1); x.stroke(); }
    x.fillStyle = "rgba(255,138,184,.45)"; x.beginPath(); x.ellipse(-70, ey + 40, 14, 9, 0, 0, TAU); x.ellipse(70, ey + 40, 14, 9, 0, 0, TAU); x.fill();
}
// Küçük avatar: karakteri bir tuvale sığdırarak çizer
export function drawAvatar(cv, st, t = 0) { const x = cv.getContext("2d"); const s = Math.min(cv.width, cv.height) / 420; x.clearRect(0, 0, cv.width, cv.height); x.save(); x.translate(cv.width / 2, cv.height * 0.56); x.scale(s, s); charBody(x, { govde: "yuvarlak", goz: "nokta", agiz: "gulus", bas: "yok", aksesuar: "yok", desen: "duz", c1: "#ff8a3d", c2: "#ffc83d", ...st }, t, false); x.restore(); }

function karakter(el, mount) {
  const S = labShell(el, "karakter", Object.entries(KAR).map(([k, o]) => `<h4>${{ govde: "Gövde", goz: "Gözler", agiz: "Ağız", bas: "Baş", aksesuar: "Aksesuar", desen: "Desen" }[k]}</h4>${seg(k, Object.entries(o))}`).join("") + `
    <h4>Renkler</h4><span class="small">Gövde</span>${pal(["#ff8a3d", "#3b6fd8", "#3da35d", "#a98bff", "#e8455b", "#13b5a8", "#ffc83d", "#f2c48d"].map((c) => [c, c]), 0, "g1")}<span class="small">İkinci renk</span>${pal(["#1b1536", "#ffffff", "#ffc83d", "#e8455b", "#3b6fd8", "#3da35d"].map((c) => [c, c]), 2, "g2")}
    <h4>Karakter kartı</h4><input data-k="ad" placeholder="Karakterin adı" maxlength="24"><input data-k="guc" placeholder="Süper gücü / yeteneği" maxlength="60"><textarea data-k="hik" rows="3" placeholder="Kısa hikâyesi: Kim? Ne istiyor? Hangi engeli aşıyor?"></textarea>`,
    `<b>Oyun karakteri tasarımı:</b> İyi bir oyun karakteri <b>siluetinden</b> tanınır, <b>rengi</b> kişiliğini anlatır, bir <b>amacı</b> ve bir <b>yeteneği</b> vardır. Parçaları seç, adını ve hikâyesini yaz.`, mount);
  const W = 720, H = 560; const cv = S.cv; cv.width = W; cv.height = H; const cx = cv.getContext("2d");
  const st = { govde: "yuvarlak", goz: "nokta", agiz: "gulus", bas: "yok", aksesuar: "yok", desen: "duz", c1: "#ff8a3d", c2: "#ffc83d", ad: "", guc: "", hik: "" }; const hist = [];
  Object.keys(KAR).forEach((k) => bindSeg(el, k, (v) => { hist.push(JSON.stringify(st)); st[k] = v; }));
  bindPal(el, "g1", (c) => st.c1 = c); bindPal(el, "g2", (c) => st.c2 = c);
  S.qa("[data-k]").forEach((i) => i.oninput = () => st[i.dataset.k] = i.value);
  const body = (x, t) => { const g = st.govde; x.beginPath(); if (g === "yuvarlak") x.ellipse(0, 0, 110, 120, 0, 0, TAU); else if (g === "kare") rr(x, -110, -120, 220, 240, 40); else if (g === "uzun") rr(x, -80, -150, 160, 300, 70); else if (g === "damla") { x.moveTo(0, -150); x.bezierCurveTo(90, -60, 120, 30, 110, 60); x.arc(0, 60, 110, 0, Math.PI); x.bezierCurveTo(-120, 30, -90, -60, 0, -150); } else { for (let i = 0; i < 10; i++) { const r = i % 2 ? 80 : 150, a = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(Math.cos(a) * r, Math.sin(a) * r + 10); } x.closePath(); } };
  function draw(x, t, ui = true) {
    const bob = ui ? Math.sin(t * 3) * 6 : 0, blink = ui && (t % 3.2) < 0.12;
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2a1f5c"); g.addColorStop(1, "#5b3fa0"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { x.fillStyle = "rgba(255,255,255,.25)"; x.beginPath(); x.arc((i * 137) % W, (i * 89) % 330, 1.5 + (i % 3), 0, TAU); x.fill(); }
    x.fillStyle = "rgba(0,0,0,.25)"; x.beginPath(); x.ellipse(260, 470, 120 - bob, 20, 0, 0, TAU); x.fill();
    x.save(); x.translate(260, 290 + bob); charBody(x, st, t, blink); x.restore();
    // kart
    x.fillStyle = "rgba(255,255,255,.95)"; rr(x, 470, 40, 230, 480, 22); x.fill(); x.fillStyle = st.c1; rr(x, 470, 40, 230, 60, 22); x.fill(); x.fillRect(470, 80, 230, 20);
    x.fillStyle = "#fff"; x.font = "900 26px 'Baloo 2'"; x.textAlign = "center"; x.fillText(st.ad || "Adı?", 585, 80);
    x.textAlign = "left"; x.fillStyle = "#1b1536"; x.font = "800 15px Nunito"; x.fillText("⚡ Gücü", 488, 132); x.font = "500 14px Nunito"; wrap(x, st.guc || "…", 488, 154, 200, 18, 3);
    x.font = "800 15px Nunito"; x.fillText("📖 Hikâyesi", 488, 230); x.font = "500 14px Nunito"; wrap(x, st.hik || "…", 488, 252, 200, 18, 12);
  }
  let raf, t0 = performance.now(); const loop = () => { if (!document.body.contains(cv)) return; draw(cx, (performance.now() - t0) / 1000); raf = requestAnimationFrame(loop); }; loop();
  S.q('[data-act="undo"]').onclick = () => { const s = hist.pop(); if (s) Object.assign(st, JSON.parse(s)); };
  S.q('[data-act="clear"]').onclick = () => { hist.push(JSON.stringify(st)); Object.assign(st, { govde: "yuvarlak", goz: "nokta", agiz: "gulus", bas: "yok", aksesuar: "yok", desen: "duz" }); };
  S.q('[data-act="name"]').value = ""; S.q('[data-act="name"]').placeholder = "Örnek: Kilim Kahramanı Ayşe";
  wireSave(S, mount, () => { const c = document.createElement("canvas"); c.width = W; c.height = H; draw(c.getContext("2d"), 0, false); return c; }, "karakter");
}

/* ================================================================ 7. FOTOĞRAF LAB */
function foto(el, mount) {
  const S = labShell(el, "foto", `
    <button class="btn" data-act="up" style="width:100%">📷 Fotoğraf yükle</button><p class="small muted">Fotoğrafında insan yüzü olmasın. Nesne, bitki, mekân fotoğrafı seç.</p>
    <h4>Kırpma oranı</h4>${seg("or", [["1", "Kare"], ["1.5", "Yatay 3:2"], ["0.8", "Dikey 4:5"]])}
    <label class="small">Yakınlaştır <input type="range" data-f="zoom" min="100" max="300" value="100"></label>
    <h4>Işık ve renk</h4>
    ${[["parlak", "Parlaklık", 100], ["kontrast", "Kontrast", 100], ["doygun", "Doygunluk", 100], ["sicak", "Sıcaklık", 0]].map(([k, t, v]) => `<label class="small">${t} <input type="range" data-f="${k}" min="${k === "sicak" ? -50 : 40}" max="${k === "sicak" ? 50 : 180}" value="${v}"></label>`).join("")}
    <h4>Hazır filtre</h4><div class="row">${[["yok", "Yok"], ["sb", "Siyah-beyaz"], ["sepya", "Sepya"], ["canli", "Canlı"], ["soguk", "Soğuk"]].map(([k, t]) => `<button class="btn2" data-pf="${k}">${t}</button>`).join("")}</div>
    <h4>Alt yazı</h4><input data-act="cap" placeholder="Fotoğrafın adı" maxlength="40">
    <label class="chk"><input type="checkbox" data-act="grid" checked><span>Üçler kuralı ızgarası</span></label>`,
    `<b>Üçler kuralı:</b> Kareyi 2 yatay, 2 dikey çizgiyle 9'a böl. Ana nesneyi çizgilerin <b>kesiştiği noktalara</b> yerleştirirsen fotoğraf daha canlı ve dengeli görünür. Fotoğrafı sürükleyerek konumunu değiştir.`, mount);
  const W = 720; let ratio = 1; const cv = S.cv; const cx = cv.getContext("2d");
  let img = null, ox = 0, oy = 0, F = { zoom: 100, parlak: 100, kontrast: 100, doygun: 100, sicak: 0, pf: "yok" }, cap = "", grid = true; const hist = [];
  const sample = () => { const c = document.createElement("canvas"); c.width = 900; c.height = 700; const x = c.getContext("2d"); const g = x.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, "#8fc9ff"); g.addColorStop(0.6, "#fde2b0"); g.addColorStop(1, "#7cbf6a"); x.fillStyle = g; x.fillRect(0, 0, 900, 700); x.fillStyle = "#fff2a8"; x.beginPath(); x.arc(640, 180, 60, 0, TAU); x.fill(); x.fillStyle = "#3d7a3a"; x.beginPath(); x.moveTo(0, 520); x.quadraticCurveTo(300, 420, 900, 540); x.lineTo(900, 700); x.lineTo(0, 700); x.fill(); x.fillStyle = "#6b4226"; x.fillRect(250, 330, 18, 200); x.fillStyle = "#2f6b3f"; x.beginPath(); x.arc(259, 310, 70, 0, TAU); x.fill(); const im = new Image(); im.src = c.toDataURL(); return im; };
  img = sample(); img.onload = () => render();
  const size = () => { cv.width = W; cv.height = Math.round(W / ratio); };
  function render(t = cx, ui = true) {
    const w = t.canvas.width, h = t.canvas.height; t.fillStyle = "#111"; t.fillRect(0, 0, w, h);
    if (img?.complete) { const s = Math.max(w / img.width, h / img.height) * F.zoom / 100; const iw = img.width * s, ih = img.height * s; ox = clamp(ox, w - iw, 0); oy = clamp(oy, h - ih, 0);
      const pf = { yok: "", sb: " grayscale(1)", sepya: " sepia(.85)", canli: " saturate(1.6) contrast(1.1)", soguk: " hue-rotate(15deg) saturate(.9)" }[F.pf];
      t.filter = `brightness(${F.parlak}%) contrast(${F.kontrast}%) saturate(${F.doygun}%)${pf}`; t.drawImage(img, ox, oy, iw, ih); t.filter = "none";
      if (F.sicak) { t.fillStyle = F.sicak > 0 ? `rgba(255,140,0,${F.sicak / 250})` : `rgba(0,120,255,${-F.sicak / 250})`; t.globalCompositeOperation = "soft-light"; t.fillRect(0, 0, w, h); t.globalCompositeOperation = "source-over"; } }
    if (cap) { t.fillStyle = "rgba(0,0,0,.45)"; t.fillRect(0, h - 56, w, 56); t.fillStyle = "#fff"; t.font = "800 26px 'Baloo 2'"; t.textAlign = "left"; t.fillText(cap, 20, h - 20); }
    if (ui && grid) { t.strokeStyle = "rgba(255,255,255,.75)"; t.lineWidth = 2; for (const f of [1 / 3, 2 / 3]) { t.beginPath(); t.moveTo(w * f, 0); t.lineTo(w * f, h); t.moveTo(0, h * f); t.lineTo(w, h * f); t.stroke(); } t.fillStyle = "#ff3d8b"; for (const a of [1 / 3, 2 / 3]) for (const b of [1 / 3, 2 / 3]) { t.beginPath(); t.arc(w * a, h * b, 7, 0, TAU); t.fill(); } }
  }
  let d = null; pointer(cv, { down: (p) => { hist.push(JSON.stringify({ ox, oy, F })); d = [p[0] - ox, p[1] - oy]; }, move: (p) => { if (!d) return; ox = p[0] - d[0]; oy = p[1] - d[1]; render(); }, up: () => d = null });
  S.q('[data-act="up"]').onclick = () => { const f = document.createElement("input"); f.type = "file"; f.accept = "image/*"; f.onchange = () => { const fl = f.files[0]; if (!fl) return; const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { img = im; ox = oy = 0; render(); }; im.src = r.result; }; r.readAsDataURL(fl); }; f.click(); };
  bindSeg(el, "or", (v) => { ratio = +v; size(); render(); });
  S.qa("[data-f]").forEach((i) => i.oninput = () => { F[i.dataset.f] = +i.value; render(); });
  S.qa("[data-pf]").forEach((b) => b.onclick = () => { F.pf = b.dataset.pf; render(); });
  S.q('[data-act="cap"]').oninput = (e) => { cap = e.target.value; render(); };
  S.q('[data-act="grid"]').onchange = (e) => { grid = e.target.checked; render(); };
  S.q('[data-act="undo"]').onclick = () => { const s = hist.pop(); if (s) { const o = JSON.parse(s); ox = o.ox; oy = o.oy; F = o.F; render(); } };
  S.q('[data-act="clear"]').onclick = () => { F = { zoom: 100, parlak: 100, kontrast: 100, doygun: 100, sicak: 0, pf: "yok" }; S.qa("[data-f]").forEach((i) => i.value = F[i.dataset.f]); render(); };
  size(); render();
  wireSave(S, mount, () => { const c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height; render(c.getContext("2d"), false); return c; }, "foto");
}

/* ================================================================ 8. KİNETİK YAZI LAB */
function kinetik(el, mount) {
  const ANIMS = [["buyu", "Büyüyerek"], ["kay", "Kayarak"], ["daktilo", "Daktilo"], ["zipla", "Zıplayarak"], ["don", "Dönerek"]];
  const S = labShell(el, "kinetik", `
    <h4>Dizeler / kelimeler</h4><p class="small muted">Her satır ayrı ayrı ekrana gelir. En fazla 6 satır.</p><textarea data-act="txt" rows="5">${esc(mount.text || "Kelimeler\nhareket edince\nanlamı\nBÜYÜR!")}</textarea>
    <h4>Hareket</h4>${seg("an", ANIMS)}
    <h4>Arka plan</h4>${pal(["#1b1536", "#ffffff", "#c8102e", "#1f4e9c", "#0f3b2e", "#ffc83d"].map((c) => [c, c]), 0, "kb")}
    <h4>Yazı rengi</h4>${pal(["#ffffff", "#1b1536", "#ffc83d", "#ff3d8b", "#33e1ff", "#c8102e"].map((c) => [c, c]), 0, "kc")}
    <label class="small">Hız <input type="range" data-act="sp" min="4" max="20" value="10"></label>
    <button class="btn" data-act="play" style="width:100%">▶ Baştan oynat</button>`,
    `<b>Kinetik tipografi:</b> Yazının hareketiyle duygu anlatmaktır. Önemli kelime <b>büyüyebilir</b>, sakin dizeler <b>yavaşça kayabilir</b>. Anma çalışmalarında sade, ağırbaşlı hareketler seç.`, mount);
  const W = 800, H = 450; const cv = S.cv; cv.width = W; cv.height = H; const cx = cv.getContext("2d");
  let L = [], an = "buyu", bg = "#1b1536", fg = "#ffffff", sp = 10, t0 = performance.now();
  const upd = () => { L = S.q('[data-act="txt"]').value.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 6); };
  function draw(x, t, final = false) {
    x.fillStyle = bg; x.fillRect(0, 0, W, H); const per = 12 / sp; const lh = Math.min(80, (H - 60) / Math.max(1, L.length));
    L.forEach((s, i) => {
      const p = final ? 1 : clamp((t - i * per) / per, 0, 1); if (p <= 0) return; const e = 1 - Math.pow(1 - p, 3);
      const big = /^[A-ZÇĞİÖŞÜ!\s]+$/.test(s) && s.length > 2; const fs = Math.min(big ? 72 : 48, (W - 80) / Math.max(4, s.length) * 1.8);
      const y = 40 + lh * i + lh / 2 + (H - 60 - lh * L.length) / 2;
      x.save(); x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `${big ? 900 : 800} ${fs}px 'Baloo 2'`; x.globalAlpha = Math.min(1, e * 1.4);
      if (an === "buyu") { x.translate(W / 2, y); x.scale(0.3 + e * 0.7, 0.3 + e * 0.7); x.fillText(s, 0, 0); }
      else if (an === "kay") { x.fillText(s, W / 2 - (1 - e) * (i % 2 ? -W : W) * 0.6, y); }
      else if (an === "daktilo") { x.fillText(s.slice(0, Math.ceil(s.length * p)), W / 2, y); }
      else if (an === "zipla") { x.translate(W / 2, y - Math.abs(Math.sin(p * Math.PI * 2.5)) * (1 - p) * 60); x.fillText(s, 0, 0); }
      else { x.translate(W / 2, y); x.rotate((1 - e) * Math.PI * 2); x.fillText(s, 0, 0); }
      x.restore();
    });
  }
  const loop = () => { if (!document.body.contains(cv)) return; draw(cx, (performance.now() - t0) / 1000); requestAnimationFrame(loop); };
  S.q('[data-act="txt"]').oninput = () => { upd(); };
  bindSeg(el, "an", (v) => { an = v; t0 = performance.now(); });
  bindPal(el, "kb", (c) => bg = c); bindPal(el, "kc", (c) => fg = c);
  S.q('[data-act="sp"]').oninput = (e) => sp = +e.target.value;
  S.q('[data-act="play"]').onclick = () => t0 = performance.now();
  S.q('[data-act="undo"]').onclick = () => t0 = performance.now(); S.q('[data-act="clear"]').onclick = () => { S.q('[data-act="txt"]').value = ""; upd(); };
  upd(); loop();
  wireSave(S, mount, () => { const c = document.createElement("canvas"); c.width = W; c.height = H; draw(c.getContext("2d"), 0, true); return c; }, "kinetik");
}

/* ================================================================ 9. OYUN TASARIM LAB */
function oyunkart(el, mount) {
  const S = labShell(el, "oyunkart", `
    <h4>Oyunun kimliği</h4><input data-k="ad" placeholder="Oyunun adı" maxlength="30"><select data-k="tur"><option>Geleneksel oyunun yeni hâli</option><option>Hareketli bahçe oyunu</option><option>Masa / zekâ oyunu</option><option>Dijital oyun fikri</option></select>
    <input data-k="kisi" placeholder="Kaç kişi oynar? (örn. 2-4 kişi)" maxlength="20"><input data-k="malz" placeholder="Malzemeler (örn. 5 taş, tebeşir)" maxlength="60">
    <h4>Kurallar (3 adım)</h4>${[1, 2, 3].map((i) => `<input data-k="k${i}" placeholder="${i}. adım" maxlength="80">`).join("")}
    <input data-k="kazan" placeholder="Kim kazanır?" maxlength="80"><input data-k="adil" placeholder="Oyunu adil yapan kuralın ne?" maxlength="80">
    <h4>Renk ve simge</h4>${pal(["#3b6fd8", "#e8455b", "#3da35d", "#ff8a3d", "#a98bff", "#13b5a8"].map((c) => [c, c]), 0, "oc")}
    <div class="tlist emo">${["🎲", "⚽", "🪀", "🪁", "🧩", "🏃", "🪨", "🎯", "👑", "🐎"].map((e) => `<button data-e="${e}">${e}</button>`).join("")}</div>
    <h4>Oyun alanı çizimi</h4><p class="small muted">Kartın sağ altındaki kutuya oyun alanını çiz.</p>`,
    `<b>Maarifin Kalbinde Oyun:</b> Oyun, her çocuğun hakkıdır. Bir oyunun <b>adı</b>, <b>oyuncuları</b>, <b>malzemesi</b>, <b>kuralları</b> ve <b>kazanma yolu</b> olur. İyi bir oyun <b>adildir</b>: herkesin kazanma şansı vardır.`, mount);
  const W = 900, H = 600; const cv = S.cv; cv.width = W; cv.height = H; const cx = cv.getContext("2d");
  const st = { ad: "", tur: "Geleneksel oyunun yeni hâli", kisi: "", malz: "", k1: "", k2: "", k3: "", kazan: "", adil: "", c: "#3b6fd8", e: "🎲" };
  const pad = document.createElement("canvas"); pad.width = 300; pad.height = 220; const px = pad.getContext("2d"); px.fillStyle = "#fff"; px.fillRect(0, 0, 300, 220); px.lineCap = "round";
  const PB = [570, 330, 300, 220]; const hist = [];
  function draw(x, ui = true) {
    x.fillStyle = "#eef1ff"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#fff"; rr(x, 20, 20, W - 40, H - 40, 28); x.fill(); x.fillStyle = st.c; rr(x, 20, 20, W - 40, 110, 28); x.fill(); x.fillRect(20, 100, W - 40, 30);
    x.font = "64px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji'"; x.textBaseline = "middle"; x.fillText(st.e, 44, 76);
    x.fillStyle = "#fff"; x.font = "900 40px 'Baloo 2'"; x.textAlign = "left"; x.fillText(st.ad || "Oyunumun adı", 130, 66); x.font = "700 18px Nunito"; x.fillText(st.tur, 132, 104);
    x.fillStyle = "#1b1536"; x.textBaseline = "alphabetic"; x.font = "800 18px Nunito"; x.fillText(`👥 ${st.kisi || "?"}    🧺 ${st.malz || "?"}`, 50, 168);
    x.font = "900 22px 'Baloo 2'"; x.fillStyle = st.c; x.fillText("Nasıl oynanır?", 50, 212);
    x.fillStyle = "#1b1536"; x.font = "600 17px Nunito"; [st.k1, st.k2, st.k3].forEach((k, i) => { x.fillStyle = st.c; x.beginPath(); x.arc(64, 240 + i * 62, 14, 0, TAU); x.fill(); x.fillStyle = "#fff"; x.font = "900 16px Nunito"; x.textAlign = "center"; x.fillText(i + 1, 64, 246 + i * 62); x.textAlign = "left"; x.fillStyle = "#1b1536"; x.font = "600 17px Nunito"; wrap(x, k || "…", 90, 246 + i * 62, 450, 20, 2); });
    x.font = "800 17px Nunito"; x.fillStyle = "#1b1536"; x.fillText("🏆 " + (st.kazan || "Kim kazanır?"), 50, 448); x.fillText("⚖️ " + (st.adil || "Adil oyun kuralı"), 50, 488);
    x.drawImage(pad, ...PB); x.strokeStyle = st.c; x.lineWidth = 4; x.strokeRect(...PB); x.fillStyle = st.c; x.font = "800 15px Nunito"; x.fillText("Oyun alanı", PB[0], PB[1] - 8);
    x.fillStyle = "#9aa0a6"; x.font = "700 13px Nunito"; x.fillText("Maarifin Kalbinde Oyun · Dijital Sanatlar Atölyesi", 50, H - 40);
  }
  S.qa("[data-k]").forEach((i) => i.oninput = i.onchange = () => { st[i.dataset.k] = i.value; draw(cx); });
  bindPal(el, "oc", (c) => { st.c = c; draw(cx); }); S.qa("[data-e]").forEach((b) => b.onclick = () => { st.e = b.dataset.e; draw(cx); });
  let last = null; pointer(cv, { down: (p) => { if (p[0] > PB[0] && p[1] > PB[1]) { hist.push(pad.toDataURL()); last = [p[0] - PB[0], p[1] - PB[1]]; } }, move: (p) => { if (!last) return; const q = [p[0] - PB[0], p[1] - PB[1]]; px.strokeStyle = st.c; px.lineWidth = 4; px.beginPath(); px.moveTo(...last); px.lineTo(...q); px.stroke(); last = q; draw(cx); }, up: () => last = null });
  S.q('[data-act="undo"]').onclick = () => { const s = hist.pop(); if (!s) return; const im = new Image(); im.onload = () => { px.drawImage(im, 0, 0); draw(cx); }; im.src = s; };
  S.q('[data-act="clear"]').onclick = () => { hist.push(pad.toDataURL()); px.fillStyle = "#fff"; px.fillRect(0, 0, 300, 220); draw(cx); };
  document.fonts?.ready?.then(() => draw(cx)); draw(cx);
  wireSave(S, mount, () => { const c = document.createElement("canvas"); c.width = W; c.height = H; draw(c.getContext("2d"), false); return c; }, "oyunkart");
}

/* ================================================================ 10. SANATÇI GİBİ (Kandinsky, Mondrian, Seurat, Op Art) */
function usta(el, mount) {
  const MODES = [["kandinsky", "🎵 Kandinsky: Şekiller şarkı söylesin"], ["mondrian", "🟥 Mondrian: Çizgi ve ana renkler"], ["seurat", "🔵 Seurat: Noktalarla resim"], ["opart", "🌀 Op Art: Göz yanılması"], ["escher", "🦎 Escher: Mozaik desen"], ["warhol", "🥫 Warhol: Pop Art dörtlüsü"], ["kaleydo", "🔮 Kaleydoskop"], ["molnar", "💻 Vera Molnár: Kodla sanat"]];
  const INFO = {
    kandinsky: `<b>Wassily Kandinsky</b> (1866-1944) soyut resmin öncülerindendir. Renkleri ve şekilleri müzik gibi düşünürdü. <b>Nasıl?</b> Daire, üçgen ya da kare seç, tuvale tıkla. Sonra <b>▶ Çal</b>: çizgi soldan sağa geçerken her şekil sırası gelince zıplar ve kendi notasını söyler (♪). Yukarıdaki şekiller ince, aşağıdakiler kalın sesli. Hoparlör varsa sesi de açabilirsin.`,
    mondrian: `<b>Piet Mondrian</b> (1872-1944) resimlerini kalın siyah çizgiler ve sadece <b>kırmızı, sarı, mavi</b> ile beyazdan oluştururdu. <b>Nasıl?</b> Bir kutuya tıkla: ikiye bölünür. Renk seçip <b>Boya</b> modunda kutulara tıkla.`,
    seurat: `<b>Georges Seurat</b> (1859-1891) resimlerini binlerce küçük <b>noktayla</b> yapardı. Yakından nokta, uzaktan resim! Bu tekniğe <b>noktacılık</b> denir. <b>Nasıl?</b> Fareyi sürükle, fırçan renkli noktalar serpsin. Yan yana mavi ve sarı noktalar uzaktan yeşil görünür!`,
    escher: `<b>M. C. Escher</b> (1898-1972), birbirine boşluksuz geçen şekillerle <b>mozaik (tessellation)</b> desenleri yaptı. Elhamra Sarayı'ndaki geometrik süslemelerden etkilendi. <b>Nasıl?</b> Ortadaki karoya çiz. Kenardan taşan çizgi karşı kenardan girer; böylece karolar yan yana kusursuz oturur!`,
    warhol: `<b>Andy Warhol</b> (1928-1987) Pop Art'ın en ünlü sanatçısıdır. Aynı resmi <b>tekrar tekrar</b>, her seferinde <b>farklı parlak renklerle</b> basardı. <b>Nasıl?</b> Sol üstteki kareye 4 renkle sade bir nesne çiz (meyve, kedi, ayakkabı…). Diğer üç kare kendiliğinden başka renklere boyanır.`,
    kaleydo: `<b>Kaleydoskop</b>, aynalarla renkli parçaları çoğaltan bir oyuncaktır. Burada çizdiğin her çizgi 8 yöne aynalanır. Hızlıca büyüleyici desenler çıkar! Fırçanın rengi kendiliğinden gökkuşağı gibi değişebilir.`,
    molnar: `<b>Vera Molnár</b> (1924-2023) bilgisayarla sanat yapan ilk kadınlardandır. Kareleri bir <b>kurala</b> göre dizer, sonra bilgisayara biraz <b>rastgelelik</b> ekletirdi. Buna <b>üretken (generatif) sanat</b> denir. <b>Nasıl?</b> Kaydırıcılarla kuralı değiştir, tuvale tıkla: bilgisayar her seferinde yeni bir eser üretir. En güzelini seç ve teslim et!`,
    opart: `<b>Op Art</b> (optik sanat), çizgi ve şekillerle gözü yanıltıp resim hareket ediyormuş gibi gösteren bir akımdır. Ünlü temsilcileri <b>Bridget Riley</b> ve <b>Victor Vasarely</b>'dir. <b>Nasıl?</b> Desen türünü seç, kaydırıcılarla oyna, tuvale tıklayıp bir "şişkinlik" noktası koy.`,
  };
  let mode = mount.mode || "kandinsky";
  const S = labShell(el, "usta", `<h4>Hangi sanatçı gibi?</h4><div class="umodes">${MODES.map(([k, t]) => `<button data-um="${k}" class="${k === mode ? "on" : ""}">${t}</button>`).join("")}</div><div class="uinfo" id="uinfo"></div><div id="uctl"></div>`, `<b>Sanatçı gibi üret:</b> Ünlü sanatçıların yöntemini dene. Kopyalamıyoruz; onların <b>kuralıyla</b> kendi eserimizi yapıyoruz.`, mount);
  const W = 800, H = 600; const cv = S.cv; cv.width = W; cv.height = H; const cx = cv.getContext("2d");
  let state = {}, hist = [], actx = null, playT = 0;
  const snap = () => { hist.push(JSON.stringify(state)); if (hist.length > 40) hist.shift(); };
  const ui = () => {
    S.q("#uinfo").innerHTML = INFO[mode];
    const c = S.q("#uctl");
    if (mode === "kandinsky") { c.innerHTML = `<h4>Şekil</h4>${seg("ks", [["daire", "● Daire (davul)"], ["ucgen", "▲ Üçgen (ince ses)"], ["kare", "■ Kare (piyano)"], ["cizgi", "〰 Çizgi"]])}<h4>Renk</h4>${pal(["#e8455b", "#ffc83d", "#3b6fd8", "#1b1536", "#3da35d", "#ff8a3d"].map((x) => [x, x]), 0, "kc")}<label class="chk"><input type="checkbox" data-act="snd"><span>🔊 Ses de çıksın (hoparlör ya da kulaklık varsa)</span></label><button class="btn" data-act="play" style="width:100%;margin-top:6px">▶ Çal: şekiller dans etsin!</button>`; S.q('[data-act="snd"]').onchange = (e) => state.snd = e.target.checked; state.ks ||= "daire"; state.kc ||= "#e8455b"; bindSeg(el, "ks", (v) => state.ks = v); bindPal(el, "kc", (x) => state.kc = x); S.q('[data-act="play"]').onclick = play; }
    if (mode === "mondrian") { c.innerHTML = `<h4>Araç</h4>${seg("mt", [["bol", "✂ Böl"], ["boya", "🖌 Boya"]])}<h4>Renk</h4>${pal([["#d7261e", "Kırmızı"], ["#f6d10f", "Sarı"], ["#1f45a8", "Mavi"], ["#f5f2e8", "Beyaz"], ["#111111", "Siyah"]], 0, "mc")}<button class="btn2" data-act="rnd" style="width:100%;margin-top:8px">🎲 Bilgisayar bölsün</button>`; state.mt ||= "bol"; state.mc ||= "#d7261e"; bindSeg(el, "mt", (v) => state.mt = v); bindPal(el, "mc", (x) => state.mc = x); S.q('[data-act="rnd"]').onclick = () => { snap(); state.rects = [{ x: 0, y: 0, w: W, h: H, c: "#f5f2e8" }]; for (let i = 0; i < 9; i++) split(state.rects[Math.floor(Math.random() * state.rects.length)], Math.random() < 0.5); state.rects.forEach((r) => { if (Math.random() < 0.3) r.c = ["#d7261e", "#f6d10f", "#1f45a8"][Math.floor(Math.random() * 3)]; }); draw(); }; }
    if (mode === "seurat") { c.innerHTML = `<h4>Nokta rengi</h4>${pal(["#3b6fd8", "#ffc83d", "#e8455b", "#3da35d", "#ff8a3d", "#a98bff", "#ffffff", "#1b1536"].map((x) => [x, x]), 0, "sc")}<label class="small">Nokta büyüklüğü <input type="range" data-act="ds" min="2" max="14" value="5"></label><label class="small">Fırça genişliği <input type="range" data-act="dw" min="10" max="90" value="40"></label>`; state.sc ||= "#3b6fd8"; state.ds ||= 5; state.dw ||= 40; bindPal(el, "sc", (x) => state.sc = x); S.q('[data-act="ds"]').oninput = (e) => state.ds = +e.target.value; S.q('[data-act="dw"]').oninput = (e) => state.dw = +e.target.value; }
    if (["escher", "warhol", "kaleydo", "molnar"].includes(mode)) { uiNew(c); return; }
    if (mode === "opart") { c.innerHTML = `<h4>Desen</h4>${seg("ot", [["dalga", "Dalga çizgiler"], ["dama", "Şişen dama"], ["halka", "Halkalar"]])}<label class="small">Sıklık <input type="range" data-act="of" min="8" max="40" value="20"></label><label class="small">Büküm <input type="range" data-act="oa" min="0" max="100" value="50"></label><h4>İki renk</h4>${pal([["#111111", "Siyah"], ["#1f45a8", "Mavi"], ["#d7261e", "Kırmızı"], ["#6b2d8f", "Mor"]], 0, "o1")}${pal([["#ffffff", "Beyaz"], ["#f6d10f", "Sarı"], ["#33e1ff", "Turkuaz"], ["#ff8ab8", "Pembe"]], 0, "o2")}<label class="chk"><input type="checkbox" data-act="anim"><span>Hareket ettir</span></label>`; Object.assign(state, { ot: state.ot || "dalga", of: state.of || 20, oa: state.oa ?? 50, o1: state.o1 || "#111111", o2: state.o2 || "#ffffff", px: state.px ?? W / 2, py: state.py ?? H / 2 }); bindSeg(el, "ot", (v) => { state.ot = v; draw(); }); S.q('[data-act="of"]').oninput = (e) => { state.of = +e.target.value; draw(); }; S.q('[data-act="oa"]').oninput = (e) => { state.oa = +e.target.value; draw(); }; bindPal(el, "o1", (x) => { state.o1 = x; draw(); }); bindPal(el, "o2", (x) => { state.o2 = x; draw(); }); S.q('[data-act="anim"]').onchange = (e) => { state.anim = e.target.checked; if (state.anim) animOp(); }; }
  };
  const uiNew = (c) => {
    if (mode === "escher") { c.innerHTML = `<h4>Renk</h4>${pal(["#1b1536", "#d7261e", "#1f45a8", "#3da35d", "#ff8a3d", "#ffffff"].map((x) => [x, x]), 0, "ec")}<label class="small">Kalınlık <input type="range" data-act="ew" min="2" max="24" value="8"></label><h4>Karo renkleri</h4>${seg("ek", [["iki", "İki renk (Escher gibi)"], ["cok", "Gökkuşağı"]])}`; Object.assign(state, { ec: state.ec || "#1b1536", ew: state.ew || 8, ek: state.ek || "iki" }); bindPal(el, "ec", (x) => state.ec = x); S.q('[data-act="ew"]').oninput = (e) => state.ew = +e.target.value; bindSeg(el, "ek", (v) => { state.ek = v; draw(); }); }
    if (mode === "warhol") { c.innerHTML = `<h4>Çizim rengi (sadece 4 renk!)</h4><div class="pal" data-pal="wc">${["Çizgi", "Renk 1", "Renk 2", "Renk 3"].map((t, i) => `<button data-wi="${i}" class="${i ? "" : "on"}" style="background:${["#111", "#e8455b", "#ffc83d", "#3b6fd8"][i]}" title="${t}"></button>`).join("")}</div><label class="small">Kalınlık <input type="range" data-act="ww" min="3" max="40" value="10"></label><button class="btn2" data-act="wr" style="width:100%;margin-top:8px">🎲 Renkleri karıştır</button>`; Object.assign(state, { wi: state.wi || 0, ww: state.ww || 10, seed: state.seed || 1 }); S.qa("[data-wi]").forEach((b) => b.onclick = () => { state.wi = +b.dataset.wi; S.qa("[data-wi]").forEach((x) => x.classList.toggle("on", x === b)); }); S.q('[data-act="ww"]').oninput = (e) => state.ww = +e.target.value; S.q('[data-act="wr"]').onclick = () => { state.seed = (state.seed || 1) + 1; draw(); }; }
    if (mode === "molnar") { c.innerHTML = `<label class="small">Kare sayısı <input type="range" data-mk="mn" min="3" max="16" value="${state.mn || 8}"></label><label class="small">İç içe kare <input type="range" data-mk="mi" min="1" max="8" value="${state.mi || 4}"></label><label class="small">Düzensizlik (rastgelelik) <input type="range" data-mk="md" min="0" max="100" value="${state.md ?? 35}"></label><label class="chk"><input type="checkbox" data-act="mg" ${state.mg ? "checked" : ""}><span>Düzenden düzensizliğe (soldan sağa artsın)</span></label><h4>Renkler</h4>${seg("mp", [["sb", "Siyah-beyaz"], ["kir", "Kırmızı"], ["gk", "Gökkuşağı"]])}<button class="btn" data-act="mrnd" style="width:100%;margin-top:8px">🎲 Yeni eser üret</button>`; Object.assign(state, { mn: state.mn || 8, mi: state.mi || 4, md: state.md ?? 35, mp: state.mp || "sb", seed: state.seed || 7 }); S.qa("[data-mk]").forEach((r) => r.oninput = () => { state[r.dataset.mk] = +r.value; draw(); }); S.q('[data-act="mg"]').onchange = (e) => { state.mg = e.target.checked; draw(); }; bindSeg(el, "mp", (v) => { state.mp = v; draw(); }); S.q('[data-act="mrnd"]').onclick = () => { state.seed = Math.floor(Math.random() * 1e6); draw(); }; }
    if (mode === "kaleydo") { c.innerHTML = `<h4>Kol sayısı</h4>${seg("kn", [["6", "6"], ["8", "8"], ["12", "12"]], 1)}<label class="chk"><input type="checkbox" data-act="rb" checked><span>Gökkuşağı fırça</span></label><label class="small">Kalınlık <input type="range" data-act="kw" min="2" max="20" value="5"></label><h4>Zemin</h4>${pal([["#0d0a24", "Gece"], ["#ffffff", "Beyaz"]], 0, "kz")}`; Object.assign(state, { kn: state.kn || 8, rb: state.rb ?? true, kw: state.kw || 5, kz: state.kz || "#0d0a24" }); bindSeg(el, "kn", (v) => state.kn = +v); S.q('[data-act="rb"]').onchange = (e) => state.rb = e.target.checked; S.q('[data-act="kw"]').oninput = (e) => state.kw = +e.target.value; bindPal(el, "kz", (x) => { state.kz = x; draw(); }); }
  };
  // ortak çizim katmanı (escher karosu, warhol karesi, kaleydoskop)
  const LY = document.createElement("canvas"); LY.width = W; LY.height = H; const ly = LY.getContext("2d"); ly.lineCap = ly.lineJoin = "round";
  const T = 200, TX = (W - T) / 2, TY = (H - T) / 2; // escher karosu
  const WS = 290; // warhol karesi
  const WP = [["#111", "#e8455b", "#ffc83d", "#3b6fd8"], ["#111", "#33e1ff", "#ff3d8b", "#7cf29c"], ["#111", "#ff8a3d", "#a98bff", "#ffc83d"], ["#111", "#3da35d", "#ff8ab8", "#1f45a8"], ["#111", "#f6d10f", "#1f45a8", "#d7261e"]];
  const WB = ["#ffc83d", "#3b6fd8", "#ff3d8b", "#7cf29c", "#a98bff", "#33e1ff"];
  const split = (r, vert) => { const i = state.rects.indexOf(r); const f = 0.3 + Math.random() * 0.4; if (vert && r.w > 60) state.rects.splice(i, 1, { ...r, w: r.w * f }, { ...r, x: r.x + r.w * f, w: r.w * (1 - f), c: "#f5f2e8" }); else if (r.h > 60) state.rects.splice(i, 1, { ...r, h: r.h * f }, { ...r, y: r.y + r.h * f, h: r.h * (1 - f), c: "#f5f2e8" }); };
  function draw(t = cx, now = 0) {
    if (mode === "kandinsky") { t.fillStyle = "#f4eddc"; t.fillRect(0, 0, W, H); for (const [i, sh] of (state.ks_list || []).entries()) { const hot = playT && Math.abs(((now - playT) / 1000) * 260 - sh.x) < 30; t.save(); t.translate(sh.x, sh.y + (hot ? -Math.abs(Math.sin(now / 80)) * 18 : 0)); t.rotate(hot ? Math.sin(now / 70) * 0.25 : 0); const sc = hot ? 1.35 : 1; t.scale(sc, sc); t.fillStyle = sh.c; t.strokeStyle = "#1b1536"; t.lineWidth = 3; t.beginPath(); if (sh.k === "daire") t.arc(0, 0, sh.r, 0, TAU); else if (sh.k === "ucgen") { t.moveTo(0, -sh.r); t.lineTo(sh.r, sh.r * 0.8); t.lineTo(-sh.r, sh.r * 0.8); t.closePath(); } else if (sh.k === "kare") t.rect(-sh.r, -sh.r, sh.r * 2, sh.r * 2); else { t.moveTo(-sh.r * 1.6, 0); t.bezierCurveTo(-sh.r * 0.5, -sh.r, sh.r * 0.5, sh.r, sh.r * 1.6, 0); t.lineWidth = 6; t.strokeStyle = sh.c; t.stroke(); t.restore(); continue; } t.globalAlpha = 0.85; t.fill(); t.globalAlpha = 1; t.stroke(); if (hot) { t.fillStyle = "#1b1536"; t.beginPath(); t.arc(-6, -4, 3, 0, TAU); t.arc(6, -4, 3, 0, TAU); t.fill(); t.beginPath(); t.arc(0, 4, 6, 0, Math.PI); t.stroke(); t.font = "700 26px serif"; t.fillStyle = sh.c; t.fillText(sh.k === "ucgen" ? "♪" : sh.k === "kare" ? "♫" : "♩", sh.r * 0.6, -sh.r - 8 - Math.sin(now / 90) * 8); } t.restore(); } if (playT) { const x = ((now - playT) / 1000) * 260; t.strokeStyle = "rgba(232,69,91,.6)"; t.lineWidth = 3; t.beginPath(); t.moveTo(x, 0); t.lineTo(x, H); t.stroke(); } }
    if (mode === "mondrian") { for (const r of state.rects) { t.fillStyle = r.c; t.fillRect(r.x, r.y, r.w, r.h); t.strokeStyle = "#111"; t.lineWidth = 10; t.strokeRect(r.x, r.y, r.w, r.h); } }
    if (mode === "seurat") { t.fillStyle = "#fbf8ef"; t.fillRect(0, 0, W, H); for (const d of state.dots || []) { t.fillStyle = d[3]; t.beginPath(); t.arc(d[0], d[1], d[2], 0, TAU); t.fill(); } }
    if (mode === "escher") { t.fillStyle = "#f4eddc"; t.fillRect(0, 0, W, H); const tile = state.tile || (state.tile = Object.assign(document.createElement("canvas"), { width: T, height: T })); { for (let j = -1; j <= Math.ceil(H / T); j++) for (let i = -1; i <= Math.ceil(W / T); i++) { const X = TX + (i - Math.round(TX / T)) * T, Y = TY + (j - Math.round(TY / T)) * T; const k = ((i + j) % 2 + 2) % 2; t.fillStyle = state.ek === "cok" ? `hsl(${((i * 3 + j * 5) * 37 + 720) % 360},80%,72%)` : k ? "#1f45a8" : "#f6d10f"; t.fillRect(X, Y, T, T); t.drawImage(tile, X, Y); } } t.strokeStyle = "#ff3d8b"; t.lineWidth = 3; t.setLineDash([8, 6]); t.strokeRect(TX, TY, T, T); t.setLineDash([]); t.fillStyle = "#ff3d8b"; t.font = "800 16px Nunito"; t.textAlign = "left"; t.fillText("← buraya çiz", TX + T + 8, TY + 20); }
    if (mode === "warhol") { const P = WP.slice(((state.seed || 1) - 1) % 5).concat(WP).slice(0, 4); const pos = [[100, 10], [410, 10], [100, 305], [410, 305]]; t.fillStyle = "#fff"; t.fillRect(0, 0, W, H); pos.forEach(([X, Y], k) => { t.fillStyle = WB[(k + (state.seed || 1)) % WB.length]; t.fillRect(X, Y, WS, WS); if (!state.wpx) return; const img = state.wimg[k] || (state.wimg[k] = recolor(k ? P[k] : WP[0])); t.drawImage(img, X, Y); }); t.strokeStyle = "#1b1536"; t.lineWidth = 6; pos.forEach(([X, Y]) => t.strokeRect(X, Y, WS, WS)); if (!state.wpx) { t.fillStyle = "#1b1536"; t.font = "800 18px Nunito"; t.textAlign = "center"; t.fillText("Sol üst kareye çiz ✏️", 245, 155); } }
    if (mode === "molnar") { let sd = state.seed || 7; const R = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); const n = state.mn, cs = Math.min(W, H) / n * 0.92, ox = (W - cs * n) / 2, oy = (H - cs * n) / 2; const bg = state.mp === "sb" ? "#f6f3ea" : state.mp === "kir" ? "#fbefe6" : "#14112b"; t.fillStyle = bg; t.fillRect(0, 0, W, H); t.lineWidth = 2;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const dis = (state.md / 100) * (state.mg ? i / (n - 1 || 1) : 1); for (let k = 0; k < state.mi; k++) { const f = 1 - k / state.mi; const sz = cs * 0.86 * f; const cx0 = ox + i * cs + cs / 2 + (R() - 0.5) * cs * 0.5 * dis, cy0 = oy + j * cs + cs / 2 + (R() - 0.5) * cs * 0.5 * dis; t.strokeStyle = state.mp === "sb" ? "#1b1536" : state.mp === "kir" ? (R() < 0.25 * dis + 0.05 ? "#d7261e" : "#1b1536") : `hsl(${(i * 25 + j * 15 + k * 30) % 360},85%,62%)`; t.save(); t.translate(cx0, cy0); t.rotate((R() - 0.5) * 1.2 * dis); t.beginPath(); for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2 + Math.PI / 4, jx = (R() - 0.5) * sz * 0.35 * dis, jy = (R() - 0.5) * sz * 0.35 * dis, px2 = Math.cos(a) * sz * 0.707 + jx, py2 = Math.sin(a) * sz * 0.707 + jy; q ? t.lineTo(px2, py2) : t.moveTo(px2, py2); } t.closePath(); t.stroke(); t.restore(); } } }
    if (mode === "kaleydo") { t.fillStyle = state.kz; t.fillRect(0, 0, W, H); t.drawImage(LY, 0, 0); }
    if (mode === "opart") { const { ot, of, oa, o1, o2, px, py } = state; const ph = state.anim ? now / 600 : 0; t.fillStyle = o2; t.fillRect(0, 0, W, H); t.fillStyle = o1;
      if (ot === "dalga") { const n = of; for (let i = 0; i < n; i += 2) { t.beginPath(); for (let x = 0; x <= W; x += 6) { const y = (i / n) * H + Math.sin(x / 60 + i * 0.3 + ph) * oa * 0.5 * Math.exp(-((x - px) ** 2) / 90000); x ? t.lineTo(x, y) : t.moveTo(x, y); } for (let x = W; x >= 0; x -= 6) { const y = ((i + 1) / n) * H + Math.sin(x / 60 + (i + 1) * 0.3 + ph) * oa * 0.5 * Math.exp(-((x - px) ** 2) / 90000); t.lineTo(x, y); } t.fill(); } }
      else if (ot === "dama") { const n = of, c = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < Math.ceil(H / c); j++) { if ((i + j) % 2) continue; const cx0 = i * c + c / 2, cy0 = j * c + c / 2, d = Math.hypot(cx0 - px, cy0 - py), k = 1 + (oa / 100) * 0.9 * Math.exp(-(d * d) / 40000) + (state.anim ? Math.sin(ph * 2 - d / 80) * 0.15 : 0); t.fillRect(cx0 - (c * k) / 2, cy0 - (c * k) / 2, c * k, c * k); } }
      else { const n = of * 2; for (let i = n; i > 0; i--) { t.fillStyle = i % 2 ? o1 : o2; t.beginPath(); const r = (i / n) * Math.hypot(W, H) * 0.6; t.ellipse(px + Math.sin(i * 0.4 + ph) * oa * 0.3, py, r, r * (1 - oa / 300), 0, 0, TAU); t.fill(); } } }
  }
  function play() {
    const L = state.ks_list || []; if (!L.length) return toast("Önce tuvale birkaç şekil koy.");
    playT = performance.now();
    if (state.snd) { try { actx ||= new (window.AudioContext || window.webkitAudioContext)(); } catch { actx = null; } }
    const t0 = actx ? actx.currentTime : 0;
    if (actx && state.snd) for (const sh of L) { const when = t0 + sh.x / 260, f = 140 + (1 - sh.y / H) * 700; const o = actx.createOscillator(), g = actx.createGain(); o.type = { daire: "sine", ucgen: "triangle", kare: "square", cizgi: "sawtooth" }[sh.k]; o.frequency.value = sh.k === "daire" ? f / 2 : f; g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(sh.k === "kare" ? 0.08 : 0.25, when + 0.02); g.gain.exponentialRampToValueAtTime(0.001, when + (sh.k === "cizgi" ? 0.8 : 0.45)); o.connect(g).connect(actx.destination); o.start(when); o.stop(when + 0.9); }
    const lp = () => { if (!document.body.contains(cv) || mode !== "kandinsky") return; const now = performance.now(); draw(cx, now); if ((now - playT) / 1000 * 260 < W + 40) requestAnimationFrame(lp); else { playT = 0; draw(); } }; lp();
  }
  let animId = 0; const animOp = () => { cancelAnimationFrame(animId); const lp = () => { if (!document.body.contains(cv) || mode !== "opart" || !state.anim) return; draw(cx, performance.now()); animId = requestAnimationFrame(lp); }; lp(); };
  // warhol: 4 renkli kalem katmanı → her karede farklı palete çevrilir
  const WL = document.createElement("canvas"); WL.width = WL.height = WS; const wl = WL.getContext("2d"); wl.lineCap = wl.lineJoin = "round";
  const recolor = (pl) => { const c = document.createElement("canvas"); c.width = c.height = WS; const x = c.getContext("2d"); const src = wl.getImageData(0, 0, WS, WS), d = x.createImageData(WS, WS); const base = WP[0].map((h) => { const n = parseInt(h.slice(1).padEnd(6, h.slice(1)), 16); return h === "#111" ? [17, 17, 17] : [n >> 16, (n >> 8) & 255, n & 255]; }); const to = pl.map((h) => { const hh = h.length === 4 ? "#" + h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h; const n = parseInt(hh.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }); for (let i = 0; i < src.data.length; i += 4) { if (src.data[i + 3] < 30) continue; let bi = 0, bd = 1e9; base.forEach((b, j) => { const dd = (b[0] - src.data[i]) ** 2 + (b[1] - src.data[i + 1]) ** 2 + (b[2] - src.data[i + 2]) ** 2; if (dd < bd) { bd = dd; bi = j; } }); d.data[i] = to[bi][0]; d.data[i + 1] = to[bi][1]; d.data[i + 2] = to[bi][2]; d.data[i + 3] = src.data[i + 3]; } x.putImageData(d, 0, 0); return c; };
  let lp = null, hue = 0; const ih = [];
  const layerOf = () => mode === "escher" ? state.tile : mode === "warhol" ? WL : mode === "kaleydo" ? LY : null;
  const isnap = () => { const c = layerOf(); if (!c) return; ih.push(c.getContext("2d").getImageData(0, 0, c.width, c.height)); if (ih.length > 25) ih.shift(); };
  const seg2 = (a, b) => {
    if (mode === "escher") { const tl = state.tile || (state.tile = Object.assign(document.createElement("canvas"), { width: T, height: T })); const x = tl.getContext("2d"); x.lineCap = x.lineJoin = "round"; x.strokeStyle = state.ec; x.lineWidth = state.ew; for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) { x.beginPath(); x.moveTo(a[0] - TX + dx, a[1] - TY + dy); x.lineTo(b[0] - TX + dx, b[1] - TY + dy); x.stroke(); } }
    if (mode === "warhol") { if (a[0] < 100 || a[0] > 100 + WS || a[1] < 10 || a[1] > 10 + WS) return; wl.strokeStyle = WP[0][state.wi]; wl.lineWidth = state.ww; wl.beginPath(); wl.moveTo(a[0] - 100, a[1] - 10); wl.lineTo(b[0] - 100, b[1] - 10); wl.stroke(); state.wpx = 1; state.wimg = []; }
    if (mode === "kaleydo") { hue = (hue + 3) % 360; ly.strokeStyle = state.rb ? `hsl(${hue},90%,60%)` : "#ffc83d"; ly.lineWidth = state.kw; const n = state.kn; for (let i = 0; i < n; i++) for (const m of [1, -1]) { ly.save(); ly.translate(W / 2, H / 2); ly.rotate(i * TAU / n); ly.scale(m, 1); ly.beginPath(); ly.moveTo(a[0] - W / 2, a[1] - H / 2); ly.lineTo(b[0] - W / 2, b[1] - H / 2); ly.stroke(); ly.restore(); } }
  };
  let drag = false;
  pointer(cv, {
    down: ([x, y]) => { if (mode === "molnar") { state.seed = Math.floor(Math.random() * 1e6); draw(); return; } if (["escher", "warhol", "kaleydo"].includes(mode)) { if (mode === "escher" && !state.tile) draw(); isnap(); lp = [x, y]; seg2(lp, [x + 0.1, y]); draw(); return; } snap();
      if (mode === "kandinsky") { (state.ks_list ||= []).push({ k: state.ks, c: state.kc, x, y, r: 18 + Math.random() * 30 }); }
      if (mode === "mondrian") { const r = state.rects.find((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h); if (r) { if (state.mt === "boya") r.c = state.mc; else { const i = state.rects.indexOf(r); const vert = r.w >= r.h; if (vert) state.rects.splice(i, 1, { ...r, w: x - r.x }, { ...r, x, w: r.x + r.w - x, c: "#f5f2e8" }); else state.rects.splice(i, 1, { ...r, h: y - r.y }, { ...r, y, h: r.y + r.h - y, c: "#f5f2e8" }); } } }
      if (mode === "seurat") { drag = true; dots(x, y); }
      if (mode === "opart") { state.px = x; state.py = y; }
      draw(); },
    move: ([x, y]) => { if (lp) { seg2(lp, [x, y]); lp = [x, y]; draw(); return; } if (mode === "seurat" && drag) { dots(x, y); draw(); } },
    up: () => { drag = false; lp = null; },
  });
  const dots = (x, y) => { (state.dots ||= []); for (let i = 0; i < 8; i++) { const a = Math.random() * TAU, r = Math.random() * state.dw / 2; state.dots.push([x + Math.cos(a) * r, y + Math.sin(a) * r, state.ds * (0.7 + Math.random() * 0.6), state.sc]); } if (state.dots.length > 12000) state.dots.splice(0, 400); };
  const reset = () => { state = { rects: [{ x: 0, y: 0, w: W, h: H, c: "#f5f2e8" }], wimg: [] }; ly.clearRect(0, 0, W, H); wl.clearRect(0, 0, WS, WS); };
  S.qa("[data-um]").forEach((b) => b.onclick = () => { mode = b.dataset.um; S.qa("[data-um]").forEach((x) => x.classList.toggle("on", x === b)); reset(); hist = []; ih.length = 0; ui(); draw(); });
  S.q('[data-act="undo"]').onclick = () => { if (["escher", "warhol", "kaleydo"].includes(mode)) { const im = ih.pop(), c = layerOf(); if (im && c) { c.getContext("2d").putImageData(im, 0, 0); state.wimg = []; draw(); } return; } if (mode === "molnar") return; const s2 = hist.pop(); if (s2) { const keep = { ...state }; state = JSON.parse(s2); ["ks", "kc", "mt", "mc", "sc", "ds", "dw"].forEach((k) => { if (keep[k] !== undefined) state[k] = keep[k]; }); draw(); } };
  S.q('[data-act="clear"]').onclick = () => { snap(); reset(); ui(); draw(); };
  reset(); ui(); draw();
  wireSave(S, mount, () => { const c = document.createElement("canvas"); c.width = W; c.height = H; draw(c.getContext("2d"), performance.now()); return c; }, "usta");
}

export const LAB_FN = { senlik, usta, tasarim, renk, piksel, animasyon, storyboard, karakter, foto, kinetik, oyunkart };
