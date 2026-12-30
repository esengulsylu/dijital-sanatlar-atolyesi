// Kitap Yazma Stüdyosu: kapağını tasarla, sayfalarını yaz, yayınla. Yayınlanan kitaplar Torunka Kafe'nin rafında satılır.
// Kitaplar window.DSA_KITAP.get()/set(list) ile saklanır (öğrencinin ayrı ilerleme kaydı).
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toast = (m) => window.toast && window.toast(m);
const words = (s) => String(s || "").trim().split(/\s+/).filter(Boolean).length;

export const TURLER = [["macera", "Macera", "🧭"], ["masal", "Masal", "🏰"], ["gizem", "Gizem", "🔍"], ["bilim", "Bilim", "🔬"], ["mizah", "Mizah", "😂"], ["hayvan", "Hayvanlar", "🐾"], ["siir", "Şiir", "🪶"], ["tarih", "Tarih", "🏛️"]];
export const turAd = (k) => (TURLER.find((t) => t[0] === k) || [, "?"])[1];
const KRENK = ["#c8302e", "#1d2f6f", "#2f8a4a", "#e5b42c", "#7a4ea3", "#13b5a8", "#ff8a3d", "#1b1536", "#f3ead2", "#ff8ab8"];
export const KRENK_AD = { "#c8302e": "kırmızı", "#1d2f6f": "lacivert", "#2f8a4a": "yeşil", "#e5b42c": "sarı", "#7a4ea3": "mor", "#13b5a8": "turkuaz", "#ff8a3d": "turuncu", "#1b1536": "gece mavisi", "#f3ead2": "krem", "#ff8ab8": "pembe" };
const RESIM = ["🐉", "🦊", "🐱", "🐶", "🦉", "🐢", "🚀", "🏰", "🌋", "🏝️", "🌙", "⭐", "🔑", "🗺️", "🧭", "🤖", "👻", "🧙", "🦄", "🌳", "🌊", "🎈", "📜", "🕰️", "🔬", "🎨", "⚽", "🍩"];
const DESEN = { duz: "Düz", cizgi: "Çizgili", nokta: "Puantiyeli", yildiz: "Yıldızlı" };
const IPUCU = {
  macera: ["Kahramanın kim? Nereye yolculuk ediyor?", "Yolda hangi engelle karşılaşıyor?", "Engeli nasıl aşıyor? Ne öğreniyor?"],
  masal: ["Evvel zaman içinde… Kahramanın ve dünyası nasıl?", "Masalda hangi sihirli şey ya da sorun var?", "Masal nasıl bitiyor? (Gökten üç elma düştü…)"],
  gizem: ["Ne kayboldu ya da ne tuhaf oldu?", "Kahramanın hangi ipuçlarını buluyor?", "Gizem nasıl çözülüyor? Sürpriz ne?"],
  bilim: ["Hangi soruyu merak ediyorsun?", "Bu konuda neler biliniyor? (Bilgiyi kendi cümlelerinle yaz)", "Okura bir deney ya da şaşırtıcı bilgi ver."],
  mizah: ["Komik kahramanın kim? Garip bir huyu var mı?", "Hangi karışıklık çıkıyor?", "Komik son nasıl?"],
  hayvan: ["Hangi hayvan? Nerede yaşıyor?", "Başına ne geliyor ya da ne yapıyor?", "Okur bu hayvan hakkında ne öğreniyor?"],
  siir: ["Neyi anlatmak istiyorsun? Bir duygu, bir mevsim, bir yer…", "Kafiyeli dizeler dene: aynı sesle biten kelimeler", "Son dizende okuru şaşırt!"],
  tarih: ["Hangi dönemde, hangi yerde geçiyor?", "O dönemde insanlar nasıl yaşıyordu?", "Kahramanın tarihî bir olaya nasıl tanık oluyor?"],
};
export const fiyat = (k) => Math.min(45, 10 + Math.round(k.sayfalar.reduce((a, p) => a + words(p.m), 0) / 8));
export const kitapKelime = (k) => k.sayfalar.reduce((a, p) => a + words(p.m), 0);

export function kapakHTML(k, buyuk) {
  const c = k.renk || "#1d2f6f", acik = ["#e5b42c", "#f3ead2", "#ff8ab8", "#13b5a8"].includes(c); const yc = acik ? "#1b1536" : "#fff";
  const bg = { duz: c, cizgi: `repeating-linear-gradient(45deg,${c} 0 14px,rgba(255,255,255,.12) 14px 28px),${c}`, nokta: `radial-gradient(rgba(255,255,255,.22) 3px,transparent 4px) 0 0/22px 22px,${c}`, yildiz: `radial-gradient(#fff 1px,transparent 2px) 0 0/30px 30px,radial-gradient(#fff 1.5px,transparent 2px) 15px 15px/30px 30px,${c}` }[k.desen || "duz"];
  return `<div class="kp ${buyuk ? "b" : ""}" style="background:${bg};color:${yc}"><div class="kp-tur">${esc(turAd(k.tur))}</div><div class="kp-r">${k.resim || "📖"}</div><div class="kp-b">${esc(k.baslik || "Adsız kitap")}</div><div class="kp-y">${esc(k.yazar || "")}</div></div>`;
}

export function kitap(el, kaydet) {
  const ad = (window.DSA_ME?.name || "").trim();
  let L = (window.DSA_KITAP?.get() || []).map((k) => ({ ...k }));
  let cur = null, sekme = "kapak", sayfa = 0, tmr = 0;
  const sakla = (hemen) => { clearTimeout(tmr); tmr = setTimeout(() => window.DSA_KITAP?.set(L), hemen ? 0 : 900); };
  const yeni = () => ({ id: Math.random().toString(36).slice(2, 9), baslik: "", tur: "macera", renk: "#1d2f6f", resim: "🐉", desen: "duz", yazar: ad, sayfalar: [{ m: "", r: "", c: "#fffdf6" }], yayinda: false, satis: 0 });

  function liste() {
    cur = null;
    el.innerHTML = `<div class="ks"><div class="ks-top"><h2>📚 Kitaplarım</h2><span class="small">Kitabını yaz, kapağını tasarla, yayınla. Yayınlanan kitaplar <a href="#oyun-kafe">☕ Torunka Kafe</a>'nin rafında satılır!</span></div>
      <div class="ks-raf">${L.map((k, i) => `<button class="ks-kitap" data-i="${i}">${kapakHTML(k)}<span>${k.yayinda ? `✅ Rafta · ${k.satis || 0} satış` : "✏️ Taslak"}</span></button>`).join("")}${L.length < 6 ? `<button class="ks-yeni" data-c="yeni"><span>➕</span>Yeni kitap yaz</button>` : ""}</div>
      ${L.length ? "" : `<div class="ks-bos">Henüz kitabın yok. İlk kitabını yazmaya ne dersin? Masal, macera, gizem, şiir… Ne istersen!</div>`}</div>`;
    el.querySelectorAll("[data-i]").forEach((b) => b.onclick = () => { cur = L[+b.dataset.i]; sekme = "kapak"; sayfa = 0; edit(); });
    const y = el.querySelector('[data-c="yeni"]'); if (y) y.onclick = () => { cur = yeni(); L.push(cur); sakla(true); sekme = "kapak"; sayfa = 0; edit(); };
  }
  function edit() {
    const k = cur;
    el.innerHTML = `<div class="ks"><div class="ks-top"><button class="lnk" data-c="geri">← Kitaplarım</button><div class="ks-sekme">${[["kapak", "1. Kapak"], ["sayfa", "2. Sayfalar"], ["yayin", "3. Yayınla"]].map(([s, t]) => `<button data-s="${s}" class="${sekme === s ? "on" : ""}">${t}</button>`).join("")}</div><button class="btn2 sm" data-c="oku">📖 Kitabı oku</button></div>
      <div class="ks-ed">${sekme === "kapak" ? kapakEd(k) : sekme === "sayfa" ? sayfaEd(k) : yayinEd(k)}</div></div>`;
    el.querySelector('[data-c="geri"]').onclick = () => { sakla(true); liste(); };
    el.querySelectorAll("[data-s]").forEach((b) => b.onclick = () => { sekme = b.dataset.s; edit(); });
    el.querySelector('[data-c="oku"]').onclick = () => oku(k);
    bind(k);
  }
  const kapakEd = (k) => `<div class="ks-2"><div>${kapakHTML(k, true)}</div><div>
      <label>Kitabın adı</label><input data-f="baslik" maxlength="40" value="${esc(k.baslik)}" placeholder="Örnek: Kayıp Lale'nin Sırrı">
      <label>Yazar</label><input data-f="yazar" maxlength="40" value="${esc(k.yazar)}">
      <label>Tür</label><div class="dk-ch">${TURLER.map(([v, t, i]) => `<button data-o="tur" data-v="${v}" class="${k.tur === v ? "on" : ""}">${i} ${t}</button>`).join("")}</div>
      <label>Kapak rengi</label><div class="ks-renk">${KRENK.map((c) => `<button data-o="renk" data-v="${c}" class="${k.renk === c ? "on" : ""}" style="background:${c}"></button>`).join("")}</div>
      <label>Desen</label><div class="dk-ch">${Object.entries(DESEN).map(([v, t]) => `<button data-o="desen" data-v="${v}" class="${k.desen === v ? "on" : ""}">${t}</button>`).join("")}</div>
      <label>Kapak resmi</label><div class="ks-res">${RESIM.map((r) => `<button data-o="resim" data-v="${r}" class="${k.resim === r ? "on" : ""}">${r}</button>`).join("")}</div>
      <button class="btn" data-s="sayfa" style="margin-top:12px">Sayfaları yazmaya geç →</button></div></div>`;
  const sayfaEd = (k) => { const p = k.sayfalar[sayfa]; const ip = IPUCU[k.tur] || IPUCU.macera; const yer = sayfa === 0 ? 0 : sayfa === k.sayfalar.length - 1 && k.sayfalar.length > 2 ? 2 : 1;
    return `<div class="ks-say"><div class="ks-sn">${k.sayfalar.map((_, i) => `<button data-p="${i}" class="${i === sayfa ? "on" : ""}">${i + 1}</button>`).join("")}${k.sayfalar.length < 8 ? `<button data-c="ekle">+ Sayfa</button>` : ""}</div>
      <div class="ks-2"><div class="ks-sayfa" style="background:${p.c}"><div class="ks-sr">${p.r || ""}</div><div class="ks-sm">${esc(p.m) || "<i style='opacity:.5'>Yazdıkların burada görünecek…</i>"}</div><div class="ks-no">${sayfa + 1}</div></div>
      <div><div class="pj-tip">💬 <b>${["Giriş", "Gelişme", "Sonuç"][yer]} ipucu:</b> ${esc(ip[yer])}</div>
        <label>${sayfa + 1}. sayfa <span class="${words(p.m) >= 15 ? "ok" : "muted"}" data-w>(${words(p.m)} kelime${words(p.m) < 15 ? " · en az 15" : " ✓"})</span></label><textarea data-m rows="7" maxlength="600" placeholder="Bu sayfada ne oluyor?">${esc(p.m)}</textarea>
        <label>Sayfa resmi</label><div class="ks-res sm"><button data-r="" class="${!p.r ? "on" : ""}">✖</button>${RESIM.map((r) => `<button data-r="${r}" class="${p.r === r ? "on" : ""}">${r}</button>`).join("")}</div>
        <label>Sayfa rengi</label><div class="ks-renk">${["#fffdf6", "#fdf0d5", "#e8f4ff", "#eefbe9", "#fde8f0", "#f1ecff"].map((c) => `<button data-pc="${c}" class="${p.c === c ? "on" : ""}" style="background:${c};border:1px solid #ccc"></button>`).join("")}</div>
        <div class="row" style="margin-top:10px">${sayfa > 0 ? `<button class="btn2" data-p="${sayfa - 1}">← Önceki</button>` : ""}${sayfa < k.sayfalar.length - 1 ? `<button class="btn2" data-p="${sayfa + 1}">Sonraki →</button>` : k.sayfalar.length < 8 ? `<button class="btn2" data-c="ekle">+ Yeni sayfa</button>` : ""}${k.sayfalar.length > 1 ? `<button class="lnk" data-c="sil">Bu sayfayı sil</button>` : ""}</div></div></div></div>`; };
  const kontrol = (k) => [["Kitabın bir adı var", !!k.baslik.trim()], ["En az 3 sayfa", k.sayfalar.length >= 3], ["Her sayfada en az 15 kelime", k.sayfalar.every((p) => words(p.m) >= 15)], ["Kapak resmi seçildi", !!k.resim]];
  const yayinEd = (k) => { const K = kontrol(k), ok = K.every((x) => x[1]);
    return `<div class="ks-2"><div>${kapakHTML(k, true)}</div><div><h3>📦 Yayına hazır mı?</h3><ul class="crs-ist">${K.map(([t, v]) => `<li class="${v ? "ok" : ""}">${v ? "✅" : "⬜"} ${t}</li>`).join("")}</ul>
      <p>Toplam <b>${kitapKelime(k)}</b> kelime · Kafedeki satış fiyatı: <b>🪙 ${fiyat(k)} akçe</b> <span class="small">(kitap uzadıkça fiyatı artar)</span></p>
      ${k.yayinda ? `<p class="pill ok">✅ Bu kitap Torunka Kafe'nin rafında. ${k.satis || 0} kez satıldı.</p><p class="small">Değişiklik yaparsan raftaki kitap da güncellenir.</p>` : ""}
      <div class="row"><button class="btn big" data-c="yayinla" ${ok ? "" : "disabled"}>${k.yayinda ? "🔄 Güncelle ve öğretmenime gönder" : "🚀 Yayınla ve rafa koy"}</button><button class="btn2" data-c="yazdir">🖨️ Yazdır</button></div>
      ${ok ? "" : `<p class="small muted">Yayınlamak için listedeki her maddeyi tamamla.</p>`}<p class="small">Yayınladığın kitap öğretmenine de gider.</p>
      <button class="lnk" data-c="kitsil" style="color:#c8302e">Bu kitabı sil</button></div></div>`; };

  function bind(k) {
    const q = (s) => el.querySelector(s);
    el.querySelectorAll("[data-f]").forEach((x) => x.oninput = () => { k[x.dataset.f] = x.value; const kp = el.querySelector(".kp.b"); if (kp) kp.outerHTML = kapakHTML(k, true); sakla(); });
    el.querySelectorAll("[data-o]").forEach((b) => b.onclick = () => { k[b.dataset.o] = b.dataset.v; sakla(); edit(); });
    el.querySelectorAll("[data-p]").forEach((b) => b.onclick = () => { sayfa = +b.dataset.p; edit(); });
    const ek = el.querySelectorAll('[data-c="ekle"]'); ek.forEach((b) => b.onclick = () => { k.sayfalar.push({ m: "", r: "", c: k.sayfalar[sayfa].c }); sayfa = k.sayfalar.length - 1; sakla(); edit(); });
    if (q('[data-c="sil"]')) q('[data-c="sil"]').onclick = () => { if (!confirmLite("Bu sayfa silinsin mi?")) return; k.sayfalar.splice(sayfa, 1); sayfa = Math.max(0, sayfa - 1); sakla(); edit(); };
    if (q("[data-m]")) q("[data-m]").oninput = (e) => { const p = k.sayfalar[sayfa]; p.m = e.target.value; const sm = q(".ks-sm"); if (sm) sm.textContent = p.m; const w = words(p.m); q("[data-w]").textContent = `(${w} kelime${w < 15 ? " · en az 15" : " ✓"})`; q("[data-w]").className = w >= 15 ? "ok" : "muted"; sakla(); };
    el.querySelectorAll("[data-r]").forEach((b) => b.onclick = () => { k.sayfalar[sayfa].r = b.dataset.r; sakla(); edit(); });
    el.querySelectorAll("[data-pc]").forEach((b) => b.onclick = () => { k.sayfalar[sayfa].c = b.dataset.pc; sakla(); edit(); });
    if (q('[data-c="yayinla"]')) q('[data-c="yayinla"]').onclick = async () => { const ilk = !k.yayinda; k.yayinda = true; sakla(true); try { await kaydet(k); } catch {} window.confetti && window.confetti(); toast(ilk ? "📚 Kitabın Torunka Kafe'nin rafında!" : "Kitabın güncellendi."); edit(); };
    if (q('[data-c="yazdir"]')) q('[data-c="yazdir"]').onclick = () => yazdir(k);
    if (q('[data-c="kitsil"]')) q('[data-c="kitsil"]').onclick = () => { if (!confirmLite("Kitabın tamamen silinsin mi?")) return; L = L.filter((x) => x !== k); sakla(true); liste(); };
  }
  // tarayıcı onay penceresi yerine sayfa içi küçük onay (window.confirm kullanılmaz)
  function confirmLite(msg) { const ok = el.dataset.onay === msg; el.dataset.onay = ok ? "" : msg; if (!ok) toast(msg + " Onaylamak için tekrar bas."); return ok; }
  function oku(k) {
    let i = -1; const d = document.createElement("div"); d.className = "modal-bg";
    const ciz = () => { d.innerHTML = `<div class="modal ks-okur"><div class="ks-kitapac ${i < 0 ? "kapak" : ""}">${i < 0 ? kapakHTML(k, true) : `<div class="ks-sayfa b" style="background:${k.sayfalar[i].c}"><div class="ks-sr">${k.sayfalar[i].r || ""}</div><div class="ks-sm">${esc(k.sayfalar[i].m)}</div><div class="ks-no">${i + 1}</div></div>`}</div>
      <div class="row" style="justify-content:space-between;margin-top:10px"><button class="btn2" data-x="-1" ${i < 0 ? "disabled" : ""}>← Geri</button><span>${i < 0 ? "Kapak" : `${i + 1} / ${k.sayfalar.length}`}</span>${i < k.sayfalar.length - 1 ? `<button class="btn2" data-x="1">Sayfayı çevir →</button>` : `<button class="btn" data-x="0">Kapat</button>`}</div></div>`;
      d.querySelectorAll("[data-x]").forEach((b) => b.onclick = () => { const v = +b.dataset.x; if (!v) return d.remove(); i += v; ciz(); d.querySelector(".ks-kitapac").classList.add(v > 0 ? "cevir" : "geri"); }); };
    document.body.appendChild(d); ciz(); d.onclick = (e) => { if (e.target === d) d.remove(); };
  }
  function yazdir(k) {
    const f = document.createElement("iframe"); f.style.cssText = "position:fixed;width:0;height:0;border:0"; document.body.appendChild(f);
    f.contentDocument.write(`<html><head><meta charset="utf-8"><title>${esc(k.baslik)}</title><style>body{font-family:Georgia,serif;margin:0}.p{page-break-after:always;min-height:95vh;padding:2.5cm;box-sizing:border-box;font-size:18pt;line-height:1.6}.k{text-align:center;padding-top:6cm}.k .r{font-size:120pt}.k h1{font-size:34pt}.r2{font-size:60pt;text-align:center}</style></head><body>
      <div class="p k"><div class="r">${k.resim}</div><h1>${esc(k.baslik)}</h1><p>${esc(k.yazar)}</p><p style="font-size:12pt">${esc(turAd(k.tur))}</p></div>${k.sayfalar.map((p, i) => `<div class="p">${p.r ? `<div class="r2">${p.r}</div>` : ""}<p>${esc(p.m).replace(/\n/g, "<br>")}</p><p style="text-align:center;font-size:11pt">${i + 1}</p></div>`).join("")}</body></html>`);
    f.contentDocument.close(); setTimeout(() => { f.contentWindow.print(); setTimeout(() => f.remove(), 2000); }, 300);
  }
  liste();
}
