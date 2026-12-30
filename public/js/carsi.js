// Çarşı Siparişleri: Sanat Atölyelerine (ebru, çini, kilim, tezhip) oyun katmanı.
// Müşteri sipariş verir, sistem öğrencinin yaptıklarını izleyip istekleri kendisi işaretler.
// Akçe kazanılır; Çırak → Kalfa → Usta (Ahilik geleneğindeki gibi). Usta olana icazetname.
// Yarışma/sıralama yok: herkes kendi yolunda ilerler.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toast = (m) => window.toast && window.toast(m);

// t: izleme kaydı. has(k) / n(k): "renk:Çivit mavisi", "arac:biz", "motif:lale", "act:kagit", "cicek:lale", "zemin:Gece mavisi", "sim:4", "n:8"
export const SIPARIS = {
  ebru: [
    { kim: "📚 Sahaf Hasan Efendi", yildiz: 1, is: "Eski bir kitabın iç kapağı için battal ebru istiyorum.", ist: [["En az 3 farklı boya damlat", (t) => t.renkSay() >= 3], ["Damla aracını en az 8 kez kullan", (t) => t.n("arac:damla") + t.n("arac:serp") >= 8], ["Kâğıdı yatır ve deseni al", (t) => t.has("act:kagit")]] },
    { kim: "🖋️ Kâtip Mehmet", yildiz: 1, is: "Mektuplarım için dalga dalga bir gelgit ebrusu lazım. Mavi olsun!", ist: [["Çivit mavisi ya da gök mavisi kullan", (t) => t.has("renk:Çivit mavisi") || t.has("renk:Gök mavisi")], ["Gelgit taraması yap", (t) => t.has("act:gelgit")], ["Kâğıdı yatır", (t) => t.has("act:kagit")]] },
    { kim: "🌷 Bahçıvan Ayşe Hanım", yildiz: 2, is: "Bahçemdeki laleler gibi bir ebru istiyorum.", ist: [["En az 2 lale yaptır", (t) => t.n("cicek:lale") >= 2], ["Yeşil boya kullan", (t) => t.has("renk:Yeşil")], ["Kâğıdı yatır", (t) => t.has("act:kagit")]] },
    { kim: "🐦 Kuşçu Rıza", yildiz: 2, is: "Bülbül yuvası desenine bayılırım. Bir de taraklı zemin olsun.", ist: [["Bülbül yuvası aracını 3 kez kullan", (t) => t.n("arac:burgu") >= 3], ["Tarak ya da dikey tarak taraması yap", (t) => t.has("act:tarak") || t.has("act:dikey")], ["Kâğıdı yatır", (t) => t.has("act:kagit")]] },
    { kim: "🌙 Gece bekçisi Ali", yildiz: 2, is: "Gece gökyüzü gibi koyu bir ebru: koyu tekne, parlak boyalar!", ist: [["Teknenin rengini 'Gece mavisi' yap", (t) => t.has("zemin:Gece mavisi")], ["Sarı ya da kemik beyazı damlat", (t) => t.has("renk:Sarı aşı boyası") || t.has("renk:Kemik beyazı")], ["Biz ile çek", (t) => t.n("arac:biz") >= 1], ["Kâğıdı yatır", (t) => t.has("act:kagit")]] },
    { kim: "👑 Saray kütüphanecisi", yildiz: 3, is: "Sultanın kitabı için en güzel ebru! Usta işi olmalı.", ist: [["En az 5 farklı boya", (t) => t.renkSay() >= 5], ["En az 2 farklı tarama", (t) => ["gelgit", "tarak", "dikey", "dalga"].filter((k) => t.has("act:" + k)).length >= 2], ["En az 1 çiçek", (t) => ["lale", "karanfil", "papatya", "hatayi"].some((k) => t.has("cicek:" + k))], ["Kâğıdı yatır", (t) => t.has("act:kagit")]] },
  ],
  cini: [
    { kim: "🕌 Cami ustası Yusuf", yildiz: 1, is: "Mavi-beyaz bir karo istiyorum. Dört köşesi aynı olsun.", ist: [["İznik kobalt mavisi kullan", (t) => t.has("renk:İznik kobalt mavisi")], ["4 yöne ayna ile çalış", (t) => t.n("sim:4") >= 1], ["En az 3 damga bas", (t) => t.n("arac:damga") >= 3]] },
    { kim: "🌷 Lale Devri meraklısı", yildiz: 1, is: "Kenarı lale bordürlü bir karo yapar mısın?", ist: [["Lale damgası kullan", (t) => t.has("motif:lale")], ["Bordür ekle", (t) => t.has("act:bordur")]] },
    { kim: "🍅 Aşçıbaşı Hüseyin", yildiz: 2, is: "Mutfak duvarıma İznik'in ünlü mercan kırmızısıyla karanfil!", ist: [["Mercan kırmızısı kullan", (t) => t.has("renk:Mercan kırmızısı")], ["Karanfil damgası", (t) => t.has("motif:karanfil")], ["Zümrüt yeşili ya da turkuaz da olsun", (t) => t.has("renk:Zümrüt yeşili") || t.has("renk:Turkuaz")]] },
    { kim: "✏️ Nakkaş çırağı Elif", yildiz: 2, is: "Bana tahrirle (siyah kontur) fırça işini göster.", ist: [["Fırça ile boya", (t) => t.n("arac:firca") >= 3], ["Tahrir ile kontur çiz", (t) => t.n("arac:tahrir") >= 2], ["En az 2 damga bas", (t) => t.n("arac:damga") >= 2]] },
    { kim: "🧱 Kervansaray sahibi", yildiz: 2, is: "Duvarımı süsleyecek, 8 yöne aynalı bir karo. Duvarda nasıl durduğunu da göster.", ist: [["8 yöne ayna ile çalış", (t) => t.n("sim:8") >= 1], ["Zemin boya aracını kullan", (t) => t.n("arac:kova") >= 1], ["'Duvarda gör' düğmesine bas", (t) => t.has("act:duvar")]] },
    { kim: "👑 Topkapı Sarayı mimarı", yildiz: 3, is: "Saray için usta işi bir çini! En zor sipariş bu.", ist: [["En az 4 farklı motif", (t) => t.cesit("motif:") >= 4], ["En az 4 farklı renk", (t) => t.renkSay() >= 4], ["Bordür ekle", (t) => t.has("act:bordur")], ["Sırla kutusu işaretli olsun", (t, S) => !!S.q('[data-act="sir"]')?.checked]] },
  ],
  kilim: [
    { kim: "👵 Nine Fatma", yildiz: 1, is: "Torunuma bereket getiren bir kilim dokur musun?", ist: [["Elibelinde motifi", (t) => t.has("motif:elibelinde")], ["Bereket motifi", (t) => t.has("motif:bereket")]] },
    { kim: "🐑 Çoban Ahmet", yildiz: 1, is: "Sade olsun: 3 renk ve kenar şeridi.", ist: [["En az 3 farklı ip rengi", (t) => t.renkSay() >= 3], ["Kenar şeridi ör", (t) => t.has("act:kenar")]] },
    { kim: "🧿 Yeni ev sahibi", yildiz: 2, is: "Kapımın önüne kötülüklerden koruyan bir kilim!", ist: [["Nazarlık (göz) motifi", (t) => t.has("motif:goz")], ["Kurt ağzı motifi", (t) => t.has("motif:kurtagzi")], ["Kökboya kırmızısı kullan", (t) => t.has("renk:Kökboya kırmızısı")]] },
    { kim: "🌳 Köy öğretmeni", yildiz: 2, is: "Sınıfıma hayat ağacı: sağ ve sol ayna gibi aynı olsun.", ist: [["Sağ-sol ayna ile çalış", (t) => t.n("sim:2") >= 1], ["Hayat ağacı motifi", (t) => t.has("motif:hayatagaci")], ["Su yolu motifi", (t) => t.has("motif:suyolu")]] },
    { kim: "🧵 Dokumacı ustası", yildiz: 2, is: "Bakalım tek tek ilmek atabiliyor musun?", ist: [["Tek ilmek aracıyla 30 ilmek at", (t) => t.n("arac:ilmek") >= 30], ["En az 2 renk ilmek", (t) => t.renkSay() >= 2]] },
    { kim: "🏛️ Etnografya Müzesi", yildiz: 3, is: "Müzemizde sergilenecek bir kilim arıyoruz!", ist: [["En az 5 farklı motif", (t) => t.cesit("motif:") >= 5], ["Zemini bir renge boya", (t) => t.has("act:zemin")], ["Kenar şeridi ör", (t) => t.has("act:kenar")], ["Koçboynuzu da olsun", (t) => t.has("motif:kocboynuzu")]] },
  ],
  tezhip: [
    { kim: "📖 Hattat Osman Efendi", yildiz: 1, is: "Yazımın yanına 8 kollu bir şemse istiyorum.", ist: [["8 kollu çalış", (t) => t.n("n:8") >= 1], ["Rumi damgası", (t) => t.has("motif:rumi")], ["En az 4 damga bas", (t) => t.n("arac:damga") >= 4]] },
    { kim: "✨ Müzehhip Zeynep", yildiz: 1, is: "Tezhibin klasik ikilisi: altın ve lacivert.", ist: [["Altın kullan", (t) => t.has("renk:Altın")], ["Lacivert (lapis) kullan", (t) => t.has("renk:Lacivert (lapis)")]] },
    { kim: "☀️ Gökbilimci Takiyüddin", yildiz: 2, is: "Güneş gibi parlayan 16 kollu bir şemse!", ist: [["16 kollu çalış", (t) => t.n("n:16") >= 1], ["Halka aracını kullan", (t) => t.n("arac:halka") >= 1], ["Altın kullan", (t) => t.has("renk:Altın")]] },
    { kim: "🌸 Ciltçi Hatice", yildiz: 2, is: "Kitap kapağı için hatayi ve rumi bir arada olsun.", ist: [["Hatayi damgası", (t) => t.has("motif:hatayi")], ["Rumi damgası", (t) => t.has("motif:rumi")], ["Fırça ile de süsle", (t) => t.n("arac:firca") >= 2]] },
    { kim: "🌙 Gece kütüphanesi", yildiz: 2, is: "Koyu zeminde parlayan bir tezhip!", ist: [["Zemini lacivert ya da yeşil yap", (t) => t.has("zemin:#1d2f6f") || t.has("zemin:#0f3b2e")], ["Altın kullan", (t) => t.has("renk:Altın")], ["Bulut damgası", (t) => t.has("motif:bulut")]] },
    { kim: "👑 Padişahın fermanı", yildiz: 3, is: "Fermanın başına usta işi bir tezhip!", ist: [["12 kollu çalış", (t) => t.n("n:12") >= 1], ["En az 4 farklı motif", (t) => t.cesit("motif:") >= 4], ["En az 3 renk", (t) => t.renkSay() >= 3], ["Halka da ekle", (t) => t.n("arac:halka") >= 1]] },
  ],
};

// Usta'nın sırrı: sipariş sonrası kısa bilgi + soru (doğru cevap ilk seçenek; ekranda karıştırılır)
const SIR = {
  ebru: [
    ["Ebru boyalarına sığır ödü katılır. Öd, boyanın suyun üstünde batmadan açılmasını sağlar.", "Boyanın suyun üstünde açılmasını ne sağlar?", ["Sığır ödü", "Tuz", "Şeker"]],
    ["Türk ebru sanatı 2014'te UNESCO İnsanlığın Somut Olmayan Kültürel Mirası listesine girdi.", "Ebru hangi listeye girdi?", ["UNESCO Somut Olmayan Kültürel Miras", "Dünyanın 7 harikası", "Olimpiyat sporları"]],
    ["Eskiden kitap ciltlerinin iç kapakları ebruyla süslenirdi.", "Ebru eskiden nerede çok kullanılırdı?", ["Kitap ciltlerinde", "Araba boyasında", "Çatı kiremitlerinde"]],
  ],
  cini: [
    ["Çininin üstüne sürülen şeffaf, cam gibi tabakaya 'sır' denir. Fırında pişince parlar.", "Çiniyi parlatan şeffaf tabakanın adı nedir?", ["Sır", "Tahrir", "Astar boyası"]],
    ["İznik ve Kütahya, çinicilikle ünlü iki şehrimizdir.", "Hangisi çinileriyle ünlüdür?", ["İznik", "Rize", "Van"]],
    ["Çinide motiflerin çevresine çekilen ince siyah çizgiye 'tahrir' denir.", "Motifin çevresindeki siyah çizginin adı?", ["Tahrir", "Bordür", "Sır"]],
  ],
  kilim: [
    ["Kilim düz dokumadır: halı gibi düğüm atılmaz, bu yüzden tüylü değildir.", "Kilimi halıdan ayıran nedir?", ["Düğümsüz, düz dokuma olması", "Daha büyük olması", "Sadece mavi olması"]],
    ["Kökboya kırmızısı, kökboya bitkisinin köklerinden elde edilir.", "Kökboya kırmızısı nereden gelir?", ["Bir bitkinin kökünden", "Denizden", "Taşlardan"]],
    ["Kilimde dikey gerilen iplere 'çözgü', aralarından geçen renkli iplere 'atkı' denir.", "Dikey gerilen iplerin adı nedir?", ["Çözgü", "Atkı", "İlmek"]],
  ],
  tezhip: [
    ["Tezhip kelimesi Arapça 'zeheb' (altın) kelimesinden gelir; 'altınlama' demektir.", "Tezhip kelimesi ne anlama gelir?", ["Altınlama", "Boyama", "Kesme"]],
    ["Tezhip yapan sanatçıya 'müzehhip' denir.", "Tezhip sanatçısına ne denir?", ["Müzehhip", "Hattat", "Çinici"]],
    ["Yuvarlak tezhip süslerine 'şemse' denir; güneş anlamına gelir.", "Şemse ne demektir?", ["Güneş", "Ay", "Yıldız"]],
  ],
};

export const RUTBE = [[0, "Çırak", "🧑‍🎓"], [2, "Kalfa", "🧑‍🔧"], [4, "Usta", "🧑‍🎨"], [6, "Usta-i Âzam", "👑"]];
export const rutbe = (n) => RUTBE.filter((r) => n >= r[0]).pop();
const AKCE = { 1: 10, 2: 20, 3: 35 };
const AD = { ebru: "Ebru", cini: "Çini", kilim: "Kilim", tezhip: "Tezhip" };

// Oyun verisi: window.DSA_GAME = { get(): {akce, usta:{key:[i,...]}}, set(patch) } (app.js sağlar)
const G = () => (window.DSA_GAME ? window.DSA_GAME.get() : (window.__g || (window.__g = { akce: 0, usta: {} })));
const save = (patch) => { if (window.DSA_GAME) window.DSA_GAME.set(patch); else Object.assign(G(), patch); };

export function startCarsi(S, key) {
  const L = SIPARIS[key]; if (!L || !S.cv) return;
  // ---- izleme: tuvale her dokunuşta seçili renk/araç/motif; yan paneldeki düğme tıklamaları
  const cnt = {}; const add = (k) => { cnt[k] = (cnt[k] || 0) + 1; };
  const t = { has: (k) => !!cnt[k], n: (k) => cnt[k] || 0, renkSay: () => Object.keys(cnt).filter((k) => k.startsWith("renk:")).length, cesit: (p) => Object.keys(cnt).filter((k) => k.startsWith(p)).length };
  const on = (sel) => S.q(sel);
  S.cv.addEventListener("pointerdown", () => {
    const r = on('[data-pal="renk"] .on, [data-pal="boya"] .on'); if (r) add("renk:" + r.title);
    const a = on('[data-seg="arac"] .on'); const av = a?.dataset.v; if (av) add("arac:" + av);
    const sm = on('[data-seg="sim"] .on'); if (sm) add("sim:" + sm.dataset.v);
    const nn = on('[data-seg="n"] .on'); if (nn) add("n:" + nn.dataset.v);
    if (!av || ["damga", "motif"].includes(av)) { const st = on("[data-st].on"); if (st) add("motif:" + st.dataset.st); const km = on("[data-km].on"); if (km) add("motif:" + km.dataset.km); }
    tick();
  }, true);
  S.q(".atl-side").addEventListener("click", (e) => {
    const b = e.target.closest("button, input[type=checkbox]"); if (!b) return;
    if (b.dataset.act) add("act:" + b.dataset.act);
    if (b.dataset.r) add("r:" + b.dataset.r);
    const sg = b.closest("[data-seg]"); if (sg && b.dataset.v) { if (sg.dataset.seg === "cicek") add("cicek:" + b.dataset.v); if (sg.dataset.seg === "zemin") add("zemin:" + b.dataset.v); }
    const pl = b.closest("[data-pal]"); if (pl && pl.dataset.pal === "zemin") add("zemin:" + b.title);
    setTimeout(tick, 0);
  }, true);

  // ---- sipariş panosu
  let cur = -1, t0 = 0, bitti = false, timer = 0;
  const box = document.createElement("div"); box.className = "crs";
  S.q(".atl-stage").insertBefore(box, S.q(".stage-top"));
  const done = () => (G().usta?.[key] || []);
  function ilerleme() { const n = done().length, r = rutbe(n), nx = RUTBE.find((x) => x[0] > n); return `<div class="crs-rank"><span class="crs-r">${r[2]} ${AD[key]} · ${r[1]}</span><span class="crs-akce">🪙 ${G().akce || 0} akçe</span><div class="crs-bar"><i style="width:${(n / L.length) * 100}%"></i></div><span class="small">${n}/${L.length} sipariş${nx ? ` · ${nx[0] - n} sipariş sonra <b>${nx[1]}</b>` : " · Bütün siparişler tamam!"}</span>${n >= 4 ? `<button class="lnk" data-c="icazet">📜 İcazetnamem</button>` : ""}</div>`; }
  function menu() {
    clearInterval(timer); cur = -1;
    box.innerHTML = `${ilerleme()}<div class="crs-head">🛍️ <b>Çarşı siparişleri</b> <span class="small">Bir müşteri seç. İsteklerini yaptıkça kendiliğinden işaretlenir!</span></div>
      <div class="crs-list">${L.map((o, i) => `<button class="crs-o ${done().includes(i) ? "ok" : ""}" data-o="${i}"><span class="crs-k">${esc(o.kim)}</span><span>${"⭐".repeat(o.yildiz)} · 🪙 ${AKCE[o.yildiz]}</span>${done().includes(i) ? "<em>✔ Teslim edildi</em>" : ""}</button>`).join("")}</div>
      <button class="lnk" data-c="kapat">Siparişsiz serbest çalış</button>`;
    box.querySelectorAll("[data-o]").forEach((b) => b.onclick = () => basla(+b.dataset.o));
    box.querySelector('[data-c="kapat"]').onclick = () => { box.innerHTML = `${ilerleme()}<button class="btn2" data-c="ac">🛍️ Sipariş al</button>`; box.querySelector('[data-c="ac"]').onclick = menu; bindIcazet(); };
    bindIcazet();
  }
  function bindIcazet() { const b = box.querySelector('[data-c="icazet"]'); if (b) b.onclick = icazet; }
  function basla(i) {
    cur = i; t0 = Date.now(); bitti = false; for (const k in cnt) delete cnt[k]; // her sipariş temiz başlar
    S.hist?.length; // atölyenin kendi geçmişine dokunma
    render(); clearInterval(timer); timer = setInterval(() => { const s = box.querySelector(".crs-sure"); if (s) s.textContent = sure(); }, 1000);
    toast(L[i].kim + " siparişini verdi!");
  }
  const sure = () => { const s = Math.floor((Date.now() - t0) / 1000); return `⏱️ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}${s < 240 ? " · 4 dk içinde bitir: +5 akçe!" : ""}`; };
  function render() {
    const o = L[cur]; const ok = o.ist.map(([, f]) => { try { return !!f(t, S); } catch { return false; } }); bitti = ok.every(Boolean);
    box.innerHTML = `<div class="crs-card ${bitti ? "hazir" : ""}"><div class="crs-musteri">${esc(o.kim.split(" ")[0])}</div><div class="crs-body"><div class="crs-top"><b>${esc(o.kim.slice(o.kim.indexOf(" ") + 1))}</b> <span>${"⭐".repeat(o.yildiz)} · 🪙 ${AKCE[o.yildiz]}</span><span class="crs-sure">${sure()}</span></div><p class="crs-is">“${esc(o.is)}”</p>
      <ul class="crs-ist">${o.ist.map(([txt], j) => `<li class="${ok[j] ? "ok" : ""}">${ok[j] ? "✅" : "⬜"} ${esc(txt)}</li>`).join("")}</ul>
      ${bitti ? `<div class="crs-hazir">🎉 Bütün istekler tamam! Şimdi yeşil <b>“Bitirdim, teslim et”</b> düğmesiyle eserini teslim et, akçeni al.</div>` : ""}
      <button class="lnk" data-c="menu">← Başka sipariş seç</button></div></div>`;
    box.querySelector('[data-c="menu"]').onclick = menu;
  }
  let lastOk = "";
  function tick() { if (cur < 0) return; const o = L[cur]; const k = o.ist.map(([, f]) => { try { return f(t, S) ? 1 : 0; } catch { return 0; } }).join(""); if (k !== lastOk) { const yeni = k.split("1").length > lastOk.split("1").length; lastOk = k; render(); if (yeni) { const li = box.querySelectorAll(".crs-ist li.ok"); li[li.length - 1]?.classList.add("pop"); } } }

  // teslimden sonra: sipariş tamamsa ödül
  S.afterSave = () => {
    if (cur < 0 || !bitti) return false;
    const o = L[cur], i = cur, hizli = Date.now() - t0 < 240000; const ilk = !done().includes(i);
    const kaz = (ilk ? AKCE[o.yildiz] : Math.round(AKCE[o.yildiz] / 2)) + (hizli ? 5 : 0);
    const eskiR = rutbe(done().length)[1]; const usta = { ...(G().usta || {}) }; usta[key] = ilk ? [...done(), i] : done();
    const akce = (G().akce || 0) + kaz; save({ akce, usta }); const yeniR = rutbe(usta[key].length)[1];
    clearInterval(timer); window.confetti && window.confetti();
    odul(o, kaz, hizli, ilk, eskiR !== yeniR ? yeniR : null);
    return true;
  };
  function odul(o, kaz, hizli, ilk, terfi) {
    const sr = SIR[key][Math.floor(Math.random() * SIR[key].length)]; const sec = [...sr[2]].sort(() => Math.random() - 0.5);
    const d = document.createElement("div"); d.className = "modal-bg";
    d.innerHTML = `<div class="modal crs-odul"><div class="crs-big">${esc(o.kim.split(" ")[0])}</div><h2>${terfi ? `Tebrikler! Yeni rütben: ${terfi} 🎊` : "Sipariş teslim edildi!"}</h2><p>${esc(o.kim.slice(o.kim.indexOf(" ") + 1))} eserine bayıldı.</p>
      <div class="crs-kaz">🪙 +${kaz} akçe${hizli ? " <small>(hızlı teslim +5 dahil)</small>" : ""}${ilk ? "" : " <small>(bu siparişi daha önce de yaptığın için yarısı)</small>"}</div>
      <div class="crs-sir"><b>🤫 Usta'nın sırrı:</b> ${esc(sr[0])}<p style="margin:10px 0 6px"><b>${esc(sr[1])}</b> <small>(doğru bilirsen +5 akçe)</small></p><div class="row">${sec.map((s) => `<button class="btn2" data-s="${esc(s)}">${esc(s)}</button>`).join("")}</div><p class="crs-cvp"></p></div>
      ${terfi === "Usta" || terfi === "Usta-i Âzam" ? `<button class="btn2" data-c="icazet">📜 İcazetnameni al</button>` : ""}
      <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-c="ok">Yeni sipariş al →</button></div></div>`;
    document.body.appendChild(d);
    d.querySelectorAll("[data-s]").forEach((b) => b.onclick = () => { const dogru = b.dataset.s === sr[2][0]; d.querySelectorAll("[data-s]").forEach((x) => { x.disabled = true; if (x.dataset.s === sr[2][0]) x.classList.add("dogru"); }); if (dogru) { save({ akce: (G().akce || 0) + 5 }); d.querySelector(".crs-cvp").textContent = "✅ Doğru! +5 akçe"; } else { b.classList.add("yanlis"); d.querySelector(".crs-cvp").textContent = "Olsun, artık biliyorsun!"; } });
    d.querySelector('[data-c="ok"]').onclick = () => { d.remove(); menu(); };
    const ic = d.querySelector('[data-c="icazet"]'); if (ic) ic.onclick = icazet;
  }
  // İcazetname: geleneksel sanatlarda ustanın çırağına verdiği izin belgesi
  function icazet() {
    const ad = (window.DSA_ME && window.DSA_ME.name) || "Genç sanatçı"; const n = done().length, r = rutbe(n);
    const c = document.createElement("canvas"); c.width = 1400; c.height = 990; const x = c.getContext("2d");
    x.fillStyle = "#f6efdc"; x.fillRect(0, 0, 1400, 990); const g = x.createLinearGradient(0, 0, 1400, 990); g.addColorStop(0, "#8a6a12"); g.addColorStop(0.5, "#f3d77a"); g.addColorStop(1, "#9c7414");
    x.strokeStyle = g; x.lineWidth = 26; x.strokeRect(40, 40, 1320, 910); x.strokeStyle = "#1d2f6f"; x.lineWidth = 6; x.strokeRect(80, 80, 1240, 830);
    for (const [cx0, cy] of [[80, 80], [1320, 80], [80, 910], [1320, 910]]) { x.save(); x.translate(cx0, cy); x.fillStyle = "#1d2f6f"; for (let i = 0; i < 8; i++) { x.rotate(Math.PI / 4); x.beginPath(); x.ellipse(0, -26, 9, 22, 0, 0, 6.283); x.fill(); } x.fillStyle = g; x.beginPath(); x.arc(0, 0, 12, 0, 6.283); x.fill(); x.restore(); }
    x.textAlign = "center"; x.fillStyle = "#1d2f6f"; x.font = "700 78px Georgia"; x.fillText("İCAZETNAME", 700, 230);
    x.font = "italic 30px Georgia"; x.fillStyle = "#5a3d00"; x.fillText("Dijital Sanatlar Atölyesi · " + AD[key] + " Çarşısı", 700, 290);
    x.fillStyle = "#1a1a1a"; x.font = "56px Georgia"; x.fillText(ad, 700, 430); x.strokeStyle = g; x.lineWidth = 3; x.beginPath(); x.moveTo(380, 455); x.lineTo(1020, 455); x.stroke();
    x.font = "30px Georgia"; x.fillText(`${n} çarşı siparişini ustalıkla tamamlayarak`, 700, 540); x.fillText(`${AD[key]} sanatında "${r[1]}" olmaya hak kazanmıştır.`, 700, 590);
    x.font = "26px Georgia"; x.fillStyle = "#5a3d00"; x.fillText("Ahilik geleneğinde çırak, kalfa olur; kalfa da ustasından icazet alarak usta olur.", 700, 680);
    x.font = "italic 26px Georgia"; x.fillText(new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }), 700, 800);
    const w = window.open("", "_blank"); const url = c.toDataURL("image/png");
    if (w) { w.document.write(`<title>İcazetname</title><body style="margin:0;background:#333;display:grid;place-items:center;min-height:100vh"><img src="${url}" style="max-width:96vw;max-height:90vh;box-shadow:0 10px 40px #000"><p style="color:#fff;font-family:sans-serif">Sağ tıklayıp kaydedebilir ya da Ctrl+P ile yazdırabilirsin.</p></body>`); }
    else { const a = document.createElement("a"); a.href = url; a.download = "icazetname.png"; a.click(); }
  }
  menu();
}
