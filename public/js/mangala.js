// Mangala: geleneksel Türk zekâ ve strateji oyunu (Maarifin Kalbinde Oyun, Kasım: "Ayın oyunu"). Bilgisayara karşı.
// Tahta: 0-5 senin kuyuların, 6 senin hazinen, 7-12 rakibin kuyuları, 13 rakibin hazinesi. Her kuyuda 4 taş.
import { kazan, sahip, cuzdan, bilgiZamanla } from "./ekonomi.js";
const toast = (m) => window.toast && window.toast(m);

function hamle(b, kuyu, oyuncu) { // yeni tahta, ekstra tur mu
  b = b.slice(); const hz = oyuncu === 0 ? 6 : 13, rhz = oyuncu === 0 ? 13 : 6; let n = b[kuyu]; b[kuyu] = 0; let i = kuyu;
  if (n === 1) { i = (i + 1) % 14; if (i === rhz) i = (i + 1) % 14; b[i]++; }
  else { b[i]++; n--; while (n > 0) { i = (i + 1) % 14; if (i === rhz) continue; b[i]++; n--; } }
  let ekstra = i === hz; const benim = (j) => (oyuncu === 0 ? j >= 0 && j <= 5 : j >= 7 && j <= 12);
  if (!ekstra && !benim(i) && i !== hz && i !== rhz && b[i] % 2 === 0) { b[hz] += b[i]; b[i] = 0; } // rakip kuyusunu çift yaptıysan taşlar senin
  else if (!ekstra && benim(i) && b[i] === 1) { const k = 12 - i; if (b[k] > 0) { b[hz] += b[k] + 1; b[k] = 0; b[i] = 0; } } // boş kuyuna düştüysen karşıdakini al
  const bos0 = [0, 1, 2, 3, 4, 5].every((j) => !b[j]), bos1 = [7, 8, 9, 10, 11, 12].every((j) => !b[j]);
  let bitti = false;
  if (bos0 || bos1) { bitti = true; const bitiren = bos0 && oyuncu === 0 ? 0 : bos1 && oyuncu === 1 ? 1 : bos0 ? 0 : 1; const r = bitiren === 0 ? [7, 8, 9, 10, 11, 12] : [0, 1, 2, 3, 4, 5]; let t = 0; r.forEach((j) => { t += b[j]; b[j] = 0; }); b[bitiren === 0 ? 6 : 13] += t; }
  return { b, ekstra: ekstra && !bitti, bitti };
}
const gecerli = (b, o) => (o === 0 ? [0, 1, 2, 3, 4, 5] : [7, 8, 9, 10, 11, 12]).filter((j) => b[j] > 0);
function degerle(b, o, d) { // minimax: bilgisayar (1) için skor
  if (d === 0) return b[13] - b[6];
  const L = gecerli(b, o); if (!L.length) return b[13] - b[6];
  let best = o === 1 ? -1e9 : 1e9;
  for (const k of L) { const r = hamle(b, k, o); const v = r.bitti ? (r.b[13] - r.b[6]) * 10 : degerle(r.b, r.ekstra ? o : 1 - o, d - 1); best = o === 1 ? Math.max(best, v) : Math.min(best, v); }
  return best;
}
function enIyi(b, o, d) { let bk = null, bv = o === 1 ? -1e9 : 1e9; for (const k of gecerli(b, o)) { const r = hamle(b, k, o); const v = r.bitti ? (r.b[13] - r.b[6]) * 10 : degerle(r.b, r.ekstra ? o : 1 - o, d - 1); if (o === 1 ? v > bv : v < bv) { bv = v; bk = k; } } return bk; }

export function mangala(el, kaydet, data) {
  let D = { kazan: 0, oyun: 0, ...(data || {}) };
  let b, sira, zor, mesgul = false, ipucuHak = 0, stopB = null;
  function giris() {
    el.innerHTML = `<div class="mg-oyun"><div class="kf-tabela"><span>🎲 <b>Mangala</b></span>${cuzdan()}</div>
      <div class="kf-giris"><h2>Mangala</h2><p>Mangala, binlerce yıllık bir Türk zekâ ve strateji oyunudur. Amaç: hazinende (büyük kuyu) rakibinden çok taş toplamak.</p>
      <ul class="small"><li>Bir kuyuna tıkla: taşları al, <b>ilk taşı aynı kuyuya</b> bırak, kalanları sağa doğru birer birer dağıt. Kuyunda tek taş varsa yanındaki kuyuya geçer.</li>
      <li>Son taş <b>kendi hazinene</b> düşerse bir kez daha oynarsın.</li><li>Son taş rakibin kuyusundaki taş sayısını <b>çift</b> yaparsa o taşların hepsi senin.</li>
      <li>Son taş kendi <b>boş</b> kuyuna düşerse, karşısındaki rakip kuyusunun taşlarını da alırsın.</li><li>Bir taraf boşalınca oyun biter. Önce kendi tarafını boşaltan, rakibin tarafındaki taşları da alır.</li></ul>
      <p class="small">Kazanırsan 🪙 25, berabere 🪙 12, kaybetsen bile 🪙 5 akçe. Toplam: ${D.oyun} oyun, ${D.kazan} galibiyet.</p>
      <div class="row"><button class="btn big" data-z="1">🙂 Kolay rakip</button><button class="btn big" data-z="3">🤔 Orta rakip</button><button class="btn big" data-z="5">🧠 Usta rakip</button></div></div></div>`;
    el.querySelectorAll("[data-z]").forEach((x) => x.onclick = () => basla(+x.dataset.z));
  }
  let m3 = null, m3hazir = null; // 3D tahta (varsa)
  async function basla(z) { zor = z; b = [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0]; sira = 0; ipucuHak = sahip("g_ipucu") ? 3 : 0; stopB = bilgiZamanla((p) => { mesgul = p; if (!p && m3) ciz(el.querySelector(".mg-msg")?.innerHTML || ""); }); m3 = null;
    m3hazir = window.DSA_3DOK?.() && window.DSA_3D ? window.DSA_3D().catch(() => null) : null; ciz("Senin sıran! Parlayan kuyulardan birine tıkla."); }
  const taslar = (n) => { let s = ""; for (let i = 0; i < Math.min(n, 18); i++) s += `<i style="--a:${(i * 137) % 360}deg;--r:${4 + (i % 5) * 4}px;background:hsl(${(i * 47) % 360},70%,55%)"></i>`; return s; };
  const domTahta = (vurgu) => `<div class="mg-tahta"><div class="mg-hz r"><b>${b[13]}</b><span>🤖 Hazine</span><div class="mg-t">${taslar(b[13])}</div></div>
        <div class="mg-orta"><div class="mg-sira">${[12, 11, 10, 9, 8, 7].map((j) => `<div class="mg-k r ${vurgu === j ? "v" : ""}"><div class="mg-t">${taslar(b[j])}</div><b>${b[j]}</b></div>`).join("")}</div>
        <div class="mg-sira">${[0, 1, 2, 3, 4, 5].map((j) => `<button class="mg-k ${vurgu === j ? "v" : ""}" data-k="${j}" ${sira === 0 && b[j] && !mesgul ? "" : "disabled"}><div class="mg-t">${taslar(b[j])}</div><b>${b[j]}</b></button>`).join("")}</div></div>
        <div class="mg-hz"><b>${b[6]}</b><span>🧑 Senin hazinen</span><div class="mg-t">${taslar(b[6])}</div></div></div>`;
  function ciz(msg, vurgu) {
    if (!el.querySelector(".mg-oyun.oyunda")) {
      el.innerHTML = `<div class="mg-oyun oyunda"><div class="kf-tabela"><span>🎲 <b>Mangala</b> · ${zor === 1 ? "Kolay" : zor === 3 ? "Orta" : "Usta"} rakip</span>${cuzdan()}</div><div class="mg-msg"></div><div class="mg-alan"></div><div class="row mg-alt"></div></div>`;
      if (m3hazir) { const box = document.createElement("div"); box.className = "mg3d"; box.innerHTML = `<div class="h3d-yuk" style="color:#fff">3D tahta hazırlanıyor…</div>`; el.querySelector(".mg-alan").appendChild(box);
        m3hazir.then((kit) => { if (!kit || !box.isConnected) return; box.innerHTML = ""; m3 = kit.mangala3D(box, { onPit: (k) => oyna(k) }); ciz(el.querySelector(".mg-msg").innerHTML, vurgu); }); }
    }
    el.querySelector(".mg-msg").innerHTML = msg;
    if (m3) m3.set(b, vurgu, sira === 0 && !mesgul ? [0, 1, 2, 3, 4, 5].filter((j) => b[j]) : []);
    else if (!m3hazir) { el.querySelector(".mg-alan").innerHTML = domTahta(vurgu); el.querySelectorAll("[data-k]").forEach((x) => x.onclick = () => oyna(+x.dataset.k)); }
    el.querySelector(".mg-alt").innerHTML = `${ipucuHak && sira === 0 ? `<button class="btn2" data-c="ipucu">💡 Usta ipucu (${ipucuHak})</button>` : ""}<button class="lnk" data-c="birak">Oyunu bırak</button>${m3 ? `<span class="small">🖱️ Sürükle: tahtayı döndür</span>` : ""}`;
    const ip = el.querySelector('[data-c="ipucu"]'); if (ip) ip.onclick = () => { ipucuHak--; const k = enIyi(b, 0, 4); ciz("💡 Usta diyor ki: parlayan yeşil kuyuyu dene!", k); };
    el.querySelector('[data-c="birak"]').onclick = () => { stopB?.(); giris(); };
  }
  function oyna(k) {
    if (mesgul || sira !== 0 || !b[k]) return;
    const r = hamle(b, k, 0); b = r.b;
    if (r.bitti) return bitti();
    if (r.ekstra) return ciz("🎉 Son taş hazinene düştü, bir kez daha oyna!");
    sira = 1; ciz("🤖 Rakip düşünüyor…"); setTimeout(pc, 900);
  }
  function pc() {
    if (!el.isConnected) return; if (mesgul) return setTimeout(pc, 800);
    const L = gecerli(b, 1); const k = zor === 1 && Math.random() < 0.6 ? L[Math.floor(Math.random() * L.length)] : enIyi(b, 1, zor);
    const r = hamle(b, k, 1); b = r.b; ciz("🤖 Rakip oynadı.", k);
    if (r.bitti) return setTimeout(bitti, 700);
    if (r.ekstra) { ciz("🤖 Rakibin son taşı hazinesine düştü, tekrar oynuyor…", k); return setTimeout(pc, 1100); }
    sira = 0; setTimeout(() => ciz("Senin sıran!", null), 700);
  }
  function bitti() {
    stopB?.(); const s = b[6], r = b[13]; const sonuc = s > r ? "kazandin" : s === r ? "berabere" : "kaybettin";
    const para = kazan(sonuc === "kazandin" ? 25 + (zor === 5 ? 10 : 0) : sonuc === "berabere" ? 12 : 5, "oyun", true);
    D.oyun++; if (sonuc === "kazandin") D.kazan++; kaydet({ oyun: D.oyun, kazan: D.kazan, son: sonuc });
    if (sonuc === "kazandin") window.confetti && window.confetti();
    el.innerHTML = `<div class="mg-oyun"><div class="kf-tabela"><span>🎲 <b>Mangala</b></span>${cuzdan()}</div><div class="kf-giris"><h2>${sonuc === "kazandin" ? "🏆 Kazandın!" : sonuc === "berabere" ? "🤝 Berabere!" : "Bu sefer rakip kazandı"}</h2>
      <p style="font-size:22px">🧑 ${s} – ${r} 🤖</p><p><b>🪙 +${para} akçe</b></p><p class="small">${sonuc === "kaybettin" ? "İpucu: Son taşını hazinene düşürecek kuyuyu bulmaya çalış; bir kez daha oynarsın!" : "Mangala ustası olmak için Usta rakibi de dene!"}</p>
      <button class="btn big" data-c="yine">Yeniden oyna</button></div></div>`;
    el.querySelector('[data-c="yine"]').onclick = giris;
  }
  giris();
}
export const _test = { hamle };
