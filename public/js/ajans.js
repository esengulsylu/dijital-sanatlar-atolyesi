// Reklam Ajansı: müşteriler marka briefi verir; logo ve slogan tasarla, şartlara uy, sun.
import { kazan, cuzdan } from "./ekonomi.js";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toast = (m) => window.toast && window.toast(m);
const words = (s) => String(s || "").trim().split(/\s+/).filter(Boolean).length;

const RENK = { kirmizi: ["Kırmızı", "#d7261e", "sicak"], turuncu: ["Turuncu", "#ff7a1a", "sicak"], sari: ["Sarı", "#ffc21a", "sicak"], pembe: ["Pembe", "#ff5fa2", "sicak"], mavi: ["Mavi", "#1f5fd1", "soguk"], lacivert: ["Lacivert", "#1d2a5e", "soguk"], turkuaz: ["Turkuaz", "#12a7a0", "soguk"], mor: ["Mor", "#7a4ea3", "soguk"], yesil: ["Yeşil", "#2f8a4a", "dogal"], kahve: ["Kahverengi", "#7a4a24", "dogal"], krem: ["Krem", "#f6efdc", "notr"], beyaz: ["Beyaz", "#ffffff", "notr"], siyah: ["Siyah", "#151515", "notr"] };
const ISIM_S = { sicak: "sıcak renkler (kırmızı, turuncu, sarı, pembe)", soguk: "soğuk renkler (mavi, lacivert, turkuaz, mor)", dogal: "doğal renkler (yeşil, kahverengi)" };
const IKON = { yiyecek: ["🥯", "🍞", "🍩", "🍕", "🧁", "🍎", "☕", "🍦"], doga: ["🌳", "🌿", "🌷", "🌊", "⛰️", "☀️", "🍃", "🌻"], teknoloji: ["💻", "🤖", "📱", "⚡", "🚀", "🛰️", "🔋", "🎮"], spor: ["⚽", "🏀", "🏐", "🚲", "🏊", "🎾", "🥇", "🏃"], kitap: ["📚", "📖", "✏️", "🎓", "🖋️", "🔖", "📜", "🧠"], hayvan: ["🐱", "🐶", "🦉", "🐟", "🐾", "🐦", "🦊", "🐢"] };
const IKAD = { yiyecek: "yiyecek", doga: "doğa", teknoloji: "teknoloji", spor: "spor", kitap: "kitap/okul", hayvan: "hayvan" };
const SEKIL = { daire: "⚪ Daire", kare: "⬜ Yuvarlak kare", kalkan: "🛡️ Kalkan", rozet: "🎖️ Rozet", yok: "Şekilsiz" };
const FONT = { modern: ["Modern", "900 {s}px Nunito, sans-serif"], klasik: ["Klasik", "700 {s}px Georgia, serif"], eglenceli: ["Eğlenceli", "900 italic {s}px 'Comic Sans MS', Nunito, sans-serif"] };

export const BRIEF = [
  { m: "🥯", kim: "Çıtır Simit Fırını", sektor: "fırın", ist: { isi: "sicak", ikon: "yiyecek", sekil: "daire", slogan: 4 } },
  { m: "📚", kim: "Kitap Kurdu Kütüphanesi", sektor: "kütüphane", ist: { isi: "soguk", ikon: "kitap", slogan: 5, font: "klasik" } },
  { m: "⚽", kim: "Yıldızlar Spor Kulübü", sektor: "spor kulübü", ist: { ikon: "spor", sekil: "kalkan", isi: "sicak", slogan: 3 } },
  { m: "🌳", kim: "Yeşil Adım Derneği", sektor: "çevre derneği", ist: { isi: "dogal", ikon: "doga", sekil: "daire", slogan: 5 } },
  { m: "🤖", kim: "Robo Kodlama Atölyesi", sektor: "kodlama okulu", ist: { isi: "soguk", ikon: "teknoloji", font: "modern", slogan: 4 } },
  { m: "🐾", kim: "Pati Dostu Veteriner", sektor: "veteriner", ist: { ikon: "hayvan", sekil: "rozet", slogan: 4, isi: "sicak" } },
  { m: "🍦", kim: "Kar Tanesi Dondurmacı", sektor: "dondurmacı", ist: { ikon: "yiyecek", isi: "soguk", font: "eglenceli", slogan: 3 } },
  { m: "☕", kim: "Torunka Kafe", sektor: "kafe", ist: { ikon: "yiyecek", isi: "dogal", sekil: "rozet", font: "klasik", slogan: 4 } },
  { m: "🎭", kim: "Perde Çocuk Tiyatrosu", sektor: "çocuk tiyatrosu", ist: { isi: "sicak", font: "eglenceli", sekil: "yok", slogan: 5 } },
  { m: "🚲", kim: "Pedal Bisiklet Kiralama", sektor: "bisiklet kiralama", ist: { ikon: "spor", isi: "dogal", sekil: "kare", slogan: 3 } },
];
const lum = (h) => { const n = parseInt(h.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
export const kontrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

export function ajans(el, kaydet, data) {
  let D = { biten: [], ...(data || {}) };
  let b = null, v = null;
  function ana() {
    el.innerHTML = `<div class="aj"><div class="kf-tabela"><span>💡 <b>Reklam Ajansı</b></span>${cuzdan()}</div><div class="kf-giris">
      <p>Ajansına müşteriler geliyor! Her müşteri bir <b>brief</b> (tasarım isteği) veriyor: hangi renkler, hangi şekil, slogan kaç kelime… Logo ve sloganı tasarla, şartlara uy, müşteriye sun.</p>
      <div class="crs-list">${BRIEF.map((x, i) => `<button class="crs-o ${D.biten.includes(i) ? "ok" : ""}" data-b="${i}"><span class="crs-k">${x.m} ${esc(x.kim)}</span><span>${esc(x.sektor)} · ${Object.keys(x.ist).length} şart</span>${D.biten.includes(i) ? "<em>✔ Teslim edildi</em>" : ""}</button>`).join("")}</div>
      <p class="small">💡 İyi logo; sade, akılda kalıcı ve küçükken bile okunur olmalı. Renkler duygu taşır: sıcak renkler enerji ve iştah, soğuk renkler güven ve sakinlik, doğal renkler doğa hissi verir.</p></div></div>`;
    el.querySelectorAll("[data-b]").forEach((x) => x.onclick = () => { b = +x.dataset.b; v = { sekil: "daire", ikon: "", ana: "mavi", yazi: "beyaz", font: "modern", slogan: "", duzen: "ust" }; ed(); });
  }
  const sartlar = () => { const I = BRIEF[b].ist, L = [];
    if (I.isi) L.push([`Ana renk ${ISIM_S[I.isi]} olsun`, RENK[v.ana][2] === I.isi]);
    if (I.ikon) L.push([`${IKAD[I.ikon]} ile ilgili bir simge`, !!v.ikon && IKON[I.ikon].includes(v.ikon)]);
    if (I.sekil) L.push([`Şekil: ${SEKIL[I.sekil].replace(/^\S+ /, "").toLowerCase()}`, v.sekil === I.sekil]);
    if (I.font) L.push([`Yazı tipi: ${FONT[I.font][0].toLowerCase()}`, v.font === I.font]);
    if (I.slogan) L.push([`Slogan en çok ${I.slogan} kelime (boş olmasın)`, words(v.slogan) > 0 && words(v.slogan) <= I.slogan]);
    L.push(["Yazı ile zemin rengi kolay okunsun (kontrast)", kontrast(RENK[v.ana][1], RENK[v.yazi][1]) >= 3]);
    return L; };
  function ed() {
    const B = BRIEF[b];
    el.innerHTML = `<div class="aj"><div class="kf-tabela"><span>💡 ${B.m} ${esc(B.kim)}</span>${cuzdan()}</div><div class="kf-giris"><div class="ks-2"><div><canvas width="400" height="400" class="aj-cv"></canvas><div class="aj-kucuk"><span class="small">Küçükken de okunuyor mu?</span><canvas width="64" height="64" class="aj-cv2"></canvas></div></div>
      <div><div class="dk-sip"><span class="dk-yuz sm">${B.m}</span><div><b>Brief:</b> “${esc(B.kim)} için bir logo ve slogan istiyoruz.”</div></div><ul class="crs-ist aj-sart"></ul>
      <label>Şekil</label><div class="dk-ch">${Object.entries(SEKIL).map(([k, a]) => `<button data-o="sekil" data-v="${k}" class="${v.sekil === k ? "on" : ""}">${a}</button>`).join("")}</div>
      <label>Simge</label><div class="aj-ikon">${Object.entries(IKON).map(([k, L]) => `<div><small>${IKAD[k]}</small>${L.map((e) => `<button data-o="ikon" data-v="${e}" class="${v.ikon === e ? "on" : ""}">${e}</button>`).join("")}</div>`).join("")}</div>
      <label>Ana renk</label><div class="ks-renk">${Object.entries(RENK).map(([k, [a, c]]) => `<button data-o="ana" data-v="${k}" title="${a}" class="${v.ana === k ? "on" : ""}" style="background:${c}"></button>`).join("")}</div>
      <label>Yazı rengi</label><div class="ks-renk">${Object.entries(RENK).map(([k, [a, c]]) => `<button data-o="yazi" data-v="${k}" title="${a}" class="${v.yazi === k ? "on" : ""}" style="background:${c}"></button>`).join("")}</div>
      <label>Yazı tipi</label><div class="dk-ch">${Object.entries(FONT).map(([k, [a]]) => `<button data-o="font" data-v="${k}" class="${v.font === k ? "on" : ""}">${a}</button>`).join("")}</div>
      <label>Slogan</label><input data-slogan maxlength="50" value="${esc(v.slogan)}" placeholder="Kısa ve akılda kalıcı">
      <div class="row" style="margin-top:12px"><button class="btn big" data-c="sun">🤝 Müşteriye sun</button><button class="btn2" data-c="geri">← Müşteriler</button></div></div></div></div></div>`;
    const yenile = () => { ciz(el.querySelector(".aj-cv")); const k = el.querySelector(".aj-cv2").getContext("2d"); k.clearRect(0, 0, 64, 64); k.drawImage(el.querySelector(".aj-cv"), 0, 0, 64, 64); el.querySelector(".aj-sart").innerHTML = sartlar().map(([t, ok]) => `<li class="${ok ? "ok" : ""}">${ok ? "✅" : "⬜"} ${esc(t)}</li>`).join(""); };
    yenile();
    el.querySelectorAll("[data-o]").forEach((x) => x.onclick = () => { v[x.dataset.o] = x.dataset.v; el.querySelectorAll(`[data-o="${x.dataset.o}"]`).forEach((y) => y.classList.toggle("on", y === x)); yenile(); });
    el.querySelector("[data-slogan]").oninput = (e) => { v.slogan = e.target.value; yenile(); };
    el.querySelector('[data-c="geri"]').onclick = ana;
    el.querySelector('[data-c="sun"]').onclick = sun;
  }
  function ciz(cv) {
    const x = cv.getContext("2d"), W = 400, B = BRIEF[b], a = RENK[v.ana][1], y = RENK[v.yazi][1];
    x.clearRect(0, 0, W, W); x.fillStyle = "#fff"; x.fillRect(0, 0, W, W); x.fillStyle = a; x.beginPath();
    if (v.sekil === "daire") x.arc(200, 200, 180, 0, 6.283);
    else if (v.sekil === "kare") x.roundRect(30, 30, 340, 340, 50);
    else if (v.sekil === "kalkan") { x.moveTo(50, 40); x.lineTo(350, 40); x.lineTo(350, 200); x.quadraticCurveTo(350, 330, 200, 380); x.quadraticCurveTo(50, 330, 50, 200); x.closePath(); }
    else if (v.sekil === "rozet") { for (let i = 0; i < 32; i++) { const r = i % 2 ? 165 : 185, t = i / 32 * 6.283; i ? x.lineTo(200 + Math.cos(t) * r, 200 + Math.sin(t) * r) : x.moveTo(200 + r, 200); } x.closePath(); }
    else x.rect(0, 0, W, W);
    x.fill(); if (v.sekil !== "yok") { x.strokeStyle = y; x.lineWidth = 6; x.stroke(); }
    x.textAlign = "center"; x.textBaseline = "middle";
    if (v.ikon) { x.font = "110px serif"; x.fillText(v.ikon, 200, 140); }
    x.fillStyle = y; const ad = B.kim; let s = 46; const f = (sz) => FONT[v.font][1].replace("{s}", sz); x.font = f(s); while (x.measureText(ad).width > 300 && s > 18) { s -= 2; x.font = f(s); }
    x.fillText(ad, 200, v.ikon ? 240 : 190);
    if (v.slogan) { let s2 = 24; x.font = f(s2).replace("900", "700"); while (x.measureText(v.slogan).width > 290 && s2 > 12) { s2--; x.font = f(s2).replace("900", "700"); } x.fillText(v.slogan, 200, v.ikon ? 290 : 240); }
  }
  async function sun() {
    const L = sartlar(), ok = L.filter((z) => z[1]).length, oran = ok / L.length, yildiz = oran === 1 ? 3 : oran >= 0.7 ? 2 : oran >= 0.4 ? 1 : 0, B = BRIEF[b];
    const ilk = !D.biten.includes(b); let para = yildiz ? kazan(ilk ? [0, 6, 14, 25][yildiz] : [0, 2, 4, 8][yildiz], "dukkan", true) : 0;
    if (yildiz === 3 && ilk) { D.biten = [...D.biten, b]; kaydet({ biten: D.biten }); }
    const yorum = yildiz === 3 ? "Harika! Tam istediğimiz gibi, hemen tabelamıza yazdırıyoruz!" : yildiz === 2 ? "Güzel olmuş ama birkaç şeyi değiştirebilir misin?" : yildiz === 1 ? "Hmm… Briefimizi tekrar okur musun?" : "Bu bizim markamıza hiç uymadı.";
    const d = document.createElement("div"); d.className = "modal-bg";
    d.innerHTML = `<div class="modal crs-odul"><div class="crs-big">${B.m}</div><h2>${"⭐".repeat(yildiz)}${"☆".repeat(3 - yildiz)}</h2><p>“${esc(yorum)}”</p><ul class="crs-ist" style="text-align:left">${L.map(([t, o]) => `<li class="${o ? "ok" : ""}">${o ? "✅" : "❌"} ${esc(t)}</li>`).join("")}</ul>${para ? `<div class="crs-kaz">🪙 +${para} akçe</div>` : ""}
      <div class="row" style="justify-content:flex-end">${yildiz === 3 && window.DSA_ESER ? `<button class="btn2" data-c="galeri">🖼️ Öğretmenime gönder</button>` : ""}<button class="btn2" data-c="duzelt">✏️ Düzelt</button><button class="btn" data-c="yeni">Yeni müşteri →</button></div></div>`;
    document.body.appendChild(d); if (yildiz === 3) window.confetti && window.confetti();
    d.querySelector('[data-c="duzelt"]').onclick = () => d.remove();
    d.querySelector('[data-c="yeni"]').onclick = () => { d.remove(); ana(); };
    const g = d.querySelector('[data-c="galeri"]'); if (g) g.onclick = async () => { g.disabled = true; g.textContent = "Gönderiliyor…"; try { await window.DSA_ESER.kaydet(el.querySelector(".aj-cv"), { ad: B.kim + " logosu", not: "Slogan: " + v.slogan, atolye: "Reklam Ajansı" }); g.textContent = "Gönderildi ✓"; } catch (e) { toast(e.message); g.disabled = false; } };
  }
  ana();
}
