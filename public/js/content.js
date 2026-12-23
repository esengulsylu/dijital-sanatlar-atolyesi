// Dijital Sanatlar Atölyesi — içerik dosyası
// Konular, dersler, test, asistan cevapları, kısa bilgiler ve varsayılan haftalar buradadır.
// Worker (sunucu) ve tarayıcı aynı dosyayı kullanır.

export const CLASSES = [
  ..."ABCDEFGHIJKL".split("").map((s) => "5" + s),
  ..."ABCDEFGHIJKL".split("").map((s) => "6" + s),
];

/* ------------------------------------------------------------ Motif çizimleri */
const P = (s) => s; // okunabilirlik için
export const MOTIF_SVG = {
  elibelinde: P(`<path d="M50 10l10 12-10 12-10-12z M50 34v22 M30 40l20 16 20-16 M30 40l-8 14 12 4 M70 40l8 14-12 4 M50 56l-14 30h28z" fill="none" stroke="#e8455b" stroke-width="6" stroke-linejoin="round"/>`),
  kocboynuzu: P(`<path d="M50 85V40 M50 40C50 15 15 15 18 38c2 14 18 12 18 2 M50 40c0-25 35-25 32-2-2 14-18 12-18 2" fill="none" stroke="#3b6fd8" stroke-width="7" stroke-linecap="round"/>`),
  goz: P(`<path d="M50 12l36 38-36 38-36-38z" fill="#13b5a8"/><path d="M50 28l20 22-20 22-20-22z" fill="#fff"/><circle cx="50" cy="50" r="8" fill="#3b6fd8"/>`),
  hayat: P(`<path d="M50 92V10 M50 30l-18-12 M50 30l18-12 M50 50l-24-14 M50 50l24-14 M50 70l-28-14 M50 70l28-14" fill="none" stroke="#3da35d" stroke-width="6" stroke-linecap="round"/><path d="M38 92h24" stroke="#8a5a2b" stroke-width="8"/>`),
  suyolu: P(`<path d="M5 50l12-14 12 14 12-14 12 14 12-14 12 14 12-14" fill="none" stroke="#3b6fd8" stroke-width="8" stroke-linejoin="round"/><path d="M5 70l12-14 12 14 12-14 12 14 12-14 12 14 12-14" fill="none" stroke="#13b5a8" stroke-width="5" stroke-linejoin="round"/>`),
  lale: P(`<path d="M50 90V52 M50 70c-12-2-20-10-22-20 M50 64c12-2 20-10 22-20" fill="none" stroke="#3da35d" stroke-width="5" stroke-linecap="round"/><path d="M50 54c-14 0-20-14-18-30l9 8 9-20 9 20 9-8c2 16-4 30-18 30z" fill="#e8455b"/>`),
};
export const motif = (k, size = 44) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${MOTIF_SVG[k]}</svg>`;

export const MOTIFS = [
  { k: "elibelinde", ad: "Elibelinde", anl: "Analığı ve bereketi simgeler.", acik: "Elleri belinde duran bir kadın figürüdür. Anneliği, bolluğu ve bereketi anlatır." },
  { k: "kocboynuzu", ad: "Koçboynuzu", anl: "Gücü, kahramanlığı ve bereketi simgeler.", acik: "Kıvrılan iki boynuzdan oluşur. Güçlü ve cesur olmayı, aynı zamanda bereketi anlatır." },
  { k: "goz", ad: "Nazarlık (Göz)", anl: "Kötü bakıştan (nazardan) korunma isteğini anlatır.", acik: "Ortasında göz olan baklava biçimli bir şekildir. Kötü bakışlardan korunma dileğini taşır." },
  { k: "hayat", ad: "Hayat Ağacı", anl: "Ölümsüzlük ve sonsuz yaşam isteğini simgeler.", acik: "Gövdesi yukarı uzanan, dalları iki yana açılan bir ağaçtır. Sonsuza dek yaşama dileğini anlatır." },
  { k: "suyolu", ad: "Su Yolu", anl: "Suyun ve hayatın önemini anlatır.", acik: "Dalga dalga ilerleyen çizgilerdir. Su olmadan hayat olmayacağını hatırlatır." },
  { k: "lale", ad: "Lale", anl: "Osmanlı çinilerinde ve kumaşlarında sık kullanılan bir çiçek motifidir.", acik: "Çinilerde en çok görülen çiçeklerden biridir. Karanfil ile birlikte en tanınan çini çiçeklerindendir." },
];

/* ------------------------------------------------------------ Ders görselleri */
const S = (inner) => `<svg viewBox="0 0 400 300" role="img">${inner}</svg>`;
const M = (k, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${MOTIF_SVG[k]}</g>`;
const tile = (x, y, s, inner) => `<g transform="translate(${x} ${y})"><rect width="${s}" height="${s}" fill="#fff" stroke="#3b6fd8" stroke-width="2"/><g transform="scale(${s / 200})">${inner}</g></g>`;
export const QUARTER = `<path d="M100 20l18 30-18 18-18-18z M100 180l18-30-18-18-18 18z M20 100l30-18 18 18-18 18z M180 100l-30-18-18 18 18 18z" fill="#e8455b"/><circle cx="100" cy="100" r="14" fill="#3b6fd8"/><path d="M0 0h40v10H10v30H0z M200 0h-40v10h30v30h10z M0 200h40v-10H10v-30H0z M200 200h-40v-10h30v-30h10z" fill="#13b5a8"/>`;
const grid = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");

/* ------------------------------------------------------------ Müze görselleri (The Met açık erişim, kamu malı) */
const MET = (id, f, t, d) => ({ src: `https://images.metmuseum.org/CRDImages/is/web-large/${f}.jpg`, url: `https://www.metmuseum.org/art/collection/search/${id}`, t, d });
export const MUZE = {
  tabak: MET(934485, "DP-46697-001", "İznik tabağı: lale, karanfil ve saz yaprakları", "16. yüzyıl, İznik"),
  karo: MET(444897, "DP170362", "Çiçek ve bulut desenli çini karo", "1578 dolayı, İznik. Sultanın odası için yapılan karolardan"),
  pano: MET(447014, "DP-30633-001", "Çini pano: tekrar eden karolar", "16. yüzyılın ikinci yarısı, İznik"),
  pano2: MET(447013, "DT11978", "Çini pano: lale ve saz yaprakları", "16. yüzyılın ikinci yarısı, İznik"),
  kandil: MET(454630, "DP105385", "Cami kandili", "16. yüzyıl sonu, İznik"),
  mavitabak: MET(451841, "DT2902", "Mavi-beyaz İznik tabağı", "16. yüzyılın ikinci çeyreği, İznik"),
  ebrukaro: MET(444901, "sf02-5-102", "Ebru desenini taklit eden çini!", "16. yüzyıl sonu. Çini ustası, ebrunun damarlı desenini karoya boyamış"),
  ebrualbum: MET(898273, "DP-29346-001", "Ebru kenarlı albüm sayfası: \"Gül dalında iki bülbül\"", "1725-1745 dolayı, büyük ihtimalle İstanbul. Mavi damarlı kenarlık ebrudur"),
  tugra: MET(449533, "DP251197", "Kanuni Sultan Süleyman'ın tuğrası", "1555-1560 dolayı. Altın ve lacivertle tezhiplenmiş"),
  saz: MET(454015, "DP252419", "Saz yaprakları arasında ejderha", "1550-1570 dolayı, İstanbul. Altın tezhipli kenar süslemesi"),
  hat: MET(453274, "DP246517", "Hat sayfası", "1664-1665, Osmanlı"),
  hat2: MET(451962, "sf66-266-7-10a", "Hat sayfası", "1600 dolayı, Osmanlı"),
  heybe: MET(681712, "DP700909", "Çift heybe: düz dokuma", "1880 dolayı, Güney Anadolu"),
  dokuma: MET(454036, "DP344712", "Anadolu dokuması (halı)", "19. yüzyılın ilk yarısı, Türkiye"),
  hali: MET(455276, "DP148549", "Anadolu halısı", "1800 dolayı, Türkiye. Kilimlerdeki koruyucu motiflere benzeyen geometrik desenler"),
  kaftan: MET(454043, "DP230004", "Kaftan", "17. yüzyılın ikinci yarısı - 18. yüzyıl başı, Osmanlı"),
};
export const VIDEO = {
  ebru: { id: "6fPSwshIkv4", t: "Ebru, Türk kâğıt süsleme sanatı", d: "UNESCO ve T.C. Kültür ve Turizm Bakanlığı. Türkçe anlatım." },
  cini: { id: "3Bn9XfijeAk", t: "Geleneksel çini ustalığı", d: "UNESCO ve T.C. Kültür ve Turizm Bakanlığı. Türkçe anlatım." },
};

/* ------------------------------------------------------------ Dersler */
export const LESSONS = {
  intro: [
    { h: "Dijital sanat nedir?", p: `<p><b>Dijital sanat</b>, bilgisayar, tablet ya da telefon gibi dijital araçlarla yapılan sanattır. Fırça yerine fare, kalem yerine dokunmatik ekran, tuval yerine ekran kullanılır.</p><p>Ama sanatçının hayal gücü yine en önemli araçtır. Bilgisayar kendi başına sanat yapmaz; ona ne yapacağını sanatçı söyler.</p><div class="box">Bu derste <b>Canva</b> ile dijital tasarımlar yapacak, oyunlarla öğrenecek ve yıl sonunda kendi sergini açacaksın.</div>`, v: S(`<rect x="60" y="40" width="280" height="180" rx="14" fill="#1b1145"/><rect x="75" y="55" width="250" height="150" fill="#0d0a24"/>${grid(12, (i) => `<circle cx="${95 + (i % 6) * 42}" cy="${90 + Math.floor(i / 6) * 70}" r="${10 + (i * 7) % 14}" fill="${["#ff3d8b", "#33e1ff", "#ffc83d", "#7cf29c"][i % 4]}" opacity=".85"/>`)}<rect x="170" y="220" width="60" height="30" fill="#1b1145"/><rect x="130" y="250" width="140" height="12" rx="6" fill="#1b1145"/>`) },
    { h: "Dijital sanatın türleri", p: `<ul><li><b>Dijital illüstrasyon:</b> Bilgisayarda çizilen resimler.</li><li><b>Grafik tasarım:</b> Afiş, logo, kitap kapağı gibi mesaj taşıyan tasarımlar.</li><li><b>Animasyon:</b> Resimlerin art arda gösterilerek hareket ediyormuş gibi görünmesi. Çizgi filmler böyle yapılır.</li><li><b>Piksel sanatı:</b> Küçük kareleri (pikselleri) boyayarak yapılan resimler. Eski bilgisayar oyunlarını hatırla.</li><li><b>Üretken (algoritmik) sanat:</b> Sanatçının yazdığı kurallarla bilgisayarın çizdiği resimler.</li><li><b>Dijital fotoğraf:</b> Fotoğrafı çekip bilgisayarda düzenlemek.</li></ul>`, v: S(`${grid(6, (i) => `<rect x="${30 + (i % 3) * 120}" y="${40 + Math.floor(i / 3) * 125}" width="100" height="100" rx="14" fill="${["#ff3d8b", "#33e1ff", "#ffc83d", "#7cf29c", "#a98bff", "#ff8a3d"][i]}"/>`)}<text x="80" y="155" text-anchor="middle" font-size="13" fill="currentColor">illüstrasyon</text><text x="200" y="155" text-anchor="middle" font-size="13" fill="currentColor">grafik</text><text x="320" y="155" text-anchor="middle" font-size="13" fill="currentColor">animasyon</text><text x="80" y="280" text-anchor="middle" font-size="13" fill="currentColor">piksel</text><text x="200" y="280" text-anchor="middle" font-size="13" fill="currentColor">üretken</text><text x="320" y="280" text-anchor="middle" font-size="13" fill="currentColor">fotoğraf</text>`) },
    { h: "Bilgisayarla sanat nasıl başladı?", p: `<p>İlk bilgisayarlar bir oda büyüklüğündeydi ve ekranları bile yoktu. Bazı sanatçılar bu dev makinelerle çizim yapmayı denedi.</p><ul><li><b>Vera Molnár</b> (Macaristan doğumlu, Fransa'da yaşadı) 1968'de bilgisayarla ilk algoritmik çizimlerini yapmaya başladı. Bilgisayar sanatının öncülerinden sayılır.</li><li>1968'de Londra'da açılan <b>Cybernetic Serendipity</b> sergisi, bilgisayar sanatının ilk etkili sergilerinden biridir.</li></ul><p>Bugün aynı işi elindeki tabletle saniyeler içinde yapabilirsin!</p>`, v: S(`${grid(36, (i) => { const x = 70 + (i % 6) * 45, y = 25 + Math.floor(i / 6) * 42, r = ((i * 37) % 11) - 5; return `<rect x="${x}" y="${y}" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2.5" transform="rotate(${r * 2} ${x + 17} ${y + 17})"/>`; })}`) },
    { h: "Türkiye'den dijital sanat", p: `<p>İzlediğin çizgi filmlerin çoğu dijital sanattır!</p><ul><li><b>Pepee</b>, Ayşe Şule Bilgiç'in yarattığı 3 boyutlu bir animasyon dizisidir. İlk bölümü 2008'de yayınlandı.</li><li><b>Rafadan Tayfa</b>, 1 Aralık 2014'te TRT Çocuk'ta yayına başladı. Ankara'daki ISF Studios'ta karakter tasarımından seslendirmeye kadar bütün aşamalarıyla aynı stüdyoda üretiliyor. Yani senin şehrinde!</li><li><b>Kral Şakir</b> dizisinden sinema filmleri de yapıldı; ilki 2018'de vizyona girdi.</li><li><b>Refik Anadol</b>, verileri ve yapay zekâyı kullanarak dev, hareketli eserler yapan Türk bir medya sanatçısıdır. "Unsupervised" adlı eseri New York'taki Modern Sanat Müzesi'nde (MoMA) sergilendi ve müzenin koleksiyonuna girdi.</li></ul>`, v: S(`<rect x="20" y="30" width="360" height="200" rx="16" fill="#120b2e"/>${grid(40, (i) => `<path d="M${30 + i * 9} ${130 + Math.sin(i / 3) * 60} q20 -40 40 0" fill="none" stroke="${["#ff3d8b", "#33e1ff", "#ffc83d", "#a98bff"][i % 4]}" stroke-width="3" opacity=".8"/>`)}<text x="200" y="265" text-anchor="middle" font-size="15" fill="currentColor">Veriler de birer boya olabilir</text>`) },
    { h: "Dijital sanatçının kuralları", p: `<ul><li><b>Kendi eserini yap:</b> Başkasının resmini kopyalamak sanat değildir. Basit de olsa kendi çizimin daha değerlidir.</li><li><b>Kaynağını söyle:</b> Bir görseli kullanman gerekirse kullanım iznini kontrol et ve kimin olduğunu yaz.</li><li><b>Emeğe saygı:</b> Arkadaşlarının eserlerini beğenerek, nazikçe yorumla.</li><li><b>Kişisel bilgini koruma:</b> Tasarımlarına telefon numarası, adres ya da yüzünün fotoğrafını koyma.</li></ul>`, v: S(`<circle cx="200" cy="140" r="90" fill="#7cf29c" opacity=".25"/><path d="M150 140l35 35 70-75" fill="none" stroke="#3da35d" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`) },
  ],
  g1: [
    { h: "Süsleme nedir? Motif ve desen", p: `<p>Eskiden insanlar halılarını, kaplarını, duvarlarını ve kitaplarını süslemiştir. Bu süslemelerin en küçük parçasına <b>motif</b> denir.</p><div class="box"><b>Motif:</b> Tek başına anlam taşıyan süsleme birimidir.<br><b>Desen:</b> Motifler tekrar edilerek bir araya geldiğinde oluşan bütündür.</div><p>Yandaki resimde solda tek bir motif, sağda o motifin tekrar edilmesiyle oluşan bir desen var.</p>`, v: S(`${M("goz", 30, 90, 1.1)}<text x="85" y="240" text-anchor="middle" font-size="20" fill="currentColor">motif</text>${grid(9, (i) => M("goz", 200 + (i % 3) * 60, 50 + Math.floor(i / 3) * 60, 0.6))}<text x="290" y="260" text-anchor="middle" font-size="20" fill="currentColor">desen</text>`) },
    { h: "Kilim nedir?", p: `<p><b>Kilim</b>, Anadolu'da yünle dokunan, düz (tüysüz) bir yaygıdır. Halıya benzer ama halı gibi kabarık değildir.</p><p>Kilimleri çoğunlukla kadınlar dokumuştur. Dokurken sevinçlerini, dileklerini ve korkularını motiflerle anlatmışlardır. Yani bir kilim, okumayı bilene bir mektup gibidir.</p><div class="box">Bu görevde 5 kilim motifini ve 1 çini motifini öğreneceksin. Sonra <b>Kilim Tezgâhı</b> atölyesinde kendin dokuyacaksın!</div>`, img: [MUZE.heybe, MUZE.hali, MUZE.dokuma], v: S(`<rect x="40" y="30" width="320" height="240" fill="#e8455b"/><rect x="60" y="50" width="280" height="200" fill="#fbf3e2"/>${grid(4, (i) => M("elibelinde", 75 + i * 65, 110, 0.7))}<path d="M60 70h280M60 230h280" stroke="#3b6fd8" stroke-width="8" stroke-dasharray="20 10"/>`) },
    ...MOTIFS.slice(0, 5).map((m) => ({ h: m.ad, p: `<p>${m.acik}</p><div class="box"><b>Anlamı:</b> ${m.anl}</div><p class="small muted">Yandaki çizim, motifin basitleştirilmiş hâlidir. Gerçek kilimlerde aynı motif farklı biçimlerde dokunabilir.</p>`, v: S(M(m.k, 100, 25, 2.5)) })),
    { h: "Çini ve lale", p: `<p><b>Çini</b>, pişirilmiş topraktan yapılan, üzeri desenlenip sırlanan (parlak, camsı bir tabakayla kaplanan) seramik yüzeylerdir. Camilerin ve sarayların duvarlarında görürsün.</p><p>İznik çinileri mavisi ve kırmızısıyla ünlüdür. Çinilerde en çok görülen çiçekler <b>lale</b> ve <b>karanfil</b>dir.</p><div class="box"><b>Lale:</b> ${MOTIFS[5].anl}</div><p>Yandaki tabağa iyi bak: laleler, karanfiller ve kenarı tırtıklı uzun <b>saz yaprakları</b>. Hepsinin çevresi ince siyah bir çizgiyle çizilmiş. Bu çizgiye <b>tahrir</b> denir.</p>`, img: [MUZE.tabak, MUZE.kandil, MUZE.mavitabak], v: S(grid(4, (i) => tile(80 + (i % 2) * 120, 30 + Math.floor(i / 2) * 120, 120, `<rect width="200" height="200" fill="#fff"/>${M("lale", 20, 20, 1.6)}`))) },
    { h: "Simetri: aynadaki desen", p: `<p>Bir şeklin bir yarısı öbür yarısının <b>ayna görüntüsü</b> ise o şekilde <b>simetri</b> vardır. Çinilerde ve kilimlerde simetri çok kullanılır.</p><p>Bir <b>karo</b> (kare çini parçası) simetrik çizilirse, karolar yan yana konduğunda desen kesintisiz devam eder.</p><div class="box">Canva'da bir şekli <b>Çevir → Yatay çevir</b> ya da <b>Dikey çevir</b> ile ayna görüntüsüne çevirebilirsin.</div><p>Yandaki çini panoya bak: aynı karo defalarca tekrar edilmiş. Karoların köşeleri birleşince yepyeni çiçekler ortaya çıkıyor!</p>`, img: [MUZE.pano, MUZE.pano2, MUZE.karo], v: S(`${grid(4, (i) => tile(80 + (i % 2) * 120, 30 + Math.floor(i / 2) * 120, 120, QUARTER))}<path d="M200 20v260M70 150h260" stroke="#ffc83d" stroke-width="3" stroke-dasharray="8 6"/>`) },
    { h: "Bir çini nasıl yapılır?", p: `<p>Videoda bir çini atölyesini izle. Çini yapımı uzun bir yolculuktur:</p><ol><li><b>Hamur:</b> Toprak karıştırılır, şekil verilir ve kurutulur.</li><li><b>Desen:</b> Usta deseni kâğıda çizer, iğneyle delip kömür tozuyla yüzeye geçirir. Buna <b>silkme</b> denir.</li><li><b>Tahrir:</b> Desenin çevresi siyah boyayla çizilir.</li><li><b>Boyama:</b> İçi mavi, turkuaz, kırmızı, yeşil boyalarla boyanır.</li><li><b>Sır ve fırın:</b> Üstüne camsı <b>sır</b> sürülür ve fırında pişirilir. Parlaklık buradan gelir.</li></ol><div class="box">Geleneksel çini ustalığı 2016'da UNESCO'nun İnsanlığın Somut Olmayan Kültürel Mirası listesine girdi.</div>`, yt: VIDEO.cini, img: [MUZE.karo], v: "" },
    { h: "Sıra sende: Çini Atölyesi", p: `<p>Şimdi tarayıcıda kendi çini karonu yapacaksın. <b>Çini Atölyesi</b>'nde:</p><ul><li>Lale, karanfil, hatayi, rumi gibi <b>damgaları</b> karoya koy.</li><li><b>4 yöne ayna</b> açıkken koyduğun her motif dört köşeye kopyalanır.</li><li><b>Tahrir</b> aracıyla siyah kontur çiz, sonra <b>Sırla</b>.</li><li><b>Duvarda gör</b>'e basıp karonun yan yana gelince nasıl göründüğüne bak.</li></ul><div class="box">Bu dersin altında atölye seni bekliyor. Bitirince eserini kaydet; öğretmenine gider.</div>`, img: [MUZE.pano2], v: "" },
  ],
  g2: [
    { h: "Ebru nedir?", p: `<p><b>Ebru</b>, su yüzeyinde yapılan bir resim sanatıdır. Usta, yoğunlaştırılmış suyun üzerine boyaları serper, sonra bu boyaları fırçayla ve sivri araçlarla çekip şekil verir. En sonda üzerine bir kâğıt koyar ve desen kâğıda geçer.</p><div class="box">Ebru, 2014 yılında UNESCO İnsanlığın Somut Olmayan Kültürel Mirası Temsili Listesi'ne girmiştir. Yani bütün dünyanın koruması gereken bir sanat olarak kabul edilmiştir.</div><p>Yandaki eski albüm sayfasının mavi, damarlı kenarına bak: o kenarlık bir ebrudur!</p>`, yt: VIDEO.ebru, img: [MUZE.ebrualbum, MUZE.ebrukaro], v: S(`<rect x="30" y="40" width="340" height="220" rx="12" fill="#8a5a2b"/><rect x="45" y="55" width="310" height="190" fill="#c7ece8"/><circle cx="130" cy="140" r="40" fill="#e8455b" opacity=".85"/><circle cx="220" cy="120" r="34" fill="#3b6fd8" opacity=".85"/><circle cx="270" cy="190" r="30" fill="#ffc83d" opacity=".9"/><path d="M60 150q70-40 140 0t140 0" fill="none" stroke="#120b2e" stroke-width="3"/>`) },
    { h: "Ebru ustasının araçları", p: `<ul><li><b>Tekne:</b> İçine su konan sığ kap.</li><li><b>Kitreli su:</b> Boyaların batmaması için suya kitre gibi maddeler katılarak yoğunlaştırılır.</li><li><b>Boyalar:</b> Toprak boyalar kullanılır.</li><li><b>Fırça:</b> Boyayı suya serpmek için kullanılır.</li><li><b>Biz ve tarak:</b> Boyaları çekip desen oluşturmak için kullanılan sivri araçlardır.</li></ul><p>Bir ebrunun aynısı bir daha yapılamaz; her biri tektir.</p><div class="box"><b>Ebru türleri:</b> Boyaların serpildiği hâliyle bırakıldığı ebruya <b>battal ebru</b>, bizle bir aşağı bir yukarı çekilene <b>gelgit ebru</b>, tarakla taranana <b>taraklı ebru</b>, bizle dairesel döndürülene <b>bülbül yuvası</b> denir. Hepsini Ebru Teknesi atölyesinde deneyebilirsin!</div>`, v: S(`<rect x="40" y="170" width="320" height="90" rx="10" fill="#8a5a2b"/><rect x="55" y="180" width="290" height="50" fill="#c7ece8"/><path d="M90 40v100" stroke="#8a5a2b" stroke-width="8"/><path d="M80 140h20l-10 30z" fill="#e8455b"/><path d="M200 40v110" stroke="#777" stroke-width="4"/><path d="M260 60h90M270 60v70M290 60v70M310 60v70M330 60v70" stroke="#777" stroke-width="4"/><text x="90" y="30" text-anchor="middle" font-size="16" fill="currentColor">fırça</text><text x="200" y="30" text-anchor="middle" font-size="16" fill="currentColor">biz</text><text x="305" y="45" text-anchor="middle" font-size="16" fill="currentColor">tarak</text><text x="200" y="285" text-anchor="middle" font-size="16" fill="currentColor">tekne</text>`) },
    { h: "Tezhip nedir?", p: `<p><b>Tezhip</b>, kitap sayfalarını altın ve boyalarla süsleme sanatıdır. Eski el yazması kitapların başlıkları ve kenarları tezhiple süslenmiştir. Tezhip yapan sanatçıya <b>müzehhip</b> denir.</p><p>Tezhipte <b>ölçü ve denge</b> çok önemlidir: bir köşeye ne yapılırsa öbür köşelere de aynısı yapılır.</p><p>Yandaki eser Kanuni Sultan Süleyman'ın <b>tuğrası</b>, yani padişahın imzası. İçindeki altın ve lacivert kıvrımlara bak: bunlar tezhiptir.</p>`, img: [MUZE.tugra, MUZE.saz], v: S(`<rect x="70" y="30" width="260" height="240" fill="#fdf6e3" stroke="#d4a82a" stroke-width="10"/><rect x="95" y="55" width="210" height="60" fill="#3b6fd8" stroke="#d4a82a" stroke-width="4"/><text x="200" y="95" text-anchor="middle" font-size="22" fill="#ffd767" font-weight="700">BAŞLIK</text>${[[78, 38], [322, 38], [78, 262], [322, 262]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="#e8455b" stroke="#d4a82a" stroke-width="4"/>`).join("")}<path d="M110 150h180M110 175h180M110 200h180M110 225h120" stroke="#999" stroke-width="4"/>`) },
    { h: "Tezhipte kıvrımlar: rumi ve hatayi", p: `<p>Tezhipte sık kullanılan iki süsleme vardır:</p><ul><li><b>Rumi:</b> Kıvrılan, sivri uçlu, yaprağa ya da kanada benzeyen bir süslemedir.</li><li><b>Hatayi:</b> Çiçeklerden esinlenen süslemelerdir.</li></ul><p>Bu görevde sen de kendi rumi benzeri kıvrımını ya da küçük çiçeğini çizip tezhip çerçevenin dört köşesine koyacaksın.</p><p><b>Tezhip Masası</b> atölyesinde rumi ve hatayi damgalarıyla dönen bir <b>şemse</b> (güneş biçimli süs) yapabilirsin: bir dilime koyduğun her şey bütün kollara kopyalanır.</p>`, img: [MUZE.saz, MUZE.tugra], v: S(`<path d="M120 200c0-80 80-110 120-70-40-10-80 10-80 50 0 20 20 30 40 20" fill="none" stroke="#d4a82a" stroke-width="10" stroke-linecap="round"/><g transform="translate(250 140)"><circle r="16" fill="#e8455b"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="10" ry="22" transform="rotate(${a}) translate(0 -28)" fill="#3b6fd8"/>`).join("")}</g><text x="150" y="270" text-anchor="middle" font-size="18" fill="currentColor">rumi benzeri</text><text x="260" y="270" text-anchor="middle" font-size="18" fill="currentColor">hatayi benzeri</text>`) },
    { h: "Hat ve meşk", p: `<p><b>Hat</b>, güzel yazı sanatıdır. Hat sanatçısına <b>hattat</b> denir.</p><p>Geleneksel sanatlar bir ustanın yanında öğrenilirdi. Çırak, ustanın yaptığını tekrar tekrar yaparak öğrenirdi. Bu öğrenme yöntemine <b>meşk</b> denir.</p><div class="box">Sen de bu atölyede Çırak olarak başladın. Görevleri tamamladıkça Kalfa, sonra Usta olacaksın. Bu da meşk geleneğinden gelir.</div><p class="small">Hüsn-i hat da 2021'de UNESCO'nun İnsanlığın Somut Olmayan Kültürel Mirası listesine girdi.</p>`, img: [MUZE.hat2, MUZE.hat], v: S(`<circle cx="130" cy="150" r="50" fill="#3b6fd8"/><circle cx="130" cy="80" r="26" fill="#3b6fd8"/><circle cx="270" cy="165" r="38" fill="#13b5a8"/><circle cx="270" cy="110" r="20" fill="#13b5a8"/><path d="M175 150q45-30 70 0" fill="none" stroke="#d4a82a" stroke-width="5"/><text x="130" y="240" text-anchor="middle" font-size="18" fill="currentColor">usta</text><text x="270" y="240" text-anchor="middle" font-size="18" fill="currentColor">çırak</text>`) },
  ],
  g3: [
    { h: "Çocuk hakları", p: `<p>Dünyadaki bütün çocukların sahip olduğu haklar vardır. Bu haklar 1989'da Birleşmiş Milletler'in kabul ettiği <b>Çocuk Haklarına Dair Sözleşme</b>'de yazılıdır. Türkiye de bu sözleşmeye taraftır.</p><p>Bu görevde aşağıdaki haklardan birini seçip afiş yapacaksın:</p><ul><li><b>Eğitim hakkı:</b> Her çocuk okula gidip öğrenebilmelidir.</li><li><b>Oyun hakkı:</b> Her çocuğun dinlenmeye ve oyun oynamaya hakkı vardır.</li><li><b>Sağlıklı yaşam hakkı:</b> Her çocuk sağlıklı büyüyebilmelidir; temiz su ve besin bunun parçasıdır.</li><li><b>Korunma hakkı:</b> Her çocuk şiddetten ve kötü davranıştan korunmalıdır.</li><li><b>Fikrini söyleme hakkı:</b> Çocuklar kendilerini ilgilendiren konularda fikirlerini söyleyebilmelidir.</li></ul>`, v: S(`${["#e8455b", "#3b6fd8", "#13b5a8", "#d4a82a", "#a98bff"].map((c, i) => `<g transform="translate(${50 + i * 75} 120)"><circle r="22" fill="${c}"/><rect x="-18" y="26" width="36" height="60" rx="14" fill="${c}"/></g>`).join("")}<path d="M30 230h340" stroke="currentColor" stroke-width="3"/>`) },
    { h: "Afiş nedir? Göz önce nereye bakar?", p: `<p><b>Afiş</b>, bir mesajı çok kısa sürede anlatan büyük bir görseldir. İnsanlar bir afişe genellikle birkaç saniye bakar.</p><div class="box">Göz önce <b>en büyük</b> ve <b>en çok dikkat çeken (kontrastlı)</b> şeye bakar. Bu yüzden en önemli mesajın, yani sloganın, afişteki en büyük ve en kontrastlı yazı olmalıdır.</div><p>Kontrast: açık renk ile koyu rengin yan yana gelmesidir. Örneğin lacivert zemin üstüne beyaz yazı.</p>`, v: S(`<rect x="110" y="20" width="180" height="260" fill="#3b6fd8"/><text x="200" y="75" text-anchor="middle" font-size="30" font-weight="800" fill="#fff">OYNAMAK</text><text x="200" y="105" text-anchor="middle" font-size="30" font-weight="800" fill="#fff">HAKKIM!</text><circle cx="200" cy="180" r="35" fill="#ffc83d"/><text x="200" y="260" text-anchor="middle" font-size="12" fill="#cfe0ff">küçük yazı en sonda okunur</text>`) },
    { h: "İyi bir slogan nasıl yazılır?", p: `<ul><li><b>Kısa olsun:</b> En fazla 7 kelime.</li><li><b>Tek bir fikri anlatsın:</b> Seçtiğin hakkı.</li><li><b>Akılda kalsın:</b> Söylemesi kolay olsun.</li></ul><p>Örnekler (bunları kopyalama, kendininkini yaz): "Her çocuk okulda!", "Oyun benim hakkım."</p>`, v: S(`<rect x="40" y="60" width="320" height="80" rx="12" fill="#13b5a8"/><text x="200" y="112" text-anchor="middle" font-size="30" font-weight="800" fill="#fff">Kısa. Net. Akılda.</text><rect x="40" y="170" width="320" height="70" rx="12" fill="none" stroke="#e8455b" stroke-width="3" stroke-dasharray="8 6"/><text x="200" y="212" text-anchor="middle" font-size="14" fill="currentColor">Çok uzun, karışık, okunması zor bir slogan...</text>`) },
    { h: "Şekillerle karakter çizmek", p: `<p>Afişinin ortasında kendi çizdiğin bir çocuk karakteri olacak. Bunun için çizim bilmen gerekmez; şekilleri birleştirmen yeter:</p><ol><li>Baş için bir <b>daire</b>,</li><li>Gövde için köşeleri yuvarlatılmış bir <b>dikdörtgen</b>,</li><li>Kollar ve bacaklar için ince <b>dikdörtgenler</b>,</li><li>Yüz için küçük daireler (gözler) ve bir kavis (ağız).</li></ol><div class="box">Yüz ifadesi mesajını taşır: Mutlu bir yüz "hakkıma kavuştum", düşünceli bir yüz "hakkım nerede?" der.</div>`, v: S(`<circle cx="200" cy="80" r="40" fill="#f2c48d"/><circle cx="186" cy="74" r="5" fill="#120b2e"/><circle cx="214" cy="74" r="5" fill="#120b2e"/><path d="M186 94q14 12 28 0" fill="none" stroke="#120b2e" stroke-width="4"/><rect x="165" y="125" width="70" height="90" rx="20" fill="#e8455b"/><rect x="130" y="135" width="40" height="14" rx="7" fill="#f2c48d" transform="rotate(-30 170 142)"/><rect x="230" y="135" width="40" height="14" rx="7" fill="#f2c48d" transform="rotate(30 230 142)"/><rect x="175" y="212" width="16" height="60" rx="8" fill="#3b6fd8"/><rect x="209" y="212" width="16" height="60" rx="8" fill="#3b6fd8"/>`) },
    { h: "Motifin dili: hakkını motifle anlat", p: `<p>Kilim dokuyan kadınlar dileklerini motiflerle anlatmıştı. Sen de seçtiğin hakkı bir motifle destekleyeceksin. Örnekler:</p><ul><li><b>Korunma hakkı → Nazarlık:</b> Kötülükten korunma isteği.</li><li><b>Eğitim hakkı → Hayat Ağacı:</b> Büyüme ve geleceğe uzanma.</li><li><b>Sağlıklı yaşam hakkı → Su Yolu:</b> Suyun ve hayatın önemi.</li></ul><p>Başka bir eşleştirme de yapabilirsin; yeter ki nedenini bir cümleyle açıklayabil.</p>`, v: S(`${M("goz", 40, 80, 1.2)}<text x="200" y="150" text-anchor="middle" font-size="40" fill="currentColor">→</text><rect x="250" y="70" width="110" height="150" rx="10" fill="#3b6fd8"/><text x="305" y="110" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">KORUNMA</text><text x="305" y="130" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">HAKKIM</text>${M("goz", 275, 145, 0.6)}`) },
    { h: "İnternetten görsel alabilir miyim?", p: `<p>İnternetteki her görselin bir sahibi vardır. Başkasının eserini izinsiz kullanmak doğru değildir.</p><div class="box">Bir görseli kullanmadan önce <b>kullanım iznini (lisansını) kontrol et</b> ve <b>kaynağını belirt</b>. Bu projede ise en iyisi: <b>her şeyi kendin çiz.</b> Böylece eser tamamen senin olur.</div>`, v: S(`<rect x="90" y="50" width="220" height="170" rx="12" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="150" cy="110" r="20" fill="#ffc83d"/><path d="M100 210l70-60 50 40 40-30 50 50" fill="#13b5a8"/><text x="200" y="260" text-anchor="middle" font-size="18" fill="currentColor">Her görselin bir sahibi var</text>`) },
  ],
};

/* ------------------------------------------------------------ Ders sahneleri (animasyon) ve slayt soruları (biçimlendirici) */
// art: lessonart.js içindeki sahne · check: [soru, seçenekler, doğru sıra, doğruysa açıklama, yanlışsa ipucu]
const SET = (k, i, o) => Object.assign(LESSONS[k][i], o);
SET("intro", 0, { art: "dijital", check: ["Dijital sanatta en önemli araç hangisidir?", ["Bilgisayarın kendisi", "Sanatçının hayal gücü", "En pahalı tablet"], 1, "Bilgisayar sadece bir araç; ne yapacağına sanatçı karar verir.", "Derste 'Bilgisayar kendi başına sanat yapmaz' diye bir cümle vardı."] });
SET("intro", 1, { art: "turler", check: ["Küçük kareleri tek tek boyayarak yapılan dijital sanat türü hangisidir?", ["Animasyon", "Piksel sanatı", "Dijital fotoğraf"], 1, "Piksel = ekrandaki en küçük kare.", "Yukarıdaki kalp hangi kutudaydı? Kutulara tıklayıp açıklamaları oku."] });
SET("intro", 2, { art: "plotter", check: ["Üretken (algoritmik) sanatta sanatçı ne yapar?", ["Kuralı yazar, bilgisayar çizer", "Her çizgiyi tek tek elle çizer", "Sadece fotoğraf çeker"], 0, "Sen de kaydırıcıyla kuralı değiştirdin ve makine çizdi!", "Çizim makinesinde kaydırıcıyı oynattığında ne oldu? Kim çizdi?"] });
SET("intro", 3, { art: "veri", check: ["Refik Anadol eserlerinde boya yerine çoğunlukla neyi kullanır?", ["Veri ve yapay zekâyı", "Yağlı boyayı", "Kili"], 0, "Senin yazdığın harfler de veriydi ve renklere dönüştü.", "Yukarıdaki sahnede renkleri ne oluşturuyordu?"] });
SET("intro", 4, { art: "kurallar", check: ["Elif internette çok beğendiği bir çizimi afişine koymak istiyor. Ne yapmalı?", ["Rengini değiştirip kendi çizimi gibi kullanmalı", "Kullanım iznini kontrol edip kaynağını yazmalı ya da kendisi çizmeli", "Kimse fark etmez, olduğu gibi kullanmalı"], 1, "Kaynağını söylemek ve emeğe saygı, dijital sanatçının kurallarıdır.", "Rengini değiştirmek resmi senin yapar mı? Kuralları tekrar oku."] });
SET("g1", 0, { art: "desen", check: ["Bir motifi tekrar ederek oluşturduğumuz bütüne ne denir?", ["Motif", "Desen", "Karo"], 1, "Tek parça motif, tekrarlanınca desen.", "Düğmeye bastığında ekranda hangi kelime yazdı?"] });
SET("g1", 1, { check: ["Kilimleri çoğunlukla kimler dokumuştur ve motiflerle ne anlatmışlardır?", ["Kadınlar; dileklerini ve duygularını", "Askerler; savaşları", "Tüccarlar; fiyatları"], 0, "Bu yüzden kilim, okumayı bilene bir mektup gibidir.", "Metinde 'okumayı bilene bir mektup' diye geçen cümleyi bul."] });
const KMAP = { elibelinde: "elibelinde", kocboynuzu: "kocboynuzu", goz: "goz", hayat: "hayatagaci", suyolu: "suyolu" };
MOTIFS.slice(0, 5).forEach((m, i) => {
  const others = MOTIFS.filter((x) => x !== m).slice(0, 5);
  const wrong = [others[(i + 1) % others.length], others[(i + 3) % others.length]];
  const pos = i % 3, opts = wrong.map((x) => x.anl); opts.splice(pos, 0, m.anl);
  SET("g1", 2 + i, { art: "dokuma", artOpt: { key: KMAP[m.k] }, check: [m.ad + " motifi neyi anlatır?", opts, pos, "Doğru! " + m.acik, "Motifin anlamı metindeki sarı kutuda yazıyor."] });
});
SET("g1", 7, { check: ["Çini motiflerinin çevresine çekilen ince siyah çizgiye ne denir?", ["Tahrir", "Sır", "Silkme"], 0, "Tahrir, motife netlik kazandırır.", "Tabağın açıklamasını tekrar oku: 'Bu çizgiye ... denir.'"] });
SET("g1", 8, { art: "ayna", img: undefined, check: ["Bir karo simetrik çizilirse, karolar yan yana konduğunda ne olur?", ["Desen kesintisiz devam eder", "Renkler kaybolur", "Karolar birbirine benzemez"], 0, "Sağdaki 4 karoda bunu kendin gördün!", "Ayna sahnesinde sağdaki 4 küçük karoya bak."] });
SET("g1", 9, { check: ["Çinide desen kâğıttan karoya nasıl geçirilir?", ["Kâğıt iğneyle delinir, kömür tozuyla geçirilir (silkme)", "Fotoğrafı çekilip yapıştırılır", "Karo boyaya batırılır"], 0, "Silkme yöntemi sayesinde aynı desen defalarca kullanılabilir.", "Listedeki 2. adımı oku."] });
SET("g2", 0, { check: ["Ebruda boyalar neyin üzerinde desen oluşturur?", ["Yoğunlaştırılmış suyun", "Camın", "Tahtanın"], 0, "Suya kitre gibi maddeler katılır; boyalar batmaz, yüzer.", "Ebru 'su üzerinde yapılan bir resim sanatıdır'."] });
SET("g2", 1, { art: "araclar", check: ["Boyaları çekip şekil vermek için kullanılan sivri araca ne denir?", ["Biz", "Tekne", "Kitre"], 0, "Bizle çekilen ebruya gelgit ebru denir.", "Sahnede 'Biz' düğmesine bas ve ne yaptığını izle."] });
SET("g2", 2, { check: ["Tezhip sanatçısına ne denir?", ["Hattat", "Müzehhip", "Ebruzen"], 1, "Hattat güzel yazı yazar, müzehhip altınla süsler.", "Metinde kalın yazılmış kelimeye bak."] });
SET("g2", 3, { art: "rumi", img: undefined, check: ["Çiçeklerden esinlenen tezhip süslemesine ne denir?", ["Rumi", "Hatayi", "Tuğra"], 1, "Rumi kıvrık ve sivri uçlu, hatayi çiçeksidir.", "Sahnedeki iki süslemeden hangisi çiçeğe benziyordu?"] });
SET("g2", 4, { art: "mesk", img: undefined, check: ["Çırağın ustanın yaptığını tekrar tekrar yaparak öğrenmesine ne denir?", ["Meşk", "Tahrir", "Silkme"], 0, "Senin Çırak → Kalfa → Usta yolculuğun da meşk geleneğinden geliyor.", "Sahnenin altındaki açıklamayı oku."] });
SET("g3", 0, { art: "haklar", check: ["Temiz su ve besin, hangi hakla ilgilidir?", ["Sağlıklı yaşam hakkı", "Oyun hakkı", "Fikrini söyleme hakkı"], 0, "Sağlıklı büyümek için temiz su ve besin gerekir.", "Sahnedeki 'Sağlık' yazılı çocuğa dokun."] });
SET("g3", 1, { art: "goz", check: ["Bir afişe bakan göz önce nereye gider?", ["En büyük ve en kontrastlı yazıya", "En küçük yazıya", "Afişin köşesine"], 0, "Bu yüzden slogan afişin en büyük yazısı olmalı.", "İyi afişte pembe nokta önce nereye gitti?"] });
SET("g3", 2, { art: "slogan", check: ["Hangisi iyi bir slogandır?", ["Her çocuk okulda!", "Bütün çocukların okula gidebilmesi ve orada öğrenebilmesi gerçekten çok önemli bir konudur.", "Okul binası"], 0, "Kısa, net, tek fikir ve akılda kalıcı.", "Slogan ölçerinde kaç kelimeye kadar yeşil oluyordu?"] });
SET("g3", 3, { art: "karakter", check: ["Karakterin yüz ifadesi afişte neyi değiştirir?", ["Mesajın duygusunu", "Afişin boyutunu", "Hiçbir şeyi"], 0, "Mutlu yüz 'kavuştum', düşünceli yüz 'nerede?' der.", "Sahnede ifadeleri değiştirince alttaki cümle nasıl değişti?"] });
SET("g3", 4, { art: "hakmotif", check: ["Korunma hakkını anlatmak için hangi motif en uygundur?", ["Nazarlık (göz)", "Su yolu", "Bereket"], 0, "Nazarlık, kötülükten korunma isteğini anlatır.", "Sahnede 'Korunma' düğmesine bas."] });
SET("g3", 5, { art: "telif", check: ["Afişinin tamamen senin olması için en iyi yol hangisi?", ["Her şeyi kendin çizmek", "İnternetten resim almak", "Arkadaşının çizimini kopyalamak"], 0, "Kendi çizimin basit olsa da tamamen senindir.", "Sahnede yeşil tik hangi resimdeydi?"] });

/* ------------------------------------------------------------ Canva adımları */
export const STEPS = {
  g1: [
    { t: "Canva'yı aç", d: "canva.com adresine git. Okul Microsoft hesabınla giriş yap. Sol üstte sınıfının adını görüyorsan doğru yerdesin.", f: "giris" },
    { t: "Yeni bir tasarım aç", d: "Tasarım oluştur → Özel boyut. Genişlik 1000, yükseklik 1000 piksel yaz ve oluştur. Bu senin karon olacak.", f: "boyut" },
    { t: "Bir motif çiz", d: "Öğrendiğin 6 motiften birini seç. Sol menüden Öğeler → Şekiller ile kareler, üçgenler, daireler ekleyip motifini kur. Hazır motif resmi kullanma; kendi şekillerinle çiz.", f: "sekil" },
    { t: "Renklendir", d: "Bir şekli seç, üstteki renk karesine tıkla. Çini renkleri dene: mavi, kırmızı, turkuaz, beyaz.", f: "renk" },
    { t: "Motifi grupla", d: "Motifin bütün parçalarını fareyle sürükleyerek seç ve Ctrl + G ile grupla. Artık tek parça gibi taşınır.", f: "grup" },
    { t: "Kopyala ve çevir", d: "Grubu seç, Ctrl + D ile kopyala. Kopyayı seç, üstteki Çevir → Yatay çevir. İkisini yan yana koy. Sonra ikisini birden kopyalayıp Dikey çevir ve alta koy. Artık 4 parçalı, ayna simetrili bir karon var.", f: "cevir" },
    { t: "Desen testini yap", d: "Sayfanın altındaki + ile yeni sayfa ekle. Karonu 4 kez yan yana ve alt alta koy. Desen kesintisiz devam ediyor mu? Etmiyorsa ilk sayfada düzelt.", f: "desen" },
    { t: "Motif Atlası sayfasını yap", d: "Yeni bir sayfa ekle. 6 motifin adını ve anlamını kendi cümlelerinle yaz. İstersen her birinin yanına kendi küçük çizimini koy.", f: "yazi" },
    { t: "Paylaşım bağlantısını kopyala", d: "Sağ üstte Paylaş → bağlantı ayarını 'Bağlantıya sahip herkes görüntüleyebilir' yap → Bağlantıyı kopyala. Aşağıdaki teslim kutusuna yapıştır.", f: "link" },
    { t: "PNG olarak indir", d: "Paylaş → İndir → PNG. İndirdiğin dosyayı aşağıdaki 'Dosya yükle' kutusuna yükle.", f: "indir" },
  ],
  g2: [
    { t: "Yeni tasarım aç", d: "Tasarım oluştur → Özel boyut: 1240 x 1754 piksel (A4 dikey).", f: "boyut" },
    { t: "Ebru taşlarını yerleştir", d: "Öğeler → Şekiller → Daire. Farklı renk ve boyutta en az 6 daireyi üst üste ve iç içe yerleştir. Bütün sayfayı kaplasınlar.", f: "sekil" },
    { t: "Bizle çek", d: "Sol menüde Çiz uygulamasını aç (görünmüyorsa Uygulamalar'da 'Çiz' ara). Kalemi seç, dairelerin üzerinden bir uçtan öbür uca dalgalı çizgiler çek. Farklı renklerle tekrarla.", f: "ciz" },
    { t: "Başlık alanını aç", d: "Sayfanın üst ortasına açık renkli bir dikdörtgen koy. İçine atlasının adını yaz: örnek 'Motifin Dili – Ayşe'nin Atlası'.", f: "yazi" },
    { t: "Tezhip çerçevesini çiz", d: "Başlığın etrafına içi boş bir dikdörtgen çerçeve koy. Kenar rengini altın yap: renk kutusuna #C9A227 yaz.", f: "altin" },
    { t: "Köşe süsünü çiz", d: "Daire ve elipslerle küçük bir çiçek ya da kıvrım çiz, grupla (Ctrl + G), sol üst köşeye koy.", f: "grup" },
    { t: "Dört köşeye tekrarla", d: "Köşe süsünü Ctrl + D ile üç kez kopyala, Çevir ile ayna görüntülerini alıp diğer köşelere yerleştir. Dört köşe aynı mı? Kontrol et.", f: "cevir" },
    { t: "Paylaşım bağlantısını kopyala", d: "Paylaş → 'Bağlantıya sahip herkes görüntüleyebilir' → Bağlantıyı kopyala. Aşağıya yapıştır.", f: "link" },
    { t: "PNG olarak indir", d: "Paylaş → İndir → PNG. Dosyayı aşağıya yükle.", f: "indir" },
  ],
  g3: [
    { t: "Yeni tasarım aç", d: "Tasarım oluştur → Özel boyut: 1240 x 1754 piksel.", f: "boyut" },
    { t: "Zemini seç", d: "Arka plana bir renk ver. Ebru ya da tezhip öğelerinden birini zemine ya da kenara ekle.", f: "renk" },
    { t: "Karakterini çiz", d: "Ortaya şekillerden bir çocuk karakteri kur: daire baş, dikdörtgen gövde, ince dikdörtgen kollar. Yüz ifadesini ekle. Hepsini grupla.", f: "sekil" },
    { t: "Motifini yerleştir", d: "Seçtiğin hakkı anlatan motifi kendin çiz ve afişte en az bir kez kullan.", f: "sekil" },
    { t: "Sloganı yaz", d: "Metin → Başlık ekle. En fazla 7 kelime. Afişteki EN BÜYÜK yazı bu olsun. Zeminle kontrastlı bir renk seç.", f: "yazi" },
    { t: "Düzeni kontrol et", d: "Öğeleri hizala: bir öğeyi seç → Konum → Hizala. Kenarlara çok yapışan bir şey kalmasın.", f: "hizala" },
    { t: "Arkadaş testini yap", d: "Afişini bir arkadaşına 5 saniye göster ve 'Ne anlatıyor?' diye sor. Cevabını aşağıya yaz. Anlaşılmadıysa düzelt.", f: "test" },
    { t: "Paylaşım bağlantısını kopyala", d: "Paylaş → 'Bağlantıya sahip herkes görüntüleyebilir' → Bağlantıyı kopyala.", f: "link" },
    { t: "PNG olarak indir", d: "Paylaş → İndir → PNG. Dosyayı aşağıya yükle.", f: "indir" },
  ],
  fn: [
    { t: "Katalog tasarımını aç", d: "Tasarım oluştur → A4 Belge.", f: "boyut" },
    { t: "Kapağı koy", d: "Görev 2'de yaptığın tezhipli kapak sayfasını kataloğun ilk sayfasına koy (tasarımda Ctrl + A, Ctrl + C; katalogda Ctrl + V).", f: "kopya" },
    { t: "Atlas ve karo sayfaları", d: "Görev 1'deki karonu ve Motif Atlası sayfanı ekle.", f: "kopya" },
    { t: "Afiş sayfası", d: "Görev 3'teki afişini ekle.", f: "kopya" },
    { t: "Sanatçı notu sayfası", d: "Aşağıda yazacağın sanatçı notunu son sayfaya da yaz (buradan kopyalayıp yapıştırabilirsin).", f: "yazi" },
    { t: "Ustalık imzanı at", d: "Çiz aracıyla kapağın sağ alt köşesine adını kendi el yazınla imzala.", f: "ciz" },
    { t: "PNG ya da PDF olarak indir", d: "Paylaş → İndir. Kapağın PNG'sini aşağıya yükle; Canva bağlantını da yapıştır.", f: "indir" },
  ],
};

export const CHAL = {
  g1: "Karonu 4 farklı renk paletiyle yeniden boya (örnek: İznik mavisi, kilim kırmızısı). Hangisinin daha \"çini\" durduğunu tek cümleyle yaz.",
  g2: "Ebru zemininden 5 x 15 cm bir kitap ayracı oluştur ve aynı tezhip motifini ayracın üstüne koy.",
  g3: "Afişinin sosyal medya gönderisi (kare) versiyonunu yap.",
  fn: "Kataloğuna 'Bu motif bana ne anlatıyor?' başlıklı bir sayfa ekle.",
};

/* ------------------------------------------------------------ Kontrol soruları (biçimlendirici) */
export const QUIZ = {
  intro: [
    ["Aşağıdakilerden hangisi bir dijital sanat türüdür?", ["Animasyon", "Seramik fırını", "Ahşap oyma"], 0, "Animasyon bilgisayarda yapılan resimlerin art arda gösterilmesidir."],
    ["Bilgisayar kendi başına sanat yapar mı?", ["Evet, sanatçıya gerek yok", "Hayır, ne yapacağını sanatçı söyler", "Sadece pazar günleri"], 1, "Araç bilgisayardır, hayal gücü sanatçınındır."],
    ["Başkasının çizimini kendi eserinmiş gibi kullanmak doğru mu?", ["Evet", "Hayır", "Rengini değiştirirsem evet"], 1, "Kendi eserini yap; bir şey kullanırsan izin al ve kaynağını yaz."],
  ],
  g1: [
    ["Tek başına anlam taşıyan süsleme birimine ne denir?", ["Desen", "Motif", "Karo"], 1, "Desen motiflerin tekrarıyla oluşur; tek parça ise motiftir."],
    ["Elleri belinde kadın figürü olan motif hangisi?", ["Elibelinde", "Koçboynuzu", "Su Yolu"], 0, "Adı zaten ipucu: eli belinde."],
    ["Canva'da bir şeklin ayna görüntüsünü almak için ne kullanılır?", ["Ctrl + G", "Çevir → Yatay çevir", "Renk karesi"], 1, "Ctrl + G gruplar; ayna için Çevir kullanılır."],
  ],
  g2: [
    ["Ebruda boyalar nerede şekillendirilir?", ["Kâğıdın üstünde", "Suyun yüzeyinde", "Kumaşın üstünde"], 1, "Desen önce suyun üstünde oluşur, sonra kâğıda geçer."],
    ["Tezhip yapan sanatçıya ne denir?", ["Hattat", "Müzehhip", "Nakkaş"], 1, "Hattat hat sanatçısıdır; tezhip yapan müzehhiptir."],
    ["Ustanın yanında tekrar ederek öğrenmeye ne denir?", ["Meşk", "Kitre", "Rumi"], 0, "Kitre suya katılan maddedir, rumi bir süslemedir."],
  ],
  g3: [
    ["Afişte göz önce nereye bakar?", ["En küçük yazıya", "En büyük ve en kontrastlı öğeye", "Sayfanın köşesine"], 1, "Büyük ve kontrastlı olan önce görülür."],
    ["İyi bir slogan en fazla kaç kelime olmalı?", ["7", "20", "1"], 0, "Kısa olan akılda kalır."],
    ["Korunma hakkını anlatmak için en uygun motif hangisi?", ["Su Yolu", "Nazarlık", "Lale"], 1, "Nazarlık kötü bakıştan korunma isteğini anlatır."],
  ],
};

/* ------------------------------------------------------------ Ön test / son test / gecikmeli test */
export const TEST = [
  ["Boyaların suyun yüzeyine serpilip oluşan desenin kâğıda aktarıldığı sanat hangisidir?", ["Tezhip", "Ebru", "Hat", "Minyatür"], 1],
  ["Ebruda boyaların suyun üzerinde kalabilmesi için suya genellikle ne katılır?", ["Tuz", "Kitre", "Şeker", "Sirke"], 1],
  ["Kitap sayfalarını altın ve boyalarla süsleme sanatı hangisidir?", ["Tezhip", "Ebru", "Çini", "Kilim"], 0],
  ["\"Güzel yazı sanatı\" olarak bilinen geleneksel sanat hangisidir?", ["Minyatür", "Tezhip", "Hat", "Ebru"], 2],
  ["Kilimlerdeki elibelinde motifi neyi simgeler?", ["Analık ve bereket", "Yolculuk", "Savaş", "Ayrılık"], 0],
  ["Koçboynuzu motifi neyi simgeler?", ["Uyku", "Güç ve kahramanlık", "Yağmur", "Hüzün"], 1],
  ["Nazarlık (göz) motifi hangi isteği anlatır?", ["Zengin olma", "Kötü bakıştan korunma", "Yolculuğa çıkma", "Ev taşıma"], 1],
  ["Hayat ağacı motifi neyi simgeler?", ["Ölümsüzlük ve sonsuz yaşam", "Kış mevsimi", "Ticaret", "Korku"], 0],
  ["Su yolu motifi neyi anlatır?", ["Denizciliği", "Suyun ve hayatın önemini", "Balıkçılığı", "Yağmurdan korunmayı"], 1],
  ["Osmanlı çinilerinde en sık görülen çiçek motifleri hangileridir?", ["Lale ve karanfil", "Ayçiçeği ve papatya", "Kaktüs ve orkide", "Lotus ve bambu"], 0],
  ["Çini hangi malzeme üzerine yapılır?", ["Kâğıt", "Pişirilmiş toprak (seramik)", "Kumaş", "Cam"], 1],
  ["Bir karonun sol yarısı sağ yarısının ayna görüntüsüyse bu desende hangi ilke kullanılmıştır?", ["Kontrast", "Simetri", "Perspektif", "Doku"], 1],
  ["Tek başına anlam taşıyan süsleme birimlerinin tekrar edilerek bir araya gelmesiyle oluşan bütüne ne denir?", ["Motif", "Desen", "Palet", "Slogan"], 1],
  ["Bir afişte en önemli mesajı öne çıkarmanın en uygun yolu hangisidir?", ["Tüm yazıları aynı boyutta yazmak", "Ana sloganı en büyük ve en kontrastlı yazı yapmak", "Çok sayıda yazı tipi kullanmak", "Sloganı sayfanın en altına küçük yazmak"], 1],
  ["Aşağıdakilerden hangisi tüm çocukların hakkıdır?", ["Eğitim hakkı", "Araba kullanma hakkı", "Oy verme hakkı", "Vergi verme yükümlülüğü"], 0],
  ["İnternette bulduğun bir görseli afişinde kullanmadan önce ne yapmalısın?", ["Hiçbir şey; internetteki her görsel serbesttir", "Görseli kırpıp kullanmak", "Kullanım iznini (lisansını) kontrol edip kaynağını belirtmek", "Rengini değiştirmek"], 2],
  ["Geleneksel sanatlarda ustanın yanında tekrar ederek öğrenme yöntemine ne denir?", ["Tezhip", "Meşk", "Ebru", "Rumi"], 1],
];
export const TEST_NAMES = { on: "Ön test", son: "Son test", gec: "Gecikmeli test" };
export const HAKLAR = ["Eğitim hakkı", "Oyun hakkı", "Sağlıklı yaşam hakkı", "Korunma hakkı", "Fikrini söyleme hakkı"];

/* ------------------------------------------------------------ Sanatçılar ve eserler (çocuklara uygun, doğrulanmış) */
export const ARTISTS = [
  { ad: "Refik Anadol", alan: "Veri ve yapay zekâ sanatı", renk: "#33e1ff", art: "flow",
    metin: "Türk medya sanatçısıdır. Verileri boya gibi kullanır: bilgisayara binlerce resim ya da bilgi verir, bilgisayar bunlardan sürekli değişen, rengârenk hareketli eserler üretir.",
    eser: "\"Unsupervised\" (2022): Bir yapay zekâ, New York'taki Modern Sanat Müzesi'nin (MoMA) koleksiyonunu inceleyip yeni görüntüler \"hayal etti\". Eser 19 Kasım 2022'den itibaren müzede sergilendi ve daha sonra müzenin koleksiyonuna girdi.",
    soru: "Sen bir bilgisayara hangi resimleri gösterip neyi hayal etmesini isterdin?" },
  { ad: "Vera Molnár", alan: "Bilgisayar sanatının öncüsü", renk: "#ffc83d", art: "squares",
    metin: "Macaristan'da doğdu, Paris'te yaşadı (1924–2023). 1968'de bilgisayarla algoritmik çizimler yapmaya başladı; bilgisayar sanatının ilk kadın sanatçılarındandır.",
    eser: "\"Interruptions\" (1969): Bilgisayarın çizdiği yüzlerce küçük çizgi, bazı yerlerde boşluklarla \"kesintiye uğrar\". Bugün Londra'daki V&A Müzesi'nin koleksiyonundadır.",
    soru: "Kareleri biraz döndürerek nasıl bir desen yapardın?" },
  { ad: "Rafadan Tayfa (ISF Studios)", alan: "Türk animasyonu", renk: "#ff8a3d", art: "bars",
    metin: "TRT Çocuk'ta 1 Aralık 2014'te yayına başladı. Ankara Gölbaşı'ndaki ISF Studios'ta; karakter tasarımı, animasyon, seslendirme ve müzik dahil bütün aşamalar aynı stüdyoda yapılır. Yönetmeni İsmail Fidan'dır.",
    eser: "Dizide mahalle hayatı, sokak oyunları ve doğayı korumak anlatılır. Diziden sinema filmleri de yapılmıştır.",
    soru: "Bir animasyon için hangi aşamalar gerekir? Karakter tasarımı, animasyon, ses, müzik... Sen hangisini yapmak isterdin?" },
  { ad: "Pepee (Ayşe Şule Bilgiç)", alan: "3 boyutlu animasyon", renk: "#7cf29c", art: "circles",
    metin: "Ayşe Şule Bilgiç'in yarattığı, Düşyeri stüdyosunun ürettiği 3 boyutlu bir Türk animasyon dizisidir.",
    eser: "İlk bölümü 6 Haziran 2008'de yayınlandı. Küçük yaştaki çocuklar için hazırlanmıştır; belki sen de küçükken izlemişsindir!",
    soru: "3 boyutlu bir karakter ile 2 boyutlu bir çizim arasında ne fark var?" },
  { ad: "Kral Şakir", alan: "Türk animasyonu", renk: "#ff3d8b", art: "pixels",
    metin: "Varol Yaşaroğlu, Berk Tokay ve Haluk Can Dizdaroğlu'nun yarattığı, Grafi2000'in ürettiği bir animasyon dizisidir.",
    eser: "Diziden uyarlanan ilk sinema filmi \"Kral Şakir: Oyun Zamanı\" 11 Mayıs 2018'de vizyona girdi.",
    soru: "Sevdiğin bir çizgi film karakterini şekillerle (daire, kare) nasıl çizerdin?" },
];

/* ------------------------------------------------------------ Kısa bilgiler (açılır pencere) — doğrulanmış */
export const FACTS = [
  "Ebru, 2014'te UNESCO İnsanlığın Somut Olmayan Kültürel Mirası Temsili Listesi'ne girdi.",
  "Vera Molnár 1968'de bilgisayarla ilk algoritmik çizimlerini yapmaya başladı. O zamanlar bilgisayarların ekranı bile yoktu; çizimleri bir çizim makinesi (plotter) kâğıda çizerdi.",
  "1968'de Londra'da açılan Cybernetic Serendipity sergisi, bilgisayar sanatının ilk etkili sergilerinden biridir.",
  "1963'te ilk Bilgisayar Sanatı Yarışması düzenlendi.",
  "Refik Anadol'un \"Unsupervised\" eseri için bir yapay zekâ, Modern Sanat Müzesi'nin (MoMA) koleksiyonundaki 138.151 eserin görüntüsüyle eğitildi.",
  "Refik Anadol, \"Melting Memories\" eserinde beyin dalgası verilerini (EEG) rengârenk veri resimlerine dönüştürdü.",
  "Refik Anadol, 2020'deki \"Quantum Memories\" eseri için Dünya'nın yaklaşık 200 milyon fotoğrafını kullandı.",
  "Rafadan Tayfa, Ankara Gölbaşı'ndaki bir stüdyoda üretiliyor. Karakter tasarımından müziğe her şey aynı yerde yapılıyor!",
  "Pepee'nin ilk bölümü 6 Haziran 2008'de yayınlandı.",
  "Pixar'ın ilk Oscar kazanan filmi \"Tin Toy\" adlı kısa bir animasyondu. Pixar daha sonra, 1995'te Toy Story'yi çıkardı.",
  "Peter Foldes'in 1974 yapımı \"La Faim\" filmi, Oscar'a aday gösterilen ilk bilgisayar animasyonu kısa filmdir.",
  "Kilimleri çoğunlukla kadınlar dokumuştur ve dileklerini motiflerle anlatmışlardır. Bir kilim, okumayı bilene mektup gibidir.",
  "Vera Molnár'ın 1969 tarihli \"Interruptions\" çizimi, Londra'daki V&A Müzesi'nin koleksiyonunda.",
  "Kral Şakir'in ilk sinema filmi 11 Mayıs 2018'de vizyona girdi.",
  "Geleneksel çini ustalığı 2016'da, hüsn-i hat 2021'de UNESCO'nun İnsanlığın Somut Olmayan Kültürel Mirası listesine girdi.",
  "New York'taki Metropolitan Sanat Müzesi'nde, ebrunun damarlı desenini taklit eden 16. yüzyıldan bir İznik çinisi var. Çini ustası ebruyu boyayla çizmiş!",
  "Çini yapımında desen önce kâğıda çizilir, iğneyle delinir ve kömür tozuyla karoya geçirilir. Bu yönteme silkme denir.",
  "Kilimde iki renk yan yana gelince aralarında ince yarıklar oluşabilir. Bu dokuma tekniğine yırtmaçlı dokuma denir.",
];

/* ------------------------------------------------------------ Bu yıl neler yapıyoruz (yıllık plandan) */
export const PLAN = [
  { d: "I. Dönem", t: ["Dijital sanat nedir? Canva'ya giriş", "Tasarım ilkeleri: renk, ölçü ve denge", "Tipografi ve afiş tasarımı", "Belirli günler için dijital kartlar ve afişler", "Sanatla farkındalık: sosyal sorumluluk afişleri", "Öğretmenler Günü kitap ayracı", "Yapay zekâ okuryazarlığı etkinlikleri", "Motifin Dili projesi: kilim, çini, ebru, tezhip ve hak afişi", "Dönem sonu mini sergi"] },
  { d: "II. Dönem", t: ["Animasyona giriş ve storyboard", "Kısa animasyon üretimi", "Kampanya kimliği: logo ve slogan", "Sahne sanatları: tiyatro afişi ve dijital dekor", "Piksel sanatı", "Sanatçılarla buluşma ve sanal müze gezisi", "Telif hakkı ve yapay zekâ görsellerinde etik", "Minyatür sanatı", "Yıl sonu Dijital Sanatlar Sergisi"] },
];
export const HEDEFLER = [
  "Geleneksel sanatlarımızı tanıyıp onları dijital olarak yorumlamak",
  "Sanatçılar ve zanaatkârlarla tanışmak",
  "Sahne sanatları için tasarımlar yapmak",
  "Sanatı bir mesaj aracı olarak kullanıp topluma katkı sağlamak",
  "Farklı sanat alanlarıyla kendini ifade etmek",
];

/* ------------------------------------------------------------ Yansıtma ve sanatçı notu */
export const REFL = ["Bu projede öğrendiğin en ilginç şey neydi?", "Afişinde kullandığın motifi neden seçtin?", "Projede zorlandığın bir anı anlat. Bu zorluğu nasıl aştın?", "Geleneksel sanatlar hakkında düşüncen projeden önce nasıldı, şimdi nasıl?", "Afişinle kime ne söylemek istedin?", "Projeyi tekrar yapsan neyi farklı yapardın?"];
export const NOTE = ["Bu koleksiyonda ne yaptım?", "En çok hangi motifi sevdim, neden?", "Afişimle kime ne söylemek istedim?"];

/* ------------------------------------------------------------ Usta Asistan: hazır cevaplar [etiket, soru, cevap] */
export const FAQ = [
  ["atolye", "Atölyede yaptığım eser nereye gidiyor?", "Eserine ad verip 'Eserimi kaydet ve öğretmenime gönder'e bastığında resmi öğretmenine gider. Ana sayfada 'Sanat Atölyeleri' bölümünün altında 'Eserlerim'de de görünür. İstediğin kadar eser yapabilirsin."],
  ["atolye", "Ebru teknesinde boyalar nasıl akıyor?", "Gerçek ebru gibi: Yeni damla eski boyaları dışarı iter, halkalar oluşur. 'Biz' aracını seçip parmağını ya da fareni sürüklersen boyalar o yöne akar. 'Gelgit' ve 'Tarak' düğmeleri bütün tekneyi tarar."],
  ["atolye", "Ebruyu kâğıda nasıl alırım?", "'Kâğıdı yatır ve desen al' düğmesine bas. Usta da tekneye kâğıdı yatırıp desenini böyle alır. Sonra eserine ad verip kaydet."],
  ["atolye", "Çinide motifler neden dört köşeye birden çıkıyor?", "Çünkü '4 yöne ayna' açık. Koyduğun motif yatay ve dikey aynada kopyalanır; böylece karon simetrik olur. Tek motif koymak istersen 'Serbest'i seç."],
  ["atolye", "Tahrir ne demek?", "Çinide motiflerin çevresine çekilen ince siyah çizgidir. Atölyede 'Tahrir' aracıyla çizebilirsin."],
  ["atolye", "Kilim motifim neden köşeli?", "Kilim, ipliklerin ızgara gibi kesiştiği bir tezgâhta dokunur. Bu yüzden kilim motifleri yuvarlak değil, basamaklı ve köşelidir. Atölyedeki her kare bir ilmek gibidir."],
  ["atolye", "Tezhipte çizdiğim çizgi neden her yere kopyalanıyor?", "Şemse (güneş süsü) yapıyorsun: bir dilime çizdiğin şey bütün kollara döndürülerek kopyalanır. Kaç kollu olacağını 6, 8, 12 ya da 16 diye seçebilirsin."],
  ["atolye", "Yanlış bir şey yaptım, nasıl geri alırım?", "'Geri al' düğmesine bas. Her basışta bir adım geri gider. Tamamen silmek için 'Baştan başla'."],
  ["atolye", "Eserimi bilgisayarıma indirebilir miyim?", "Evet. 'Bilgisayarıma indir' düğmesi eserini PNG olarak indirir. Sonra istersen Canva'ya yükleyip kapağında ya da afişinde kullanabilirsin."],
  ["giris", "PIN'imi unuttum.", "Okul numaranı PIN yaptıysan onu dene. Olmazsa öğretmenine söyle; öğretmen panelinden PIN'ini sıfırlayabilir. Bu sırada yeni bir hesap açma, yoksa yaptıkların iki hesaba bölünür."],
  ["giris", "Canva'ya giremiyorum.", "canva.com'a git, 'Giriş yap' → 'Microsoft ile devam et' seç ve okul e-postanla gir. Sınıfını göremiyorsan çıkış yapıp tekrar gir. Hâlâ olmuyorsa aşağıdan öğretmenine sor; bu sırada derslerini ve oyunlarını bitirebilirsin."],
  ["boyut", "Özel boyut nasıl seçilir?", "Canva ana sayfasında sağ üstte 'Tasarım oluştur' → 'Özel boyut'. Genişlik ve yüksekliği yaz, birimin 'px' olduğundan emin ol, 'Yeni tasarım oluştur' de."],
  ["sekil", "Şekil nasıl eklerim?", "Sol menüde 'Öğeler'e tıkla. Aşağı inip 'Şekiller' bölümünde 'Tümünü gör' de. İstediğin şekle tıklayınca sayfaya gelir. Köşelerindeki tutamaçlardan çekerek boyutunu değiştirirsin."],
  ["sekil", "Hazır motif resmi kopyalayabilir miyim?", "Hayır. Bu atölyede her motifi kendi şekillerinle çiziyorsun. Basit şekillerle yapılmış kendi motifin, kopyalanmış güzel bir resimden daha değerlidir."],
  ["renk", "Şeklin rengini nasıl değiştiririm?", "Şekle bir kez tıkla. Üstteki araç çubuğunda renkli küçük kareye tıkla ve renk seç. Belirli bir renk için '+' ile yeni renk ekle ve kodu yaz (altın için #C9A227)."],
  ["altin", "Altın rengi nasıl yaparım?", "Şekli seç → renk karesi → '+' → kutuya #C9A227 yaz. Sadece kenarı boyamak için 'Kenarlık stili' düğmesinden kenar kalınlığını aç, sonra kenar rengini seç."],
  ["grup", "Birden çok parçayı nasıl birleştiririm?", "Fareyle parçaların hepsini içine alacak bir kutu çiz ya da Shift'e basılı tutarak tek tek tıkla. Sonra Ctrl + G. Ayırmak için Ctrl + Shift + G."],
  ["cevir", "Şekli nasıl ayna görüntüsüne çeviririm?", "Şekli ya da grubu seç. Üstteki araç çubuğunda 'Çevir' düğmesine tıkla. 'Yatay çevir' sağ-sol, 'Dikey çevir' alt-üst ayna görüntüsü verir."],
  ["cevir", "Kopyalama nasıl yapılır?", "Seç ve Ctrl + D. Kopya hemen yanında çıkar. Ya da Ctrl + C ile kopyala, Ctrl + V ile yapıştır."],
  ["cevir", "Şekli döndürmek istiyorum.", "Şekli seç; altında çıkan yuvarlak ok simgesini fareyle tutup çevir."],
  ["desen", "Karolarım yan yana gelince desen bozuluyor.", "Karonun kenarına dokunan parçaların karşı kenarda da aynı yerde olması gerekir. Ayna simetrisi yaptıysan (Yatay ve Dikey çevir) genelde düzgün olur. Parçaları kaydırırken çıkan renkli hizalama çizgilerini bekle."],
  ["hizala", "Öğeleri nasıl hizalarım?", "Öğeyi seç → üstte 'Konum' → 'Öğeleri hizala' bölümünden Ortala, Sola hizala gibi seçenekleri kullan."],
  ["hizala", "Bir şekil öbürünün altında kaldı.", "Şekli seç → 'Konum' → 'Öne getir' ya da 'Arkaya gönder'."],
  ["yazi", "Yazı nasıl eklerim?", "Sol menüde 'Metin' → 'Başlık ekle'. Kutunun içine çift tıklayıp yaz. Yazı tipini üstteki yazı tipi kutusundan, boyutunu yanındaki sayıdan değiştirirsin."],
  ["yazi", "Hangi yazı tipini kullanayım?", "Okunaklı ve kalın bir yazı tipi seç. Bir tasarımda en fazla iki farklı yazı tipi kullan: biri slogan, biri küçük yazılar için."],
  ["ciz", "Çiz aracını bulamıyorum.", "Sol menüde 'Çiz' yoksa en alttaki 'Uygulamalar'a tıkla, arama kutusuna 'Çiz' yaz ve aç. Kalem, işaretleyici ve vurgulayıcıdan birini seçip sayfada fareyle çiz."],
  ["geri", "Yanlış bir şey yaptım.", "Ctrl + Z son yaptığını geri alır. Birkaç kez basabilirsin. İleri almak için Ctrl + Y."],
  ["link", "Canva bağlantısını nasıl kopyalarım?", "Sağ üstte 'Paylaş'. Erişim ayarını 'Bağlantıya sahip herkes' ve 'görüntüleyebilir' yap. 'Bağlantıyı kopyala'ya bas. Buradaki bağlantı kutusuna tıkla ve Ctrl + V ile yapıştır. Bağlantı https://www.canva.com ile başlamalı."],
  ["indir", "Tasarımımı nasıl indiririm?", "'Paylaş' → 'İndir'. Dosya türü PNG seç ve 'İndir'e bas. Dosya bilgisayarın 'İndirilenler' klasörüne gider."],
  ["teslim", "Dosyamı nasıl yüklerim?", "Görevdeki 'Dosya seç' düğmesine bas, 'İndirilenler' klasöründen dosyanı seç. Yükleme bitince küçük resmi görünür. Resim çok büyükse atölye onu kendiliğinden küçültür."],
  ["teslim", "Teslim etme nasıl oluyor?", "Görevdeki bütün kutuları doldurup 'Teslim et' düğmesine bas. Yazdıkların her zaman kendiliğinden kaydedilir; teslim et dersen öğretmenine 'bitti' bilgisi gider. Öğretmenin düzeltme isterse görevin yeniden açılır ve notunu görürsün."],
  ["teslim", "Öğretmenim notumu nerede görürüm?", "Ana sayfada 'Teslimlerim' bölümünde ve görevin en altında öğretmeninin yazdığı not görünür. Onaylanan görevlerin yanında yeşil işaret olur."],
  ["teslim", "Sayfa kapandı, yaptıklarım gitti mi?", "Hayır. Yazdığın her şey ve işaretlediğin adımlar sunucuya kaydediliyor. Hangi bilgisayardan girersen gir, kaldığın yerden devam edersin."],
  ["teslim", "Erken bitirdim, ne yapayım?", "Harika! Görevin sonundaki 'Usta Meydan Okuması'nı yap ya da Oyun Köşesi'nde bir oyun oyna. Sonraki göreve öğretmenin açınca geçeceksin."],
  ["test", "Testte cevabını bilmediğim soru var.", "Sorun değil, bu bir not değil. En doğru bildiğini seç. İlk testte bilmemen normal; öğrendiklerini sonra görmek için soruyoruz."],
  ["ders", "Dijital sanat ne demek?", "Bilgisayar, tablet ya da telefon gibi dijital araçlarla yapılan sanattır: dijital illüstrasyon, grafik tasarım, animasyon, piksel sanatı, üretken sanat ve dijital fotoğraf bunlardan bazılarıdır."],
  ["ders", "Motif ile desen arasındaki fark ne?", "Motif tek başına anlam taşıyan küçük süsleme parçasıdır. Desen, motiflerin tekrar edilerek bir araya gelmesiyle oluşan bütündür."],
  ["ders", "Motiflerin anlamlarını unuttum.", "Elibelinde: analık ve bereket. Koçboynuzu: güç, kahramanlık ve bereket. Nazarlık (Göz): kötü bakıştan korunma. Hayat Ağacı: ölümsüzlük ve sonsuz yaşam isteği. Su Yolu: suyun ve hayatın önemi. Lale: Osmanlı çinilerinde sık kullanılan çiçek motifi."],
  ["ders", "Çini nedir?", "Pişirilmiş topraktan yapılan, üzeri desenlenip sırlanan seramik yüzeylerdir. İznik çinileri mavisi ve kırmızısıyla ünlüdür. Lale ve karanfil en sık görülen çiçeklerdir."],
  ["ders", "Ebru nedir, kitre ne işe yarar?", "Ebru, yoğunlaştırılmış su üzerine boyaların serpilip şekillendirildiği ve sonra kâğıda aktarıldığı sanattır. Suya kitre gibi maddeler katılır ki boyalar batmasın. Ebru 2014'te UNESCO listesine girmiştir."],
  ["ders", "Tezhip, hat ve meşk ne demek?", "Tezhip: kitap sayfalarını altın ve boyalarla süsleme. Hat: güzel yazı sanatı. Meşk: ustanın yanında tekrar ederek öğrenme yöntemi."],
  ["ders", "Simetri ne demek?", "Bir şeklin bir yarısının öbür yarısının ayna görüntüsü olmasıdır. Canva'da Çevir → Yatay ya da Dikey çevir ile yaparsın."],
  ["hak", "Hangi hakkı seçeyim?", "Sana en yakın gelen hakkı seç: eğitim, oyun, sağlıklı yaşam, korunma ya da fikrini söyleme. Doğru ya da yanlış seçim yok; önemli olan afişinin o hakkı açıkça anlatması."],
  ["hak", "Slogan nasıl olmalı?", "En fazla 7 kelime, tek fikir, akılda kalıcı. Afişteki en büyük ve en kontrastlı yazı olmalı."],
  ["hak", "İnternetten görsel alabilir miyim?", "Bu projede hayır; her şeyi kendin çiziyorsun. Genel kural: bir görseli kullanmadan önce kullanım iznini kontrol et ve kaynağını belirt."],
  ["oyun", "Ebru teknesi oyununda ne yapacağım?", "Bir renk seç ve teknenin üstüne tıklayarak boya damlat. En az 5 damla at. Sonra 'Tarak' aracını seçip teknede fareyle bir çizgi çek: boyalar o yönde akar. Beğenince 'Teknemi bitirdim'e bas."],
  ["oyun", "Oyun Köşesi nerede?", "Ana sayfada aşağı in; 'Oyun Köşesi' kartlarından birine tıkla. Oyunlar puan yarışı değildir; kendi rozetlerini toplarsın."],
];

/* ------------------------------------------------------------ Başarılar duvarı (öğretmen panelinden değiştirilebilir) */
export const DEFAULT_WALL = [
  { title: "Öğretmenler Günü kitap ayraçları", text: "Öğretmenlerinize Canva'da kendi tasarladığınız kitap ayraçlarını hediye ettiniz. Ellerinize sağlık!" },
  { title: "Yapay zekâ okuryazarlığı etkinlikleri", text: "İki hafta boyunca yapay zekâyı sorguladınız, tartıştınız ve çok güzel ürünler çıkardınız. Tebrikler!" },
];

/* ------------------------------------------------------------ Varsayılan haftalar (ilk açılışta yüklenir) */
export const DEFAULT_WEEKS = [
  { title: "Dijital Sanatlara Hoş Geldin", subtitle: "Dijital sanat nedir, hangi türleri var, kimler yapıyor?", color: "#a98bff", date_label: "Başlangıç", published: 1,
    blocks: [
      { id: "b1", t: "text", md: "Bu atölyede dijital sanatı **oynayarak ve üreterek** öğreneceğiz. Önce kısa derslere göz at, sonra mini kontrolü çöz ve piksel ressamı ol!" },
      { id: "b2", t: "lessons", key: "intro" },
      { id: "b3", t: "quiz", key: "intro" },
      { id: "b4", t: "game", key: "simetri" },
    ] },
  { title: "Motifin Dili: Ön Test", subtitle: "Başlamadan önce ne bildiğini görelim", color: "#33e1ff", date_label: "21-25 Aralık", published: 1,
    blocks: [
      { id: "b1", t: "text", md: "Yeni projemize başlıyoruz: **Motifin Dili**. Anadolu Motif Müzesi (hayali bir müze) bizden bir koleksiyon istiyor! Önce 17 soruluk testi çöz. Bilmediğin sorular olması çok normal." },
      { id: "b2", t: "test", key: "on" },
    ] },
  { title: "Görev 1: Motif Atlası", subtitle: "Kilim ve çini motifleri, simetrik karo", color: "#ff3d8b", date_label: "28 Aralık-1 Ocak", published: 1,
    blocks: [
      { id: "b1", t: "brief", level: "Çırak", text: "Koleksiyonumuzda kullanılacak motiflerin bir atlasını ve bu motiflerle tekrar eden bir karo deseni istiyoruz." },
      { id: "b2", t: "lessons", key: "g1" },
      { id: "b3", t: "quiz", key: "g1" },
      { id: "b4", t: "game", key: "motif" },
      { id: "a1", t: "atolye", key: "cini" },
      { id: "a2", t: "atolye", key: "kilim" },
      { id: "t1", t: "task", title: "Teslim: Motif Atlası ve Karo", steps: "g1", challenge: "g1",
        fields: [
          { k: "motif", type: "choice", label: "Karonda hangi motifi kullandın?", options: ["Elibelinde", "Koçboynuzu", "Nazarlık (Göz)", "Hayat Ağacı", "Su Yolu", "Lale"] },
          { k: "neden", type: "long", label: "Bu motifi neden seçtin?" },
          { k: "canva", type: "canva", label: "Canva paylaşım bağlantın" },
          { k: "dosya", type: "image", label: "Karonun PNG dosyası" },
        ] },
    ] },
  { title: "Görev 2: Ebru ve Tezhip", subtitle: "Ebru zeminli, tezhipli kapak", color: "#ffc83d", date_label: "4-8 Ocak", published: 0,
    blocks: [
      { id: "b1", t: "brief", level: "Kalfa", text: "Atlasınızın kapağı bir el yazması gibi görünsün: ebru zeminli, tezhipli bir başlık sayfası istiyoruz." },
      { id: "b2", t: "lessons", key: "g2" },
      { id: "b3", t: "quiz", key: "g2" },
      { id: "b4", t: "game", key: "ebru" },
      { id: "a1", t: "atolye", key: "ebru" },
      { id: "a2", t: "atolye", key: "tezhip" },
      { id: "t2", t: "task", title: "Teslim: Tezhipli Kapak", steps: "g2", challenge: "g2",
        fields: [
          { k: "araclar", type: "text", label: "Ebru ustası hangi araçları kullanıyor? Üç tane yaz." },
          { k: "canva", type: "canva", label: "Canva paylaşım bağlantın" },
          { k: "dosya", type: "image", label: "Kapağının PNG dosyası" },
        ] },
    ] },
  { title: "Görev 3: Hak Afişi", subtitle: "Bir çocuk hakkını motiflerin diliyle anlat", color: "#7cf29c", date_label: "11-15 Ocak", published: 0,
    blocks: [
      { id: "b1", t: "brief", level: "Usta", text: "Koleksiyonun ana parçası bir afiş olacak. Çocuk haklarından birini, motiflerin diliyle anlatın." },
      { id: "b2", t: "lessons", key: "g3" },
      { id: "b3", t: "quiz", key: "g3" },
      { id: "b4", t: "game", key: "afis" },
      { id: "t3", t: "task", title: "Teslim: Hak Afişi", steps: "g3", challenge: "g3",
        fields: [
          { k: "hak", type: "choice", label: "Seçtiğin hak", options: HAKLAR },
          { k: "motif", type: "text", label: "Kullandığın motif ve nedeni (bir cümle)" },
          { k: "slogan", type: "text", label: "Sloganın (en fazla 7 kelime)" },
          { k: "arkadas", type: "text", label: "Arkadaş testi: Arkadaşın afişin ne anlattığını söyledi?" },
          { k: "canva", type: "canva", label: "Canva paylaşım bağlantın" },
          { k: "dosya", type: "image", label: "Afişinin PNG dosyası" },
        ] },
    ] },
  { title: "Final: Sergi Kataloğu ve Son Test", subtitle: "Kataloğunu imzala, deneyimini anlat", color: "#ff8a3d", date_label: "18-22 Ocak", published: 0,
    blocks: [
      { id: "b1", t: "brief", level: "İmzalı Usta", text: "Sergimiz açılıyor! Her usta kendi kataloğunu hazırlayıp imzalasın." },
      { id: "t4", t: "task", title: "Teslim: Sergi Kataloğu", steps: "fn", challenge: "fn",
        fields: [
          ...NOTE.map((q, i) => ({ k: "not" + (i + 1), type: "long", label: "Sanatçı notu: " + q })),
          { k: "canva", type: "canva", label: "Kataloğunun Canva bağlantısı" },
          { k: "dosya", type: "image", label: "Kapağının PNG dosyası" },
        ] },
      { id: "t5", t: "task", title: "Deneyimini anlat", fields: REFL.map((q, i) => ({ k: "y" + (i + 1), type: "long", label: q })) },
      { id: "b4", t: "test", key: "son" },
    ] },
  { title: "Gecikmeli Test", subtitle: "Hatırladıklarını görelim", color: "#33e1ff", date_label: "Şubat", published: 0,
    blocks: [{ id: "b1", t: "test", key: "gec" }] },
];

/* ------------------------------------------------------------ Oyun Köşesi */
export const GAMES = [
  { key: "simetri", ad: "Simetri Aynası", acik: "Sol tarafa çiz, ayna sağ tarafa çizsin.", renk: "#a98bff" },
  { key: "motif", ad: "Motif Eşleştir", acik: "Kilim motiflerini anlamlarıyla buluştur.", renk: "#ff3d8b" },
  { key: "ebru", ad: "Ebru Teknesi", acik: "Suya boya damlat, tarakla çek.", renk: "#ffc83d" },
  { key: "afis", ad: "Afiş Dedektifi", acik: "Hangi afiş bir bakışta anlaşılıyor?", renk: "#7cf29c" },
  { key: "piksel", ad: "Piksel Ressamı", acik: "Kareleri boyayarak piksel resmi yap.", renk: "#33e1ff" },
];
