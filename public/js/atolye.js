// Sanat Atölyeleri: Ebru, Çini, Kilim, Tezhip — tarayıcıda gerçek üretim.
// Her atölye mount(el, { save }) ile açılır. save(canvas, { ad, not }) eseri öğretmene gönderir.

import { startCarsi } from "./carsi.js";
const toast = (m) => window.toast && window.toast(m);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const ATOLYE = [
  { key: "ebru", ad: "Ebru Teknesi", renk: "#13b5a8", kisa: "Suya boya damlat, bizle çek, tarakla tara. Gerçek ebru gibi akar!", ipucu: "Battal, gelgit, taraklı ebru ve bülbül yuvası" },
  { key: "cini", ad: "Çini Atölyesi", renk: "#1f4e9c", kisa: "İznik renkleriyle kendi çini karonu boya, sırla, duvara diz.", ipucu: "Lale, karanfil, rumi, hatayi damgaları" },
  { key: "kilim", ad: "Kilim Tezgâhı", renk: "#a8272b", kisa: "İlmek ilmek kilim doku. Motiflerin dört yöne aynalanır.", ipucu: "Elibelinde, koçboynuzu, nazarlık, hayat ağacı" },
  { key: "tezhip", ad: "Tezhip Masası", renk: "#c9a227", kisa: "Altın ve lacivertle dönen bir şemse (güneş süsü) çiz.", ipucu: "6, 8, 12 ya da 16 kollu simetri" },
];

/* ---------------------------------------------------------------- ortak araçlar */
export function shell(el, a, toolsHtml, help) {
  el.innerHTML = `<div class="atl" style="--c:${a.renk}">
    <div class="atl-side">
      <div class="atl-help">${help}</div>
      ${toolsHtml}
      <div class="atl-actions">
        <button class="btn2" data-act="undo">↶ Geri al</button>
        <button class="btn2" data-act="clear">Baştan başla</button>
      </div>
      <div class="atl-save">
        <label>Eserinin adı</label><input type="text" data-act="name" maxlength="60" placeholder="Örnek: Mavi lale karom">
        <label>Bu eserde ne denedin? (kısa)</label><textarea data-act="note" maxlength="400" placeholder="Hangi motifi, rengi neden seçtin?"></textarea>
        <button class="btn" data-act="save" style="width:100%;margin-top:10px">Teslim et ✅</button><button class="btn2" data-act="png" style="width:100%;margin-top:6px">Bilgisayarıma indir</button>
      </div>
    </div>
    <div class="atl-stage"><div class="stage-top"><span>👉 Bitirince yeşil düğmeye bas, eserin öğretmenine gitsin.</span><button class="btn bigsave" data-act="save2">✅ Bitirdim, teslim et</button></div><canvas class="atl-cv"></canvas><div class="atl-extra"></div></div>
  </div>`;
  return { cv: el.querySelector(".atl-cv"), q: (s) => el.querySelector(s), qa: (s) => [...el.querySelectorAll(s)] };
}
export function pal(colors, on = 0, name = "pal") {
  return `<div class="pal atl-pal" data-pal="${name}">${colors.map(([c, ad], i) => `<button data-c="${c}" title="${esc(ad)}" aria-label="${esc(ad)}" style="background:${c}" class="${i === on ? "on" : ""}"></button>`).join("")}</div>`;
}
export function bindPal(root, name, cb) {
  root.querySelectorAll(`[data-pal="${name}"] button`).forEach((b) => b.onclick = () => {
    root.querySelectorAll(`[data-pal="${name}"] button`).forEach((x) => x.classList.remove("on")); b.classList.add("on"); cb(b.dataset.c, b.title);
  });
}
export function seg(name, items, on = 0) {
  return `<div class="seg" data-seg="${name}">${items.map(([v, t], i) => `<button data-v="${v}" class="${i === on ? "on" : ""}">${t}</button>`).join("")}</div>`;
}
export function bindSeg(root, name, cb) {
  root.querySelectorAll(`[data-seg="${name}"] button`).forEach((b) => b.onclick = () => {
    root.querySelectorAll(`[data-seg="${name}"] button`).forEach((x) => x.classList.remove("on")); b.classList.add("on"); cb(b.dataset.v);
  });
}
export const pos = (cv, e) => { const r = cv.getBoundingClientRect(); const t = e.touches ? e.touches[0] : e; return [(t.clientX - r.left) * cv.width / r.width, (t.clientY - r.top) * cv.height / r.height]; };
export function pointer(cv, { down, move, up }) {
  let on = false;
  cv.style.touchAction = "none";
  cv.onpointerdown = (e) => { on = true; cv.setPointerCapture(e.pointerId); down && down(pos(cv, e), e); };
  cv.onpointermove = (e) => { if (on && move) move(pos(cv, e), e); };
  cv.onpointerup = cv.onpointercancel = (e) => { if (!on) return; on = false; up && up(pos(cv, e), e); };
}
const KONTROL = {
  tasarim: ["Başlığım büyük ve kolay okunuyor", "Yazı ile arka plan renkleri birbirinden ayrılıyor", "Tasarım kendi emeğim, kopya değil", "Yazım hatası yok"],
  renk: ["Paletimde en az 4 renk var", "Kontrast ölçerde yazım okunaklı çıktı", "Rozetime yazı ekledim"],
  piksel: ["Çizimim ne olduğu anlaşılıyor", "En az 2 renk kullandım", "Kendi çizimim"],
  animasyon: ["En az 4 kare çizdim", "Oynatınca hareket anlaşılıyor", "Kendi çizimim"],
  storyboard: ["6 karenin hepsini çizdim", "Hikâyemin başı, ortası, sonu var", "Her kareye açıklama yazdım"],
  karakter: ["Karakterime ad verdim", "Gücünü ve hikâyesini yazdım", "Renkleri kişiliğine uygun seçtim"],
  foto: ["Fotoğrafta insan yüzü yok", "Ana nesne üçler çizgisine yakın", "Işığını/rengini düzenledim"],
  kinetik: ["Yazım hatası yok", "Hareket mesajıma uygun", "Okunaklı renkler seçtim"],
  oyunkart: ["Oyunumun adı var", "3 kuralı da yazdım", "Kim kazanır ve adil oyun kuralı yazılı", "Oyun alanını çizdim"],
  usta: ["Sanatçının yöntemini kullandım", "Eserim kendi fikrim", "Eserime ad verdim"],
  _: ["Eserim bitti, eksik yer yok", "Kendi emeğimle yaptım", "Ne yaptığımı bir cümleyle yazdım"],
};
// Erken bitirenler için meydan okuma kartları (her lab'a özel + genel). ⭐ sayısı zorluk.
export const MEYDAN = {
  ebru: [["⭐", "Sadece 2 renkle bir ebru yap. Az renk, güçlü etki!"], ["⭐⭐", "Taraklı (gelgit) bir zemin yap, üstüne tek bir lale çiz."], ["⭐⭐", "Gün batımı renkleriyle (kırmızı, turuncu, sarı) bir battal ebru yap."], ["⭐⭐⭐", "Ortada bir papatya, köşelerde dört küçük karanfil olsun."], ["⭐⭐⭐", "Bir mevsimi ebruyla anlat: renkleri ona göre seç ve adını mevsim koy."]],
  cini: [["⭐", "Sadece mavi ve beyazla bir karo yap (İznik'in en sevilen ikilisi)."], ["⭐⭐", "Her köşede aynı motif, ortada farklı bir motif olsun."], ["⭐⭐", "Domates kırmızısı ile bir lale bordürü yap."], ["⭐⭐⭐", "4 karoyu yan yana koyunca büyük bir çiçek oluşacak bir karo tasarla."]],
  kilim: [["⭐", "Sadece 3 renk kullanarak bir kilim doku."], ["⭐⭐", "Elibelinde motifini tekrar ederek bir sıra yap."], ["⭐⭐", "Kilimin üst ve alt yarısı ayna gibi aynı olsun (simetri)."], ["⭐⭐⭐", "Kilimine bir dilek sakla: bereket için koçboynuzu, koruma için göz motifi koy ve notuna yaz."]],
  tezhip: [["⭐", "Sadece altın ve lacivertle bir şemse yap."], ["⭐⭐", "8 yaprak simetrisiyle bir şemse yap."], ["⭐⭐⭐", "Hatayi ve rumiyi birlikte kullan, notunda farkını yaz."]],
  tasarim: [["⭐", "Aynı afişi 3 kelimeyle yeniden yap. Az kelime, büyük etki!"], ["⭐⭐", "Sadece 2 renk ve 1 şekil kullanarak bir kulüp afişi yap."], ["⭐⭐", "Okul kütüphanesi için 'Kitap oku' afişi yap; başlık uzaktan okunmalı."], ["⭐⭐⭐", "Bir film için afiş yap ama filmin adını değil, sadece bir ipucu yaz. Arkadaşın tahmin etsin!"], ["⭐⭐⭐", "Bir Türk motifini (lale, çintemani) modern bir afişte kullan."]],
  renk: [["⭐", "Sadece 'soğuk' renklerden bir palet yap."], ["⭐⭐", "Bir duyguya (sevinç, merak, huzur) palet yap ve adını duygu koy."], ["⭐⭐⭐", "Kontrast ölçerde en yüksek puanı alan yazı-zemin çiftini bul."]],
  piksel: [["⭐", "Sadece 3 renkle bir meyve çiz."], ["⭐⭐", "Kendi karakterinin 16×16 piksel hâlini çiz."], ["⭐⭐", "Bir emoji tasarla: daha önce olmayan bir yüz ifadesi."], ["⭐⭐⭐", "Bir oyun için 'can' (kalp), 'altın' ve 'anahtar' simgelerini aynı stilde çiz."]],
  animasyon: [["⭐", "Zıplayan bir top: yere değince yassılsın!"], ["⭐⭐", "Açan bir çiçek: en az 6 kare."], ["⭐⭐", "Bir harf, başka bir harfe dönüşsün (A → B)."], ["⭐⭐⭐", "Bir göz kırpma ve gülümseme animasyonu: 8 kare."]],
  storyboard: [["⭐", "Kelimesiz bir hikâye: hiç yazı kullanmadan anlat."], ["⭐⭐", "Sonu sürpriz biten bir hikâye planla."], ["⭐⭐⭐", "Bir kareyi çok yakın, birini çok uzak çekim gibi çiz."]],
  karakter: [["⭐", "Karakterine bir yardımcı hayvan tasarla."], ["⭐⭐", "Karakterinin 'kötü' rakibini tasarla; renkleri zıt olsun."], ["⭐⭐⭐", "Karakterin bir Türk motifinden ilham alsın (lale, kilim, çini) ve notunda anlat."]],
  foto: [["⭐", "Bir nesneyi yukarıdan (kuş bakışı) çek."], ["⭐⭐", "Sadece tek renkte nesnelerden bir fotoğraf kompozisyonu yap."], ["⭐⭐⭐", "Aynı nesneyi iki farklı ışıkta düzenle, hangisi daha güzel, notuna yaz."]],
  kinetik: [["⭐", "Adını hareketlendir: harfler senin gibi davransın!"], ["⭐⭐", "'Zıpla', 'Kaç', 'Uyu' gibi bir fiili, anlamına uygun hareketle yaz."], ["⭐⭐⭐", "Bir atasözünü hareketli yazıyla anlat."]],
  oyunkart: [["⭐", "Oyununa bir 'şans kartı' kuralı ekle."], ["⭐⭐", "Oyununu 2 değil 4 kişilik yap ve kuralları ona göre değiştir."], ["⭐⭐⭐", "Geleneksel bir oyunu (mangala, beştaş, esir) yeni bir kuralla yeniden tasarla."]],
  usta: [["⭐", "Mondrian gibi ama sadece 2 renk kullan."], ["⭐⭐", "Kaleydoskopta bir kar tanesi yap (6 kol)."], ["⭐⭐", "Warhol dörtlüsünde en sevdiğin yemeği çiz."], ["⭐⭐", "Escher karosunda bir balık ya da kuş şekli çıkarmayı dene."], ["⭐⭐⭐", "Seurat gibi noktalarla bir gün batımı yap: kırmızı ve sarı noktalar uzaktan turuncu görünsün."], ["⭐⭐⭐", "Vera Molnár gibi: düzenden düzensizliğe geçen bir desen yap ve adını sen koy."]],
  _: [["⭐", "Eserini sadece 3 renkle yeniden yap."], ["⭐⭐", "Aynı eseri bir başka mevsim için yeniden tasarla."], ["⭐⭐⭐", "Bir arkadaşının eserinden ilham al, kendi yorumunu yap; notuna kimden ilham aldığını yaz."]],
};
export function meydanCard(key, S, onAccept) {
  const L = MEYDAN[key] || MEYDAN._; const done = S.meydanDone || (S.meydanDone = new Set());
  const pool = L.filter((_, i) => !done.has(i)); const pick = pool.length ? pool[Math.floor(Math.random() * pool.length)] : L[Math.floor(Math.random() * L.length)];
  const d = document.createElement("div"); d.className = "modal-bg";
  d.innerHTML = `<div class="modal meydan"><div class="mdz-top">🎯 MEYDAN OKUMA <span>${pick[0]}</span></div><p class="mdz-txt">${esc(pick[1])}</p><p class="small muted">Kabul edersen görev ekranın üstünde durur. Bitirip teslim edince ⭐ kazanırsın. 3 meydan okuma = <b>🎯 Meydan Okuyucu</b> rozeti!</p><div class="row" style="justify-content:space-between;margin-top:12px"><button class="btn2" data-m="yeni">🎲 Başka kart</button><button class="btn2" data-m="x">Şimdilik hayır</button><button class="btn" data-m="ok">Kabul ediyorum! 💪</button></div></div>`;
  document.body.appendChild(d);
  d.querySelector('[data-m="x"]').onclick = () => d.remove();
  d.querySelector('[data-m="yeni"]').onclick = () => { d.remove(); meydanCard(key, S, onAccept); };
  d.querySelector('[data-m="ok"]').onclick = () => { d.remove(); done.add(L.indexOf(pick)); S.meydan = pick[0] + " " + pick[1]; const b = S.q(".mdz-bar"); if (b) { b.hidden = false; b.querySelector("span").textContent = S.meydan; } onAccept && onAccept(); };
}
// Eseri 3D nesne olarak göster: çini duvarda karo, kilim asılı halı, ebru masada kâğıt, tezhip kitap sayfası, piksel → voksel heykel
const TUR3D = { ebru: "ebru", cini: "cini", kilim: "kilim", tezhip: "tezhip", piksel: "piksel" };
const AD3D = { ebru: "Ebru kâğıdı masada", cini: "Çini karolar duvarda (sırlı ve parlak)", kilim: "Kilim duvarda asılı", tezhip: "Tezhip, kitap sayfasında", piksel: "Piksel sanatın 3D voksel heykel oldu!" };
export function goster3D(canvas, key) {
  const d = document.createElement("div"); d.className = "modal-bg";
  d.innerHTML = `<div class="modal g3-modal"><div class="g3-top"><b>🧊 ${AD3D[key] || "Eserin sergide, spot ışığı altında"}</b><span class="small">Sürükle: döndür · Tekerlek: yakınlaş</span><button class="btn2 sm" data-x>Kapat ✕</button></div><div class="g3-box"><div class="h3d-yuk">3D sahne hazırlanıyor…</div></div></div>`;
  document.body.appendChild(d); const kapat = () => d.remove(); d.querySelector("[data-x]").onclick = kapat; d.onclick = (e) => { if (e.target === d) kapat(); };
  const kopya = document.createElement("canvas"); kopya.width = canvas.width; kopya.height = canvas.height; kopya.getContext("2d").drawImage(canvas, 0, 0);
  window.DSA_3D().then(({ viewer3D }) => { const box = d.querySelector(".g3-box"); if (!box) return; box.innerHTML = ""; viewer3D(box, kopya, TUR3D[key] || "cerceve"); }).catch(() => { d.querySelector(".g3-box").innerHTML = "<p style='padding:30px'>Bu bilgisayarda 3D açılamadı.</p>"; });
}
export function wireSave(S, mount, getCanvas, key) {
  if (["ebru", "cini", "kilim", "tezhip"].includes(key)) try { startCarsi(S, key); } catch (e) { console.error(e); }
  const top0 = S.q(".stage-top"); if (top0 && window.DSA_3DOK?.() && window.DSA_3D && !S.q('[data-act="g3"]')) { top0.querySelector("span")?.insertAdjacentHTML("afterend", `<button class="btn2 g3-btn" data-act="g3">🧊 3D'de gör</button>`); S.q('[data-act="g3"]').onclick = () => goster3D(getCanvas(), key); }
  // meydan okuma çubuğu + düğmesi
  const top = S.q(".stage-top");
  if (top && !S.q(".mdz-bar")) { top.insertAdjacentHTML("afterend", `<div class="mdz-bar" hidden>🎯 <span></span> <button class="lnk" data-act="mdzx">bırak</button></div>`); top.querySelector("span").insertAdjacentHTML("afterend", `<button class="btn2 mdz-btn" data-act="mdz">🎯 Meydan okuma</button>`); S.q('[data-act="mdz"]').onclick = () => meydanCard(key, S); S.q('[data-act="mdzx"]').onclick = () => { S.meydan = null; S.q(".mdz-bar").hidden = true; }; }
  // Büyük kaydet düğmesi: ad ve not için ortada kocaman bir pencere açar (küçük öğrenciler kenardaki kutuyu görmeyebiliyor)
  S.q('[data-act="save2"]').onclick = () => {
    const d = document.createElement("div"); d.className = "modal-bg";
    d.innerHTML = `<div class="modal"><h2>Eserini kaydet 🎉</h2><img src="${getCanvas().toDataURL("image/jpeg", 0.7)}" alt="Eserinin önizlemesi"><label>1. Eserine bir ad ver</label><input id="mName" maxlength="60" placeholder="Örnek: Mavi lale afişim" value="${esc(S.q('[data-act="name"]').value)}"><label>2. Ne yaptın, neden böyle yaptın? (bir cümle yeter)</label><textarea id="mNote" maxlength="400" rows="2" placeholder="Örnek: Lale motifi kullandım çünkü...">${esc(S.q('[data-act="note"]').value)}</textarea><label>3. Kontrol listesi: hepsini işaretle</label><div class="klist">${(KONTROL[key] || KONTROL._).map((k, i) => `<label class="chk"><input type="checkbox" data-kl="${i}"><span>${esc(k)}</span></label>`).join("")}</div><div class="row" style="justify-content:space-between;margin-top:12px"><button class="btn2" id="mX">Vazgeç</button><button class="btn bigsave" id="mOk" disabled>Teslim et ✅</button></div></div>`;
    document.body.appendChild(d); d.querySelector("#mName").focus();
    const kl = [...d.querySelectorAll("[data-kl]")]; const ok = d.querySelector("#mOk");
    kl.forEach((c) => c.onchange = () => { ok.disabled = !kl.every((x) => x.checked); ok.textContent = ok.disabled ? `Teslim et ✅ (${kl.filter((x) => x.checked).length}/${kl.length})` : "Teslim et ✅"; });
    ok.textContent = `Teslim et ✅ (0/${kl.length})`;
    d.querySelector("#mX").onclick = () => d.remove();
    d.querySelector("#mOk").onclick = () => { S.q('[data-act="name"]').value = d.querySelector("#mName").value; S.q('[data-act="note"]').value = d.querySelector("#mNote").value; S.kontrol = (KONTROL[key] || KONTROL._).slice(); d.remove(); S.q('[data-act="save"]').click(); };
  };
  S.q('[data-act="png"]').onclick = () => { const a = document.createElement("a"); a.download = key + "-eserim.png"; a.href = getCanvas().toDataURL("image/png"); a.click(); };
  S.q('[data-act="save"]').onclick = async (e) => {
    if (!S.kontrol) { S.q('[data-act="save2"]').click(); return; }
    let ad = S.q('[data-act="name"]').value.trim(); const not = S.q('[data-act="note"]').value.trim();
    if (ad.length < 2) { ad = "Eserim " + new Date().toLocaleDateString("tr-TR"); S.q('[data-act="name"]').value = ad; }
    e.target.disabled = true; e.target.textContent = "Gönderiliyor…";
    try { await mount.save(getCanvas(), { ad, not, atolye: key, kontrol: S.kontrol || [], meydan: S.meydan || "" }); S.kontrol = null; const hadM = !!S.meydan; S.meydan = null; const mb = S.q(".mdz-bar"); if (mb) mb.hidden = true; e.target.textContent = "Gönderildi ✓ Yeni bir eser daha yap!"; if (!(S.afterSave && S.afterSave())) setTimeout(() => (getCanvas()?.isConnected && meydanCard(key, S)), hadM ? 1800 : 1400); }
    catch (er) { toast(er.message); e.target.textContent = "Teslim et ✅"; }
    setTimeout(() => { e.target.disabled = false; e.target.textContent = "Teslim et ✅"; }, 2500);
  };
}
// kâğıt / su dokusu (bir kez üretilip saklanır)
const noiseCache = {};
export function noise(w, h, amt, seed = 7) {
  const k = w + "x" + h + ":" + amt; if (noiseCache[k]) return noiseCache[k];
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); const d = x.createImageData(w, h);
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (rnd() - 0.5) * amt; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); return (noiseCache[k] = c);
}

/* ================================================================ 1. EBRU */
// Matematiksel ebru (Jaffer & Lu): damla, mevcut boyaları dışarı iter; biz ve tarak boyaları çizgi yönünde sürükler.
function ebru(el, mount) {
  const a = ATOLYE[0];
  const COLS = [["#1d3f8f", "Çivit mavisi"], ["#c8302e", "Lâl kırmızı"], ["#e5b42c", "Sarı aşı boyası"], ["#2f7d5b", "Yeşil"], ["#f4ecd8", "Kemik beyazı"], ["#1b1b24", "İs siyahı"], ["#d9773a", "Turuncu"], ["#7a4ea3", "Mor"], ["#5fb3c9", "Gök mavisi"]];
  const S = shell(el, a, `
    <h4>1. Teknenin rengi</h4>${pal([["#efe6cf", "Krem"], ["#cfe5e8", "Açık su"], ["#f3d9c4", "Pembe toprak"], ["#1a2747", "Gece mavisi"]], 0, "zemin")}
    <h4>2. Boya</h4>${pal(COLS, 0, "boya")}
    <h4>3. Araç</h4>${seg("arac", [["damla", "Damla"], ["serp", "Serpme"], ["biz", "Biz"], ["burgu", "Bülbül yuvası"]])}
    <h4>Çiçek ebrusu (tıkla, usta yapsın)</h4>${seg("cicek", [["lale", "🌷 Lale"], ["karanfil", "Karanfil"], ["papatya", "🌼 Papatya"], ["hatayi", "Hatayi"]], -1)}
    <label class="small">Damla / araç boyu <input type="range" data-act="size" min="8" max="90" value="38"></label>
    <h4>4. Tarama (bütün tekne)</h4>
    <div class="row"><button class="btn2" data-act="gelgit">Gelgit</button><button class="btn2" data-act="tarak">Tarak</button><button class="btn2" data-act="dikey">Dikey tarak</button><button class="btn2" data-act="dalga">Dalgalı</button></div>
    <h4>Hazır tarifler</h4>
    <div class="row"><button class="btn2" data-r="battal">Battal ebru</button><button class="btn2" data-r="gelgit">Gelgit ebru</button><button class="btn2" data-r="sal">Şal ebrusu</button><button class="btn2" data-r="lale">Lale denemesi</button></div>
    <button class="btn" data-act="kagit" style="margin-top:10px;width:100%">Kâğıdı yatır ve desen al</button>`,
    `<b>Nasıl yapılır?</b> Ebru ustası önce boyaları suya serper (<i>taş atma</i>), sonra <i>biz</i> denen sivri uçla çeker, en son kâğıdı suya yatırıp deseni alır. Sen de: <b>Damla</b> ile tıklayarak boya at → <b>Biz</b> ile sürükleyerek çek → <b>Kâğıdı yatır</b>.`);
  const W = 900, Hh = 600; const cv = S.cv; cv.width = W; cv.height = Hh; const cx = cv.getContext("2d");
  let zemin = "#efe6cf", boya = COLS[0][0], arac = "damla", size = 38;
  let drops = []; // {c, pts:Float32Array-like array [x0,y0,x1,y1...]}
  const hist = [];
  const snap = () => { hist.push(JSON.stringify({ zemin, drops: drops.map((d) => ({ c: d.c, p: Array.from(d.p, (v) => Math.round(v * 10) / 10) })) })); if (hist.length > 25) hist.shift(); };
  const restore = (s) => { const o = JSON.parse(s); zemin = o.zemin; drops = o.drops.map((d) => ({ c: d.c, p: d.p })); draw(); };
  const MAXP = 90000;
  const total = () => drops.reduce((a, d) => a + d.p.length / 2, 0);

  function resample(d) { // uzayan kenarlara nokta ekle, çok yakın noktaları at
    const p = d.p, out = []; const n = p.length / 2;
    for (let i = 0; i < n; i++) {
      const x = p[i * 2], y = p[i * 2 + 1], j = (i + 1) % n, x2 = p[j * 2], y2 = p[j * 2 + 1];
      out.push(x, y);
      const L = Math.hypot(x2 - x, y2 - y);
      if (L > 3 && total() < MAXP) { const k = Math.min(8, Math.floor(L / 3)); for (let t = 1; t <= k; t++) out.push(x + (x2 - x) * t / (k + 1), y + (y2 - y) * t / (k + 1)); }
    }
    d.p = out;
  }
  // damla, çevresindeki her noktayı dışarı iter: p' = c + (p-c)·√(1 + Δr²/|p-c|²)
  function displace(x, y, r2) { for (const d of drops) { const p = d.p; for (let i = 0; i < p.length; i += 2) { const dx = p[i] - x, dy = p[i + 1] - y, q = dx * dx + dy * dy || 1e-6; const f = Math.sqrt(1 + r2 / q); p[i] = x + dx * f; p[i + 1] = y + dy * f; } } }
  const circle = (x, y, r) => { const n = Math.max(48, Math.min(240, Math.round(r * 2.6))), pts = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; pts.push(x + Math.cos(t) * r, y + Math.sin(t) * r); } return pts; };
  // Suda yavaşça açılan damla (canlı): küçük başlar, birkaç karede büyür
  const anim = []; let animOn = false, ripples = [];
  function dropLive(x, y, r, c) { displace(x, y, 4); drops.push({ c, p: circle(x, y, 2), w: 1 }); anim.push({ x, y, r, cur: 2 }); ripples.push({ x, y, t: 0, r }); if (!animOn) { animOn = true; requestAnimationFrame(step); } }
  function step() {
    if (!document.body.contains(cv)) return;
    for (let k = anim.length - 1; k >= 0; k--) { const a = anim[k]; const nr = Math.min(a.r, a.cur + Math.max(1.2, (a.r - a.cur) * 0.22)); displace(a.x, a.y, nr * nr - a.cur * a.cur); a.cur = nr; if (nr >= a.r) anim.splice(k, 1); }
    drops.forEach(resample); ripples.forEach((q) => q.t++); ripples = ripples.filter((q) => q.t < 26);
    if (queue.length) { const f = queue.shift(); f(); drops.forEach(resample); }
    draw();
    if (anim.length || ripples.length || queue.length) requestAnimationFrame(step); else { animOn = false; cleanup(); draw(); }
  }
  const queue = []; const run = (fns) => { queue.push(...fns); if (!animOn) { animOn = true; requestAnimationFrame(step); } };
  const cleanup = () => { drops = drops.filter((d) => { const p = d.p; for (let i = 0; i < p.length; i += 2) if (p[i] > -50 && p[i] < W + 50 && p[i + 1] > -50 && p[i + 1] < Hh + 50) return true; return false; }); while (total() > MAXP && drops.length > 1) drops.shift(); };
  function addDrop(x, y, r, c) {
    displace(x, y, r * r);
    const pts = circle(x, y, r);
    drops.forEach(resample);
    drops.push({ c, p: pts });
    // çok küçülmüş ya da tekne dışına taşmış eski damlaları temizle
    drops = drops.filter((d) => { const p = d.p; for (let i = 0; i < p.length; i += 2) if (p[i] > -50 && p[i] < W + 50 && p[i + 1] > -50 && p[i + 1] < Hh + 50) return true; return false; });
    while (total() > MAXP && drops.length > 1) drops.shift();
  }
  // düz çizgi (sonsuz) boyunca çekiş: B noktasından geçen, M yönündeki çizgi
  function tine(bx, by, mx, my, alpha, lambda) {
    const L = Math.hypot(mx, my) || 1; mx /= L; my /= L; const nx = -my, ny = mx;
    for (const d of drops) { const p = d.p; for (let i = 0; i < p.length; i += 2) { const dd = Math.abs((p[i] - bx) * nx + (p[i + 1] - by) * ny); const f = alpha * lambda / (dd + lambda); p[i] += f * mx; p[i + 1] += f * my; } }
  }
  // kısa bir parça boyunca çekiş (biz): parçaya uzaklığa göre azalan sürükleme
  function stroke(x1, y1, x2, y2, rad) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy); if (L < 0.5) return;
    const mx = dx / L, my = dy / L, lambda = rad * 0.5;
    for (const d of drops) { const p = d.p; for (let i = 0; i < p.length; i += 2) {
      const px = p[i] - x1, py = p[i + 1] - y1; let t = (px * mx + py * my) / L; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = px - t * dx, qy = py - t * dy, dist = Math.hypot(qx, qy);
      if (dist > rad * 4) continue;
      const f = L * 0.9 * lambda / (dist + lambda) * Math.exp(-dist / (rad * 1.6)); p[i] += f * mx; p[i + 1] += f * my;
    } }
  }
  function swirl(x, y, rad, ang) {
    for (const d of drops) { const p = d.p; for (let i = 0; i < p.length; i += 2) {
      const dx = p[i] - x, dy = p[i + 1] - y, r = Math.hypot(dx, dy); if (r > rad * 3) continue;
      const th = ang * Math.exp(-r / rad), c = Math.cos(th), s = Math.sin(th); p[i] = x + dx * c - dy * s; p[i + 1] = y + dx * s + dy * c;
    } }
  }
  // Boya katmanı: dolgu + ince açık damar (boyalar arasındaki öd çizgisi) + koyu kenar
  const shade = (c, k) => { const n = parseInt(c.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  function paint(t) {
    t.fillStyle = zemin; t.fillRect(0, 0, W, Hh); t.lineJoin = "round";
    for (const d of drops) {
      const p = d.p; t.beginPath(); t.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) t.lineTo(p[i], p[i + 1]); t.closePath();
      t.fillStyle = d.c; t.fill();
      t.strokeStyle = "rgba(255,252,240,.30)"; t.lineWidth = 2.2; t.stroke();
      t.strokeStyle = shade(d.c, 0.72); t.globalAlpha = 0.45; t.lineWidth = 0.9; t.stroke(); t.globalAlpha = 1;
    }
    // pigment dokusu: bulutsu, düzensiz renk yoğunluğu
    t.globalAlpha = 0.16; t.globalCompositeOperation = "soft-light"; t.drawImage(blotch(), 0, 0, W, Hh); t.globalCompositeOperation = "multiply"; t.globalAlpha = 0.07; t.drawImage(noise(W, Hh, 140, 13), 0, 0); t.globalCompositeOperation = "source-over"; t.globalAlpha = 1;
  }
  let blot = null; const blotch = () => { if (blot) return blot; const c = document.createElement("canvas"); c.width = 90; c.height = 60; const x = c.getContext("2d"); const d = x.createImageData(90, 60); for (let i = 0; i < d.data.length; i += 4) { const v = 70 + Math.random() * 120; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return (blot = c); };
  function draw() {
    paint(cx);
    // su yüzeyi: tekne kenarı gölgesi, ışık yansıması, damla halkaları
    const g = cx.createRadialGradient(W / 2, Hh / 2, Hh * 0.35, W / 2, Hh / 2, W * 0.62); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(40,25,10,.30)");
    cx.fillStyle = g; cx.fillRect(0, 0, W, Hh);
    const s = cx.createLinearGradient(0, 0, W, Hh * 0.6); s.addColorStop(0, "rgba(255,255,255,.10)"); s.addColorStop(0.3, "rgba(255,255,255,0)"); cx.fillStyle = s; cx.fillRect(0, 0, W, Hh);
    for (const q of ripples) { const a = 1 - q.t / 26; cx.strokeStyle = `rgba(255,255,255,${0.45 * a})`; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(q.x, q.y, q.r * (0.9 + q.t / 14), 0, Math.PI * 2); cx.stroke(); }
  }
  const extra = S.q(".atl-extra");
  extra.innerHTML = `<p class="small muted" style="margin:6px 0 0">İpucu: Gerçek ebruda her damla bir öncekini iterek halka yapar. Aynı yere farklı renklerle 4-5 damla at, sonra bizle ortasından geç!</p>`;

  let last = null;
  pointer(cv, {
    down: ([x, y]) => {
      snap();
      if (cicek) { flower(cicek, x, y); return; }
      if (arac === "damla") { dropLive(x, y, size, boya); }
      else if (arac === "serp") { const fns = []; for (let i = 0; i < 16; i++) { const t = Math.random() * 6.283, r = Math.random() * size * 2.4; const X = x + Math.cos(t) * r, Y = y + Math.sin(t) * r, rr = 3 + Math.random() * size * 0.3; fns.push(() => dropLive(X, Y, rr, boya)); } run(fns); }
      else if (arac === "burgu") { swirl(x, y, size * 0.9, 2.6); drops.forEach(resample); draw(); }
      last = [x, y];
    },
    move: ([x, y]) => {
      if (arac !== "biz" || !last) return;
      if (Math.hypot(x - last[0], y - last[1]) < 4) return;
      stroke(last[0], last[1], x, y, Math.max(6, size * 0.35)); last = [x, y];
      drops.forEach(resample); draw();
    },
    up: () => { last = null; },
  });
  const comb = (vert, n, back) => {
    snap();
    const sp = (vert ? W : Hh) / n;
    for (let k = 0; k < n; k++) {
      const off = sp * (k + 0.5), dir = back && k % 2 ? -1 : 1;
      if (vert) tine(off, 0, 0, dir, 34, 9); else tine(0, off, dir, 0, 34, 9);
      drops.forEach(resample);
    }
    draw();
  };
  const wave = () => { snap(); for (let k = 0; k < 10; k++) { const y = Hh * (k + 0.5) / 10; for (let x = 0; x < W; x += 22) stroke(x, y + Math.sin(x / 60) * 30, x + 22, y + Math.sin((x + 22) / 60) * 30, 10); drops.forEach(resample); } draw(); };
  S.q('[data-act="gelgit"]').onclick = () => comb(false, 7, true);
  S.q('[data-act="tarak"]').onclick = () => comb(false, 16, false);
  S.q('[data-act="dikey"]').onclick = () => comb(true, 18, true);
  S.q('[data-act="dalga"]').onclick = wave;
  const R = (n) => Math.random() * n;
  // Çiçek ebrusu: usta önce iç içe damlalar atar, sonra bizle çeker. Her adım ayrı karede görünür.
  let cicek = "";
  const pull = (x1, y1, x2, y2, rad, steps = 10) => { const f = []; for (let k = 0; k < steps; k++) { const a = k / steps, b = (k + 1) / steps; f.push(() => stroke(x1 + (x2 - x1) * a, y1 + (y2 - y1) * a, x1 + (x2 - x1) * b, y1 + (y2 - y1) * b, rad)); } return f; };
  function flower(kind, x, y) {
    snap(); const sz = size / 38; const C = (k) => COLS[k][0]; const f = [];
    const rings = (cols, r0, step) => cols.forEach((c, i) => f.push(() => addDrop(x, y, (r0 - i * step) * sz, c)));
    if (kind === "lale") { rings([C(1), C(4), C(1), C(2)], 46, 10); f.push(...pull(x, y + 70 * sz, x, y - 46 * sz, 12 * sz, 14)); f.push(...pull(x, y - 30 * sz, x, y + 10 * sz, 5 * sz, 5)); f.push(...pull(x, y + 60 * sz, x, y + 150 * sz, 4 * sz, 8)); }
    else if (kind === "karanfil") { rings([C(1), C(4), C(6), C(1)], 44, 9); for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.28; f.push(...pull(x + Math.cos(a) * 70 * sz, y + Math.sin(a) * 70 * sz, x + Math.cos(a) * 12 * sz, y + Math.sin(a) * 12 * sz, 4 * sz, 5)); } f.push(...pull(x, y + 30 * sz, x, y + 150 * sz, 4 * sz, 8)); }
    else if (kind === "papatya") { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; f.push(() => addDrop(x + Math.cos(a) * 30 * sz, y + Math.sin(a) * 30 * sz, 14 * sz, C(4))); } f.push(() => addDrop(x, y, 16 * sz, C(2))); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; f.push(...pull(x + Math.cos(a) * 80 * sz, y + Math.sin(a) * 80 * sz, x + Math.cos(a) * 20 * sz, y + Math.sin(a) * 20 * sz, 5 * sz, 4)); } }
    else { rings([C(0), C(4), C(1), C(2)], 42, 9); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; f.push(...pull(x + Math.cos(a) * 12 * sz, y + Math.sin(a) * 12 * sz, x + Math.cos(a) * 70 * sz, y + Math.sin(a) * 70 * sz, 6 * sz, 6)); } f.push(() => swirl(x, y, 18 * sz, 1.2)); }
    run(f);
  }
  const recipes = {
    battal: () => { drops = []; const cs = [COLS[0][0], COLS[1][0], COLS[2][0], COLS[3][0]]; for (let i = 0; i < 46; i++) for (const c of cs) addDrop(R(W), R(Hh), 16 + R(26), c); },
    gelgit: () => { recipes.battal(); comb(false, 8, true); hist.pop(); },
    sal: () => { recipes.battal(); comb(false, 8, true); hist.pop(); comb(true, 18, true); hist.pop(); comb(false, 16, false); hist.pop(); },
    lale: () => { drops = []; for (let i = 0; i < 26; i++) addDrop(R(W), R(Hh), 12 + R(18), COLS[8][0]); const cs = [COLS[1][0], COLS[4][0], COLS[1][0], COLS[2][0]]; cs.forEach((c, i) => addDrop(W / 2, Hh * 0.6, 80 - i * 17, c)); for (let r = 0; r < 2; r++) { for (let k = 0; k < 22; k++) stroke(W / 2, Hh * 0.9 - k * 12, W / 2, Hh * 0.9 - (k + 1) * 12, 16); drops.forEach(resample); } for (const s of [-1, 1]) for (let k = 0; k < 10; k++) stroke(W / 2 + s * 30, Hh * 0.75 - k * 10, W / 2 + s * (30 + k * 2), Hh * 0.75 - (k + 1) * 10, 6); drops.forEach(resample); },
  };
  S.qa("[data-r]").forEach((b) => b.onclick = () => { snap(); recipes[b.dataset.r](); draw(); toast("Tarif uygulandı. Şimdi bizle üstüne kendi dokunuşunu ekle!"); });
  bindPal(el, "zemin", (c) => { snap(); zemin = c; draw(); });
  bindPal(el, "boya", (c) => { boya = c; });
  bindSeg(el, "arac", (v) => { arac = v; cicek = ""; S.qa('[data-seg="cicek"] button').forEach((b) => b.classList.remove("on")); cv.style.cursor = v === "biz" ? "crosshair" : "pointer"; });
  bindSeg(el, "cicek", (v) => { cicek = v; S.qa('[data-seg="arac"] button').forEach((b) => b.classList.remove("on")); toast("Teknede çiçeğin açılacağı yere tıkla. Önce zemine biraz serpme yapmak güzel olur!"); });
  S.q('[data-act="size"]').oninput = (e) => size = +e.target.value;
  S.q('[data-act="undo"]').onclick = () => { const s = hist.pop(); if (s) restore(s); };
  S.q('[data-act="clear"]').onclick = () => { snap(); drops = []; draw(); };
  // kâğıda alma: hafif lif dokusu, kenarlarda çiğ boya izi
  let paper = null;
  const takePaper = () => {
    const c = document.createElement("canvas"); c.width = W; c.height = Hh; const x = c.getContext("2d");
    x.fillStyle = "#fbf6ea"; x.fillRect(0, 0, W, Hh);
    x.save(); x.beginPath(); x.rect(14, 14, W - 28, Hh - 28); x.clip();
    const tmp = document.createElement("canvas"); tmp.width = W; tmp.height = Hh; paint(tmp.getContext("2d"));
    x.globalAlpha = 0.94; x.drawImage(tmp, 0, 0); x.globalAlpha = 1;
    // kâğıt lifleri ve suyun bıraktığı küçük boşluklar (gerçek ebrudaki gibi)
    x.strokeStyle = "rgba(255,250,235,.10)"; x.lineWidth = 1; for (let i = 0; i < 260; i++) { const X = Math.random() * W, Y = Math.random() * Hh, a = Math.random() * 6.28, L = 6 + Math.random() * 18; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * L, Y + Math.sin(a) * L); x.stroke(); }
    for (let i = 0; i < 5; i++) { x.fillStyle = "rgba(251,246,234,.85)"; x.beginPath(); x.ellipse(30 + Math.random() * (W - 60), 30 + Math.random() * (Hh - 60), 1.5 + Math.random() * 3, 1 + Math.random() * 2, Math.random() * 3, 0, Math.PI * 2); x.fill(); }
    x.restore();
    x.globalAlpha = 0.1; x.globalCompositeOperation = "multiply"; x.drawImage(noise(W, Hh, 90, 31), 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
    return c;
  };
  S.q('[data-act="kagit"]').onclick = () => {
    if (!drops.length) { toast("Önce teknede biraz boya olsun!"); return; }
    paper = takePaper(); cv.classList.add("lift");
    setTimeout(() => { cx.drawImage(paper, 0, 0); cv.classList.remove("lift"); toast("Desen kâğıda geçti! Beğendiysen kaydet. Teknede çalışmaya devam edebilirsin."); }, 600);
  };
  draw();
  wireSave(S, mount, () => takePaper(), "ebru");
}

/* ================================================================ Damga çizimleri (çini & tezhip) */
// Her damga, merkezi (0,0) olan ve yaklaşık -50..50 kutusuna sığan bir çizim yapar.
export const STAMP = {
  lale(x, f, k) { // İznik lalesi: sivri taç yaprakları
    x.beginPath(); x.moveTo(0, 48); x.quadraticCurveTo(-4, 20, 0, 8); x.lineWidth = 5; x.strokeStyle = k.yesil; x.stroke();
    x.beginPath(); x.moveTo(0, 40); x.quadraticCurveTo(-26, 30, -30, 6); x.quadraticCurveTo(-12, 18, 0, 34); x.fillStyle = k.yesil; x.fill(); x.stroke();
    x.beginPath(); x.moveTo(0, 12); x.bezierCurveTo(-30, 8, -28, -28, -14, -48); x.quadraticCurveTo(-12, -20, -4, -14); x.lineTo(0, -46); x.lineTo(4, -14); x.quadraticCurveTo(12, -20, 14, -48); x.bezierCurveTo(28, -28, 30, 8, 0, 12); x.fillStyle = f; x.fill(); x.lineWidth = 2.2; x.strokeStyle = k.kontur; x.stroke();
    x.beginPath(); x.moveTo(0, 8); x.lineTo(0, -30); x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 2; x.stroke();
  },
  karanfil(x, f, k) {
    x.beginPath(); x.moveTo(0, 48); x.lineTo(0, 10); x.lineWidth = 5; x.strokeStyle = k.yesil; x.stroke();
    x.beginPath(); x.moveTo(-12, 14); x.lineTo(12, 14); x.lineTo(8, -2); x.lineTo(-8, -2); x.closePath(); x.fillStyle = k.yesil; x.fill();
    x.beginPath(); x.moveTo(-10, -2);
    const tips = 7; for (let i = 0; i <= tips; i++) { const t = -Math.PI + i * Math.PI / tips; const r = i % 2 ? 30 : 44; x.lineTo(Math.cos(t) * r * 0.85, -4 + Math.sin(t) * r); }
    x.lineTo(10, -2); x.closePath(); x.fillStyle = f; x.fill(); x.lineWidth = 2.2; x.strokeStyle = k.kontur; x.stroke();
    for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(0, -4); x.lineTo(i * 10, -34 + Math.abs(i) * 4); x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 1.6; x.stroke(); }
  },
  hatayi(x, f, k) { // stilize çiçek (yandan değil, tepeden)
    for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * Math.PI / 4); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-16, -14, -12, -44, 0, -48); x.bezierCurveTo(12, -44, 16, -14, 0, 0); x.fillStyle = i % 2 ? k.ikinci : f; x.fill(); x.lineWidth = 2; x.strokeStyle = k.kontur; x.stroke(); x.restore(); }
    x.beginPath(); x.arc(0, 0, 12, 0, 6.283); x.fillStyle = k.sari || "#e5b42c"; x.fill(); x.stroke();
    x.beginPath(); x.arc(0, 0, 5, 0, 6.283); x.fillStyle = k.kontur; x.fill();
  },
  rumi(x, f, k) { // kıvrık, sivri uçlu rumi
    x.beginPath(); x.moveTo(-40, 30); x.bezierCurveTo(-46, -20, 0, -48, 30, -30); x.bezierCurveTo(48, -18, 40, 8, 22, 6); x.bezierCurveTo(34, -6, 26, -22, 10, -18); x.bezierCurveTo(-14, -12, -18, 14, -6, 26); x.lineTo(14, 42); x.lineTo(-10, 38); x.closePath();
    x.fillStyle = f; x.fill(); x.lineWidth = 2.2; x.strokeStyle = k.kontur; x.stroke();
    x.beginPath(); x.moveTo(-28, 22); x.bezierCurveTo(-30, -10, 0, -32, 22, -22); x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 2; x.stroke();
  },
  saz(x, f, k) { // tırtıklı saz yaprağı
    x.beginPath(); x.moveTo(-6, 48); x.bezierCurveTo(-34, 10, -22, -30, 6, -50);
    for (let i = 0; i < 9; i++) { const t = i / 9; const px = 6 + t * 18 - (t * t) * 10, py = -50 + t * 96; x.lineTo(px + 8, py + 4); x.lineTo(px + 3, py + 10); }
    x.closePath(); x.fillStyle = f; x.fill(); x.lineWidth = 2.2; x.strokeStyle = k.kontur; x.stroke();
    x.beginPath(); x.moveTo(-4, 44); x.bezierCurveTo(-14, 10, -6, -24, 6, -46); x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 1.8; x.stroke();
  },
  bulut(x, f, k) { // Çin bulutu (çintemani bulutu)
    x.beginPath(); x.moveTo(-46, 10); x.bezierCurveTo(-50, -14, -24, -18, -18, -6); x.bezierCurveTo(-16, -30, 16, -30, 16, -6); x.bezierCurveTo(24, -20, 50, -12, 44, 10); x.bezierCurveTo(30, 4, 20, 24, 0, 14); x.bezierCurveTo(-20, 24, -30, 4, -46, 10); x.closePath();
    x.fillStyle = f; x.fill(); x.lineWidth = 2.2; x.strokeStyle = k.kontur; x.stroke();
  },
  cintemani(x, f, k) { // üç top + iki dalga
    for (const [cx, cy] of [[-18, -14], [18, -14], [0, 16]]) { x.beginPath(); x.arc(cx, cy, 13, 0, 6.283); x.fillStyle = f; x.fill(); x.lineWidth = 2; x.strokeStyle = k.kontur; x.stroke(); x.beginPath(); x.arc(cx - 3, cy - 3, 4, 0, 6.283); x.fillStyle = "rgba(255,255,255,.6)"; x.fill(); }
  },
  nokta(x, f, k) { x.beginPath(); x.arc(0, 0, 10, 0, 6.283); x.fillStyle = f; x.fill(); x.lineWidth = 2; x.strokeStyle = k.kontur; x.stroke(); },
  yaprak(x, f, k) { x.beginPath(); x.moveTo(0, 46); x.bezierCurveTo(-30, 10, -20, -30, 0, -46); x.bezierCurveTo(20, -30, 30, 10, 0, 46); x.fillStyle = f; x.fill(); x.lineWidth = 2; x.strokeStyle = k.kontur; x.stroke(); x.beginPath(); x.moveTo(0, 40); x.lineTo(0, -38); x.strokeStyle = "rgba(255,255,255,.5)"; x.stroke(); },
};
export const STAMP_AD = { lale: "Lale", karanfil: "Karanfil", hatayi: "Hatayi", rumi: "Rumi", saz: "Saz yaprağı", bulut: "Çin bulutu", cintemani: "Çintemani", yaprak: "Yaprak", nokta: "Nokta" };
const stampIcon = (k, col, kk) => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); x.translate(32, 32); x.scale(0.56, 0.56); x.lineJoin = "round"; STAMP[k](x, col, kk); return c.toDataURL(); };

/* ================================================================ 2. ÇİNİ */
function cini(el, mount) {
  const a = ATOLYE[1];
  const COLS = [["#1f4e9c", "İznik kobalt mavisi"], ["#c8302e", "Mercan kırmızısı"], ["#1fa3a8", "Turkuaz"], ["#2f8a4a", "Zümrüt yeşili"], ["#13265a", "Lacivert"], ["#e5b42c", "Sarı"], ["#1a1a1a", "Siyah (tahrir)"], ["#fbf8f0", "Beyaz astar"]];
  const KK = { kontur: "#1a1a1a", yesil: "#2f8a4a", ikinci: "#1fa3a8", sari: "#e5b42c" };
  const stamps = ["lale", "karanfil", "hatayi", "rumi", "saz", "bulut", "cintemani", "yaprak", "nokta"];
  const S = shell(el, a, `
    <h4>Simetri</h4>${seg("sim", [["4", "4 yöne ayna"], ["8", "8 yöne ayna"], ["1", "Serbest"]])}
    <h4>Renk</h4>${pal(COLS, 0, "renk")}
    <h4>Araç</h4>${seg("arac", [["damga", "Damga"], ["firca", "Fırça"], ["tahrir", "Tahrir (siyah kontur)"], ["kova", "Zemin boya"]])}
    <div class="stamps">${stamps.map((s, i) => `<button data-st="${s}" class="${i ? "" : "on"}" title="${STAMP_AD[s]}"><img src="${stampIcon(s, "#1f4e9c", KK)}" alt=""><span>${STAMP_AD[s]}</span></button>`).join("")}</div>
    <label class="small">Boyut <input type="range" data-act="size" min="20" max="160" value="70"></label>
    <label class="small">Döndür <input type="range" data-act="rot" min="0" max="360" value="0" step="15"></label>
    <h4>Bitir</h4>
    <div class="row"><button class="btn2" data-act="bordur">Bordür ekle</button><label class="chk" style="margin:0;padding:6px 10px"><input type="checkbox" data-act="sir" checked><span>Sırla (parlat)</span></label><button class="btn2" data-act="duvar">Duvarda gör</button></div>`,
    `<b>Çini nasıl yapılır?</b> Usta önce desenini kâğıda çizer, iğneyle delip kömür tozuyla karoya geçirir (<i>silkme</i>). Siyah boyayla çevresini çizer (<i>tahrir</i>), içini boyar, üstüne şeffaf <i>sır</i> sürüp fırında pişirir. Sen de damgalarla motif koy; simetri onları dört köşeye aynalasın.`);
  const W = 640; const cv = S.cv; cv.width = cv.height = W; const cx = cv.getContext("2d"); cx.lineJoin = "round"; cx.lineCap = "round";
  const layer = document.createElement("canvas"); layer.width = layer.height = W; const lx = layer.getContext("2d"); lx.lineJoin = "round"; lx.lineCap = "round";
  let col = COLS[0][0], sim = "4", arac = "damga", st = "lale", size = 70, rot = 0, sir = true, zemin = "#fbf8f0";
  const hist = [];
  const snap = () => { hist.push(layer.toDataURL()); if (hist.length > 30) hist.shift(); };
  const TR = () => {
    const I = [1, 0, 0, 1, 0, 0], FX = [-1, 0, 0, 1, W, 0], FY = [1, 0, 0, -1, 0, W], FXY = [-1, 0, 0, -1, W, W];
    const D = [0, 1, 1, 0, 0, 0], DX = [0, 1, -1, 0, W, 0], DY = [0, -1, 1, 0, 0, W], DXY = [0, -1, -1, 0, W, W];
    return sim === "1" ? [I] : sim === "4" ? [I, FX, FY, FXY] : [I, FX, FY, FXY, D, DX, DY, DXY];
  };
  const symDraw = (fn) => { for (const t of TR()) { lx.save(); lx.setTransform(...t); fn(lx); lx.restore(); } };
  function render(target = cx) {
    target.fillStyle = zemin; target.fillRect(0, 0, W, W);
    target.globalAlpha = 0.05; target.drawImage(noise(W, W, 120, 3), 0, 0); target.globalAlpha = 1;
    target.drawImage(layer, 0, 0);
    if (sir) {
      const g = target.createLinearGradient(0, 0, W, W); g.addColorStop(0, "rgba(255,255,255,.28)"); g.addColorStop(0.35, "rgba(255,255,255,0)"); g.addColorStop(0.7, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255,.12)");
      target.fillStyle = g; target.fillRect(0, 0, W, W);
      target.strokeStyle = "rgba(0,0,0,.18)"; target.lineWidth = 2; target.strokeRect(1, 1, W - 2, W - 2);
    }
  }
  const stampAt = (x, y) => symDraw((c) => { c.translate(x, y); c.rotate(rot * Math.PI / 180); const s = size / 100; c.scale(s, s); STAMP[st](c, col, KK); });
  let last = null;
  pointer(cv, {
    down: ([x, y]) => {
      snap();
      if (arac === "damga") { stampAt(x, y); render(); }
      else if (arac === "kova") { zemin = col; render(); hist.pop(); }
      else last = [x, y];
    },
    move: ([x, y]) => {
      if (!last) return;
      const w = arac === "tahrir" ? Math.max(2, size / 22) : Math.max(4, size / 5), c2 = arac === "tahrir" ? "#1a1a1a" : col, [lx0, ly0] = last;
      symDraw((c) => { c.beginPath(); c.moveTo(lx0, ly0); c.lineTo(x, y); c.strokeStyle = c2; c.lineWidth = w; c.stroke(); });
      last = [x, y]; render();
    },
    up: () => { last = null; },
  });
  S.qa("[data-st]").forEach((b) => b.onclick = () => { S.qa("[data-st]").forEach((x) => x.classList.remove("on")); b.classList.add("on"); st = b.dataset.st; arac = "damga"; S.qa('[data-seg="arac"] button').forEach((x) => x.classList.toggle("on", x.dataset.v === "damga")); });
  const refreshIcons = () => S.qa("[data-st] img").forEach((im) => im.src = stampIcon(im.parentNode.dataset.st, col, KK));
  bindPal(el, "renk", (c) => { col = c; refreshIcons(); });
  bindSeg(el, "sim", (v) => sim = v);
  bindSeg(el, "arac", (v) => arac = v);
  S.q('[data-act="size"]').oninput = (e) => size = +e.target.value;
  S.q('[data-act="rot"]').oninput = (e) => rot = +e.target.value;
  S.q('[data-act="sir"]').onchange = (e) => { sir = e.target.checked; render(); };
  S.q('[data-act="bordur"]').onclick = () => { snap(); lx.save(); lx.lineWidth = 18; lx.strokeStyle = col; lx.strokeRect(14, 14, W - 28, W - 28); lx.lineWidth = 3; lx.strokeStyle = "#1a1a1a"; lx.strokeRect(5, 5, W - 10, W - 10); lx.strokeRect(24, 24, W - 48, W - 48); for (let i = 0; i < 16; i++) { const t = 40 + i * (W - 80) / 15; for (const [x, y] of [[t, 14], [t, W - 14], [14, t], [W - 14, t]]) { lx.beginPath(); lx.arc(x, y, 4, 0, 6.283); lx.fillStyle = "#fbf8f0"; lx.fill(); } } lx.restore(); render(); };
  S.q('[data-act="undo"]').onclick = () => { const s = hist.pop(); if (!s) return; const im = new Image(); im.onload = () => { lx.clearRect(0, 0, W, W); lx.drawImage(im, 0, 0); render(); }; im.src = s; };
  S.q('[data-act="clear"]').onclick = () => { snap(); lx.clearRect(0, 0, W, W); zemin = "#fbf8f0"; render(); };
  const extra = S.q(".atl-extra");
  S.q('[data-act="duvar"]').onclick = () => {
    const t = document.createElement("canvas"); t.width = t.height = W; render(t.getContext("2d"));
    const wall = document.createElement("canvas"); wall.width = wall.height = 720; const w = wall.getContext("2d"); w.fillStyle = "#d9d2c3"; w.fillRect(0, 0, 720, 720);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) w.drawImage(t, 6 + i * 238, 6 + j * 238, 232, 232);
    extra.innerHTML = `<h4 style="margin:12px 0 6px">Karon duvarda böyle görünür</h4><p class="small muted">Desen kesintisiz devam ediyor mu? Simetri sayesinde köşeler birleşip yeni şekiller oluşturur.</p><img src="${wall.toDataURL()}" alt="Karonun 3x3 duvar görünümü" style="width:100%;max-width:480px;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.25)">`;
    extra.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  extra.innerHTML = `<p class="small muted" style="margin:6px 0 0">İpucu: Ortaya büyük bir hatayi, köşelere lale koy. Sonra <b>Duvarda gör</b>'e bas: dört karo yan yana gelince köşelerde yeni bir çiçek doğar!</p>`;
  render();
  wireSave(S, mount, () => { const t = document.createElement("canvas"); t.width = t.height = W; render(t.getContext("2d")); return t; }, "cini");
}

/* ================================================================ 3. KİLİM */
// Motifler 0/1 piksel kalıpları (1 = renk). Kilimler geometriktir çünkü dokuma ızgarada yapılır.
export const KM = {
  elibelinde: ["0011100", "0011100", "1101011", "1111111", "0011100", "0111110", "1100011", "1000001"],
  kocboynuzu: ["110000011", "100000001", "100111001", "111101111", "001101100", "001111100", "000111000"],
  goz: ["0001000", "0011100", "0110110", "1101011", "0110110", "0011100", "0001000"],
  yildiz: ["000010000", "000111000", "110111011", "011111110", "001101100", "011111110", "110111011", "000111000", "000010000"],
  hayatagaci: ["0001000", "0011100", "0101010", "1001001", "0111110", "1001001", "0011100", "0001000", "0001000", "0011100"],
  suyolu: ["1000100010", "0101010101", "0010001000"],
  bereket: ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"],
  kurtagzi: ["1000001", "1100011", "1110111", "0101010", "0010100"],
};
const KM_AD = { elibelinde: "Elibelinde", kocboynuzu: "Koçboynuzu", goz: "Nazarlık (göz)", yildiz: "Yıldız", hayatagaci: "Hayat ağacı", suyolu: "Su yolu", bereket: "Bereket", kurtagzi: "Kurt ağzı" };
function kilim(el, mount) {
  const a = ATOLYE[2];
  const COLS = [["#a8272b", "Kökboya kırmızısı"], ["#23305e", "Çivit"], ["#d39b2a", "Cehri sarısı"], ["#efe4cc", "Ham yün beyazı"], ["#4a2c1d", "Ceviz kahvesi"], ["#3d6b3f", "Yeşil"], ["#c8642a", "Turuncu"], ["#6b2d5c", "Mor"]];
  const CW = 25, CH = 35, PX = 18;
  const S = shell(el, a, `
    <h4>Ayna</h4>${seg("sim", [["4", "Dört yöne"], ["2", "Sağ-sol"], ["1", "Kapalı"]])}
    <h4>İp rengi</h4>${pal(COLS, 0, "renk")}
    <h4>Araç</h4>${seg("arac", [["motif", "Motif"], ["ilmek", "Tek ilmek"], ["kova", "Alanı doldur"]])}
    <div class="stamps">${Object.keys(KM).map((k, i) => `<button data-km="${k}" class="${i ? "" : "on"}">${kmIcon(k)}<span>${KM_AD[k]}</span></button>`).join("")}</div>
    <div class="row"><button class="btn2" data-act="kenar">Kenar şeridi ör</button><button class="btn2" data-act="zemin">Zemini bu renge boya</button></div>`,
    `<b>Kilim nasıl dokunur?</b> Tezgâha dikey ipler (<i>çözgü</i>) gerilir. Renkli ipler (<i>atkı</i>) bunların arasından bir sağa bir sola geçirilir. Her renk kendi alanında döner; bu yüzden kilim motifleri köşeli ve geometriktir. Her motifin bir anlamı vardır: Elibelinde anneliği, koçboynuzu gücü, nazarlık korunmayı anlatır.`);
  const cv = S.cv; cv.width = CW * PX + 40; cv.height = CH * PX + 80; const cx = cv.getContext("2d");
  let grid = Array.from({ length: CH }, () => Array(CW).fill(0)); // renk indeksi
  const G0 = () => { const g = Array.from({ length: CH }, () => Array(CW).fill(3)); return g; };
  grid = G0();
  let col = 0, sim = "4", arac = "motif", km = "elibelinde";
  const hist = [];
  const snap = () => { hist.push(grid.map((r) => r.join(",")).join(";")); if (hist.length > 40) hist.shift(); };
  const put = (x, y, c) => {
    const pts = [[x, y]]; if (sim !== "1") pts.push([CW - 1 - x, y]); if (sim === "4") pts.push([x, CH - 1 - y], [CW - 1 - x, CH - 1 - y]);
    for (const [px, py] of pts) if (px >= 0 && px < CW && py >= 0 && py < CH) grid[py][px] = c;
  };
  const motifAt = (gx, gy) => { const m = KM[km]; const h = m.length, w = m[0].length; const ox = gx - (w >> 1), oy = gy - (h >> 1); m.forEach((row, j) => [...row].forEach((v, i) => { if (v === "1") put(ox + i, oy + j, col); })); };
  const fill = (gx, gy) => { const from = grid[gy][gx]; if (from === col) return; const st = [[gx, gy]]; while (st.length) { const [x, y] = st.pop(); if (x < 0 || y < 0 || x >= CW || y >= CH || grid[y][x] !== from) continue; grid[y][x] = col; st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); } };
  function render(target = cx, Wd = cv.width, Ht = cv.height) {
    target.fillStyle = "#f3eee4"; target.fillRect(0, 0, Wd, Ht);
    const ox = 20, oy = 40;
    // saçaklar
    target.strokeStyle = "#e6dcc6"; target.lineWidth = 2;
    for (let i = 0; i < CW * 2; i++) { const x = ox + i * PX / 2 + 2; target.beginPath(); target.moveTo(x, oy); target.lineTo(x + Math.sin(i) * 2, oy - 30); target.stroke(); target.beginPath(); target.moveTo(x, oy + CH * PX); target.lineTo(x + Math.cos(i) * 2, oy + CH * PX + 30); target.stroke(); }
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      const c = COLS[grid[y][x]][0]; const X = ox + x * PX, Y = oy + y * PX;
      target.fillStyle = c; target.fillRect(X, Y, PX, PX);
      // atkı ipliği dokusu: yatay ince çizgiler
      target.fillStyle = "rgba(255,255,255,.10)"; for (let k = 2; k < PX; k += 4) target.fillRect(X, Y + k, PX, 1.2);
      target.fillStyle = "rgba(0,0,0,.10)"; for (let k = 4; k < PX; k += 4) target.fillRect(X, Y + k, PX, 1);
      // renk değişiminde kilim yırtmacı (dikey ince boşluk)
      if (x > 0 && grid[y][x - 1] !== grid[y][x]) { target.fillStyle = "rgba(0,0,0,.28)"; target.fillRect(X - 0.5, Y + 1, 1.2, PX - 2); }
    }
    target.globalAlpha = 0.08; target.globalCompositeOperation = "multiply"; target.drawImage(noise(Wd, Ht, 140, 11), 0, 0); target.globalCompositeOperation = "source-over"; target.globalAlpha = 1;
  }
  const cell = ([x, y]) => [Math.floor((x - 20) / PX), Math.floor((y - 40) / PX)];
  let drag = false;
  pointer(cv, {
    down: (p) => { const [gx, gy] = cell(p); if (gx < 0 || gy < 0 || gx >= CW || gy >= CH) return; snap();
      if (arac === "motif") motifAt(gx, gy); else if (arac === "kova") fill(gx, gy); else { put(gx, gy, col); drag = true; } render(); },
    move: (p) => { if (!drag) return; const [gx, gy] = cell(p); if (gx < 0 || gy < 0 || gx >= CW || gy >= CH) return; put(gx, gy, col); render(); },
    up: () => { drag = false; },
  });
  S.qa("[data-km]").forEach((b) => b.onclick = () => { S.qa("[data-km]").forEach((x) => x.classList.remove("on")); b.classList.add("on"); km = b.dataset.km; arac = "motif"; S.qa('[data-seg="arac"] button').forEach((x) => x.classList.toggle("on", x.dataset.v === "motif")); });
  bindPal(el, "renk", (c) => col = COLS.findIndex((x) => x[0] === c));
  bindSeg(el, "sim", (v) => sim = v); bindSeg(el, "arac", (v) => arac = v);
  S.q('[data-act="kenar"]').onclick = () => { snap(); for (let x = 0; x < CW; x++) for (const y of [0, 1, CH - 2, CH - 1]) grid[y][x] = col; for (let y = 0; y < CH; y++) for (const x of [0, CW - 1]) grid[y][x] = col; for (let x = 2; x < CW - 2; x += 2) { grid[2][x] = col; grid[CH - 3][x] = col; } render(); };
  S.q('[data-act="zemin"]').onclick = () => { snap(); const bg = grid[CH >> 1][CW >> 1]; for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (grid[y][x] === bg) grid[y][x] = col; render(); };
  S.q('[data-act="undo"]').onclick = () => { const s = hist.pop(); if (s) { grid = s.split(";").map((r) => r.split(",").map(Number)); render(); } };
  S.q('[data-act="clear"]').onclick = () => { snap(); grid = G0(); render(); };
  S.q(".atl-extra").innerHTML = `<p class="small muted" style="margin:6px 0 0">İpucu: Önce <b>Zemini boya</b> ile kırmızı bir zemin seç, ortaya büyük bir motif koy, sonra <b>Kenar şeridi ör</b>. Dokuyan nineler de böyle başlardı!</p>`;
  render();
  wireSave(S, mount, () => cv, "kilim");
}
function kmIcon(k) {
  const m = KM[k], h = m.length, w = m[0].length, s = Math.floor(40 / Math.max(w, h));
  return `<svg viewBox="0 0 ${w * s} ${h * s}" width="40" height="40" aria-hidden="true">${m.map((r, j) => [...r].map((v, i) => v === "1" ? `<rect x="${i * s}" y="${j * s}" width="${s}" height="${s}" fill="#a8272b"/>` : "").join("")).join("")}</svg>`;
}

/* ================================================================ 4. TEZHİP */
function tezhip(el, mount) {
  const a = ATOLYE[3];
  const COLS = [["gold", "Altın"], ["#1d2f6f", "Lacivert (lapis)"], ["#c8302e", "Lal kırmızı"], ["#2f7d5b", "Zümrüt"], ["#5fb3c9", "Gök mavisi"], ["#f6efdc", "Âhar kâğıdı"], ["#1a1a1a", "Siyah"], ["#e48aa0", "Gül pembesi"]];
  const stamps = ["rumi", "hatayi", "yaprak", "lale", "bulut", "nokta"];
  const S = shell(el, a, `
    <h4>Kaç kollu?</h4>${seg("n", [["6", "6"], ["8", "8"], ["12", "12"], ["16", "16"]], 1)}
    <label class="chk" style="margin:6px 0"><input type="checkbox" data-act="ayna" checked><span>Her kolda ayna (rumiler karşılıklı dursun)</span></label>
    <h4>Renk</h4>${pal(COLS.map(([c, ad]) => [c === "gold" ? "linear-gradient(135deg,#8a6a12,#f3d77a,#b8871f)" : c, ad]), 0, "renk")}
    <h4>Araç</h4>${seg("arac", [["damga", "Damga"], ["firca", "Fırça"], ["halka", "Halka"]])}
    <div class="stamps">${stamps.map((s, i) => `<button data-st="${s}" class="${i ? "" : "on"}" title="${STAMP_AD[s]}"><img src="${stampIcon(s, "#c9a227", { kontur: "#5a3d00", yesil: "#2f7d5b", ikinci: "#1d2f6f", sari: "#f3d77a" })}" alt=""><span>${STAMP_AD[s]}</span></button>`).join("")}</div>
    <label class="small">Boyut <input type="range" data-act="size" min="14" max="120" value="46"></label>
    <h4>Zemin</h4>${seg("zemin", [["#f6efdc", "Âhar"], ["#1d2f6f", "Lacivert"], ["#0f3b2e", "Yeşil"]])}`,
    `<b>Tezhip nedir?</b> Kitap sayfalarını altınla süsleme sanatıdır. Müzehhip (tezhip sanatçısı) önce desenin <i>bir dilimini</i> çizer, sonra bu dilimi daire boyunca döndürerek tekrarlar. Böylece <i>şemse</i> (güneş) denen yuvarlak süsler ortaya çıkar. Sen de bir yere çiz: çizdiğin her şey bütün kollara kopyalanır.`);
  const W = 640, C = W / 2; const cv = S.cv; cv.width = cv.height = W; const cx = cv.getContext("2d");
  const layer = document.createElement("canvas"); layer.width = layer.height = W; const lx = layer.getContext("2d"); lx.lineJoin = lx.lineCap = "round";
  let n = 8, ayna = true, col = "gold", arac = "damga", st = "rumi", size = 46, zemin = "#f6efdc";
  const gold = (c) => { const g = c.createLinearGradient(-60, -60, 60, 60); g.addColorStop(0, "#8a6a12"); g.addColorStop(0.45, "#f3d77a"); g.addColorStop(0.6, "#e0b54a"); g.addColorStop(1, "#9c7414"); return g; };
  const paintOf = (c) => col === "gold" ? gold(c) : col;
  const KK = () => ({ kontur: col === "gold" ? "#5a3d00" : "#2a1b00", yesil: "#2f7d5b", ikinci: col === "#1d2f6f" ? "#c9a227" : "#1d2f6f", sari: "#f3d77a" });
  const hist = []; const snap = () => { hist.push(layer.toDataURL()); if (hist.length > 30) hist.shift(); };
  const symDraw = (fn) => {
    for (let i = 0; i < n; i++) for (const m of ayna ? [1, -1] : [1]) {
      lx.save(); lx.translate(C, C); lx.rotate(i * 2 * Math.PI / n); lx.scale(m, 1); lx.translate(-C, -C); fn(lx); lx.restore();
    }
  };
  function render(t = cx) {
    t.fillStyle = zemin; t.fillRect(0, 0, W, W);
    t.globalAlpha = 0.06; t.drawImage(noise(W, W, 110, 5), 0, 0); t.globalAlpha = 1;
    // pafta çerçevesi
    t.save(); t.strokeStyle = zemin === "#f6efdc" ? "#b8871f" : "#e0b54a"; t.lineWidth = 3; t.beginPath(); t.arc(C, C, C - 18, 0, 6.283); t.stroke(); t.lineWidth = 1; t.beginPath(); t.arc(C, C, C - 26, 0, 6.283); t.stroke();
    t.setLineDash([2, 6]); t.globalAlpha = 0.25; for (let i = 0; i < n; i++) { t.beginPath(); t.moveTo(C, C); t.lineTo(C + Math.cos(i * 2 * Math.PI / n - Math.PI / 2) * (C - 26), C + Math.sin(i * 2 * Math.PI / n - Math.PI / 2) * (C - 26)); t.stroke(); } t.restore();
    t.drawImage(layer, 0, 0);
    // altın parıltısı
    const g = t.createRadialGradient(C * 0.6, C * 0.5, 10, C, C, C); g.addColorStop(0, "rgba(255,255,230,.18)"); g.addColorStop(1, "rgba(255,255,255,0)"); t.fillStyle = g; t.fillRect(0, 0, W, W);
  }
  let last = null;
  pointer(cv, {
    down: ([x, y]) => {
      snap();
      if (arac === "damga") { const ang = Math.atan2(y - C, x - C) + Math.PI / 2; symDraw((c) => { c.translate(x, y); c.rotate(ang); const s = size / 100; c.scale(s, s); const k = KK(); STAMP[st](c, paintOf(c), k); }); render(); }
      else if (arac === "halka") { const r = Math.hypot(x - C, y - C); lx.save(); lx.beginPath(); lx.arc(C, C, r, 0, 6.283); lx.lineWidth = Math.max(3, size / 6); lx.strokeStyle = col === "gold" ? "#d9ae3f" : col; lx.stroke(); lx.lineWidth = 1.2; lx.strokeStyle = "#5a3d00"; lx.beginPath(); lx.arc(C, C, r - lx.lineWidth * 0 - size / 12, 0, 6.283); lx.stroke(); lx.beginPath(); lx.arc(C, C, r + size / 12, 0, 6.283); lx.stroke(); lx.restore(); render(); }
      else last = [x, y];
    },
    move: ([x, y]) => {
      if (!last) return; const [a0, b0] = last;
      symDraw((c) => { c.beginPath(); c.moveTo(a0, b0); c.lineTo(x, y); c.strokeStyle = col === "gold" ? "#d9ae3f" : col; c.lineWidth = Math.max(2, size / 8); c.stroke(); });
      last = [x, y]; render();
    },
    up: () => { last = null; },
  });
  S.qa("[data-st]").forEach((b) => b.onclick = () => { S.qa("[data-st]").forEach((x) => x.classList.remove("on")); b.classList.add("on"); st = b.dataset.st; arac = "damga"; S.qa('[data-seg="arac"] button').forEach((x) => x.classList.toggle("on", x.dataset.v === "damga")); });
  el.querySelectorAll('[data-pal="renk"] button').forEach((b, i) => b.onclick = () => { el.querySelectorAll('[data-pal="renk"] button').forEach((x) => x.classList.remove("on")); b.classList.add("on"); col = COLS[i][0]; });
  bindSeg(el, "n", (v) => n = +v); bindSeg(el, "arac", (v) => arac = v); bindSeg(el, "zemin", (v) => { zemin = v; render(); });
  S.q('[data-act="ayna"]').onchange = (e) => ayna = e.target.checked;
  S.q('[data-act="size"]').oninput = (e) => size = +e.target.value;
  S.q('[data-act="undo"]').onclick = () => { const s = hist.pop(); if (!s) return; const im = new Image(); im.onload = () => { lx.clearRect(0, 0, W, W); lx.drawImage(im, 0, 0); render(); }; im.src = s; };
  S.q('[data-act="clear"]').onclick = () => { snap(); lx.clearRect(0, 0, W, W); render(); };
  S.q(".atl-extra").innerHTML = `<p class="small muted" style="margin:6px 0 0">İpucu: Önce iki <b>Halka</b> at. Sonra iç halkaya küçük hatayiler, dış halkaya rumiler koy. Lacivert zemin + altın, en klasik tezhip ikilisidir.</p>`;
  render();
  wireSave(S, mount, () => { const t = document.createElement("canvas"); t.width = t.height = W; render(t.getContext("2d")); return t; }, "tezhip");
}

export const ATOLYE_FN = { ebru, cini, kilim, tezhip };
