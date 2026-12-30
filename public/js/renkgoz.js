// Renk Gözlüğü Laboratuvarı: tasarımı renk körlüğü gözlükleriyle gör, herkes okuyabilsin diye düzelt.
// Benzetim: Machado, Oliveira ve Fernandes (2009) renk görme eksikliği modeli (tam şiddet), doğrusal RGB'de.
import { kazan, cuzdan } from "./ekonomi.js";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toast = (m) => window.toast && window.toast(m);
const M = {
  normal: null,
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
const GOZ = { normal: "👓 Normal", protan: "🔴 Kırmızıyı göremeyen (protanopi)", deutan: "🟢 Yeşili göremeyen (döteranopi)", tritan: "🔵 Maviyi göremeyen (tritanopi)" };
const PAL = { kirmizi: "#d7261e", yesil: "#2fa84a", mavi: "#1f5fd1", lacivert: "#1d2a5e", sari: "#ffd21a", turuncu: "#ff7a1a", mor: "#8a4ec3", pembe: "#ff5fa2", beyaz: "#ffffff", krem: "#f6efdc", gri: "#9a9a9a", siyah: "#151515", kahve: "#6b3e1f", acikyesil: "#a8e6a1" };
const PAD = { kirmizi: "Kırmızı", yesil: "Yeşil", mavi: "Mavi", lacivert: "Lacivert", sari: "Sarı", turuncu: "Turuncu", mor: "Mor", pembe: "Pembe", beyaz: "Beyaz", krem: "Krem", gri: "Gri", siyah: "Siyah", kahve: "Kahve", acikyesil: "Açık yeşil" };
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const gam = (v) => { v = Math.max(0, Math.min(1, v)); return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)); };
const hx = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export function sim(rgb, t) { if (!M[t]) return rgb; const l = rgb.map(lin), m = M[t]; return m.map((r) => gam(r[0] * l[0] + r[1] * l[1] + r[2] * l[2])); }
const L = (rgb) => { const c = rgb.map(lin); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
export const kon = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

const SEV = [
  { ad: "Kantin menüsü", tip: "yazi", r: { zemin: "yesil", yazi: "kirmizi" }, metin: ["KANTİN MENÜSÜ", "Tost 25 TL · Ayran 10 TL", "Simit 15 TL · Meyve 12 TL"] },
  { ad: "Okul kat planı", tip: "iki", r: { zemin: "beyaz", a: "yesil", b: "kirmizi", yazi: "siyah" }, metin: ["2. KAT PLANI", "Açık sınıflar", "Kapalı sınıflar"] },
  { ad: "Dikkat levhası", tip: "yazi", r: { zemin: "sari", yazi: "beyaz" }, metin: ["DİKKAT!", "Zemin ıslak", "Kaygan olabilir"] },
  { ad: "Turnuva skor tablosu", tip: "iki", r: { zemin: "krem", a: "mavi", b: "mor", yazi: "siyah" }, metin: ["SINIFLAR ARASI TURNUVA", "Mavi takım", "Mor takım"] },
  { ad: "Kulüp afişi", tip: "yazi", r: { zemin: "kirmizi", yazi: "turuncu" }, metin: ["DİJİTAL SANATLAR", "Kulübümüze katıl!", "Salı 14.20 · BT Sınıfı"] },
  { ad: "Anket grafiği", tip: "iki", r: { zemin: "beyaz", a: "acikyesil", b: "sari", yazi: "siyah" }, metin: ["EN SEVİLEN DERS", "Evet", "Hayır"] },
];

export function renkgoz(el, kaydet, data) {
  let D = { biten: [], ...(data || {}) };
  let s = null, r = null, goz = "normal", simge = false;
  function ana() {
    el.innerHTML = `<div class="rg"><div class="kf-tabela"><span>👓 <b>Renk Gözlüğü Laboratuvarı</b></span>${cuzdan()}</div><div class="kf-giris">
      <p>Bazı insanlar bazı renkleri birbirinden ayıramaz: buna <b>renk görme eksikliği</b> ya da halk arasında <b>renk körlüğü</b> denir. Erkeklerde kadınlardan çok daha sık görülür. Tasarımcılar herkesin okuyabileceği tasarımlar yapar. Bu laboratuvarda özel gözlüklerle tasarımları onların gözünden gör, sonra düzelt!</p>
      <div class="crs-list">${SEV.map((x, i) => `<button class="crs-o ${D.biten.includes(i) ? "ok" : ""}" data-s="${i}"><span class="crs-k">${i + 1}. ${esc(x.ad)}</span><span>${x.tip === "iki" ? "İki renkli işaret" : "Yazı ve zemin"}</span>${D.biten.includes(i) ? "<em>✔ Düzeltildi</em>" : ""}</button>`).join("")}</div>
      <p class="small">💡 Erişilebilir tasarımın iki kuralı: <b>1)</b> Yazı ile zemin arasında güçlü açıklık-koyuluk farkı (kontrast) olsun. <b>2)</b> Bilgiyi <b>sadece renkle</b> verme; simge, desen ya da yazı da ekle.</p></div></div>`;
    el.querySelectorAll("[data-s]").forEach((b) => b.onclick = () => { s = +b.dataset.s; r = { ...SEV[s].r }; goz = "normal"; simge = false; lab(); });
  }
  const testler = () => { const S = SEV[s], g = Object.keys(M); const T = [["Yazı her gözlükle kolay okunuyor (kontrast en az 4,5)", g.every((k) => kon(sim(hx(PAL[r.yazi]), k), sim(hx(PAL[r.zemin]), k)) >= 4.5)]];
    if (S.tip === "iki") { T.push(["İki işaret her gözlükle birbirinden ayrılıyor (ya da simge var)", simge || g.every((k) => kon(sim(hx(PAL[r.a]), k), sim(hx(PAL[r.b]), k)) >= 1.6)]); T.push(["İşaretler zeminde görünüyor", g.every((k) => kon(sim(hx(PAL[r.a]), k), sim(hx(PAL[r.zemin]), k)) >= 1.4 && kon(sim(hx(PAL[r.b]), k), sim(hx(PAL[r.zemin]), k)) >= 1.4)]); }
    return T; };
  function lab() {
    const S = SEV[s], roller = S.tip === "iki" ? [["zemin", "Zemin"], ["yazi", "Yazı"], ["a", S.metin[1]], ["b", S.metin[2]]] : [["zemin", "Zemin"], ["yazi", "Yazı"]];
    el.innerHTML = `<div class="rg"><div class="kf-tabela"><span>👓 ${esc(S.ad)}</span>${cuzdan()}</div><div class="kf-giris"><div class="ks-2"><div>
      <div class="rg-goz">${Object.entries(GOZ).map(([k, a]) => `<button data-g="${k}" class="${goz === k ? "on" : ""}">${a}</button>`).join("")}</div>
      <canvas width="460" height="320" class="rg-cv"></canvas><p class="small">Gözlüğü değiştirerek tasarıma farklı gözlerle bak.</p></div>
      <div><h3>🔧 Düzelt</h3>${roller.map(([k, a]) => `<label>${esc(a)}</label><div class="ks-renk">${Object.keys(PAL).map((c) => `<button data-k="${k}" data-v="${c}" title="${PAD[c]}" class="${r[k] === c ? "on" : ""}" style="background:${PAL[c]};border:1px solid #ccc"></button>`).join("")}</div>`).join("")}
      ${S.tip === "iki" ? `<label class="chk"><input type="checkbox" data-simge ${simge ? "checked" : ""}><span>İşaretlere simge ekle (✔ ve ✖)</span></label>` : ""}
      <h3>🧪 Test</h3><ul class="crs-ist rg-t"></ul><div class="row"><button class="btn big" data-c="bitti">✅ Herkes okuyabiliyor!</button><button class="btn2" data-c="geri">← Tasarımlar</button></div></div></div></div></div>`;
    const yenile = () => { ciz(); el.querySelector(".rg-t").innerHTML = testler().map(([t, o]) => `<li class="${o ? "ok" : ""}">${o ? "✅" : "⬜"} ${t}</li>`).join(""); };
    yenile();
    el.querySelectorAll("[data-g]").forEach((b) => b.onclick = () => { goz = b.dataset.g; el.querySelectorAll("[data-g]").forEach((z) => z.classList.toggle("on", z === b)); ciz(); });
    el.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => { r[b.dataset.k] = b.dataset.v; el.querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach((z) => z.classList.toggle("on", z === b)); yenile(); });
    const sg = el.querySelector("[data-simge]"); if (sg) sg.onchange = () => { simge = sg.checked; yenile(); };
    el.querySelector('[data-c="geri"]').onclick = ana;
    el.querySelector('[data-c="bitti"]').onclick = () => { const T = testler(); if (!T.every((z) => z[1])) return toast("Testlerin hepsi ✅ olmadı. Gözlükleri tek tek dene!"); const ilk = !D.biten.includes(s); if (ilk) { D.biten = [...D.biten, s]; kaydet({ biten: D.biten }); } kazan(ilk ? 15 : 3, "dukkan"); window.confetti && window.confetti(); setTimeout(ana, 900); };
  }
  function ciz() {
    const S = SEV[s], c = el.querySelector(".rg-cv"), x = c.getContext("2d"), W = 460, H = 320;
    x.fillStyle = PAL[r.zemin]; x.fillRect(0, 0, W, H); x.fillStyle = PAL[r.yazi]; x.textAlign = "center"; x.textBaseline = "middle";
    if (S.tip === "yazi") { x.font = "900 34px Nunito, sans-serif"; x.fillText(S.metin[0], W / 2, 90); x.font = "700 22px Nunito, sans-serif"; x.fillText(S.metin[1], W / 2, 170); x.fillText(S.metin[2], W / 2, 210); }
    else { x.font = "900 24px Nunito, sans-serif"; x.fillText(S.metin[0], W / 2, 34);
      const kutu = (X, Y, k, ok) => { x.fillStyle = PAL[r[k]]; x.fillRect(X, Y, 56, 56); x.strokeStyle = "#0004"; x.strokeRect(X, Y, 56, 56); if (simge) { x.fillStyle = "#fff"; x.strokeStyle = "#000"; x.lineWidth = 2; x.font = "900 30px Nunito"; x.strokeText(ok ? "✔" : "✖", X + 28, Y + 30); x.fillText(ok ? "✔" : "✖", X + 28, Y + 30); x.lineWidth = 1; } };
      if (s === 5) { [["a", 160, 1], ["b", 90, 0]].forEach(([k, h, ok], i) => { x.fillStyle = PAL[r[k]]; x.fillRect(120 + i * 140, 280 - h, 90, h); if (simge) { x.fillStyle = "#151515"; x.font = "900 26px Nunito"; x.fillText(ok ? "✔" : "✖", 165 + i * 140, 280 - h + 24); } x.fillStyle = PAL[r.yazi]; x.font = "700 18px Nunito"; x.fillText(S.metin[1 + i], 165 + i * 140, 300); }); }
      else { for (let i = 0; i < 6; i++) kutu(40 + (i % 3) * 70, 70 + Math.floor(i / 3) * 70, i % 2 ? "b" : "a", !(i % 2)); x.textAlign = "left"; [["a", 1], ["b", 0]].forEach(([k, ok], i) => { kutu(270, 90 + i * 80, k, ok); x.fillStyle = PAL[r.yazi]; x.font = "700 18px Nunito"; x.textAlign = "left"; x.fillText(S.metin[1 + i], 336, 118 + i * 80); x.textAlign = "center"; }); } }
    if (goz !== "normal") { const im = x.getImageData(0, 0, W, H), d = im.data; const cache = new Map(); for (let i = 0; i < d.length; i += 4) { const key = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; let v = cache.get(key); if (!v) { v = sim([d[i], d[i + 1], d[i + 2]], goz); cache.set(key, v); } d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; } x.putImageData(im, 0, 0); }
  }
  ana();
}
