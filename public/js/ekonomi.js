// Ortak Çarşı ekonomisi: akçe cüzdanı, loncalar (klanlar), Çarşı Mağazası, bilgi pop-up soruları.
// Veri öğrencinin week 0 ilerlemesinde: akce (bakiye), kazanc (toplam kazanılan), lonca, esya[], giy{}.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toast = (m) => window.toast && window.toast(m);
const G = () => (window.DSA_GAME ? window.DSA_GAME.get() : (window.__g || (window.__g = { akce: 0 })));
const SET = (p) => (window.DSA_GAME ? window.DSA_GAME.set(p) : Object.assign(G(), p));

export const LONCALAR = [
  { key: "nakkas", ad: "Nakkaşlar", ikon: "🎨", renk: "#c8302e", soz: "Çizgiyle konuşuruz.", bonus: "Sanat Dükkânı'nda +%10 akçe", kaynak: "dukkan" },
  { key: "kitap", ad: "Kitapçılar", ikon: "📚", renk: "#1d2f6f", soz: "Her kitap bir kapı.", bonus: "Kitap satışlarında +%10 akçe", kaynak: "kitap" },
  { key: "kahve", ad: "Kahveciler", ikon: "☕", renk: "#6b3e1f", soz: "Bir fincan kahvenin kırk yıl hatırı var.", bonus: "Kahve siparişlerinde +%10 akçe", kaynak: "kahve" },
  { key: "oyun", ad: "Oyuncular", ikon: "🎲", renk: "#2f8a4a", soz: "Oyun oynamak hakkımız!", bonus: "Mangala ve geleneksel oyunlarda +%10 akçe", kaynak: "oyun" },
];
export const HAZINE_HEDEF = 20000; // bütün loncaların birlikte ulaşacağı ortak hedef (yarış yok)

export const MAGAZA = [
  // tür: unvan | cerceve | dukkan | kafe | guc
  { key: "u_genc", tur: "unvan", ad: "Genç Sanatçı", ikon: "🌱", fiyat: 30 },
  { key: "u_nakkas", tur: "unvan", ad: "Nakkaş", ikon: "🖌️", fiyat: 80 },
  { key: "u_yazar", tur: "unvan", ad: "Yazar", ikon: "✒️", fiyat: 80 },
  { key: "u_kahveci", tur: "unvan", ad: "Kahve Ustası", ikon: "☕", fiyat: 80 },
  { key: "u_carsi", tur: "unvan", ad: "Çarşı Ustası", ikon: "🏅", fiyat: 200 },
  { key: "u_hezarfen", tur: "unvan", ad: "Hezarfen (bin hünerli)", ikon: "🌟", fiyat: 400 },
  { key: "c_altin", tur: "cerceve", ad: "Altın çerçeve", ikon: "🟡", fiyat: 60, css: "linear-gradient(135deg,#8a6a12,#f3d77a,#b8871f)" },
  { key: "c_cini", tur: "cerceve", ad: "Çini çerçeve", ikon: "🔵", fiyat: 60, css: "repeating-conic-gradient(#1f4e9c 0 25%,#1fa3a8 0 50%)" },
  { key: "c_ebru", tur: "cerceve", ad: "Ebru çerçeve", ikon: "🌈", fiyat: 90, css: "conic-gradient(#c8302e,#e5b42c,#2f8a4a,#1d3f8f,#7a4ea3,#c8302e)" },
  { key: "c_kilim", tur: "cerceve", ad: "Kilim çerçeve", ikon: "🟥", fiyat: 90, css: "repeating-linear-gradient(45deg,#a8272b 0 6px,#d39b2a 6px 12px,#23305e 12px 18px)" },
  { key: "d_saksi", tur: "dukkan", ad: "Saksıda sardunya", ikon: "🪴", fiyat: 25 },
  { key: "d_fener", tur: "dukkan", ad: "Bakır fener", ikon: "🏮", fiyat: 35 },
  { key: "d_kus", tur: "dukkan", ad: "Kanarya kafesi", ikon: "🐦", fiyat: 45 },
  { key: "d_kedi", tur: "dukkan", ad: "Dükkân kedisi", ikon: "🐈", fiyat: 60 },
  { key: "k_semaver", tur: "kafe", ad: "Semaver", ikon: "🫖", fiyat: 35 },
  { key: "k_gramofon", tur: "kafe", ad: "Gramofon", ikon: "📻", fiyat: 45 },
  { key: "k_kitaplik", tur: "kafe", ad: "Büyük kitaplık", ikon: "📚", fiyat: 50 },
  { key: "k_kedi", tur: "kafe", ad: "Kafe kedisi Pamuk", ikon: "🐱", fiyat: 60 },
  { key: "g_cay", tur: "guc", ad: "Çay ikramı", ikon: "🍵", fiyat: 70, acik: "Dükkânda ve kafede müşteriler 15 saniye daha sabırlı bekler." },
  { key: "g_cirak", tur: "guc", ad: "Çırak", ikon: "🧑‍🎓", fiyat: 120, acik: "Sanat Dükkânı'nda müşteri seçince çırak zemin rengini hazırlar." },
  { key: "g_cezve", tur: "guc", ad: "Bakır cezve", ikon: "🫕", fiyat: 90, acik: "Kahvenin köpük alanı genişler, taşırmak zorlaşır." },
  { key: "g_ipucu", tur: "guc", ad: "Mangala ustası ipucu", ikon: "💡", fiyat: 80, acik: "Mangala'da her oyunda 3 kez en iyi hamleyi gösterir." },
  { key: "g_tabela", tur: "guc", ad: "Yaldızlı tabela", ikon: "🪧", fiyat: 150, acik: "Bütün çarşı oyunlarında bahşişler %20 artar." },
];
const TUR_AD = { unvan: "🏷️ Unvanlar", cerceve: "🖼️ Profil çerçeveleri", dukkan: "🏪 Dükkân süsleri", kafe: "☕ Kafe süsleri", guc: "⚡ Özellikler" };

export const akce = () => G().akce || 0;
export const sahip = (k) => (G().esya || []).includes(k);
export const lonca = () => LONCALAR.find((l) => l.key === G().lonca) || null;
// Kazanç: lonca bonusu ve tabela uygulanır, toplam kazanç da (ortak hazine için) artar
export function kazan(n, kaynak, sessiz) {
  let k = n; const l = lonca(); if (l && l.kaynak === kaynak) k = Math.round(k * 1.1); if (sahip("g_tabela") && kaynak !== "bilgi") k = Math.round(k * 1.2);
  k = Math.max(0, Math.round(k)); SET({ akce: akce() + k, kazanc: (G().kazanc || 0) + k }); cuzdanYenile(); if (!sessiz && k) toast(`🪙 +${k} akçe`); return k;
}
export function harca(n) { if (akce() < n) return false; SET({ akce: akce() - n }); cuzdanYenile(); return true; }
export const cuzdanYenile = () => document.querySelectorAll("[data-cuzdan]").forEach((e) => (e.textContent = akce()));
export const cuzdan = () => `<span class="cuzdan">🪙 <b data-cuzdan>${akce()}</b> akçe${lonca() ? ` · ${lonca().ikon} ${esc(lonca().ad)}` : ""}</span>`;

/* ------------------------------------------------ bilgi pop-up soruları (doğru cevap ilk sırada; ekranda karıştırılır) */
export const BILGI = [
  ["Türk kahvesi kültürü ve geleneği UNESCO listesine hangi yıl girdi?", ["2013", "1990", "2023"]],
  ["Türk kahvesi geleneksel olarak neyin içinde pişirilir?", ["Cezve", "Tencere", "Demlik"]],
  ["Türk kahvesinin yanında geleneksel olarak ne ikram edilir?", ["Bir bardak su", "Bir dilim pizza", "Bir kâse çorba"]],
  ["Mangala tahtasında her oyuncunun kaç küçük kuyusu vardır?", ["6", "4", "10"]],
  ["Mangala'da son taşın kendi hazinene düşerse ne olur?", ["Bir kez daha oynarsın", "Oyun biter", "Sıra rakibe geçer"]],
  ["Ebru, UNESCO Somut Olmayan Kültürel Miras listesine hangi yıl girdi?", ["2014", "1923", "2020"]],
  ["Tezhip yapan sanatçıya ne denir?", ["Müzehhip", "Hattat", "Mimar"]],
  ["Güzel yazı (hat) sanatçısına ne denir?", ["Hattat", "Müzehhip", "Nakkaş"]],
  ["Çininin üstündeki şeffaf, parlak tabakanın adı nedir?", ["Sır", "Tahrir", "Bordür"]],
  ["Kilimi halıdan ayıran özellik nedir?", ["Düğümsüz, düz dokuma olması", "Hep yuvarlak olması", "Kâğıttan yapılması"]],
  ["Ahilik nedir?", ["Esnaf ve zanaatkârların dayanışma teşkilatı", "Bir yemek türü", "Bir müzik aleti"]],
  ["Karagöz ile Hacivat hangi sanat dalıdır?", ["Gölge oyunu", "Heykel", "Ebru"]],
  ["Mimar Sinan hangi camiye 'ustalık eserim' demiştir?", ["Selimiye Camii", "Sultanahmet Camii", "Ayasofya"]],
  ["Boyada ana renkler hangileridir?", ["Kırmızı, sarı, mavi", "Yeşil, mor, turuncu", "Siyah, beyaz, gri"]],
  ["Ekranlarda renkler hangi üç ışıkla oluşur?", ["Kırmızı, yeşil, mavi", "Sarı, mor, beyaz", "Siyah, gri, kahverengi"]],
  ["Mavi ile sarıyı karıştırırsak hangi renk çıkar?", ["Yeşil", "Mor", "Turuncu"]],
  ["Dijital bir resmin en küçük kare noktasına ne denir?", ["Piksel", "Fırça", "Katman"]],
  ["Seurat resimlerini nasıl yapardı?", ["Küçük renkli noktalarla", "Sadece siyah çizgilerle", "Kumla"]],
  ["Escher mozaiklerinde hangi saraydan ilham aldı?", ["Elhamra Sarayı", "Buckingham Sarayı", "Versay Sarayı"]],
  ["Mondrian resimlerinde en çok hangi renkleri kullandı?", ["Kırmızı, sarı, mavi", "Pembe ve yeşil", "Altın ve gümüş"]],
  ["Bir kitabın resimlerini yapan sanatçıya ne denir?", ["İllüstratör", "Editör", "Matbaacı"]],
  ["Yazı ile zemin renkleri arasındaki farka ne denir?", ["Kontrast", "Kenar boşluğu", "Piksel"]],
  ["Bir markayı temsil eden simgeye ne denir?", ["Logo", "Slogan", "Afiş"]],
  ["Kilimde dikey gerilen iplere ne denir?", ["Çözgü", "Atkı", "İlmek"]],
  ["Tezhipteki yuvarlak 'şemse' süsü ne anlama gelir?", ["Güneş", "Deniz", "Ağaç"]],
  ["Hangisi bir geleneksel Türk çocuk oyunudur?", ["Beştaş", "Satranç", "Briç"]],
  ["Bir hikâyede olayların geçtiği yer ve zamana ne denir?", ["Mekân ve zaman", "Kapak", "Başlık"]],
  ["Bir kitabın ön yüzüne ne denir?", ["Kapak", "Dipnot", "İçindekiler"]],
];
let popOn = false;
// Oyunların içinden çağrılır: onPause(true/false) ile oyun saati durur
export function bilgiPop(onPause) {
  if (popOn) return; popOn = true; onPause && onPause(true);
  const s = BILGI[Math.floor(Math.random() * BILGI.length)]; const sec = [...s[1]].sort(() => Math.random() - 0.5);
  const d = document.createElement("div"); d.className = "modal-bg bpop";
  d.innerHTML = `<div class="modal bpop-m"><div class="bpop-t">💡 BİLGİ SORUSU <span>+5 akçe</span></div><h3>${esc(s[0])}</h3><div class="bpop-s">${sec.map((x) => `<button class="btn2" data-b="${esc(x)}">${esc(x)}</button>`).join("")}</div><p class="bpop-c"></p><button class="btn" data-x hidden>Oyuna dön →</button></div>`;
  document.body.appendChild(d);
  const bitir = () => { d.remove(); popOn = false; onPause && onPause(false); };
  d.querySelectorAll("[data-b]").forEach((b) => b.onclick = () => {
    const ok = b.dataset.b === s[1][0]; d.querySelectorAll("[data-b]").forEach((x) => { x.disabled = true; if (x.dataset.b === s[1][0]) x.classList.add("dogru"); });
    if (ok) { kazan(5, "bilgi", true); d.querySelector(".bpop-c").textContent = "✅ Doğru! +5 akçe"; SET({ bilgi: (G().bilgi || 0) + 1 }); } else { b.classList.add("yanlis"); d.querySelector(".bpop-c").textContent = "Olsun! Doğrusu: " + s[1][0]; }
    const x = d.querySelector("[data-x]"); x.hidden = false; x.onclick = bitir; setTimeout(() => d.isConnected && bitir(), 4000);
  });
}
// Oyun içinde arada bir soru (ilk 60 sn'den sonra, yaklaşık her 100-140 sn'de)
export function bilgiZamanla(onPause) {
  let t = setTimeout(function f() { if (document.hidden || !document.body.contains(document.querySelector("#gbox"))) { t = setTimeout(f, 20000); return; } bilgiPop(onPause); t = setTimeout(f, 100000 + Math.random() * 40000); }, 60000 + Math.random() * 30000);
  return () => clearTimeout(t);
}

/* ------------------------------------------------ Lonca seçimi + Çarşı Mağazası sayfası */
export async function carsiSayfa(el, api) {
  let ozet = null; try { ozet = await api("/api/lonca"); } catch {}
  const draw = () => {
    const L = lonca(); const top = ozet ? Object.values(ozet.loncalar || {}).reduce((a, b) => a + b, 0) : 0;
    el.innerHTML = `<div class="crs-mg">
      <div class="mg-top">${cuzdan()} <span class="small">Toplam kazandığın: ${G().kazanc || 0} akçe · Doğru bilgi sorusu: ${G().bilgi || 0}</span></div>
      <h2>${L ? `${L.ikon} ${esc(L.ad)} Loncası'ndasın` : "🏛️ Bir loncaya katıl"}</h2>
      <p class="small">Lonca, Ahilik geleneğinde aynı zanaatı yapan esnafın birliğidir. Loncanı seç: kendi alanında %10 fazla akçe kazanırsın. Loncanı istediğin zaman değiştirebilirsin.</p>
      <div class="mg-lonca">${LONCALAR.map((l) => `<button data-l="${l.key}" class="${L?.key === l.key ? "on" : ""}" style="--c:${l.renk}"><span class="mg-li">${l.ikon}</span><b>${esc(l.ad)}</b><i>“${esc(l.soz)}”</i><small>${esc(l.bonus)}</small>${ozet ? `<small>👥 ${ozet.uye?.[l.key] || 0} üye</small>` : ""}</button>`).join("")}</div>
      ${ozet ? `<div class="mg-hazine"><b>🏦 Çarşı Hazinesi: hep birlikte ${top} / ${HAZINE_HEDEF} akçe</b><div class="mg-hbar">${LONCALAR.map((l) => `<i title="${esc(l.ad)}" style="width:${Math.min(100, ((ozet.loncalar?.[l.key] || 0) / HAZINE_HEDEF) * 100)}%;background:${l.renk}"></i>`).join("")}</div><span class="small">Bütün loncalar aynı hedefe birlikte çalışıyor. Hazine dolunca çarşıda bayram var! 🎉</span></div>` : ""}
      <h2 style="margin-top:22px">🛒 Çarşı Mağazası</h2>
      ${Object.keys(TUR_AD).map((t) => `<h3>${TUR_AD[t]}</h3><div class="mg-grid">${MAGAZA.filter((m) => m.tur === t).map((m) => { const s = sahip(m.key), giyili = (G().giy || {})[t] === m.key;
        return `<div class="mg-i ${s ? "s" : ""}">${m.css ? `<span class="mg-cer" style="background:${m.css}"></span>` : `<span class="mg-ik">${m.ikon}</span>`}<b>${esc(m.ad)}</b>${m.acik ? `<small>${esc(m.acik)}</small>` : ""}${s ? (["unvan", "cerceve"].includes(t) ? `<button class="btn2 sm" data-g="${m.key}">${giyili ? "✔ Kullanılıyor" : "Kullan"}</button>` : `<span class="pill ok">Sende ✔</span>`) : `<button class="btn sm" data-al="${m.key}" ${akce() < m.fiyat ? "disabled" : ""}>🪙 ${m.fiyat}</button>`}</div>`; }).join("")}</div>`).join("")}
    </div>`;
    el.querySelectorAll("[data-l]").forEach((b) => b.onclick = () => { SET({ lonca: b.dataset.l }); toast(`${LONCALAR.find((l) => l.key === b.dataset.l).ikon} Loncaya hoş geldin!`); if (ozet) { /* yerel sayıyı güncellemek yerine yeniden çiz */ } draw(); window.DSA_TOP && window.DSA_TOP(); });
    el.querySelectorAll("[data-al]").forEach((b) => b.onclick = () => { const m = MAGAZA.find((x) => x.key === b.dataset.al); if (!harca(m.fiyat)) return toast("Akçen yetmiyor."); const giy = { ...(G().giy || {}) }; if (["unvan", "cerceve"].includes(m.tur)) giy[m.tur] = m.key; SET({ esya: [...(G().esya || []), m.key], giy }); window.confetti && window.confetti(); toast(`${m.ikon} ${m.ad} senin!`); draw(); window.DSA_TOP && window.DSA_TOP(); });
    el.querySelectorAll("[data-g]").forEach((b) => b.onclick = () => { const m = MAGAZA.find((x) => x.key === b.dataset.g); const giy = { ...(G().giy || {}) }; giy[m.tur] = giy[m.tur] === m.key ? null : m.key; SET({ giy }); draw(); window.DSA_TOP && window.DSA_TOP(); });
  };
  draw();
}
export const unvan = () => { const k = (G().giy || {}).unvan; const m = MAGAZA.find((x) => x.key === k); return m ? `${m.ikon} ${m.ad}` : ""; };
export const cerceve = () => { const k = (G().giy || {}).cerceve; const m = MAGAZA.find((x) => x.key === k); return m ? m.css : ""; };
