// Karagöz Gölge Tiyatrosu: tasvir (deriden kukla) tasarla, perdeye koy, diyalog yaz, oynat.
// Karagöz, 2009'da UNESCO İnsanlığın Somut Olmayan Kültürel Mirası listesine girdi.
import { kazan, cuzdan, bilgiZamanla } from "./ekonomi.js";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toast = (m) => window.toast && window.toast(m);

const RENK = [["#c8302e", "Kızıl"], ["#2f8a4a", "Yeşil"], ["#1d3f8f", "Mavi"], ["#e5b42c", "Sarı"], ["#7a4ea3", "Mor"], ["#d9773a", "Turuncu"], ["#13b5a8", "Turkuaz"], ["#6b3e1f", "Kahve"]];
const SAPKA = { kavuk: "Kavuk", fes: "Fes", sarik: "Sarık", tac: "Taç", basortu: "Başörtüsü", yok: "Başı açık" };
const SAKAL = { sivri: "Sivri sakal", kisa: "Kısa sakal", yok: "Sakalsız" };
const BURUN = { uzun: "Uzun burun", kemer: "Kemerli", kucuk: "Küçük" };
export const HAZIR = [
  { ad: "Karagöz", sapka: "kavuk", sakal: "kisa", burun: "kucuk", govde: "#c8302e", ikinci: "#e5b42c", boy: 1, goz: "yuvarlak" },
  { ad: "Hacivat", sapka: "sarik", sakal: "sivri", burun: "uzun", govde: "#2f8a4a", ikinci: "#7a4ea3", boy: 1, goz: "badem" },
];
// Tasviri çiz (yarı saydam renkli deri etkisi: ışık arkadan vurur)
export function tasvirCiz(x, t, cx, cy, s = 1, ag = 0) {
  x.save(); x.translate(cx, cy); x.rotate(ag); x.scale(s * (t.yon || 1), s); x.globalAlpha = 0.88; x.lineJoin = "round";
  const k = "#2b1a0e", deri = "rgba(214,160,92,.9)"; x.strokeStyle = k; x.lineWidth = 3;
  // gövde (kaftan)
  x.fillStyle = t.govde; x.beginPath(); x.moveTo(-26, -10); x.quadraticCurveTo(-40, 60, -34, 118); x.lineTo(34, 118); x.quadraticCurveTo(40, 60, 26, -10); x.closePath(); x.fill(); x.stroke();
  // desen delikleri (tasvirlerde ışık geçen oymalar)
  x.fillStyle = t.ikinci; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(-12 + (i % 2) * 24, 14 + i * 20, 6, 0, 6.283); x.fill(); x.stroke(); }
  x.fillStyle = "rgba(255,240,200,.6)"; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(0, 20 + i * 16, 2.5, 0, 6.283); x.fill(); }
  // kol (çubukla oynar)
  x.fillStyle = t.ikinci; x.beginPath(); x.ellipse(30, 30, 9, 30, -0.5, 0, 6.283); x.fill(); x.stroke(); x.fillStyle = deri; x.beginPath(); x.arc(44, 56, 7, 0, 6.283); x.fill(); x.stroke();
  // bacaklar
  x.fillStyle = t.ikinci; x.fillRect(-20, 116, 14, 26); x.strokeRect(-20, 116, 14, 26); x.fillRect(6, 116, 14, 26); x.strokeRect(6, 116, 14, 26);
  x.fillStyle = k; x.beginPath(); x.ellipse(-12, 144, 12, 5, 0, 0, 6.283); x.ellipse(16, 144, 12, 5, 0, 0, 6.283); x.fill();
  // baş (profil: tasvirler yandan görünür)
  x.fillStyle = deri; x.beginPath(); x.ellipse(4, -34, 22, 25, 0, 0, 6.283); x.fill(); x.stroke();
  x.beginPath(); if (t.burun === "uzun") { x.moveTo(24, -40); x.lineTo(44, -28); x.lineTo(24, -24); } else if (t.burun === "kemer") { x.moveTo(24, -42); x.quadraticCurveTo(40, -36, 26, -24); } else { x.moveTo(25, -36); x.lineTo(32, -30); x.lineTo(25, -27); } x.fill(); x.stroke();
  x.fillStyle = k; x.beginPath(); t.goz === "badem" ? x.ellipse(14, -40, 5, 2.5, 0, 0, 6.283) : x.arc(14, -40, 4.5, 0, 6.283); x.fill();
  x.beginPath(); x.moveTo(8, -48); x.quadraticCurveTo(15, -53, 22, -48); x.stroke();
  if (t.sakal === "sivri") { x.fillStyle = k; x.beginPath(); x.moveTo(0, -18); x.quadraticCurveTo(14, -10, 22, 4); x.quadraticCurveTo(18, -12, 22, -20); x.fill(); }
  if (t.sakal === "kisa") { x.fillStyle = k; x.beginPath(); x.ellipse(12, -14, 14, 7, 0.2, 0, 6.283); x.fill(); }
  // başlık
  x.fillStyle = t.sapka === "fes" ? "#b3261e" : t.sapka === "tac" ? "#e5b42c" : t.sapka === "basortu" ? t.ikinci : "#f4ecd8";
  x.beginPath();
  if (t.sapka === "kavuk") { x.ellipse(2, -62, 26, 14, 0, 0, 6.283); x.fill(); x.stroke(); x.fillStyle = t.govde; x.beginPath(); x.ellipse(2, -76, 14, 14, 0, 0, 6.283); x.fill(); x.stroke(); }
  else if (t.sapka === "sarik") { x.ellipse(2, -64, 26, 18, 0, 0, 6.283); x.fill(); x.stroke(); for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(-22, -64 + i * 6); x.quadraticCurveTo(2, -54 + i * 6, 26, -64 + i * 6); x.stroke(); } }
  else if (t.sapka === "fes") { x.moveTo(-14, -56); x.lineTo(-10, -84); x.lineTo(16, -84); x.lineTo(20, -56); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(16, -84); x.quadraticCurveTo(28, -76, 24, -60); x.strokeStyle = k; x.stroke(); }
  else if (t.sapka === "tac") { x.moveTo(-18, -56); x.lineTo(-18, -80); x.lineTo(-8, -68); x.lineTo(2, -86); x.lineTo(12, -68); x.lineTo(22, -80); x.lineTo(22, -56); x.closePath(); x.fill(); x.stroke(); }
  else if (t.sapka === "basortu") { x.moveTo(-22, -30); x.quadraticCurveTo(-26, -72, 4, -64); x.quadraticCurveTo(30, -66, 26, -44); x.lineTo(22, -48); x.quadraticCurveTo(4, -58, -12, -40); x.quadraticCurveTo(-14, -10, -26, 0); x.closePath(); x.fill(); x.stroke(); }
  x.restore();
}

export function karagoz(el, kaydet, data) {
  let D = { tasvirler: [], oyunlar: 0, ...(data || {}) };
  if (!D.tasvirler.length) D.tasvirler = HAZIR.map((t) => ({ ...t }));
  let duzen = null, sahne = null;
  const kaydetD = () => kaydet({ tasvirler: D.tasvirler.slice(0, 6), oyunlar: D.oyunlar, oyun: D.oyun || null });

  function ana() {
    el.innerHTML = `<div class="kg"><div class="kf-tabela"><span>🎭 <b>Karagöz Gölge Tiyatrosu</b></span>${cuzdan()}</div><div class="kf-giris">
      <p>Karagöz, ışıkla perdeye yansıtılan renkli deri kuklalarla (<b>tasvir</b>) oynanan geleneksel bir gölge oyunudur. Oyunu perdenin arkasından tek bir usta, yani <b>hayalî</b> oynatır. Karagöz, 2009'da UNESCO Somut Olmayan Kültürel Miras listesine girdi.</p>
      <h3>🎨 Tasvirlerim</h3><div class="kg-tas">${D.tasvirler.map((t, i) => `<button data-t="${i}"><canvas width="120" height="170" data-tc="${i}"></canvas><b>${esc(t.ad)}</b></button>`).join("")}${D.tasvirler.length < 6 ? `<button data-c="yeni" class="kg-yeni">➕<b>Yeni tasvir</b></button>` : ""}</div>
      <div class="row" style="margin-top:12px"><button class="btn big" data-c="sahne">🎬 Oyun yaz ve oynat</button></div>
      <p class="small">Her yeni oyun (en az 4 replik) 🪙 15 akçe. Toplam ${D.oyunlar} oyun sahneledin.</p></div></div>`;
    el.querySelectorAll("[data-tc]").forEach((c) => tasvirCiz(c.getContext("2d"), D.tasvirler[+c.dataset.tc], 60, 70, 0.62));
    el.querySelectorAll("[data-t]").forEach((b) => b.onclick = () => { duzen = +b.dataset.t; tasarla(); });
    const y = el.querySelector('[data-c="yeni"]'); if (y) y.onclick = () => { D.tasvirler.push({ ad: "Yeni karakter", sapka: "fes", sakal: "yok", burun: "kemer", govde: "#1d3f8f", ikinci: "#e5b42c", goz: "yuvarlak" }); duzen = D.tasvirler.length - 1; tasarla(); };
    el.querySelector('[data-c="sahne"]').onclick = sahneAc;
  }
  function tasarla() {
    const t = D.tasvirler[duzen]; const sec = (k, O) => `<div class="dk-ch">${Object.entries(O).map(([v, a]) => `<button data-o="${k}" data-v="${v}" class="${t[k] === v ? "on" : ""}">${a}</button>`).join("")}</div>`;
    el.innerHTML = `<div class="kg"><div class="kf-tabela"><span>🎨 Tasvir atölyesi</span>${cuzdan()}</div><div class="kf-giris"><div class="ks-2"><div class="kg-perde sm"><canvas width="300" height="380" class="kg-cv"></canvas></div><div>
      <label>Karakterin adı</label><input data-ad maxlength="20" value="${esc(t.ad)}">
      <label>Başlık</label>${sec("sapka", SAPKA)}<label>Sakal</label>${sec("sakal", SAKAL)}<label>Burun</label>${sec("burun", BURUN)}<label>Göz</label>${sec("goz", { yuvarlak: "Yuvarlak", badem: "Badem" })}
      <label>Kaftan rengi</label><div class="ks-renk">${RENK.map(([c, a]) => `<button data-o="govde" data-v="${c}" title="${a}" class="${t.govde === c ? "on" : ""}" style="background:${c}"></button>`).join("")}</div>
      <label>Süs rengi</label><div class="ks-renk">${RENK.map(([c, a]) => `<button data-o="ikinci" data-v="${c}" title="${a}" class="${t.ikinci === c ? "on" : ""}" style="background:${c}"></button>`).join("")}</div>
      <div class="row" style="margin-top:12px"><button class="btn" data-c="tamam">✔ Kaydet</button>${duzen > 1 ? `<button class="lnk" data-c="sil">Sil</button>` : ""}</div>
      <p class="small">💡 Gerçek tasvirler deve ya da manda derisinden yapılır, inceltilip boyanır; ışık geçince renkler perdede parlar.</p></div></div></div></div>`;
    const cz = () => { const c = el.querySelector(".kg-cv"), x = c.getContext("2d"); x.clearRect(0, 0, 300, 380); tasvirCiz(x, t, 150, 190, 1.25); };
    cz();
    el.querySelectorAll("[data-o]").forEach((b) => b.onclick = () => { t[b.dataset.o] = b.dataset.v; el.querySelectorAll(`[data-o="${b.dataset.o}"]`).forEach((x) => x.classList.toggle("on", x === b)); cz(); });
    el.querySelector("[data-ad]").oninput = (e) => { t.ad = e.target.value || "Adsız"; };
    el.querySelector('[data-c="tamam"]').onclick = () => { kaydetD(); ana(); };
    const s = el.querySelector('[data-c="sil"]'); if (s) s.onclick = () => { D.tasvirler.splice(duzen, 1); kaydetD(); ana(); };
  }
  function sahneAc() {
    sahne = D.oyun ? JSON.parse(JSON.stringify(D.oyun)) : { ad: "Karagöz ile Hacivat Çarşıda", kisi: [0, 1], replik: [{ k: 1, m: "Yâr bana bir eğlence! Karagözüm, nerelerdesin?" }, { k: 0, m: "Buradayım Hacivat, çarşıdan geliyorum!" }] };
    sahneCiz();
  }
  function sahneCiz() {
    const T = D.tasvirler; sahne.kisi = sahne.kisi.filter((i) => T[i]); if (!sahne.kisi.length) sahne.kisi = [0];
    el.innerHTML = `<div class="kg"><div class="kf-tabela"><span>🎬 Sahne: <input data-sad value="${esc(sahne.ad)}" maxlength="40" class="kg-sad"></span>${cuzdan()}</div><div class="kf-giris">
      <div class="kg-perde"><canvas width="760" height="380" class="kg-cv2"></canvas></div>
      <div class="ks-2" style="margin-top:10px"><div><label>Perdedeki karakterler (en çok 3)</label><div class="dk-ch">${T.map((t, i) => `<button data-k="${i}" class="${sahne.kisi.includes(i) ? "on" : ""}">${esc(t.ad)}</button>`).join("")}</div></div>
      <div><label>Replikler (konuşmalar) <span class="small muted">${sahne.replik.length}/12 · en az 4</span></label><div class="kg-rep">${sahne.replik.map((r, i) => `<div class="kg-r"><select data-rk="${i}">${sahne.kisi.map((k) => `<option value="${k}" ${r.k === k ? "selected" : ""}>${esc(T[k].ad)}</option>`).join("")}</select><input data-rm="${i}" value="${esc(r.m)}" maxlength="120" placeholder="Ne diyor?"><button class="lnk" data-rs="${i}">✖</button></div>`).join("")}</div>
      ${sahne.replik.length < 12 ? `<button class="btn2 sm" data-c="ekle">+ Replik ekle</button>` : ""}</div></div>
      <div class="row" style="margin-top:12px"><button class="btn big" data-c="oynat">▶️ Oynat</button><button class="btn2" data-c="geri">← Tasvirlerim</button></div>
      <p class="small">💡 Geleneksel Karagöz oyunu <b>mukaddime</b> (giriş), <b>muhavere</b> (Karagöz ile Hacivat'ın atışması), <b>fasıl</b> (asıl hikâye) ve <b>bitiş</b> bölümlerinden oluşur. Hacivat süslü, bilgiç konuşur; Karagöz halktan, açık sözlüdür.</p></div></div>`;
    perde(-1);
    el.querySelector("[data-sad]").oninput = (e) => { sahne.ad = e.target.value; };
    el.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => { const i = +b.dataset.k; if (sahne.kisi.includes(i)) { if (sahne.kisi.length > 1) sahne.kisi = sahne.kisi.filter((x) => x !== i); } else if (sahne.kisi.length < 3) sahne.kisi.push(i); else toast("Perdede en çok 3 karakter olur."); sahne.replik.forEach((r) => { if (!sahne.kisi.includes(r.k)) r.k = sahne.kisi[0]; }); sahneCiz(); });
    el.querySelectorAll("[data-rk]").forEach((s) => s.onchange = () => { sahne.replik[+s.dataset.rk].k = +s.value; });
    el.querySelectorAll("[data-rm]").forEach((s) => s.oninput = () => { sahne.replik[+s.dataset.rm].m = s.value; });
    el.querySelectorAll("[data-rs]").forEach((s) => s.onclick = () => { sahne.replik.splice(+s.dataset.rs, 1); sahneCiz(); });
    const e = el.querySelector('[data-c="ekle"]'); if (e) e.onclick = () => { const son = sahne.replik[sahne.replik.length - 1]; const k = sahne.kisi.find((x) => x !== son?.k) ?? sahne.kisi[0]; sahne.replik.push({ k, m: "" }); sahneCiz(); el.querySelector(`[data-rm="${sahne.replik.length - 1}"]`)?.focus(); };
    el.querySelector('[data-c="geri"]').onclick = () => { D.oyun = sahne; kaydetD(); ana(); };
    el.querySelector('[data-c="oynat"]').onclick = oynat;
  }
  function perde(konusan, t = 0, balon) {
    const c = el.querySelector(".kg-cv2"); if (!c) return; const x = c.getContext("2d"), W = 760, Hh = 380;
    const g = x.createRadialGradient(W / 2, Hh / 2, 40, W / 2, Hh / 2, 460); g.addColorStop(0, "#fff6dc"); g.addColorStop(1, "#d9b77a"); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
    // göstermelik (perdenin başında konan süs) — sade bir ağaç ve ev
    x.globalAlpha = 0.35; x.fillStyle = "#4a2c1d"; x.fillRect(40, 220, 14, 120); x.beginPath(); x.arc(47, 200, 40, 0, 6.283); x.fill(); x.fillRect(640, 240, 90, 100); x.beginPath(); x.moveTo(630, 240); x.lineTo(685, 195); x.lineTo(740, 240); x.fill(); x.globalAlpha = 1;
    const n = sahne.kisi.length; sahne.kisi.forEach((k, i) => { const cx = W / (n + 1) * (i + 1); const z = konusan === k ? Math.sin(t * 12) * 0.08 : 0; const bob = konusan === k ? Math.abs(Math.sin(t * 8)) * -10 : 0; tasvirCiz(x, { ...D.tasvirler[k], yon: i < n / 2 ? 1 : -1 }, cx, 175 + bob, 1.05, z); });
    if (balon && konusan >= 0) { const i = sahne.kisi.indexOf(konusan); const cx = W / (n + 1) * (i + 1); x.font = "600 18px Georgia"; const L = sarmala(x, balon, 300); const bw = Math.max(...L.map((l) => x.measureText(l).width)) + 24, bh = L.length * 24 + 16; const bx = Math.max(8, Math.min(W - bw - 8, cx - bw / 2)), by = 14;
      x.fillStyle = "rgba(255,255,255,.95)"; x.strokeStyle = "#2b1a0e"; x.lineWidth = 2; x.beginPath(); x.roundRect(bx, by, bw, bh, 12); x.fill(); x.stroke(); x.fillStyle = "#2b1a0e"; L.forEach((l, j) => x.fillText(l, bx + 12, by + 28 + j * 24)); }
    x.strokeStyle = "#6b3e1f"; x.lineWidth = 18; x.strokeRect(0, 0, W, Hh);
  }
  const sarmala = (x, s, w) => { const out = []; let l = ""; for (const k of s.split(" ")) { if (x.measureText(l + " " + k).width > w && l) { out.push(l); l = k; } else l = l ? l + " " + k : k; } if (l) out.push(l); return out; };
  function oynat() {
    const R = sahne.replik.filter((r) => r.m.trim()); if (R.length < 1) return toast("Önce birkaç replik yaz!");
    const btn = el.querySelector('[data-c="oynat"]'); btn.disabled = true; let i = 0, t0 = performance.now();
    function f(now) { if (!el.isConnected) return; const r = R[i]; const sure = 1500 + r.m.length * 55; const t = (now - t0) / 1000; perde(r.k, t, r.m); if (now - t0 > sure) { i++; t0 = now; if (i >= R.length) return bitti(R); } requestAnimationFrame(f); }
    requestAnimationFrame(f);
  }
  function bitti(R) {
    perde(-1); const btn = el.querySelector('[data-c="oynat"]'); if (btn) btn.disabled = false; D.oyun = sahne;
    const imza = R.map((r) => r.m).join("|"); const yeni = R.length >= 4 && D.sonImza !== imza;
    if (yeni) { D.oyunlar++; D.sonImza = imza; kazan(15, "oyun"); window.confetti && window.confetti(); toast("👏 Seyirciler alkışlıyor! Perde kapandı."); } else if (R.length < 4) toast("Perde kapandı. En az 4 replikle yeni bir oyun yazarsan akçe kazanırsın!"); else toast("Perde kapandı. Repliklerini değiştirip yeni bir oyun yaz, akçe kazan!");
    kaydet({ tasvirler: D.tasvirler.slice(0, 6), oyunlar: D.oyunlar, oyun: D.oyun, sonImza: D.sonImza });
  }
  ana();
}
