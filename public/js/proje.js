// TÜBİTAK 2204-B Proje Lab: öğrenciyi konu bulmadan rapora kadar adım adım, bağımsız proje yapabilir hâle getirir.
// Bilgiler TÜBİTAK 2204-B 2027 çağrı metni, proje rehberi ve yarışma sayfasından alınmıştır.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toast = (m) => window.toast && window.toast(m);
const words = (s) => String(s || "").trim().split(/\s+/).filter(Boolean).length;

export const PRJ_INFO = {
  bas: "21 Ekim 2026", bit: "10 Şubat 2027 (saat 17:30)", bitTarih: new Date(2027, 1, 10),
  alanlar: ["Biyoloji", "Kimya", "Fizik", "Matematik", "Yazılım", "Teknolojik Tasarım", "Türkçe", "Coğrafya", "Tarih", "Değerler Eğitimi"],
  temalar: ["STEAM", "Yapay Zekâ", "Robotik ve Kodlama", "Siber Güvenlik", "Siber Psikoloji", "Çevre ve Çevreyi Koruma", "Sıfır Atık ve Geri Dönüşüm", "Somut Kültürel Miras", "Somut Olmayan Kültürel Miras", "Sorumlu Üretim ve Tüketim", "Sürdürülebilir Şehirler ve Toplumlar", "Yenilenebilir Enerji", "Yer ve Deniz Bilimleri", "Tarım ve Hayvancılık Teknolojileri", "Yabancı Dil Eğitimi", "Yoksullukla Mücadele", "Medya Okuryazarlığı", "Doğal Afetler ve Afet Yönetimi", "Milli Teknoloji Hamlesi", "Dil ve Edebiyat"],
  arsiv: "https://2204a.tubitak.gov.tr/TubitakProjectArchive/PDF/2204B/1106/2023",
  sayfa: "https://tubitak.gov.tr/tr/yarismalar/2204-b-ortaokul-ogrencileri-arastirma-projeleri-yarismasi",
};

// TÜBİTAK proje arşivinden gerçek proje adları (ortaokul). Sadece ad, alan ve tema; "Biz ne yapabiliriz" kısmı kulübün kendi fikridir.
export const ORNEKLER = [
  { ad: "Düzensiz Şifreleme", yil: "2022 Final", alan: "Matematik", tema: "Siber Güvenlik", url: "https://2204a.tubitak.gov.tr/TubitakProjectArchive/PDF/2204B/1106/2022", biz: "Kilim motiflerinden bir şifre alfabesi yapsak, ne kadar kolay çözülür? Arkadaşlarımıza çözdürüp süre ölçebiliriz." },
  { ad: "Oku-Yorum Anlı-Yorum", yil: "2020 Final", alan: "Türkçe", tema: "Kültürel Miras", url: "https://2204a.tubitak.gov.tr/TubitakProjectArchive/PDF/2204B/1106/2020", biz: "Bir masalı resimli (storyboard) ve resimsiz okuyan iki grubun hatırladıkları farklı mı?" },
  { ad: "Dede Korkut Zoom Otağında", yil: "2021 Final", alan: "Türkçe", tema: "Uzaktan Eğitim", url: "https://2204a.tubitak.gov.tr/TubitakProjectArchive/PDF/2204B/1106/2021", biz: "Eski bir hikâyeyi bugünün dijital araçlarıyla (animasyon, kinetik yazı) anlatmak ilgiyi artırır mı?" },
  { ad: "Dönüşümdeki Gizli Oyunlar", yil: "2023 Final", alan: "Coğrafya", tema: "Atık Yönetimi ve Geri Dönüşüm", url: "https://2204a.tubitak.gov.tr/TubitakProjectArchive/PDF/2204B/1106/2023", biz: "Atık malzemeden yapılan bir kutu oyunu, geri dönüşüm bilgisini artırır mı? (Maarifin Kalbinde Oyun ile birleşir!)" },
  { ad: "İlk n Pozitif Doğal Sayı Uzunluklarla Elde Edilebilecek Üçgen Sayısı", yil: "2017 Final", alan: "Matematik", tema: "", url: "https://2204a.tubitak.gov.tr/TubitakProjectArchive/PDF/2204B/1106/2017", biz: "Bir kare karoyu kaç farklı simetrik çini deseniyle boyayabiliriz? Bir kural bulabilir miyiz?" },
  { ad: "Atık Sulardaki Gümüş İyonlarını Nanoparçacığa Dönüştürdük", yil: "2018 Final", alan: "Kimya", tema: "", url: "https://2204a.tubitak.gov.tr/TubitakProjectArchive/PDF/2204B/1106/2018", biz: "Soğan kabuğu, kırmızı lahana gibi mutfak atıklarından ebru ya da kâğıt boyası yapılabilir mi? Hangisi en canlı rengi verir?" },
  { ad: "Geri Dönüşüme Atılan Pillerde Kalan Gücün Şarj Edilebilir Pillere Aktarılması", yil: "2024 Manisa Bölge İkinciliği", alan: "Fizik", tema: "Atık Yönetimi ve Geri Dönüşüm", url: "https://tubitak.gov.tr/sites/default/files/2024-05/sonuclar_ortaokul_2024_web.pdf", biz: "Okulumuzda kaç pil çöpe gidiyor? Bir hafta sayıp afişle farkındalık yaratsak sayı azalır mı?" },
];

// Kulübümüze uygun merak tohumları: hazır proje değil, öğrencinin kendi sorusuna dönüştüreceği başlangıçlar.
const TOHUM = [
  ["Teknolojik Tasarım", "Afişteki yazı rengi ile zemin rengi, okunma hızını değiştirir mi?"],
  ["Matematik", "Kilim motiflerinde en çok hangi simetri türü kullanılıyor?"],
  ["Yazılım", "Okulumuzun kültürel mirasını tanıtan bir oyun, bilgiyi daha kalıcı yapar mı?"],
  ["Fizik", "Yan yana renkli noktalar (Seurat gibi) uzaktan hangi uzaklıkta karışmaya başlıyor?"],
  ["Biyoloji", "İnsan gözü hangi renkleri en hızlı fark ediyor?"],
  ["Kimya", "Hangi doğal malzeme (çay, soğan kabuğu, zerdeçal) kâğıda en kalıcı rengi verir?"],
  ["Tarih", "Selçuklu ve Osmanlı çinilerinde renkler nasıl değişmiş?"],
  ["Coğrafya", "Okul çevremizdeki duvar yazıları ve afişler nerelerde toplanıyor? Bir harita çıkarabilir miyiz?"],
  ["Türkçe", "Hareketli yazı (kinetik tipografi) şiiri ezberlemeyi kolaylaştırır mı?"],
  ["Değerler Eğitimi", "Arkadaşlarımızın yaptığı 'yardımseverlik' afişleri sınıfta yardımlaşmayı artırır mı?"],
];
const NESNE = ["renkler", "okul çantası", "teneffüs", "kantin", "su şişesi", "afişler", "telefon ekranı", "kilim", "ebru", "oyunlar", "ses/gürültü", "ışık", "çöpler", "kitaplar", "bitkiler", "harita", "emoji", "harfler"];

const ADIMLAR = [
  ["tanis", "🏁", "Yarışmayı tanı"],
  ["konu", "💡", "Konunu bul"],
  ["soru", "❓", "Soru ve hipotez"],
  ["kaynak", "📚", "Kaynak araştır"],
  ["yontem", "🧪", "Yöntem ve etik"],
  ["takvim", "📅", "İş-zaman çizelgesi"],
  ["veri", "📊", "Veri topla"],
  ["rapor", "📝", "Raporunu yaz"],
];

export function proje(el, mount) {
  let P = { adim: 0, bitti: {}, fikir: ["", "", "", "", ""], puan: {}, secim: -1, merak: ["", "", ""], ...(mount.data || {}) };
  let tmr = 0;
  const kaydet = (hemen) => { clearTimeout(tmr); tmr = setTimeout(() => mount.draft(P).catch(() => {}), hemen ? 0 : 1200); };
  const done = () => Object.keys(P.bitti).filter((k) => P.bitti[k]).length;
  const v = (k) => esc(P[k] || "");
  const gun = Math.max(0, Math.ceil((PRJ_INFO.bitTarih - new Date()) / 864e5));

  function bar() {
    return `<div class="pj-top"><div><b>Proje yolculuğum</b> · ${done()}/${ADIMLAR.length} adım bitti <span class="pj-gun">⏳ Son başvuruya ${gun} gün</span></div><div class="pbar"><i style="width:${(done() / ADIMLAR.length) * 100}%"></i></div>
      <div class="pj-steps">${ADIMLAR.map(([k, ic, t], i) => `<button data-go="${i}" class="${i === P.adim ? "on" : ""} ${P.bitti[k] ? "ok" : ""}">${P.bitti[k] ? "✅" : ic}<span>${i + 1}. ${t}</span></button>`).join("")}</div></div>`;
  }
  const tam = (k, ok, msg) => `<div class="pj-done">${P.bitti[k] ? `<span class="pill ok">Bu adım bitti ✅</span>` : ""}<button class="btn" data-tamam="${k}" ${ok ? "" : "disabled"}>${P.bitti[k] ? "Sonraki adıma geç →" : "✅ Bu adımı bitirdim"}</button>${ok ? "" : `<span class="small muted">${msg}</span>`}</div>`;
  const ipucu = (t) => `<div class="pj-tip">💬 <b>Araştırmacı ipucu:</b> ${t}</div>`;
  const ta = (k, ph, rows = 3) => `<textarea data-k="${k}" rows="${rows}" placeholder="${esc(ph)}">${v(k)}</textarea>`;
  const inp = (k, ph) => `<input data-k="${k}" placeholder="${esc(ph)}" value="${v(k)}">`;

  const SAYFA = {
    tanis: () => `<h2>🏁 TÜBİTAK 2204-B nedir?</h2>
      <p>TÜBİTAK her yıl <b>ortaokul öğrencileri</b> için bir araştırma projeleri yarışması düzenliyor. Kendi sorunu bulup araştırıyor, sonuçlarını bir raporla anlatıyorsun. Bölge sergisinde ve Ankara'daki finalde projeni jüriye sunabilirsin!</p>
      <div class="pj-facts">
        <div><b>📅 Başvuru</b>${PRJ_INFO.bas} – ${PRJ_INFO.bit}</div>
        <div><b>👥 Ekip</b>En çok 3 öğrenci + 1 danışman öğretmen</div>
        <div><b>📄 Rapor</b>Türkçe, 2–20 sayfa, şablona göre</div>
        <div><b>✏️ Başlık</b>En fazla 15 kelime</div>
        <div><b>🧾 Özet</b>150–250 kelime + en fazla 5 anahtar kelime</div>
        <div><b>🎥 Video</b>İsteğe bağlı, en fazla 3 dakika</div>
      </div>
      <h3>⚠️ Altın kurallar</h3>
      <ul class="pj-rules"><li><b>Fikir senin olmalı.</b> TÜBİTAK'a göre en önemli ölçüt, projenin fikrinin öğrenciye ait olması. Fikrin basit olabilir!</li><li><b>Proje bitmiş olmalı.</b> Sadece fikir ya da yarım kalmış projeler elenir.</li><li><b>Kopya yok.</b> Rapor; eski projeler, kitaplar ve internetle karşılaştırılıyor. Başkasının fikrini kullanırsan kaynağını yaz.</li><li><b>Daha önce başka yarışmaya gönderilmiş</b> bir proje başvuramaz.</li><li><b>Güvenlik ve etik:</b> İnsanlarla ya da hayvanlarla çalışacaksan izin belgeleri gerekir (4. adımda birlikte bakacağız).</li></ul>
      <h3>📌 10 ana alan</h3><div class="pj-chips">${PRJ_INFO.alanlar.map((a) => `<span>${a}</span>`).join("")}</div>
      <h3>🏆 Yarışmaya katılmış gerçek ortaokul projeleri</h3><p class="small muted">Adlar TÜBİTAK'ın proje arşivinden. "Biz ne yapabiliriz?" kısmı bizim kulübün fikri; aynısını yapma, ilham al!</p>
      <div class="pj-ornek">${ORNEKLER.map((o) => `<div class="pj-ocard"><div class="pj-oy">${esc(o.yil)} · ${esc(o.alan)}${o.tema ? " · " + esc(o.tema) : ""}</div><b>${esc(o.ad)}</b><div class="pj-biz">💡 <b>Biz ne yapabiliriz?</b> ${esc(o.biz)}</div><a href="${o.url}" target="_blank" rel="noopener" class="small">Arşivde gör ↗</a></div>`).join("")}</div>
      ${ipucu("Ödül alan projelerin çoğu çok basit bir merakla başlıyor: <i>Bu neden böyle? Daha iyisi olur mu?</i> Senin de günlük hayatında böyle soruların var.")}
      ${tam("tanis", true, "")}`,

    konu: () => `<h2>💡 Konunu kendin bul</h2><p>Proje konusu gökten düşmez, <b>etrafına bakınca</b> bulunur. Üç yoldan birini (ya da hepsini) dene.</p>
      <div class="pj-cols"><div class="pj-box"><h3>1. Merak defteri ✍️</h3>
        <label>Okulda ya da evde seni rahatsız eden, "keşke daha iyi olsa" dediğin bir şey:</label>${ta("m1", "Örnek: Koridordaki duyuru afişlerini kimse okumuyor.", 2)}
        <label>Hep merak ettiğin, cevabını bilmediğin bir soru:</label>${ta("m2", "Örnek: Neden bazı renkler uzaktan daha iyi görünüyor?", 2)}
        <label>Çok sevdiğin bir şey (oyun, sanat, spor, hayvan…) ve onunla ilgili bir soru:</label>${ta("m3", "Örnek: Ebru boyası neden suyun üstünde yüzüyor?", 2)}</div>
      <div class="pj-box"><h3>2. Konu çarkı 🎡</h3><p class="small">Bir alan, bir tema ve günlük hayattan bir şey birleşince ilginç sorular çıkar.</p><div id="cark" class="pj-cark">Çarkı çevir!</div><button class="btn2" data-act="cevir" style="width:100%">🎡 Çevir</button>
        <h3 style="margin-top:14px">3. Merak tohumları 🌱</h3><p class="small">Bunlar hazır proje <b>değil</b>. Birini al, kendi sorunu yapacak şekilde değiştir.</p><div class="pj-tohum">${TOHUM.map(([a, t]) => `<div><span>${a}</span>${esc(t)}</div>`).join("")}</div></div></div>
      <h3>📝 Fikir listem (en az 3 fikir yaz)</h3><div class="pj-fikir">${P.fikir.map((f, i) => `<div class="pj-frow"><b>${i + 1}</b><input data-f="${i}" value="${esc(f)}" placeholder="Fikrin ${i + 1}"><div class="pj-puan" ${f.trim() ? "" : "hidden"}>${[["k", "Kendi fikrim"], ["y", "Okulda/evde yapabilirim"], ["s", "Şubat'a kadar biter"], ["g", "Güvenli"], ["o", "Ölçebilirim (sayı, süre, puan…)"]].map(([c, t]) => `<label class="chk sm"><input type="checkbox" data-p="${i}${c}" ${P.puan[i + c] ? "checked" : ""}><span>${t}</span></label>`).join("")}<span class="pj-star">${"⭐".repeat(puan(i)) || "☆"}</span><button class="btn2 sm ${P.secim === i ? "on" : ""}" data-sec="${i}">${P.secim === i ? "✔ Seçtim" : "Bunu seç"}</button></div></div>`).join("")}</div>
      ${ipucu("En iyi fikir genelde 5 yıldız alandır. Hiçbiri 5 yıldız değilse fikrini küçült: \"Bütün okul\" yerine \"bizim sınıf\", \"bütün renkler\" yerine \"3 renk\" de.")}
      ${tam("konu", P.secim >= 0 && P.fikir[P.secim]?.trim(), "Önce en az bir fikir yaz ve \"Bunu seç\" de.")}`,

    soru: () => { const f = P.fikir[P.secim] || ""; const genis = /(nasıl daha iyi|her şey|bütün dünya|neden insanlar|en iyi .* nedir)/i.test(P.soruM || "");
      return `<h2>❓ Fikrini ölçülebilir bir soruya çevir</h2><p>Seçtiğin fikir: <b>${esc(f) || "(1. adımda seç)"}</b></p>
      <p>İyi bir araştırma sorusu <b>bir şeyi değiştirip başka bir şeyin nasıl değiştiğini</b> ölçer. Bunlara <b>değişken</b> denir.</p>
      <div class="pj-cols3"><div class="pj-box"><h3>🔧 Değiştireceğim şey</h3><p class="small">Bağımsız değişken</p>${inp("bag", "Örnek: yazı ile zeminin renk çifti")}</div><div class="pj-box"><h3>📏 Ölçeceğim şey</h3><p class="small">Bağımlı değişken</p>${inp("olc", "Örnek: yazıyı okuma süresi (saniye)")}</div><div class="pj-box"><h3>🔒 Aynı tutacaklarım</h3><p class="small">Kontrol değişkenleri</p>${inp("sabit", "Örnek: yazı boyutu, mesafe, ışık")}</div></div>
      <div class="pj-auto">🪄 Otomatik soru: <b>${P.bag && P.olc ? `${esc(P.bag)} değişince ${esc(P.olc)} nasıl değişir?` : "Yukarıyı doldurunca burada belirecek"}</b></div>
      <label>Araştırma sorum (kendi cümlenle düzelt):</label>${ta("soruM", "Örnek: Yazı ile zemin rengi arasındaki fark, afişin okunma süresini etkiler mi?", 2)}
      ${genis ? `<p class="err">Sorun çok geniş görünüyor. Daha küçük ve ölçülebilir yap.</p>` : ""}
      <label>Hipotezim (tahminim): "Eğer … ise … olur, çünkü …"</label>${ta("hipo", "Örnek: Eğer renkler birbirinden çok farklıysa yazı daha hızlı okunur, çünkü göz farkı kolay görür.", 2)}
      <label>Projemin amacı (1-2 cümle):</label>${ta("amac", "Örnek: Okul duyurularının daha kolay okunması için en iyi renk çiftlerini bulmak.", 2)}
      ${ipucu("Soruyu bir arkadaşına oku. \"Bunu nasıl ölçeceksin?\" diye sorduğunda cevabın hazırsa sorun iyi demektir.")}
      ${tam("soru", P.bag && P.olc && P.soruM && P.hipo, "Değişkenleri, sorunu ve hipotezini yaz.")}`; },

    kaynak: () => { const K = P.kaynaklar || (P.kaynaklar = []);
      return `<h2>📚 Başkaları ne bulmuş?</h2><p>Bilim insanları önce <b>okur</b>. Konunla ilgili en az <b>3 güvenilir kaynak</b> bul: kitap, ansiklopedi, müze sitesi, üniversite ya da resmî kurum sayfası.</p>
      <div class="pj-box"><h3>➕ Kaynak ekle</h3><div class="pj-cols3"><input id="kY" placeholder="Yazar ya da kurum (ör. TÜBİTAK)"><input id="kT" placeholder="Yıl (ör. 2024)"><input id="kB" placeholder="Başlık"></div><input id="kU" placeholder="İnternet adresi (varsa)" style="margin-top:6px"><label>Bu kaynaktan ne öğrendim? (kendi cümlemle)</label><textarea id="kN" rows="2"></textarea><button class="btn2" data-act="kekle" style="margin-top:6px">Kaynağı ekle</button></div>
      <ol class="pj-klist">${K.map((k, i) => `<li><span class="apa">${esc(k.y)}. (${esc(k.t)}). <i>${esc(k.b)}</i>.${k.u ? " " + esc(k.u) : ""}</span><div class="small">📝 ${esc(k.n)}</div><button class="lnk" data-ksil="${i}">sil</button></li>`).join("") || "<p class='muted'>Henüz kaynak yok.</p>"}</ol>
      <div class="pj-box"><h3>🔎 Benzer proje var mı?</h3><p class="small">TÜBİTAK, eski projelerle benzerliği kontrol ediyor. <a href="${PRJ_INFO.arsiv}" target="_blank" rel="noopener">Proje arşivine</a> bak. Benzer bir proje varsa senin projen neyi <b>farklı</b> yapıyor?</p>${ta("fark", "Örnek: Benzer bir proje renkleri ekranda denemiş; ben basılı afişlerle ve 5. sınıflarla deneyeceğim.", 2)}</div>
      ${ipucu("Kaynaktan kopyalayıp yapıştırma! Okuduğunu kapat, kendi cümlenle yaz. Kaynaklar APA biçiminde otomatik hazırlanıyor.")}
      ${tam("kaynak", K.length >= 3 && P.fark, `En az 3 kaynak ekle (şu an ${K.length}) ve farkını yaz.`)}`; },

    yontem: () => { const e = P.etik || (P.etik = {}); const belge = [];
      if (e.insan || e.anket) { belge.push("Katılımcılar için <b>gönüllü katılım formu</b>", "18 yaşından küçük katılımcılar için <b>veli onay formu</b>", "Okulda MEB paydaşlarıyla çalışılıyorsa <b>MEB Araştırma Uygulama İzin Belgesi</b>"); }
      if (e.anket) belge.push("Hazır bir anket kullanıyorsan geliştirenlerden <b>izin</b>; katılımcılara istedikleri an bırakabileceklerini söyle, bilgilerini gizli tut");
      if (e.kurum) belge.push("Çalışmayı yapacağın <b>kurumdan izin</b> belgesi");
      if (e.hayvan) belge.push("Önce <b>bitki, maya, mantar ya da bilgisayar modeli</b> ile yapılabilir mi düşün. Omurgalı hayvana zarar veren, kesen, kan/doku alan deneyler <b>yasak</b>; sadece gözlem yapılabilir.");
      if (e.kimya) belge.push("Tehlikeli ya da bilinmeyen madde kullanma. Halk sağlığı ve güvenliğini tehlikeye atan projeler <b>elenir</b>. Sadece güvenli, mutfakta bulunan malzemelerle ve öğretmeninle çalış.");
      return `<h2>🧪 Nasıl araştıracağım?</h2>
      <label>Yöntem türüm</label><div class="seg" data-seg="ytur">${[["deney", "🧪 Deney"], ["anket", "📋 Anket/Test"], ["gozlem", "👀 Gözlem"], ["tasarim", "🛠️ Tasarım/Prototip"], ["yazilim", "💻 Yazılım/Oyun"]].map(([k, t]) => `<button data-v="${k}" class="${P.ytur === k ? "on" : ""}">${t}</button>`).join("")}</div>
      <label>Malzemelerim</label>${ta("malz", "Örnek: 6 renk çiftinde basılmış kart, kronometre, veri tablosu", 2)}
      <label>Adım adım ne yapacağım? (Başka biri okuyunca aynısını yapabilmeli)</label>${ta("adimlar", "1. ...\n2. ...\n3. ...", 5)}
      <label>Her denemeyi kaç kez tekrarlayacağım? Kaç kişi/örnek?</label>${inp("tekrar", "Örnek: 20 öğrenci, her kart 3 kez")}
      <div class="pj-box"><h3>🛡️ Etik ve güvenlik kontrolü</h3>${[["insan", "Projemde insanlar katılımcı olacak (test, ölçüm)"], ["anket", "Anket ya da form kullanacağım"], ["hayvan", "Canlı hayvanlarla çalışacağım"], ["kimya", "Kimyasal madde, ısı, elektrik kullanacağım"], ["kurum", "Okul dışında bir kurumda çalışacağım"]].map(([k, t]) => `<label class="chk"><input type="checkbox" data-etik="${k}" ${e[k] ? "checked" : ""}><span>${t}</span></label>`).join("")}
        ${belge.length ? `<div class="pj-belge"><b>📎 Gerekecekler:</b><ul>${belge.map((b) => `<li>${b}</li>`).join("")}</ul><p class="small">Bunları danışman öğretmeninle birlikte hazırla. İzinler yoksa proje elenir.</p></div>` : `<p class="small ok">👍 Ek izin gerekmiyor görünüyor. Yine de danışmanına sor.</p>`}</div>
      ${ipucu("İyi yöntem = başka biri tekrarlayınca aynı sonucu bulur. Bu yüzden her şeyi ölçülü yaz: kaç cm, kaç saniye, kaç kişi.")}
      ${tam("yontem", P.ytur && P.malz && P.adimlar && P.tekrar, "Yöntem türünü seç, malzeme, adımlar ve tekrar sayısını yaz.")}`; },

    takvim: () => { if (!P.plan) P.plan = planUret();
      return `<h2>📅 İş-zaman çizelgem</h2><p>Son başvuru <b>${PRJ_INFO.bit}</b>. Sana göre bir plan hazırladım; tarihleri ve işleri değiştirebilirsin. Bitirdiklerini işaretle!</p>
      <table class="pj-tab"><tr><th>✔</th><th>Hafta</th><th>İş</th></tr>${P.plan.map((r, i) => `<tr class="${r.ok ? "ok" : ""}"><td><input type="checkbox" data-pl="${i}" ${r.ok ? "checked" : ""}></td><td><input data-pt="${i}" value="${esc(r.t)}"></td><td><input data-pi="${i}" value="${esc(r.i)}"></td></tr>`).join("")}</table>
      <button class="btn2" data-act="plsat">+ Satır ekle</button>
      ${ipucu("Projeler genelde veri toplama sırasında gecikir. Son 2 haftayı sadece rapor yazmaya ve kontrol etmeye ayır.")}
      ${tam("takvim", P.plan.length >= 4, "")}`; },

    veri: () => { const D = P.veri || (P.veri = { kol: ["1. deneme", "2. deneme", "3. deneme"], sat: [{ a: "", v: ["", "", ""] }, { a: "", v: ["", "", ""] }] });
      return `<h2>📊 Verilerim</h2><p>Her koşulu bir satıra yaz, ölçümlerini gir. Ortalama ve grafik kendiliğinden çıkar.</p>
      <label>Ölçtüğüm şeyin birimi</label>${inp("birim", "Örnek: saniye, cm, kişi sayısı, puan")}
      <table class="pj-tab"><tr><th>Koşul (${esc(P.bag || "değiştirdiğim")})</th>${D.kol.map((c) => `<th>${esc(c)}</th>`).join("")}<th>Ortalama</th></tr>${D.sat.map((r, i) => `<tr><td><input data-va="${i}" value="${esc(r.a)}" placeholder="Koşul ${i + 1}"></td>${r.v.map((x, j) => `<td><input data-vv="${i}-${j}" value="${esc(x)}" inputmode="decimal" style="width:80px"></td>`).join("")}<td><b id="avg${i}">${String(ort(r) ?? "–").replace(".", ",")}</b></td></tr>`).join("")}</table>
      <div class="row"><button class="btn2" data-act="vsat">+ Koşul ekle</button><button class="btn2" data-act="vkol">+ Deneme sütunu ekle</button></div>
      <canvas id="pjGraf" width="760" height="320" class="pj-graf"></canvas>
      <label>Grafikte ne görüyorum? (Bulgular)</label>${ta("bulgu", "Örnek: En hızlı okunan siyah-sarı oldu (ortalama 2,1 sn). En yavaş açık gri-beyaz (5,4 sn).", 3)}
      ${ipucu("Sonuç tahminine uymadıysa sorun değil! Bilimde \"hipotezim yanlış çıktı\" da değerli bir bulgudur. Verini asla değiştirme.")}
      ${tam("veri", D.sat.filter((r) => ort(r) !== null).length >= 2 && P.bulgu, "En az 2 koşulun ölçümlerini gir ve bulgunu yaz.")}`; },

    rapor: () => { const bw = words(P.baslik), ow = words(P.ozet), aw = String(P.anahtar || "").split(",").filter((x) => x.trim()).length;
      return `<h2>📝 Raporum</h2><p>TÜBİTAK raporu belli bir sırayla ister. Son parçaları yaz, sonra taslağını oluştur.</p>
      <label>Proje adı <span class="${bw > 15 ? "err" : "muted"}">(${bw}/15 kelime)</span></label>${inp("baslik", "Kısa, merak uyandıran ve ne yaptığını anlatan bir ad")}
      <label>Sonuç ve tartışma: Hipotezim doğru çıktı mı? Neden?</label>${ta("sonuc", "Örnek: Hipotezimiz doğrulandı. Renkler arasındaki fark arttıkça...", 3)}
      <label>Öneriler: Projem nasıl geliştirilebilir? Kimler kullanabilir?</label>${ta("oneri", "Örnek: Okul duyuru panolarında siyah-sarı kullanılabilir. İleride yaşlılarla da denenebilir.", 2)}
      <label>Özet <span class="${ow < 150 || ow > 250 ? "err" : "ok"}">(${ow} kelime · 150-250 olmalı)</span></label><p class="small">Özette 5 şey olsun: Problem, amaç, yöntem, en önemli bulgu, sonuç.</p>${ta("ozet", "Bu projede ...", 7)}
      <label>Anahtar kelimeler (virgülle, en fazla 5) <span class="${aw > 5 ? "err" : "muted"}">(${aw}/5)</span></label>${inp("anahtar", "renk, kontrast, okunabilirlik, afiş")}
      <div class="row" style="margin-top:14px"><button class="btn2" data-act="taslak">👁️ Rapor taslağımı göster</button><button class="btn2" data-act="yazdir">🖨️ Yazdır / PDF</button><button class="btn bigsave" data-act="gonder">📨 Danışmanıma gönder</button></div>
      <div id="taslak"></div>
      ${ipucu("Raporu bitirince bir gün beklet, sonra yüksek sesle oku. Takıldığın cümleleri kısalt. TÜBİTAK şablonunu danışmanından iste ve bu taslağı oraya aktar.")}
      ${tam("rapor", P.baslik && bw <= 15 && ow >= 150 && ow <= 250 && P.sonuc && P.oneri, "Başlık (en çok 15 kelime), 150-250 kelimelik özet, sonuç ve önerileri yaz.")}`; },
  };

  function puan(i) { return ["k", "y", "s", "g", "o"].filter((c) => P.puan[i + c]).length; }
  function ort(r) { const n = r.v.map((x) => parseFloat(String(x).replace(",", "."))).filter((x) => !isNaN(x)); return n.length ? Math.round((n.reduce((a, b) => a + b, 0) / n.length) * 100) / 100 : null; }
  function planUret() {
    const d = new Date(); const out = []; const isler = ["Konuyu seç, danışman öğretmenle konuş", "Soru, hipotez ve amacı yaz", "3 kaynak oku, notlarını al", "Yöntemi yaz, malzemeleri hazırla, izin formlarını tamamla", "Deney/ölçüm: 1. tur", "Deney/ölçüm: 2. tur (tekrarlar)", "Verileri tabloya geçir, grafik çiz", "Bulgular, sonuç ve öneriler", "Özet ve başlık, raporu şablona aktar", "Danışmanla son kontrol, başvuru"];
    const hafta = Math.max(1, Math.floor((PRJ_INFO.bitTarih - d) / (7 * 864e5))); const adim = Math.max(1, hafta / isler.length);
    isler.forEach((s, i) => { const t = new Date(d.getTime() + Math.floor(i * adim) * 7 * 864e5); out.push({ t: t.toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) + " haftası", i: s, ok: false }); });
    return out;
  }
  function graf() {
    const c = el.querySelector("#pjGraf"); if (!c) return; const x = c.getContext("2d"); const R = (P.veri?.sat || []).map((r) => [r.a || "?", ort(r)]).filter((r) => r[1] !== null);
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); if (!R.length) { x.fillStyle = "#7a6f99"; x.font = "16px Nunito"; x.fillText("Ölçüm girince grafiğin burada çizilecek.", 30, 160); return; }
    const mx = Math.max(...R.map((r) => r[1]), 1), bw = Math.min(110, (c.width - 80) / R.length - 20), C = ["#3b6fd8", "#e8455b", "#ffc83d", "#3da35d", "#a98bff", "#ff8a3d", "#13b5a8", "#ff3d8b"];
    x.strokeStyle = "#1b1536"; x.lineWidth = 2; x.beginPath(); x.moveTo(50, 20); x.lineTo(50, 270); x.lineTo(c.width - 10, 270); x.stroke();
    x.font = "700 13px Nunito"; x.textAlign = "center";
    R.forEach(([a, val], i) => { const h = (val / mx) * 230, X = 70 + i * (bw + 20); x.fillStyle = C[i % C.length]; x.fillRect(X, 270 - h, bw, h); x.fillStyle = "#1b1536"; x.fillText(String(val).replace(".", ","), X + bw / 2, 262 - h); x.fillText(String(a).slice(0, 16), X + bw / 2, 290); });
    x.save(); x.translate(18, 150); x.rotate(-Math.PI / 2); x.fillText("Ortalama " + (P.birim || ""), 0, 0); x.restore();
  }
  function rapHTML() {
    const K = (P.kaynaklar || []).map((k) => `${esc(k.y)}. (${esc(k.t)}). <i>${esc(k.b)}</i>.${k.u ? " " + esc(k.u) : ""}`);
    const sec = (h, b) => `<h3>${h}</h3><p>${b ? esc(b).replace(/\n/g, "<br>") : "<span style='color:#c00'>[Eksik]</span>"}</p>`;
    const tab = `<table border="1" cellpadding="6" style="border-collapse:collapse"><tr><th>Koşul</th>${(P.veri?.kol || []).map((c) => `<th>${esc(c)}</th>`).join("")}<th>Ortalama</th></tr>${(P.veri?.sat || []).map((r) => `<tr><td>${esc(r.a)}</td>${r.v.map((q) => `<td>${esc(q)}</td>`).join("")}<td>${ort(r) ?? ""}</td></tr>`).join("")}</table>`;
    const g = el.querySelector("#pjGraf"); const img = g ? `<img src="${g.toDataURL()}" style="max-width:100%">` : "";
    return `<h1 style="font-size:20px">${esc(P.baslik || "[Proje adı]")}</h1>${sec("Proje Özeti", P.ozet)}<p><b>Anahtar kelimeler:</b> ${esc(P.anahtar || "")}</p>${sec("Proje Amacı", P.amac)}${sec("Giriş", [P.fikir?.[P.secim] ? "Bu projeye şu fikirle başladım: " + P.fikir[P.secim] : "", P.soruM ? "Araştırma sorusu: " + P.soruM : "", P.hipo ? "Hipotez: " + P.hipo : "", (P.kaynaklar || []).map((k) => k.n).join(" "), P.fark ? "Projemizin farkı: " + P.fark : ""].filter(Boolean).join("\n\n"))}${sec("Yöntem", [P.bag ? `Bağımsız değişken: ${P.bag}. Bağımlı değişken: ${P.olc}. Sabit tutulanlar: ${P.sabit || ""}.` : "", P.malz ? "Malzemeler: " + P.malz : "", P.adimlar, P.tekrar ? "Örneklem/tekrar: " + P.tekrar : ""].filter(Boolean).join("\n"))}<h3>İş-Zaman Çizelgesi</h3><ul>${(P.plan || []).map((r) => `<li>${esc(r.t)}: ${esc(r.i)}</li>`).join("")}</ul><h3>Bulgular</h3>${tab}${img}<p>${esc(P.bulgu || "")}</p>${sec("Sonuç ve Tartışma", P.sonuc)}${sec("Öneriler", P.oneri)}<h3>Kaynaklar</h3><ol>${K.map((k) => `<li>${k}</li>`).join("")}</ol>`;
  }

  let busy = false;
  function render() {
    if (busy) { setTimeout(render, 0); return; } // bir girişin "change" olayı başka bir çizim sırasında gelirse sonra çiz
    busy = true; try { render0(); } finally { busy = false; }
  }
  function render0() {
    const k = ADIMLAR[P.adim][0];
    el.innerHTML = `<div class="pj">${mount.feedback ? `<div class="pj-fb">💬 <b>Danışman öğretmeninin notu:</b> ${esc(mount.feedback)}</div>` : ""}${bar()}<div class="pj-page">${SAYFA[k]()}</div></div>`;
    bind(); if (k === "veri") graf();
  }
  // yazarken "Bu adımı bitirdim" düğmesinin açılıp kapanmasını güncelle (sayfayı yeniden çizmeden)
  function refreshDone() {
    const k = ADIMLAR[P.adim][0], cur = el.querySelector(".pj-done"); if (!cur) return;
    const tmp = document.createElement("div"); tmp.innerHTML = SAYFA[k](); const nd = tmp.querySelector(".pj-done"); if (!nd) return;
    cur.replaceWith(nd); nd.querySelectorAll("[data-tamam]").forEach(bindTamam);
  }
  function bindTamam(b) { b.onclick = () => { const k = b.dataset.tamam; const first = !P.bitti[k]; P.bitti[k] = true; if (P.adim < ADIMLAR.length - 1) P.adim++; kaydet(true); mount.adim && mount.adim(done()); if (first) { window.confetti && window.confetti(); toast(done() === ADIMLAR.length ? "Bütün adımları bitirdin! Artık gerçek bir araştırmacısın 🧪" : "Harika! Bir adım daha tamam."); } render(); window.scrollTo({ top: el.offsetTop - 80, behavior: "smooth" }); }; }
  function bind() {
    el.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => { P.adim = +b.dataset.go; kaydet(); render(); window.scrollTo({ top: el.offsetTop - 80, behavior: "smooth" }); });
    el.querySelectorAll("[data-k]").forEach((x) => x.oninput = () => { P[x.dataset.k] = x.value; kaydet(); if (/^(bag|olc|baslik|ozet|anahtar|soruM)$/.test(x.dataset.k)) softRender(x); else refreshDone(); });
    el.querySelectorAll("[data-f]").forEach((x) => { x.oninput = () => { P.fikir[+x.dataset.f] = x.value; x.parentNode.querySelector(".pj-puan").hidden = !x.value.trim(); kaydet(); refreshDone(); }; });
    el.querySelectorAll("[data-p]").forEach((x) => x.onchange = () => { P.puan[x.dataset.p] = x.checked; kaydet(); render(); });
    el.querySelectorAll("[data-sec]").forEach((b) => b.onclick = () => { P.secim = +b.dataset.sec; kaydet(); render(); });
    el.querySelectorAll("[data-tamam]").forEach(bindTamam);
    const q = (s) => el.querySelector(s);
    if (q('[data-act="cevir"]')) q('[data-act="cevir"]').onclick = () => { const r = (a) => a[Math.floor(Math.random() * a.length)]; const a = r(PRJ_INFO.alanlar), t = r(PRJ_INFO.temalar), n = r(NESNE); const kal = r([`${n} ile ilgili hangi problemi ${a.toLowerCase()} kullanarak çözebilirim?`, `${n}, ${t.toLowerCase()} konusunda nasıl bir fark yaratabilir?`, `${n} değişince neler değişir? Bunu ölçebilir miyim?`]); q("#cark").innerHTML = `<span>${a}</span><span>${t}</span><span>${n}</span><b>${esc(kal)}</b><button class="lnk" data-act="ekle">Fikir listeme ekle →</button>`; q('[data-act="ekle"]').onclick = () => { const i = P.fikir.findIndex((f) => !f.trim()); if (i < 0) return toast("Fikir listen dolu."); P.fikir[i] = kal; kaydet(); render(); }; };
    el.querySelectorAll("[data-seg=ytur] button").forEach((b) => b.onclick = () => { P.ytur = b.dataset.v; kaydet(); render(); });
    el.querySelectorAll("[data-etik]").forEach((x) => x.onchange = () => { P.etik[x.dataset.etik] = x.checked; kaydet(); render(); });
    if (q('[data-act="kekle"]')) q('[data-act="kekle"]').onclick = () => { const g = (s) => q(s).value.trim(); if (!g("#kY") || !g("#kB") || !g("#kN")) return toast("Yazar/kurum, başlık ve ne öğrendiğini yaz."); P.kaynaklar.push({ y: g("#kY"), t: g("#kT") || "t.y.", b: g("#kB"), u: g("#kU"), n: g("#kN") }); kaydet(); render(); };
    el.querySelectorAll("[data-ksil]").forEach((b) => b.onclick = () => { P.kaynaklar.splice(+b.dataset.ksil, 1); kaydet(); render(); });
    el.querySelectorAll("[data-pl]").forEach((x) => x.onchange = () => { P.plan[+x.dataset.pl].ok = x.checked; kaydet(); render(); });
    el.querySelectorAll("[data-pt]").forEach((x) => x.oninput = () => { P.plan[+x.dataset.pt].t = x.value; kaydet(); });
    el.querySelectorAll("[data-pi]").forEach((x) => x.oninput = () => { P.plan[+x.dataset.pi].i = x.value; kaydet(); });
    if (q('[data-act="plsat"]')) q('[data-act="plsat"]').onclick = () => { P.plan.push({ t: "", i: "", ok: false }); kaydet(); render(); };
    el.querySelectorAll("[data-va]").forEach((x) => x.oninput = () => { P.veri.sat[+x.dataset.va].a = x.value; kaydet(); graf(); refreshDone(); });
    el.querySelectorAll("[data-vv]").forEach((x) => { x.oninput = () => { const [i, j] = x.dataset.vv.split("-").map(Number); P.veri.sat[i].v[j] = x.value; const a = el.querySelector("#avg" + i); if (a) a.textContent = String(ort(P.veri.sat[i]) ?? "–").replace(".", ","); kaydet(); graf(); refreshDone(); }; });
    if (q('[data-act="vsat"]')) q('[data-act="vsat"]').onclick = () => { if (P.veri.sat.length >= 8) return; P.veri.sat.push({ a: "", v: P.veri.kol.map(() => "") }); kaydet(); render(); };
    if (q('[data-act="vkol"]')) q('[data-act="vkol"]').onclick = () => { if (P.veri.kol.length >= 8) return; P.veri.kol.push(P.veri.kol.length + 1 + ". deneme"); P.veri.sat.forEach((r) => r.v.push("")); kaydet(); render(); };
    if (q('[data-act="taslak"]')) q('[data-act="taslak"]').onclick = () => { q("#taslak").innerHTML = `<div class="pj-rap">${rapHTML()}</div>`; };
    if (q('[data-act="yazdir"]')) q('[data-act="yazdir"]').onclick = () => { const f = document.createElement("iframe"); f.style.cssText = "position:fixed;width:0;height:0;border:0"; document.body.appendChild(f); f.contentDocument.write(`<html><head><meta charset="utf-8"><title>${esc(P.baslik || "Proje raporu")}</title><style>body{font-family:'Times New Roman',serif;font-size:12pt;line-height:1.5;margin:2.5cm}h3{font-size:13pt;margin-top:18px}</style></head><body>${rapHTML()}</body></html>`); f.contentDocument.close(); setTimeout(() => { f.contentWindow.print(); setTimeout(() => f.remove(), 2000); }, 300); };
    if (q('[data-act="gonder"]')) q('[data-act="gonder"]').onclick = async (e) => { e.target.disabled = true; e.target.textContent = "Gönderiliyor…"; try { await mount.submit(P); window.confetti && window.confetti(); toast("Projen danışman öğretmenine gönderildi! Notunu burada göreceksin."); e.target.textContent = "Gönderildi ✓"; } catch (er) { toast(er.message); e.target.disabled = false; e.target.textContent = "📨 Danışmanıma gönder"; } };
  }
  // yazarken odağı kaybetmeden sayaçları/otomatik soruyu güncelle
  function softRender(x) {
    const k = x.dataset.k, pos = x.selectionStart; render(); const y = el.querySelector(`[data-k="${k}"]`); if (y) { y.focus(); try { y.setSelectionRange(pos, pos); } catch {} }
  }
  render();
}
