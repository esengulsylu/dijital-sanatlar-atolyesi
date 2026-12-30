// Torunka Kafe: Türk kahvesi demle, kendi yazdığın kitapları sat.
// Türk kahvesi kültürü ve geleneği 2013'te UNESCO Somut Olmayan Kültürel Miras listesine girdi.
import { kazan, sahip, cuzdan, bilgiZamanla } from "./ekonomi.js";
import { kapakHTML, turAd, fiyat, TURLER, KRENK_AD } from "./kitap.js";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toast = (m) => window.toast && window.toast(m);
const R = (a) => a[Math.floor(Math.random() * a.length)];
const SEKER = { sade: ["Sade", 0], az: ["Az şekerli", 0.5], orta: ["Orta şekerli", 1], sekerli: ["Şekerli", 2] };
const MUS = [["👩‍🦰", "Selin"], ["👨‍🦱", "Murat Bey"], ["👵", "Hayriye Teyze"], ["👴", "Cemil Dede"], ["🧑‍🎓", "Üniversiteli Can"], ["👩‍💼", "Gül Hanım"], ["🧔", "Ressam Kerem"], ["👩‍🏫", "Öğretmen Nur"], ["🧕", "Emine Hanım"], ["👨‍🎨", "Şair Orhan"]];

export function kafe(el, kaydet, data) {
  let D = { vardiya: 0, enIyi: 0, ...(data || {}) };
  let st = null;
  const kitaplar = () => (window.DSA_KITAP?.get() || []).filter((k) => k.yayinda);
  const sabirEk = sahip("g_cay") ? 15 : 0;
  const dekor = () => ["k_semaver", "k_gramofon", "k_kitaplik", "k_kedi"].filter(sahip).map((k) => ({ k_semaver: "🫖", k_gramofon: "📻", k_kitaplik: "📚", k_kedi: "🐱" }[k])).join(" ");

  function giris() {
    const K = kitaplar();
    el.innerHTML = `<div class="kf"><div class="kf-tabela"><span>☕ <b>Torunka Kafe</b> ${dekor()}</span>${cuzdan()}</div>
      <div class="kf-giris"><h2>Kafe açılıyor!</h2><p>Müşteriler iki şey için gelir: <b>☕ Türk kahvesi</b> ve <b>📚 kitap</b>. Kahveyi siparişe göre adım adım demle, köpüğünü taşırmadan ocaktan al. Kitap isteyene de rafından uygun kitabı sat.</p>
      <div class="kf-raf"><b>Rafındaki kitaplar (${K.length}):</b> ${K.length ? K.map((k) => `<span class="kf-mini">${kapakHTML(k)}<small>🪙 ${fiyat(k)}</small></span>`).join("") : `<span class="small">Rafın boş! <a href="#oyun-kitap">📚 Kitap Yazma Stüdyosu</a>'nda kitap yazıp yayınlarsan kitap isteyen müşterilere satabilirsin.</span>`}</div>
      <p class="small">🏆 En iyi vardiyan: ${D.enIyi} akçe · Toplam ${D.vardiya} vardiya çalıştın.</p>
      <div class="row"><button class="btn big" data-c="ac">Vardiyayı başlat ☕</button></div>
      <details class="small"><summary>☕ Türk kahvesi nasıl yapılır?</summary><ol><li>Cezveye her fincan için bir fincan soğuk su koy.</li><li>Her fincan için bir tatlı kaşığı kahve ekle. Şekeri de şimdi koy: sade, az, orta ya da şekerli.</li><li>Ocağa koymadan önce iyice karıştır.</li><li>Kısık ateşte pişir. Köpük kabarınca taşırmadan ocaktan al, köpüğü fincanlara paylaştır.</li><li>Yanında bir bardak su ile servis et. İsteyene lokum da ver.</li></ol></details></div></div>`;
    el.querySelector('[data-c="ac"]').onclick = basla;
  }
  function basla() {
    st = { n: 8, gelen: 0, kuyruk: [], sec: null, kazanc: 0, sonuc: [], son: performance.now(), sonraki: 1, durdu: false, ocak: null };
    el.innerHTML = `<div class="kf"><div class="kf-tabela"><span>☕ <b>Torunka Kafe</b> ${dekor()}</span>${cuzdan()}<button class="btn2 sm" data-c="dur">⏸️ Mola</button></div>
      <div class="kf-sahne"><div class="kf-kuyruk"></div></div><div class="kf-tezgah"><div class="kf-ust"><div class="kf3d" hidden></div><div class="kf-panel"><div class="kf-bos">👆 Bir müşteriye tıkla.</div></div></div></div></div>`;
    el.querySelector('[data-c="dur"]').onclick = (e) => { st.durdu = !st.durdu; e.target.textContent = st.durdu ? "▶️ Devam" : "⏸️ Mola"; };
    st.stopBilgi = bilgiZamanla((p) => { st.durdu = p; });
    const k3 = el.querySelector(".kf3d"), S0 = st; if (window.DSA_3DOK?.() && window.DSA_3D) window.DSA_3D().then((kit) => { if (!k3.isConnected || st !== S0) return; st.c3 = kit.cezve3D(k3); cizT(); }).catch(() => {});
    requestAnimationFrame(dongu);
  }
  function musteri() {
    const K = kitaplar(); const kitapMi = Math.random() < (K.length ? 0.4 : 0.15); const m = R(MUS), id = Math.random().toString(36).slice(2);
    if (kitapMi) { const k = K.length ? R(K) : null; const tur = k && Math.random() < 0.75 ? k.tur : R(TURLER)[0]; const ek = R([null, null, "uzun", "renk"]);
      return { id, m, tip: "kitap", tur, ek, renk: ek === "renk" ? (k?.renk || "#1d2f6f") : null, sabir: 55 + sabirEk, kalan: 55 + sabirEk }; }
    return { id, m, tip: "kahve", fincan: Math.random() < 0.3 ? 2 : 1, seker: R(Object.keys(SEKER)), lokum: Math.random() < 0.45, sabir: 75 + sabirEk, kalan: 75 + sabirEk };
  }
  const istek = (c) => c.tip === "kahve" ? `${c.fincan === 2 ? "İki" : "Bir"} ${SEKER[c.seker][0].toLowerCase()} Türk kahvesi${c.lokum ? ", yanında lokum" : ""} lütfen!` : `${turAd(c.tur)} türünde bir kitap${c.ek === "uzun" ? " (en az 4 sayfa)" : c.ek === "renk" ? `, kapağı ${KRENK_AD[c.renk] || "renkli"} olsun` : ""} arıyorum.`;
  function dongu(now) {
    if (!st || !el.isConnected) { st?.stopBilgi?.(); return; }
    const dt = Math.min(0.25, (now - st.son) / 1000); st.son = now;
    if (!st.durdu) {
      st.sonraki -= dt; if (st.sonraki <= 0 && st.gelen < st.n && st.kuyruk.length < 3) { st.kuyruk.push(musteri()); st.gelen++; st.sonraki = 10 + Math.random() * 8; cizK(); }
      for (const c of [...st.kuyruk]) { if (c.id === st.sec && st.ocak?.yaniyor) continue; c.kalan -= dt; if (c.kalan <= 0) bitir(c, 0, "😢", "Bekleyemedi, gitti."); }
      el.querySelectorAll("[data-sb]").forEach((b) => { const c = st.kuyruk.find((x) => x.id === b.dataset.sb); if (c) { const r = c.kalan / c.sabir; b.style.width = r * 100 + "%"; b.style.background = r > 0.5 ? "#2f8a4a" : r > 0.25 ? "#e5b42c" : "#c8302e"; } });
      if (st.ocak?.yaniyor) ocakAdim(dt);
      if (st.gelen >= st.n && !st.kuyruk.length) return son();
    }
    requestAnimationFrame(dongu);
  }
  function cizK() {
    const q = el.querySelector(".kf-kuyruk"); if (!q) return;
    q.innerHTML = st.kuyruk.map((c) => `<button class="dk-m ${st.sec === c.id ? "sec" : ""}" data-m="${c.id}"><div class="dk-balon"><b>${c.tip === "kahve" ? "☕" : "📚"}</b> ${esc(istek(c))}</div><div class="dk-yuz">${c.m[0]}</div><div class="dk-ad">${esc(c.m[1])}</div><div class="dk-sabir"><i data-sb="${c.id}"></i></div></button>`).join("") || `<div class="dk-bos">Kafe sakin… 🎶</div>`;
    q.querySelectorAll("[data-m]").forEach((b) => b.onclick = () => { if (st.ocak?.yaniyor) return toast("Önce ocaktaki kahveyi al!"); st.sec = b.dataset.m; st.ocak = null; cizK(); cizT(); });
  }
  function cizT() {
    const box = el.querySelector(".kf-panel"); const c = st.kuyruk.find((x) => x.id === st.sec); const k3 = el.querySelector(".kf3d");
    if (k3) k3.hidden = !(st.c3 && c && c.tip === "kahve");
    if (!c) { box.innerHTML = `<div class="kf-bos">👆 Bir müşteriye tıkla.</div>`; return; }
    if (c.tip === "kitap") {
      const K = kitaplar();
      box.innerHTML = `<div class="kf-kitap"><p><span class="dk-yuz sm">${c.m[0]}</span> <b>${esc(c.m[1])}:</b> “${esc(istek(c))}”</p>
        ${K.length ? `<p class="small">Rafından bir kitap seç ve sat:</p><div class="kf-secraf">${K.map((k) => `<button data-k="${k.id}">${kapakHTML(k)}<small>${esc(turAd(k.tur))} · ${k.sayfalar.length} sayfa · 🪙 ${fiyat(k)}</small></button>`).join("")}</div>` : `<p>Rafında kitap yok 😔 <a href="#oyun-kitap">Kitap Yazma Stüdyosu</a>'nda bir kitap yaz!</p>`}
        <button class="lnk" data-c="ozur">Üzgünüm, uygun kitabım yok</button></div>`;
      box.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => kitapSat(c, kitaplar().find((k) => k.id === b.dataset.k)));
      box.querySelector('[data-c="ozur"]').onclick = () => bitir(c, 0, "🙂", "Anlayışla karşıladı, belki sonra!");
      return;
    }
    // ---- kahve ocağı: adım adım
    const o = st.ocak || (st.ocak = { su: 0, kahve: 0, seker: 0, kar: 0, kopuk: 0, yaniyor: false, alindi: false, su_b: false, lokum: false, hiz: 0 });
    const hedefSeker = SEKER[c.seker][1] * c.fincan; const yesil = sahip("g_cezve") ? [62, 94] : [72, 90];
    st.c3?.set({ su: o.su, kopuk: o.kopuk, yaniyor: o.yaniyor, alindi: o.alindi, lokum: o.lokum, su_b: o.su_b, yesil });
    box.innerHTML = `<div class="kf-ocak"><p><span class="dk-yuz sm">${c.m[0]}</span> <b>${esc(c.m[1])}:</b> “${esc(istek(c))}”</p>
      <div class="kf-2 ${st.c3 ? "k3var" : ""}"><div class="kf-cezve" ${st.c3 ? "hidden" : ""}><div class="kf-c-kab"><div class="kf-c-ic" style="height:${Math.min(100, o.su * 38)}%"></div><div class="kf-c-kopuk" style="height:${o.kopuk}%"></div><div class="kf-yesil" style="bottom:${yesil[0]}%;height:${yesil[1] - yesil[0]}%"></div></div><div class="kf-sap"></div><div class="kf-ates ${o.yaniyor ? "on" : ""}">🔥</div></div>
      <div class="kf-adim">
        <div class="${o.su ? "ok" : ""}">1. 💧 Su: <b>${o.su}</b> fincan <button class="btn2 sm" data-a="su" ${o.yaniyor || o.alindi ? "disabled" : ""}>+ 1 fincan su</button></div>
        <div class="${o.kahve ? "ok" : ""}">2. 🟤 Kahve: <b>${o.kahve}</b> tatlı kaşığı <button class="btn2 sm" data-a="kahve" ${o.yaniyor || o.alindi ? "disabled" : ""}>+ 1 kaşık</button></div>
        <div class="${o.seker || c.seker === "sade" ? "ok" : ""}">3. 🍬 Şeker: <b>${o.seker}</b> kaşık <button class="btn2 sm" data-a="seker" ${o.yaniyor || o.alindi ? "disabled" : ""}>+ ½ kaşık</button> <button class="lnk" data-a="sekersifir" ${o.yaniyor || o.alindi ? "disabled" : ""}>sıfırla</button></div>
        <div class="${o.kar >= 3 ? "ok" : ""}">4. 🥄 Karıştır: ${"●".repeat(Math.min(3, o.kar))}${"○".repeat(Math.max(0, 3 - o.kar))} <button class="btn2 sm" data-a="kar" ${o.yaniyor || o.alindi ? "disabled" : ""}>Karıştır</button></div>
        <div>5. 🔥 ${o.alindi ? `<b>Ocaktan alındı (köpük %${Math.round(o.kopuk)})</b>` : o.yaniyor ? `<button class="btn big" data-a="al">✋ Ocaktan al!</button> <span class="small">Köpük yeşil bölgeye gelince al, taşırma!</span>` : `<button class="btn2" data-a="yak" ${o.su ? "" : "disabled"}>Kısık ateşte pişir</button>`}</div>
        <div>6. 🍽️ Servis: <label class="chk sm"><input type="checkbox" data-a="subar" ${o.su_b ? "checked" : ""}><span>Bir bardak su</span></label> <label class="chk sm"><input type="checkbox" data-a="lokum" ${o.lokum ? "checked" : ""}><span>Lokum</span></label></div>
        <button class="btn" data-a="servis" ${o.alindi ? "" : "disabled"}>☕ Servis et</button>${st.c3 ? `<span class="small"> · 🟢 Yeşil halka: köpüğün ulaşması gereken yer</span>` : ""} <span class="small muted">Hedef: ${c.fincan} fincan su, ${c.fincan} kaşık kahve, ${hedefSeker} kaşık şeker</span>
      </div></div></div>`;
    box.querySelectorAll("[data-a]").forEach((b) => (b.type === "checkbox" ? (b.onchange = () => { o[b.dataset.a === "subar" ? "su_b" : "lokum"] = b.checked; st.c3?.set({ lokum: o.lokum, su_b: o.su_b }); }) : (b.onclick = () => {
      const a = b.dataset.a;
      if (a === "su") o.su = Math.min(3, o.su + 1); if (a === "kahve") o.kahve = Math.min(4, o.kahve + 1); if (a === "seker") o.seker = Math.min(5, o.seker + 0.5); if (a === "sekersifir") o.seker = 0; if (a === "kar") o.kar++;
      if (a === "yak") { o.yaniyor = true; o.hiz = 0; } if (a === "al") { o.yaniyor = false; o.alindi = true; }
      if (a === "servis") return servis(c, o, hedefSeker, yesil);
      cizT();
    })));
  }
  function ocakAdim(dt) {
    const o = st.ocak; o.hiz += dt * 1.6; o.kopuk = Math.min(110, o.kopuk + dt * (3 + o.hiz * 4.2));
    const k = el.querySelector(".kf-c-kopuk"); if (k) k.style.height = Math.min(100, o.kopuk) + "%"; st.c3?.set({ kopuk: o.kopuk, yaniyor: o.yaniyor });
    if (o.kopuk >= 108) { o.yaniyor = false; o.alindi = true; toast("💥 Kahve taştı!"); cizT(); }
  }
  function servis(c, o, hs, yesil) {
    const p = []; let puan = 0;
    const chk = (ok, t) => { p.push((ok ? "✅ " : "❌ ") + t); if (ok) puan++; };
    chk(o.su === c.fincan, `${c.fincan} fincan su`); chk(o.kahve === c.fincan, `${c.fincan} kaşık kahve`); chk(o.seker === hs, SEKER[c.seker][0]); chk(o.kar >= 3, "Pişirmeden önce karıştırıldı");
    const kop = o.kopuk >= yesil[0] && o.kopuk <= yesil[1]; chk(kop, o.kopuk > 100 ? "Taştı!" : kop ? "Köpük tam kıvamında" : "Köpük az kaldı"); chk(o.su_b, "Yanında su"); chk(o.lokum === c.lokum, c.lokum ? "Lokum verildi" : "Lokum istemedi");
    const oran = puan / 7; let para = Math.round((10 + c.fincan * 6) * oran) + (oran === 1 ? Math.round(8 * (c.kalan / c.sabir)) : 0);
    const yuz = oran === 1 ? "😍" : oran >= 0.6 ? "🙂" : "😕";
    para = para ? kazan(para, "kahve", true) : 0;
    bitir(c, para, yuz, oran === 1 ? "Eline sağlık, tam kıvamında!" : p.filter((x) => x.startsWith("❌")).slice(0, 2).join(" · ").replace(/❌ /g, "Eksik: "));
  }
  function kitapSat(c, k) {
    if (!k) return; const okTur = k.tur === c.tur, okEk = c.ek === "uzun" ? k.sayfalar.length >= 4 : c.ek === "renk" ? k.renk === c.renk : true;
    if (!okTur) return toast(`“Ben ${turAd(c.tur).toLowerCase()} kitabı istiyorum, bu ${turAd(k.tur).toLowerCase()}…”`);
    if (!okEk) return toast(c.ek === "uzun" ? "“Biraz daha uzun bir kitap olsun.”" : "“Kapağının rengi istediğim gibi değil.”");
    const para = kazan(fiyat(k) + Math.round(6 * (c.kalan / c.sabir)), "kitap", true);
    const L = window.DSA_KITAP.get().map((x) => (x.id === k.id ? { ...x, satis: (x.satis || 0) + 1 } : x)); window.DSA_KITAP.set(L);
    bitir(c, para, "😍", `“${k.baslik}” kitabını aldı!`);
  }
  function bitir(c, para, yuz, msg) {
    st.kuyruk = st.kuyruk.filter((x) => x !== c); if (st.sec === c.id) { st.sec = null; st.ocak = null; }
    st.kazanc += para; st.sonuc.push(yuz);
    const fx = document.createElement("div"); fx.className = "dk-fx"; fx.innerHTML = `<span>${c.m[0]}${yuz}</span><b>${esc(msg)}${para ? ` +${para} 🪙` : ""}</b>`; el.querySelector(".kf-sahne")?.appendChild(fx); setTimeout(() => fx.remove(), 2200);
    cizK(); cizT();
  }
  function son() {
    st.stopBilgi?.(); D.vardiya++; D.enIyi = Math.max(D.enIyi, st.kazanc); kaydet({ vardiya: D.vardiya, enIyi: D.enIyi, kazanc: st.kazanc });
    el.innerHTML = `<div class="kf"><div class="kf-tabela"><span>☕ <b>Torunka Kafe</b></span>${cuzdan()}</div><div class="kf-giris"><h2>🌙 Vardiya bitti!</h2><div class="dk-ozet">${st.sonuc.join(" ")}</div><p><b>Kazandığın: 🪙 ${st.kazanc} akçe</b></p>
      <p class="small">💡 <a href="#oyun-kitap">Yeni kitap yazarsan</a> daha çok kitap müşterisine satış yaparsın. <a href="#carsi">Çarşı Mağazası</a>'ndaki bakır cezve köpüğü kolaylaştırır.</p><button class="btn big" data-c="yine">Yeni vardiya ☕</button></div></div>`;
    el.querySelector('[data-c="yine"]').onclick = basla; st = null;
  }
  giris();
}
