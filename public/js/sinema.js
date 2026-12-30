// Animasyon Sineması: kare kare çiz (soğan kâğıdı ile), filmini kaydet, kulüp sinemasında bilet satarak göster.
// Filmler window.DSA_FILM.get()/set(list) ile saklanır (çizgiler nokta listesi olarak, az yer kaplasın diye).
import { kazan, cuzdan } from "./ekonomi.js";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toast = (m) => window.toast && window.toast(m);
const W = 480, H = 320, RENK = ["#1b1536", "#c8302e", "#1d3f8f", "#2f8a4a", "#e5b42c", "#ff8a3d", "#7a4ea3", "#ffffff"];
const SEYIRCI = ["🧒", "👧", "👦", "👩", "👨", "👵", "👴", "🧑‍🎓", "👩‍🏫", "🧕", "👨‍🦱", "👩‍🦰"];

export function cizKare(x, kare, s = 1) { x.save(); x.scale(s, s); x.lineCap = x.lineJoin = "round"; for (const c of kare) { x.strokeStyle = RENK[c.r]; x.lineWidth = c.w; x.beginPath(); for (let i = 0; i < c.p.length; i += 2) i ? x.lineTo(c.p[i], c.p[i + 1]) : x.moveTo(c.p[i], c.p[i + 1]); if (c.p.length === 2) x.lineTo(c.p[0] + 0.1, c.p[1]); x.stroke(); } x.restore(); }
const noktaSay = (f) => f.kareler.reduce((a, k) => a + k.reduce((b, c) => b + c.p.length / 2, 0), 0);

export function sinema(el, kaydet, data) {
  let D = { gosterim: 0, ...(data || {}) };
  let L = (window.DSA_FILM?.get() || []).map((f) => JSON.parse(JSON.stringify(f)));
  let f = null, ki = 0, renk = 0, kalin = 5, ciziyor = null, tmr = 0;
  const sakla = () => { clearTimeout(tmr); tmr = setTimeout(() => window.DSA_FILM?.set(L), 800); };

  function salon() {
    el.innerHTML = `<div class="sn"><div class="kf-tabela"><span>🎬 <b>Kulüp Sineması</b></span>${cuzdan()}</div><div class="kf-giris">
      <p>Animasyon, birbirine çok benzeyen resimlerin hızla art arda gösterilmesiyle oluşur. Gözümüz bunları hareket gibi görür! Kare kare çiz, filmini kulüp sinemasında göster, bilet sat.</p>
      <div class="sn-afis">${L.map((x, i) => `<button data-f="${i}"><canvas width="160" height="107" data-fc="${i}"></canvas><b>${esc(x.ad)}</b><small>${x.kareler.length} kare · ${x.gosterildi ? "🎟️ " + x.gosterildi + " gösterim" : "Henüz gösterilmedi"}</small></button>`).join("")}${L.length < 4 ? `<button data-c="yeni" class="ks-yeni" style="width:160px;height:150px"><span>➕</span>Yeni film</button>` : ""}</div>
      <p class="small">🎟️ İlk gösterimde filmin uzunluğuna göre seyirci gelir, her bilet 🪙 1 akçe. Toplam ${D.gosterim} gösterim yaptın.</p></div></div>`;
    el.querySelectorAll("[data-fc]").forEach((c) => { const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 160, 107); cizKare(x, L[+c.dataset.fc].kareler[0] || [], 160 / W); });
    el.querySelectorAll("[data-f]").forEach((b) => b.onclick = () => { f = L[+b.dataset.f]; ki = 0; studyo(); });
    const y = el.querySelector('[data-c="yeni"]'); if (y) y.onclick = () => { f = { id: Math.random().toString(36).slice(2, 8), ad: "Filmim " + (L.length + 1), fps: 6, kareler: [[]], gosterildi: 0 }; L.push(f); ki = 0; studyo(); };
  }
  function studyo() {
    el.innerHTML = `<div class="sn"><div class="kf-tabela"><span>🎨 Animasyon masası · <input class="kg-sad" data-ad value="${esc(f.ad)}" maxlength="30"></span>${cuzdan()}</div><div class="kf-giris"><div class="ks-2">
      <div><canvas class="sn-cv" width="${W}" height="${H}"></canvas><div class="sn-seridi">${f.kareler.map((_, i) => `<button data-k="${i}" class="${i === ki ? "on" : ""}"><canvas width="60" height="40" data-kc="${i}"></canvas><small>${i + 1}</small></button>`).join("")}${f.kareler.length < 12 ? `<button data-c="ekle" class="sn-ek">+ Kare<br><small>(öncekini kopyala)</small></button>` : ""}</div></div>
      <div><p class="small">🧅 <b>Soğan kâğıdı:</b> Önceki kare soluk görünür; ona bakarak biraz farklı çiz. Hareketi küçük adımlarla yap!</p>
      <label>Renk</label><div class="ks-renk">${RENK.map((c, i) => `<button data-r="${i}" class="${i === renk ? "on" : ""}" style="background:${c};border:1px solid #ccc"></button>`).join("")}</div>
      <label>Kalınlık <input type="range" data-w min="2" max="18" value="${kalin}"></label>
      <div class="row"><button class="btn2 sm" data-c="geri">↶ Son çizgiyi sil</button><button class="btn2 sm" data-c="temiz">Kareyi temizle</button>${f.kareler.length > 1 ? `<button class="btn2 sm" data-c="sil">Kareyi sil</button>` : ""}</div>
      <label>Hız: <b data-fpsv>${f.fps}</b> kare/saniye <input type="range" data-fps min="2" max="12" value="${f.fps}"></label>
      <div class="row" style="margin-top:10px"><button class="btn2" data-c="onizle">▶️ Önizle</button><button class="btn big" data-c="goster">🎬 Sinemada göster</button></div>
      <button class="lnk" data-c="salon">← Sinema salonu</button> <button class="lnk" data-c="filmsil" style="color:#c8302e">Filmi sil</button>
      <p class="small">💡 Çizgi filmlerde saniyede genellikle 12 ya da 24 resim kullanılır. Biz daha az kareyle başlıyoruz!</p></div></div></div></div>`;
    const cv = el.querySelector(".sn-cv"), x = cv.getContext("2d");
    const ciz = () => { x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); if (ki > 0) { x.globalAlpha = 0.22; cizKare(x, f.kareler[ki - 1]); x.globalAlpha = 1; } cizKare(x, f.kareler[ki]); };
    const serit = () => el.querySelectorAll("[data-kc]").forEach((c) => { const y = c.getContext("2d"); y.fillStyle = "#fff"; y.fillRect(0, 0, 60, 40); cizKare(y, f.kareler[+c.dataset.kc], 60 / W); });
    ciz(); serit();
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * W / r.width), Math.round((e.clientY - r.top) * H / r.height)]; };
    cv.style.touchAction = "none";
    cv.onpointerdown = (e) => { if (noktaSay(f) > 6000) return toast("Bu film çok dolu! Yeni bir film başlat."); cv.setPointerCapture(e.pointerId); ciziyor = { r: renk, w: kalin, p: pos(e) }; f.kareler[ki].push(ciziyor); ciz(); };
    cv.onpointermove = (e) => { if (!ciziyor) return; const [a, b] = pos(e), p = ciziyor.p; if (Math.hypot(a - p[p.length - 2], b - p[p.length - 1]) > 3) { p.push(a, b); ciz(); } };
    cv.onpointerup = cv.onpointercancel = () => { if (ciziyor) { ciziyor = null; serit(); sakla(); } };
    el.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => { ki = +b.dataset.k; studyo(); });
    el.querySelectorAll("[data-r]").forEach((b) => b.onclick = () => { renk = +b.dataset.r; el.querySelectorAll("[data-r]").forEach((z) => z.classList.toggle("on", z === b)); });
    el.querySelector("[data-w]").oninput = (e) => { kalin = +e.target.value; };
    el.querySelector("[data-fps]").oninput = (e) => { f.fps = +e.target.value; el.querySelector("[data-fpsv]").textContent = f.fps; sakla(); };
    el.querySelector("[data-ad]").oninput = (e) => { f.ad = e.target.value || "Adsız film"; sakla(); };
    const q = (s) => el.querySelector(`[data-c="${s}"]`);
    if (q("ekle")) q("ekle").onclick = () => { f.kareler.splice(ki + 1, 0, JSON.parse(JSON.stringify(f.kareler[ki]))); ki++; sakla(); studyo(); };
    q("geri").onclick = () => { f.kareler[ki].pop(); ciz(); serit(); sakla(); };
    q("temiz").onclick = () => { f.kareler[ki] = []; ciz(); serit(); sakla(); };
    if (q("sil")) q("sil").onclick = () => { f.kareler.splice(ki, 1); ki = Math.max(0, ki - 1); sakla(); studyo(); };
    q("salon").onclick = () => { window.DSA_FILM?.set(L); salon(); };
    q("filmsil").onclick = (e) => { if (e.target.dataset.onay !== "1") { e.target.dataset.onay = "1"; e.target.textContent = "Emin misin? Tekrar bas"; return; } L = L.filter((z) => z !== f); window.DSA_FILM?.set(L); salon(); };
    q("onizle").onclick = () => oynat(cv, 2, () => ciz());
    q("goster").onclick = gosterim;
  }
  function oynat(cv, tur, bitince) { const x = cv.getContext("2d"), s = cv.width / W; let i = 0, n = 0; const t = setInterval(() => { if (!cv.isConnected) return clearInterval(t); x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height); cizKare(x, f.kareler[i], s); i++; if (i >= f.kareler.length) { i = 0; n++; if (n >= tur) { clearInterval(t); bitince && bitince(); } } }, 1000 / f.fps); }
  function gosterim() {
    const dolu = f.kareler.filter((k) => k.length).length; if (dolu < 4) return toast("Sinemada göstermek için en az 4 dolu kare çiz!");
    window.DSA_FILM?.set(L); const ilk = !f.gosterildi; const kisi = ilk ? Math.min(24, 4 + dolu * 2) : 3 + Math.floor(Math.random() * 4);
    el.innerHTML = `<div class="sn"><div class="kf-tabela"><span>🎬 Kulüp Sineması · “${esc(f.ad)}”</span>${cuzdan()}</div><div class="sn-salon"><div class="sn-perde"><canvas width="${W}" height="${H}" class="sn-pcv"></canvas></div><div class="sn-koltuk"></div><div class="sn-bilgi">🎟️ Seyirciler geliyor…</div></div></div>`;
    const k = el.querySelector(".sn-koltuk"); let gelen = 0;
    const t = setInterval(() => { if (!k.isConnected) return clearInterval(t); if (gelen >= kisi) { clearInterval(t); basla(); return; } k.insertAdjacentHTML("beforeend", `<span class="sn-s">${SEYIRCI[gelen % SEYIRCI.length]}</span>`); gelen++; }, 160);
    const basla = () => { el.querySelector(".sn-bilgi").textContent = "🍿 Film başladı! Işıklar söndü…"; el.querySelector(".sn-salon").classList.add("karanlik");
      oynat(el.querySelector(".sn-pcv"), 3, () => { el.querySelector(".sn-salon").classList.remove("karanlik"); el.querySelectorAll(".sn-s").forEach((s, i) => setTimeout(() => s.classList.add("alkis"), i * 40));
        const para = kazan(kisi, "oyun", true); f.gosterildi = (f.gosterildi || 0) + 1; D.gosterim++; window.DSA_FILM?.set(L); kaydet({ gosterim: D.gosterim });
        el.querySelector(".sn-bilgi").innerHTML = `👏 Alkışlar! ${kisi} bilet satıldı: <b>🪙 +${para} akçe</b>${ilk ? "" : " <small>(Tekrar gösterimlere daha az kişi gelir. Yeni film çek!)</small>"} <button class="btn sm" data-c="don">Stüdyoya dön</button> <button class="btn2 sm" data-c="sal">Salona dön</button>`;
        if (ilk) window.confetti && window.confetti(); el.querySelector('[data-c="don"]').onclick = studyo; el.querySelector('[data-c="sal"]').onclick = salon; }); };
  }
  salon();
}
