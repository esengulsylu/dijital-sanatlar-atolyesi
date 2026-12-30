// Sanat Dükkânım: müşteriler gelir, şartlı sanat eseri ister; tezgâhta hazırla, paketle, ver. Gün gün zorlaşır.
import { STAMP, KM } from "./atolye.js";
import { kazan, sahip, cuzdan, bilgiZamanla } from "./ekonomi.js";
// Müşterilerin 3D görünüşleri (gövde, göz, baş süsü, renkler)
const M3 = [{ govde: "kare", c1: "#3b6fd8", c2: "#ffc83d", goz: "iri", bas: "sapka" }, { govde: "uzun", c1: "#3da35d", c2: "#f2c48d", goz: "mutlu", bas: "sac" }, { govde: "damla", c1: "#a98bff", c2: "#ff8ab8", goz: "nokta", bas: "kulak" }, { govde: "yuvarlak", c1: "#e8455b", c2: "#1b1536", goz: "gozluk", desen: "cizgili" }, { govde: "kare", c1: "#13b5a8", c2: "#ffffff", goz: "kararli", bas: "anten", desen: "noktali" }, { govde: "uzun", c1: "#ff8a3d", c2: "#6b3e1f", goz: "nokta", bas: "boynuz", desen: "kilim" }, { govde: "yuvarlak", c1: "#f2c48d", c2: "#c8302e", goz: "iri", bas: "sac", aksesuar: "pelerin" }, { govde: "damla", c1: "#ffc83d", c2: "#1d3f8f", goz: "mutlu", bas: "sapka" }];
// Türkçe ekler: özel isme ünlü uyumuna göre yönelme (-a/-e, -ya/-ye) ve ilgi (-ın/-in/-un/-ün, -nın...) eki
const SESLI = "aıoueiöüAIOUEİÖÜ";
function sonSesli(s) { for (let i = s.length - 1; i >= 0; i--) if (SESLI.includes(s[i])) return s[i].toLocaleLowerCase("tr"); return "e"; }
const yonelme = (ad) => { const v = sonSesli(ad), son = ad.slice(-1).toLocaleLowerCase("tr"); return `${ad}'${SESLI.includes(son) ? "y" : ""}${"aıou".includes(v) ? "a" : "e"}`; };
const ilgi = (ad) => { const v = sonSesli(ad), son = ad.slice(-1).toLocaleLowerCase("tr"); const u = { a: "ı", ı: "ı", o: "u", u: "u", e: "i", i: "i", ö: "ü", ü: "ü" }[v] || "i"; return `${ad}'${SESLI.includes(son) ? "n" : ""}${u}n`; };
const VIP3 = { govde: "yildiz", c1: "#e5b42c", c2: "#7a4ea3", goz: "iri", bas: "tac", aksesuar: "pelerin" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toast = (m) => window.toast && window.toast(m);
const R = (a) => a[Math.floor(Math.random() * a.length)];

const RENK = { kirmizi: ["Kırmızı", "#c8302e"], lacivert: ["Lacivert", "#1d2f6f"], turkuaz: ["Turkuaz", "#1fa3a8"], yesil: ["Yeşil", "#2f8a4a"], sari: ["Sarı", "#e5b42c"], krem: ["Krem", "#f3ead2"] };
const RK = Object.keys(RENK);
const rad = (k) => RENK[k][0];
// Ürünler: her özelliğin seçenekleri [değer, etiket] ve siparişte nasıl söyleneceği
const URUN = {
  karo: { ad: "Çini karo", ikon: "🟦", gun: 1, bilgi: "Çini karolar fırında pişirilir, üstüne sürülen şeffaf sır onları parlatır.",
    oz: {
      zemin: { ad: "Zemin", sec: RK.map((k) => [k, rad(k)]), soz: (v) => `${rad(v).toLowerCase()} zeminli` },
      motif: { ad: "Motif", sec: [["lale", "Lale"], ["karanfil", "Karanfil"], ["hatayi", "Hatayi"], ["rumi", "Rumi"]], soz: (v) => `${{ lale: "lale", karanfil: "karanfil", hatayi: "hatayi", rumi: "rumi" }[v]} motifli` },
      mrenk: { ad: "Motif rengi", sec: RK.map((k) => [k, rad(k)]), soz: (v) => `motifi ${rad(v).toLowerCase()}` },
      dizilis: { ad: "Diziliş", sec: [["orta", "Ortada tek"], ["kose", "4 köşede"]], soz: (v) => (v === "kose" ? "motifler dört köşede" : "ortada tek motif") },
      bordur: { ad: "Bordür", sec: [["yok", "Yok"], ["var", "Var"]], soz: (v) => (v === "var" ? "bordürlü" : "bordürsüz") },
    } },
  kilim: { ad: "Kilim", ikon: "🟥", gun: 2, bilgi: "Kilim düz dokumadır; ızgara üstünde dokunduğu için motifleri köşelidir.",
    oz: {
      zemin: { ad: "Zemin", sec: ["kirmizi", "lacivert", "sari", "krem", "yesil"].map((k) => [k, rad(k)]), soz: (v) => `${rad(v).toLowerCase()} zeminli` },
      motif: { ad: "Motif", sec: [["elibelinde", "Elibelinde"], ["goz", "Nazarlık"], ["kocboynuzu", "Koçboynuzu"], ["yildiz", "Yıldız"], ["hayatagaci", "Hayat ağacı"]], soz: (v) => `${{ elibelinde: "elibelinde", goz: "nazarlık", kocboynuzu: "koçboynuzu", yildiz: "yıldız", hayatagaci: "hayat ağacı" }[v]} motifli` },
      mrenk: { ad: "Motif rengi", sec: ["kirmizi", "lacivert", "sari", "krem", "yesil"].map((k) => [k, rad(k)]), soz: (v) => `motifi ${rad(v).toLowerCase()}` },
      sayi: { ad: "Kaç motif", sec: [["1", "1 büyük"], ["3", "3 sıra"]], soz: (v) => (v === "3" ? "üç motif yan yana" : "tek büyük motif") },
      kenar: { ad: "Kenar şeridi", sec: [["yok", "Yok"], ["var", "Var"]], soz: (v) => (v === "var" ? "kenar şeritli" : "kenar şeritsiz") },
    } },
  ebru: { ad: "Ebru kâğıdı", ikon: "🌊", gun: 4, bilgi: "Ebru ustası boyayı suya serper, bizle çeker, sonra kâğıdı yatırıp deseni alır.",
    oz: {
      zemin: { ad: "Tekne", sec: [["krem", "Krem"], ["turkuaz", "Turkuaz"], ["lacivert", "Lacivert"]], soz: (v) => `teknesi ${rad(v).toLowerCase()}` },
      desen: { ad: "Desen", sec: [["battal", "Battal"], ["gelgit", "Gelgit"], ["tarakli", "Taraklı"]], soz: (v) => `${{ battal: "battal", gelgit: "gelgit", tarakli: "taraklı" }[v]} desenli` },
      boya: { ad: "Ana boya", sec: ["kirmizi", "lacivert", "sari", "yesil"].map((k) => [k, rad(k)]), soz: (v) => `${rad(v).toLowerCase()} boyalı` },
      cicek: { ad: "Çiçek", sec: [["yok", "Yok"], ["lale", "Lale"], ["karanfil", "Karanfil"]], soz: (v) => (v === "yok" ? "çiçeksiz" : v === "lale" ? "lale çiçekli" : "karanfil çiçekli") },
    } },
  tezhip: { ad: "Tezhip şemsesi", ikon: "☀️", gun: 6, bilgi: "Şemse 'güneş' demektir; müzehhip bir dilimi çizip daire boyunca tekrarlar.",
    oz: {
      zemin: { ad: "Zemin", sec: [["lacivert", "Lacivert"], ["krem", "Krem"], ["yesil", "Yeşil"]], soz: (v) => `${rad(v).toLowerCase()} zeminli` },
      kol: { ad: "Kol sayısı", sec: [["6", "6"], ["8", "8"], ["12", "12"]], soz: (v) => `${v} kollu` },
      ikinci: { ad: "Altının yanına", sec: ["kirmizi", "turkuaz", "lacivert", "yesil"].map((k) => [k, rad(k)]), soz: (v) => `altın ve ${rad(v).toLowerCase()}` },
      halka: { ad: "Halka", sec: [["yok", "Yok"], ["var", "Var"]], soz: (v) => (v === "var" ? "dış halkalı" : "halkasız") },
    } },
};
const MUSTERI = [["🧕", "Ayşe Hanım"], ["👳", "Hacı Rıza"], ["👨‍🦳", "Kâtip Mehmet"], ["👩‍🎓", "Öğrenci Elif"], ["🧔", "Kervancı Ahmet"], ["👵", "Nine Fatma"], ["👨‍🍳", "Aşçıbaşı Hüseyin"], ["👩‍🏫", "Öğretmen Zeynep"], ["🧑‍🎨", "Nakkaş Osman"], ["👨‍💼", "Tüccar Yusuf"], ["👧", "Küçük Defne"], ["🧓", "Sahaf Hasan"]];
const VIP = [["🤴", "Saray elçisi"], ["👸", "Sultan'ın nedimesi"]];

export function dukkan(el, kaydet, data) {
  let D = { gun: 1, enIyi: {}, ...(data || {}) };
  let st = null; // gün durumu
  const sabirEk = sahip("g_cay") ? 15 : 0;
  const acikUrun = (g) => Object.keys(URUN).filter((k) => URUN[k].gun <= g);

  function baslik() {
    const dekor = ["d_saksi", "d_fener", "d_kus", "d_kedi"].filter(sahip).map((k) => ({ d_saksi: "🪴", d_fener: "🏮", d_kus: "🐦", d_kedi: "🐈" }[k])).join(" ");
    return `<div class="dk-tabela"><span>🏪 <b>${(window.DSA_ME?.name || "").split(" ")[0] ? esc(ilgi((window.DSA_ME?.name || "").split(" ")[0])) : "Benim"} Sanat Dükkânı</b> ${dekor}</span>${cuzdan()}</div>`;
  }
  function giris() {
    const g = D.gun; const yeni = Object.keys(URUN).find((k) => URUN[k].gun === g);
    el.innerHTML = `${baslik()}<div class="dk-giris"><div class="dk-awning"></div><h2>☀️ ${g}. gün</h2>
      <p>Çarşıda yeni bir gün! Müşteriler kapıda. Her müşterinin bir <b>siparişi</b> ve bir <b>sabır çubuğu</b> var. Müşteriye tıkla, tezgâhta eseri şartlarına göre hazırla, <b>📦 Paketle ve ver</b>.</p>
      <ul class="small"><li>Bütün şartları tutan sipariş: tam akçe + çabuk verirsen bahşiş 🙂</li><li>Bazı şartlar tutmazsa müşteri daha az öder.</li><li>Sabrı biten müşteri üzülüp gider; sorun değil, sıradakine geç!</li></ul>
      ${yeni ? `<div class="dk-yeni">🆕 <b>Yeni ürün: ${URUN[yeni].ikon} ${URUN[yeni].ad}</b><br><span class="small">${esc(URUN[yeni].bilgi)}</span></div>` : ""}
      <p class="small">Bugün satılanlar: ${acikUrun(g).map((k) => URUN[k].ikon + " " + URUN[k].ad).join(", ")} · ${musteriSayi(g)} müşteri bekleniyor${D.enIyi[g] ? ` · Bu günün en iyi sonucun: ${"⭐".repeat(D.enIyi[g])}` : ""}</p>
      <div class="row"><button class="btn big" data-c="basla">Dükkânı aç 🔑</button>${g > 1 ? `<button class="btn2" data-c="geri">← ${g - 1}. günü tekrar oyna</button>` : ""}</div></div>`;
    el.querySelector('[data-c="basla"]').onclick = () => gunBasla(g);
    const gb = el.querySelector('[data-c="geri"]'); if (gb) gb.onclick = () => gunBasla(g - 1);
  }
  const musteriSayi = (g) => Math.min(4 + g, 14);
  const sartSayi = (g) => (g <= 1 ? 2 : g <= 3 ? [2, 3][Math.random() * 2 | 0] : g <= 6 ? [3, 3, 4][Math.random() * 3 | 0] : [3, 4, 4, 5][Math.random() * 4 | 0]);
  function siparis(g) {
    const u = R(acikUrun(g)); const ozk = Object.keys(URUN[u].oz); const n = Math.min(ozk.length, sartSayi(g));
    const sec = [...ozk].sort(() => Math.random() - 0.5).slice(0, n); const sart = {};
    sec.forEach((k) => { sart[k] = R(URUN[u].oz[k].sec)[0]; });
    if (sart.zemin && sart.mrenk && sart.zemin === sart.mrenk) { const alt = URUN[u].oz.mrenk.sec.map((x) => x[0]).filter((x) => x !== sart.zemin); sart.mrenk = R(alt); }
    const vip = g >= 3 && Math.random() < 0.12; const m = vip ? R(VIP) : R(MUSTERI);
    const sabir = Math.max(38, 82 - g * 4) + n * 6 + sabirEk;
    return { id: Math.random().toString(36).slice(2), u, sart, m, vip, sabir, kalan: sabir, st: vip ? VIP3 : R(M3) };
  }
  function gunBasla(g) {
    st = { g, kuyruk: [], bekleyen: musteriSayi(g), sec: null, tezgah: null, sonuc: [], kazanc: 0, durdu: false, son: performance.now(), sonraki: 1.5 };
    el.innerHTML = `${baslik()}<div class="dk">
      <div class="dk-sahne"><div class="dk-awning"></div><div class="dk-ust"><span>☀️ ${g}. gün</span><span class="dk-kalan"></span><button class="btn2 sm" data-c="dur">⏸️ Mola</button></div>${window.DSA_3DOK?.() && window.DSA_3D ? `<div class="dk3d"><div class="h3d-yuk" style="color:#fff">3D dükkân hazırlanıyor…</div></div>` : ""}<div class="dk-kuyruk" ${window.DSA_3DOK?.() && window.DSA_3D ? "hidden" : ""}></div><div class="dk-tezgah-on"></div></div>
      <div class="dk-alt"><div class="dk-tz"><div class="dk-tz-bos">👆 Önce bir müşteriye tıkla, siparişini al.</div></div></div></div>`;
    el.querySelector('[data-c="dur"]').onclick = () => { st.durdu = !st.durdu; el.querySelector('[data-c="dur"]').textContent = st.durdu ? "▶️ Devam" : "⏸️ Mola"; el.querySelector(".dk").classList.toggle("dur", st.durdu); };
    st.stopBilgi = bilgiZamanla((p) => { st.durdu = p; });
    const kutu3 = el.querySelector(".dk3d"); const S0 = st;
    if (kutu3) window.DSA_3D().then((kit) => { if (!kutu3.isConnected || st !== S0) return; kutu3.innerHTML = ""; st.d3 = kit.dukkan3D(kutu3, { onSec: (id) => secMusteri(id) }); cizKuyruk(); cizTezgah(); }).catch(() => { kutu3.remove(); el.querySelector(".dk-kuyruk").hidden = false; cizKuyruk(); });
    cizKuyruk(); requestAnimationFrame(dongu);
  }
  function dongu(now) {
    if (!st || !el.isConnected) { st?.stopBilgi?.(); return; }
    const dt = Math.min(0.25, (now - st.son) / 1000); st.son = now;
    if (!st.durdu) {
      st.sonraki -= dt;
      if (st.sonraki <= 0 && st.bekleyen > 0 && st.kuyruk.length < (st.g >= 5 ? 4 : 3)) { st.kuyruk.push(siparis(st.g)); st.bekleyen--; st.sonraki = Math.max(5, 14 - st.g) + Math.random() * 5; cizKuyruk(); }
      for (const c of [...st.kuyruk]) { c.kalan -= dt; if (c.kalan <= 0) git(c, null); }
      el.querySelectorAll("[data-sb]").forEach((b) => { const c = st.kuyruk.find((x) => x.id === b.dataset.sb); if (c) { const r = c.kalan / c.sabir; b.style.width = r * 100 + "%"; b.style.background = r > 0.5 ? "#2f8a4a" : r > 0.25 ? "#e5b42c" : "#c8302e"; } });
      if (!st.kuyruk.length && st.bekleyen === 0) return gunBitti();
    }
    const k = el.querySelector(".dk-kalan"); if (k) k.textContent = `👥 Kapıda ${st.bekleyen} müşteri daha`;
    requestAnimationFrame(dongu);
  }
  const balon = (c) => `<b>${c.m[0]} ${esc(c.m[1])}</b><b>${URUN[c.u].ikon} ${URUN[c.u].ad}</b>${Object.entries(c.sart).map(([k, v]) => `<span>• ${esc(URUN[c.u].oz[k].soz(v))}</span>`).join("")}${c.vip ? "<em>👑 VIP: iki kat öder!</em>" : ""}<div class="dk-sabir"><i data-sb="${c.id}"></i></div>`;
  function cizKuyruk() {
    if (st?.d3) st.d3.setKuyruk(st.kuyruk.map((c) => ({ id: c.id, st: c.st, balon: balon(c) })), st.sec);
    const q = el.querySelector(".dk-kuyruk"); if (!q) return;
    q.innerHTML = st.kuyruk.map((c) => `<button class="dk-m ${st.sec === c.id ? "sec" : ""} ${c.vip ? "vip" : ""}" data-m="${c.id}"><div class="dk-balon"><b>${URUN[c.u].ikon} ${URUN[c.u].ad}</b>${Object.entries(c.sart).map(([k, v]) => `<span>• ${esc(URUN[c.u].oz[k].soz(v))}</span>`).join("")}${c.vip ? "<em>👑 VIP: iki kat öder!</em>" : ""}</div><div class="dk-yuz">${c.m[0]}</div><div class="dk-ad">${esc(c.m[1])}</div><div class="dk-sabir"><i data-sb="${c.id}"></i></div></button>`).join("") || `<div class="dk-bos">Dükkân sakin… yeni müşteri birazdan gelir.</div>`;
    q.querySelectorAll("[data-m]").forEach((b) => b.onclick = () => secMusteri(b.dataset.m));
  }
  function secMusteri(id) {
    const c = st.kuyruk.find((x) => x.id === id); if (!c) return;
    st.sec = id; const def = {}; Object.entries(URUN[c.u].oz).forEach(([k, o]) => { def[k] = o.sec[0][0]; });
    if (!st.tezgah || st.tezgah.u !== c.u) st.tezgah = { u: c.u, v: def };
    if (sahip("g_cirak") && c.sart.zemin) st.tezgah.v.zemin = c.sart.zemin;
    cizKuyruk(); cizTezgah();
  }
  function cizTezgah() {
    const t = st.tezgah, c = st.kuyruk.find((x) => x.id === st.sec); const box = el.querySelector(".dk-tz"); if (!t || !c) { box.innerHTML = `<div class="dk-tz-bos">👆 Bir müşteriye ya da konuşma balonuna tıkla, siparişini al.</div>`; st?.d3?.setUrun(null); return; }
    const U = URUN[t.u];
    box.innerHTML = `<div class="dk-tz-in"><div class="dk-on"><canvas width="260" height="260" class="dk-cv"></canvas><button class="btn big" data-c="ver">📦 ${/^[A-ZÇÖÜŞİĞ]/.test(c.m[1].split(" ").pop()) ? `Paketle, ${esc(yonelme(c.m[1]))} ver` : "Paketle ve teslim et"}</button></div>
      <div class="dk-sec"><div class="dk-sip"><span class="dk-yuz sm">${c.m[0]}</span><div><b>${esc(c.m[1])}:</b> “Bana ${Object.entries(c.sart).map(([k, v]) => esc(U.oz[k].soz(v))).join(", ")} bir ${U.ad.toLowerCase()} lütfen!”</div></div>
      ${Object.entries(U.oz).map(([k, o]) => `<div class="dk-oz"><label>${o.ad}${c.sart[k] ? " <span class='dk-ist'>istendi</span>" : ""}</label><div class="dk-ch">${o.sec.map(([v, ad]) => `<button data-k="${k}" data-v="${v}" class="${t.v[k] === v ? "on" : ""}">${RENK[v] ? `<i style="background:${RENK[v][1]}"></i>` : ""}${esc(ad)}</button>`).join("")}</div></div>`).join("")}</div></div>`;
    box.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => { t.v[b.dataset.k] = b.dataset.v; cizTezgah(); });
    box.querySelector('[data-c="ver"]').onclick = () => git(c, t);
    ciz(box.querySelector(".dk-cv"), t); if (st.d3) st.d3.setUrun(box.querySelector(".dk-cv"), t.u);
  }
  function git(c, t) {
    st.kuyruk = st.kuyruk.filter((x) => x !== c); if (st.sec === c.id) { st.sec = null; st.tezgah = null; }
    let yuz = "😢", para = 0, msg = "Sabrı tükendi, gitti.";
    if (t) {
      if (t.u !== c.u) { yuz = "😕"; msg = "Yanlış ürün!"; }
      else { const ks = Object.keys(c.sart), ok = ks.filter((k) => t.v[k] === c.sart[k]).length, oran = ok / ks.length;
        const taban = 8 + ks.length * 4; para = Math.round(taban * oran) + (oran === 1 ? Math.round(10 * (c.kalan / c.sabir)) : 0); if (c.vip) para *= 2;
        yuz = oran === 1 ? "😍" : oran >= 0.5 ? "🙂" : "😕"; msg = oran === 1 ? "Bayıldı!" : `${ok}/${ks.length} şart tuttu.`; }
    }
    if (para) para = kazan(para, "dukkan", true); st.kazanc += para; st.sonuc.push(yuz);
    const fx = document.createElement("div"); fx.className = "dk-fx"; fx.innerHTML = `<span>${c.m[0]}${yuz}</span><b>${msg}${para ? ` +${para} 🪙` : ""}</b>`; el.querySelector(".dk-sahne").appendChild(fx); setTimeout(() => fx.remove(), 1800);
    cizKuyruk(); cizTezgah();
  }
  function gunBitti() {
    st.stopBilgi?.(); const s = st.sonuc, mutlu = s.filter((x) => x === "😍").length, ok = s.filter((x) => x === "😍" || x === "🙂").length;
    const yildiz = mutlu >= s.length * 0.8 ? 3 : ok >= s.length * 0.6 ? 2 : ok > 0 ? 1 : 0; const g = st.g;
    D.enIyi = { ...D.enIyi, [g]: Math.max(D.enIyi[g] || 0, yildiz) }; if (yildiz >= 1 && g === D.gun) D.gun = g + 1;
    kaydet({ gun: D.gun, enIyi: D.enIyi, sonGun: g, yildiz, kazanc: st.kazanc });
    el.innerHTML = `${baslik()}<div class="dk-giris"><h2>🌙 ${g}. gün bitti!</h2><div class="dk-ozet">${s.join(" ")}</div>
      <p class="dk-yildiz">${"⭐".repeat(yildiz)}${"☆".repeat(3 - yildiz)}</p><p><b>Bugün kazandığın: 🪙 ${st.kazanc} akçe</b> · ${mutlu} müşteri bayıldı, ${s.length - ok} müşteri üzgün.</p>
      ${yildiz ? `<p>🎉 ${g + 1}. gün açıldı${Object.keys(URUN).find((k) => URUN[k].gun === g + 1) ? `: yeni ürün geliyor!` : "!"}</p>` : `<p>Bir sonraki güne geçmek için en az 1 yıldız gerekiyor. Tekrar dene, bu sefer şartları dikkatle oku!</p>`}
      <p class="small">💡 Akçelerinle <a href="#carsi">Çarşı Mağazası</a>'ndan çay ikramı (müşteriler daha sabırlı) ya da çırak (zemini hazırlar) alabilirsin.</p>
      <div class="row"><button class="btn big" data-c="ileri">${yildiz ? `${D.gun}. güne geç →` : "Tekrar dene ↻"}</button></div></div>`;
    el.querySelector('[data-c="ileri"]').onclick = giris; st = null;
  }
  // ---- ürün önizlemesi
  function ciz(cv, t) {
    const x = cv.getContext("2d"), W = cv.width, v = t.v, C = (k) => RENK[k]?.[1] || "#ccc"; x.clearRect(0, 0, W, W); x.save();
    if (t.u === "karo") {
      x.fillStyle = C(v.zemin); x.fillRect(0, 0, W, W); const KK = { kontur: "#1a1a1a", yesil: "#2f8a4a", ikinci: "#1fa3a8", sari: "#e5b42c" };
      const stamp = (cx0, cy, s) => { x.save(); x.translate(cx0, cy); x.scale(s, s); STAMP[v.motif](x, C(v.mrenk), KK); x.restore(); };
      if (v.dizilis === "kose") { [[60, 60, -45], [200, 60, 45], [60, 200, -135], [200, 200, 135]].forEach(([a, b, r]) => { x.save(); x.translate(a, b); x.rotate(r * Math.PI / 180); x.scale(0.62, 0.62); STAMP[v.motif](x, C(v.mrenk), KK); x.restore(); }); } else stamp(130, 130, 1.5);
      if (v.bordur === "var") { x.strokeStyle = "#1a1a1a"; x.lineWidth = 3; x.strokeRect(10, 10, W - 20, W - 20); x.strokeStyle = C(v.mrenk); x.lineWidth = 6; x.strokeRect(17, 17, W - 34, W - 34); for (let i = 0; i < 12; i++) { x.fillStyle = C(v.mrenk); x.beginPath(); x.arc(17 + i * (W - 34) / 11, 17, 5, 0, 6.283); x.arc(17 + i * (W - 34) / 11, W - 17, 5, 0, 6.283); x.fill(); } }
      x.fillStyle = "rgba(255,255,255,.18)"; x.beginPath(); x.ellipse(70, 50, 70, 26, -0.5, 0, 6.283); x.fill();
    } else if (t.u === "kilim") {
      x.fillStyle = C(v.zemin); x.fillRect(0, 0, W, W); const P = KM[v.motif]; const n = +v.sayi;
      const px = n === 1 ? Math.floor(150 / Math.max(P.length, P[0].length)) : Math.floor(64 / Math.max(P.length, P[0].length));
      for (let k = 0; k < n; k++) { const ww = P[0].length * px, hh = P.length * px; const ox = n === 1 ? (W - ww) / 2 : 22 + k * 76 + (64 - ww) / 2, oy = (W - hh) / 2;
        P.forEach((row, r) => [...row].forEach((ch, cI) => { if (ch === "1") { x.fillStyle = C(v.mrenk); x.fillRect(ox + cI * px, oy + r * px, px, px); } })); }
      if (v.kenar === "var") for (let i = 0; i < W; i += 10) { x.fillStyle = (i / 10) % 2 ? C(v.mrenk) : "#1a1a1a"; x.fillRect(i, 0, 10, 14); x.fillRect(i, W - 14, 10, 14); }
      x.globalAlpha = 0.08; for (let i = 0; i < W; i += 3) { x.fillStyle = "#000"; x.fillRect(i, 0, 1, W); } x.globalAlpha = 1;
    } else if (t.u === "ebru") {
      x.fillStyle = C(v.zemin); x.fillRect(0, 0, W, W); let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const cs = [C(v.boya), v.boya === "sari" ? "#1d2f6f" : "#e5b42c", "#f6efdc"];
      for (let i = 0; i < 46; i++) { const cx0 = r() * W, cy = r() * W, rr = 10 + r() * 26; x.fillStyle = cs[i % 3]; x.beginPath(); for (let a = 0; a <= 32; a++) { const t2 = a / 32 * 6.283; let px = cx0 + Math.cos(t2) * rr, py = cy + Math.sin(t2) * rr; if (v.desen === "gelgit") px += Math.sin(py / 18) * 16; if (v.desen === "tarakli") py += Math.sin(px / 9) * 6 + ((px / 26 | 0) % 2 ? 6 : -6); a ? x.lineTo(px, py) : x.moveTo(px, py); } x.fill(); }
      if (v.cicek !== "yok") { const KK = { kontur: "rgba(0,0,0,.4)", yesil: "#2f8a4a", ikinci: "#1fa3a8", sari: "#e5b42c" }; x.save(); x.translate(130, 140); x.scale(1.3, 1.3); STAMP[v.cicek](x, C(v.boya), KK); x.restore(); }
    } else {
      x.fillStyle = C(v.zemin); x.fillRect(0, 0, W, W); const g = x.createLinearGradient(0, 0, W, W); g.addColorStop(0, "#8a6a12"); g.addColorStop(0.5, "#f3d77a"); g.addColorStop(1, "#9c7414");
      x.translate(130, 130); const n = +v.kol;
      for (let i = 0; i < n; i++) { x.save(); x.rotate(i * 2 * Math.PI / n); x.fillStyle = g; x.beginPath(); x.moveTo(0, -18); x.bezierCurveTo(-26, -50, -10, -96, 0, -108); x.bezierCurveTo(10, -96, 26, -50, 0, -18); x.fill(); x.fillStyle = C(v.ikinci); x.beginPath(); x.ellipse(0, -62, 6, 16, 0, 0, 6.283); x.fill(); x.restore(); }
      x.fillStyle = C(v.ikinci); x.beginPath(); x.arc(0, 0, 20, 0, 6.283); x.fill(); x.strokeStyle = g; x.lineWidth = 4; x.stroke();
      if (v.halka === "var") { x.strokeStyle = g; x.lineWidth = 6; x.beginPath(); x.arc(0, 0, 118, 0, 6.283); x.stroke(); x.strokeStyle = C(v.ikinci); x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 124, 0, 6.283); x.stroke(); }
    }
    x.restore();
  }
  giris();
}
