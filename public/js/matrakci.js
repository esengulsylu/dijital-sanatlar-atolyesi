// Matrakçı Harita Ustası: Matrakçı Nasuh gibi kuşbakışı, minyatür üslubunda şehir haritası çiz.
// Matrakçı Nasuh (16. yüzyıl) "Beyân-ı Menâzil" eserinde Kanuni'nin Irak seferindeki şehirleri minyatürle resmetti.
import { kazan, cuzdan } from "./ekonomi.js";
const toast = (m) => window.toast && window.toast(m);
const W = 760, H = 500;
const OBJ = { cami: "🕌 Cami", ev: "🏠 Ev", han: "🏨 Han", hamam: "♨️ Hamam", kopru: "🌉 Köprü", servi: "🌲 Servi", cinar: "🌳 Çınar", cadir: "⛺ Çadır", gemi: "⛵ Gemi", burc: "🏰 Burç" };
const CIZGI = { nehir: "🌊 Nehir / deniz", yol: "🟫 Yol", sur: "🧱 Sur" };
const GOREV = [
  { ad: "Nehir kenarında şehir", ist: [["nehir", 1, "Bir nehir çiz"], ["kopru", 1, "Nehrin üstüne köprü"], ["ev", 3, "En az 3 ev"], ["servi", 2, "En az 2 servi"]] },
  { ad: "Surlu kale şehri", ist: [["sur", 1, "Şehri surla çevir"], ["burc", 2, "En az 2 burç"], ["cami", 1, "Bir cami"], ["ev", 4, "En az 4 ev"]] },
  { ad: "Kervan yolu", ist: [["yol", 1, "Bir yol çiz"], ["han", 1, "Yol üstünde bir han"], ["cadir", 3, "En az 3 çadır"], ["cinar", 2, "En az 2 çınar"]] },
  { ad: "Liman şehri", ist: [["nehir", 1, "Deniz kıyısı çiz"], ["gemi", 2, "En az 2 gemi"], ["cami", 1, "Bir cami"], ["hamam", 1, "Bir hamam"], ["ev", 3, "En az 3 ev"]] },
  { ad: "Kendi şehrim (serbest)", ist: [["toplam", 12, "En az 12 yapı ya da ağaç"], ["cesit", 5, "En az 5 farklı çeşit"]] },
];
function damga(x, k, cx, cy) {
  x.save(); x.translate(cx, cy); x.lineWidth = 1.5; x.strokeStyle = "#3b2412";
  const kubbe = (r, y, c = "#7a8fa6") => { x.fillStyle = c; x.beginPath(); x.arc(0, y, r, Math.PI, 0); x.fill(); x.stroke(); x.fillStyle = "#e5b42c"; x.fillRect(-1, y - r - 6, 2, 6); };
  if (k === "cami") { x.fillStyle = "#efe1c0"; x.fillRect(-20, -10, 40, 22); x.strokeRect(-20, -10, 40, 22); kubbe(14, -10); x.fillStyle = "#efe1c0"; x.fillRect(24, -34, 5, 46); x.strokeRect(24, -34, 5, 46); x.fillStyle = "#7a8fa6"; x.beginPath(); x.moveTo(23, -34); x.lineTo(26.5, -46); x.lineTo(30, -34); x.fill(); x.stroke(); x.fillStyle = "#3b2412"; x.fillRect(-4, 2, 8, 10); }
  else if (k === "ev") { x.fillStyle = "#f4e6c8"; x.fillRect(-11, -6, 22, 16); x.strokeRect(-11, -6, 22, 16); x.fillStyle = "#b5482f"; x.beginPath(); x.moveTo(-14, -6); x.lineTo(0, -18); x.lineTo(14, -6); x.closePath(); x.fill(); x.stroke(); x.fillStyle = "#3b2412"; x.fillRect(-3, 2, 6, 8); }
  else if (k === "han") { x.fillStyle = "#e6c99a"; x.fillRect(-22, -14, 44, 28); x.strokeRect(-22, -14, 44, 28); x.fillStyle = "#c9a56d"; x.fillRect(-14, -7, 28, 14); x.strokeRect(-14, -7, 28, 14); for (let i = -18; i <= 14; i += 8) { x.beginPath(); x.arc(i + 2, -14, 3, Math.PI, 0); x.stroke(); } x.fillStyle = "#3b2412"; x.fillRect(-4, 6, 8, 8); }
  else if (k === "hamam") { x.fillStyle = "#efe1c0"; x.fillRect(-16, -4, 32, 14); x.strokeRect(-16, -4, 32, 14); kubbe(8, -4, "#a8b8c8"); x.save(); x.translate(-11, 0); kubbe(4, -4, "#a8b8c8"); x.restore(); x.save(); x.translate(11, 0); kubbe(4, -4, "#a8b8c8"); x.restore(); }
  else if (k === "kopru") { x.fillStyle = "#d6c3a0"; x.beginPath(); x.moveTo(-30, 4); x.quadraticCurveTo(0, -14, 30, 4); x.lineTo(30, 10); x.quadraticCurveTo(0, -6, -30, 10); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.arc(0, 10, 8, Math.PI, 0); x.stroke(); }
  else if (k === "servi") { x.fillStyle = "#2f5e3a"; x.beginPath(); x.ellipse(0, -10, 5, 18, 0, 0, 6.283); x.fill(); x.stroke(); x.fillStyle = "#6b3e1f"; x.fillRect(-1, 7, 2, 5); }
  else if (k === "cinar") { x.fillStyle = "#4f8a3c"; x.beginPath(); x.arc(-6, -8, 9, 0, 6.283); x.arc(6, -8, 9, 0, 6.283); x.arc(0, -16, 10, 0, 6.283); x.fill(); x.stroke(); x.fillStyle = "#6b3e1f"; x.fillRect(-2, -2, 4, 12); }
  else if (k === "cadir") { x.fillStyle = "#c8302e"; x.beginPath(); x.moveTo(-14, 8); x.lineTo(0, -14); x.lineTo(14, 8); x.closePath(); x.fill(); x.stroke(); x.fillStyle = "#f4e6c8"; x.beginPath(); x.moveTo(-4, 8); x.lineTo(0, -4); x.lineTo(4, 8); x.fill(); }
  else if (k === "gemi") { x.fillStyle = "#6b3e1f"; x.beginPath(); x.moveTo(-20, 0); x.lineTo(20, 0); x.lineTo(14, 9); x.lineTo(-14, 9); x.closePath(); x.fill(); x.stroke(); x.fillRect(-1, -24, 2, 24); x.fillStyle = "#f4ecd8"; x.beginPath(); x.moveTo(1, -22); x.lineTo(16, -6); x.lineTo(1, -4); x.closePath(); x.fill(); x.stroke(); x.fillStyle = "#c8302e"; x.fillRect(1, -26, 7, 4); }
  else if (k === "burc") { x.fillStyle = "#cdb48a"; x.fillRect(-10, -16, 20, 26); x.strokeRect(-10, -16, 20, 26); for (let i = -10; i < 10; i += 6) { x.fillRect(i, -21, 4, 5); x.strokeRect(i, -21, 4, 5); } x.fillStyle = "#3b2412"; x.fillRect(-2, -8, 4, 6); }
  x.restore();
}
export function matrakci(el, kaydet, data) {
  let D = { biten: [], ...(data || {}) };
  let g = 0, obj = [], cz = [], arac = "ev", ciz = null, hist = [];
  function giris() {
    el.innerHTML = `<div class="mt"><div class="kf-tabela"><span>🗺️ <b>Matrakçı Harita Ustası</b></span>${cuzdan()}</div><div class="kf-giris">
      <p><b>Matrakçı Nasuh</b> 16. yüzyılda yaşamış bir Osmanlı bilgini, ressamı ve tarihçisidir. Sefer yolundaki şehirleri <b>kuşbakışı</b> ve <b>minyatür</b> üslubuyla resmetti. Minyatürde derinlik (perspektif) yoktur: yapılar yan yana, düz ve renkli çizilir. Sen de bir şehir haritası çiz!</p>
      <div class="crs-list">${GOREV.map((x, i) => `<button class="crs-o ${D.biten.includes(i) ? "ok" : ""}" data-g="${i}"><span class="crs-k">🗺️ ${i + 1}. ${x.ad}</span><span>${x.ist.length} şart</span>${D.biten.includes(i) ? "<em>✔ Tamamlandı</em>" : ""}</button>`).join("")}</div></div></div>`;
    el.querySelectorAll("[data-g]").forEach((b) => b.onclick = () => { g = +b.dataset.g; obj = []; cz = []; hist = []; masa(); });
  }
  const say = (k) => k === "toplam" ? obj.length : k === "cesit" ? new Set(obj.map((o) => o.k)).size : CIZGI[k] ? cz.filter((c) => c.t === k && c.p.length > 6).length : obj.filter((o) => o.k === k).length;
  function masa() {
    const G = GOREV[g];
    el.innerHTML = `<div class="mt"><div class="kf-tabela"><span>🗺️ ${G.ad}</span>${cuzdan()}</div><div class="kf-giris"><div class="ks-2"><div><canvas class="mt-cv" width="${W}" height="${H}"></canvas></div>
      <div><label>Çizgiler (sürükle)</label><div class="dk-ch">${Object.entries(CIZGI).map(([k, a]) => `<button data-a="${k}" class="${arac === k ? "on" : ""}">${a}</button>`).join("")}</div>
      <label>Yapılar ve ağaçlar (tıkla, yerleştir)</label><div class="dk-ch">${Object.entries(OBJ).map(([k, a]) => `<button data-a="${k}" class="${arac === k ? "on" : ""}">${a}</button>`).join("")}</div>
      <div class="row" style="margin:8px 0"><button class="btn2 sm" data-c="geri">↶ Geri al</button><button class="btn2 sm" data-c="temiz">Temizle</button></div>
      <h3>📜 Görev</h3><ul class="crs-ist mt-ist"></ul>
      <div class="row"><button class="btn big" data-c="bitir">✅ Haritayı bitir</button><button class="lnk" data-c="liste">← Görevler</button></div>
      <p class="small">💡 Önce nehir, yol ve surları çiz; sonra yapıları yerleştir. Minyatürde önemli yapılar (cami, han) biraz daha büyük ve ortada olur.</p></div></div></div></div>`;
    const cv = el.querySelector(".mt-cv"), x = cv.getContext("2d");
    const yenile = () => { cizHarita(x); el.querySelector(".mt-ist").innerHTML = G.ist.map(([k, n, t]) => `<li class="${say(k) >= n ? "ok" : ""}">${say(k) >= n ? "✅" : "⬜"} ${t} <small>(${Math.min(say(k), n)}/${n})</small></li>`).join(""); };
    yenile();
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * W / r.width), Math.round((e.clientY - r.top) * H / r.height)]; };
    cv.style.touchAction = "none";
    cv.onpointerdown = (e) => { const p = pos(e); if (CIZGI[arac]) { cv.setPointerCapture(e.pointerId); ciz = { t: arac, p: [...p] }; cz.push(ciz); hist.push("c"); } else { const o = { k: arac, x: p[0], y: p[1] }; obj.push(o); hist.push(o); yenile(); } };
    cv.onpointermove = (e) => { if (!ciz) return; const [a, b] = pos(e), P = ciz.p; if (Math.hypot(a - P[P.length - 2], b - P[P.length - 1]) > 6) { P.push(a, b); cizHarita(x); } };
    cv.onpointerup = () => { if (ciz) { ciz = null; yenile(); } };
    el.querySelectorAll("[data-a]").forEach((b) => b.onclick = () => { arac = b.dataset.a; el.querySelectorAll("[data-a]").forEach((z) => z.classList.toggle("on", z === b)); });
    const q = (s) => el.querySelector(`[data-c="${s}"]`);
    q("geri").onclick = () => { const h = hist.pop(); if (h === "c") cz.pop(); else if (h) obj = obj.filter((o) => o !== h); yenile(); };
    q("temiz").onclick = () => { obj = []; cz = []; hist = []; yenile(); };
    q("liste").onclick = giris;
    q("bitir").onclick = () => bitir(cv);
  }
  function cizHarita(x) {
    x.fillStyle = "#f1e3c2"; x.fillRect(0, 0, W, H); let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; x.fillStyle = "rgba(160,120,60,.08)"; for (let i = 0; i < 400; i++) x.fillRect(r() * W, r() * H, 2 + r() * 4, 1);
    x.lineCap = x.lineJoin = "round";
    for (const c of cz) { const P = c.p; const yol = () => { x.beginPath(); for (let i = 0; i < P.length; i += 2) i ? x.lineTo(P[i], P[i + 1]) : x.moveTo(P[i], P[i + 1]); };
      if (c.t === "nehir") { yol(); x.strokeStyle = "#2f6fa8"; x.lineWidth = 34; x.stroke(); yol(); x.strokeStyle = "#5fa3d6"; x.lineWidth = 26; x.stroke(); x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 1.5; for (let i = 0; i < P.length - 2; i += 6) { x.beginPath(); x.moveTo(P[i] - 5, P[i + 1]); x.quadraticCurveTo(P[i], P[i + 1] - 4, P[i] + 5, P[i + 1]); x.stroke(); } }
      if (c.t === "yol") { yol(); x.strokeStyle = "#b8935a"; x.lineWidth = 14; x.stroke(); yol(); x.setLineDash([4, 8]); x.strokeStyle = "#8a6a3a"; x.lineWidth = 2; x.stroke(); x.setLineDash([]); }
      if (c.t === "sur") { yol(); x.strokeStyle = "#a88b5e"; x.lineWidth = 10; x.stroke(); x.strokeStyle = "#3b2412"; x.lineWidth = 1.5; x.stroke(); for (let i = 0; i < P.length - 2; i += 2) { const dx = P[i + 2] - P[i], dy = P[i + 3] - P[i + 1], L = Math.hypot(dx, dy); for (let t = 0; t < L; t += 9) { x.fillStyle = "#a88b5e"; x.fillRect(P[i] + dx * t / L - 2, P[i + 1] + dy * t / L - 9, 4, 4); } } } }
    for (const o of [...obj].sort((a, b) => a.y - b.y)) damga(x, o.k, o.x, o.y);
    x.strokeStyle = "#7a4a24"; x.lineWidth = 10; x.strokeRect(5, 5, W - 10, H - 10); x.strokeStyle = "#e5b42c"; x.lineWidth = 2; x.strokeRect(14, 14, W - 28, H - 28);
  }
  async function bitir(cv) {
    const G = GOREV[g], ok = G.ist.every(([k, n]) => say(k) >= n); if (!ok) return toast("Görevdeki şartların hepsini tamamla!");
    const ilk = !D.biten.includes(g); const para = kazan(ilk ? 18 : 4, "dukkan", true); if (ilk) { D.biten = [...D.biten, g]; kaydet({ biten: D.biten }); }
    window.confetti && window.confetti();
    const d = document.createElement("div"); d.className = "modal-bg";
    d.innerHTML = `<div class="modal crs-odul"><div class="crs-big">🗺️</div><h2>Haritan hazır!</h2><p>Matrakçı Nasuh bile beğenirdi! 🪙 +${para} akçe</p><div class="row" style="justify-content:flex-end">${window.DSA_ESER ? `<button class="btn2" data-c="gal">🖼️ Öğretmenime gönder</button>` : ""}<button class="btn2" data-c="ind">⬇️ İndir</button><button class="btn" data-c="ok">Görevlere dön</button></div></div>`;
    document.body.appendChild(d);
    d.querySelector('[data-c="ok"]').onclick = () => { d.remove(); giris(); };
    d.querySelector('[data-c="ind"]').onclick = () => { const a = document.createElement("a"); a.href = cv.toDataURL("image/png"); a.download = "matrakci-haritam.png"; a.click(); };
    const gb = d.querySelector('[data-c="gal"]'); if (gb) gb.onclick = async () => { gb.disabled = true; gb.textContent = "Gönderiliyor…"; try { await window.DSA_ESER.kaydet(cv, { ad: G.ad + " haritam", not: "Matrakçı üslubunda şehir haritası", atolye: "Matrakçı Harita" }); gb.textContent = "Gönderildi ✓"; } catch (e) { toast(e.message); gb.disabled = false; } };
  }
  giris();
}
