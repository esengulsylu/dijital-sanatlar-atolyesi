// Müze Küratörü: kendi eserlerinle sanal sergi salonu kur, eser etiketlerini yaz, sergiyi ziyaretçilere aç.
import { kazan, cuzdan } from "./ekonomi.js";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toast = (m) => window.toast && window.toast(m);
const words = (s) => String(s || "").trim().split(/\s+/).filter(Boolean).length;
const DUVAR = { bordo: ["Bordo", "#5a1e24"], lacivert: ["Lacivert", "#1d2a5e"], yesil: ["Zümrüt", "#1f4d3a"], krem: ["Krem", "#efe6cf"], gri: ["Gri", "#5b5f66"] };
const CER = { ahsap: "Ahşap", altin: "Altın", siyah: "Siyah", yok: "Çerçevesiz" };
const TEKNIK = ["Dijital ebru", "Dijital çini", "Dijital kilim", "Dijital tezhip", "Piksel sanatı", "Dijital afiş", "Dijital illüstrasyon", "Logo tasarımı", "Harita (minyatür)", "Fotoğraf düzenleme", "Diğer"];
const ZIYARETCI = ["🧑‍🎓", "👩‍🏫", "👵", "👨‍👩‍👧", "🧕", "👨‍🦱", "👩‍🦰", "🧒", "👴", "🧑‍🎨"];
const TEPKI = ["😍", "🤩", "👏", "😮", "💖", "✨", "🤔"];

export function muze(el, kaydet, data) {
  let D = { ad: "İlk Sergim", duvar: "bordo", cer: "altin", eser: [], acilis: 0, imza: "", ...(data || {}) };
  const isler = () => (window.DSA_ESER?.liste() || []);
  const etiketTam = (e) => e.ad?.trim() && e.teknik && words(e.aciklama) >= 8;
  function salon() {
    const W = isler();
    if (!W.length) { el.innerHTML = `<div class="mz"><div class="kf-tabela"><span>🏛️ <b>Müze Küratörü</b></span>${cuzdan()}</div><div class="kf-giris"><h2>Sergilenecek eserin yok… henüz!</h2><p>Önce <a href="#atolyeler">Sanat Atölyeleri</a>'nde ya da <a href="#lablar">Lab'larda</a> eser yapıp teslim et. Reklam Ajansı logoların ve Matrakçı haritaların da buraya gelir. Sonra burada kendi sergini kur!</p></div></div>`; return; }
    D.eser = D.eser.filter((e) => W.some((w) => w.data.eser === e.ref));
    el.innerHTML = `<div class="mz"><div class="kf-tabela"><span>🏛️ <b>Müze Küratörü</b></span>${cuzdan()}</div><div class="kf-giris">
      <p><b>Küratör</b>, sergiye hangi eserlerin gireceğini seçen, onları anlamlı bir sırayla yerleştiren ve ziyaretçiye anlatan kişidir. Kendi eserlerinden bir sergi kur!</p>
      <div class="ks-2"><div><label>Serginin adı</label><input data-ad maxlength="40" value="${esc(D.ad)}">
        <label>Duvar rengi</label><div class="dk-ch">${Object.entries(DUVAR).map(([k, [a, c]]) => `<button data-o="duvar" data-v="${k}" class="${D.duvar === k ? "on" : ""}"><i style="background:${c}"></i>${a}</button>`).join("")}</div>
        <label>Çerçeve</label><div class="dk-ch">${Object.entries(CER).map(([k, a]) => `<button data-o="cer" data-v="${k}" class="${D.cer === k ? "on" : ""}">${a}</button>`).join("")}</div>
        <label>Eserlerim (sergiye en çok 6 eser)</label><div class="mz-sec">${W.map((w) => { const i = D.eser.findIndex((e) => e.ref === w.data.eser); return `<button data-w="${esc(w.data.eser)}" class="${i >= 0 ? "on" : ""}"><img src="/img/${esc(w.data.eser)}" alt="" loading="lazy">${i >= 0 ? `<b>${i + 1}</b>` : ""}</button>`; }).join("")}</div></div>
      <div><div class="mz-duvar" style="--d:${DUVAR[D.duvar][1]}">${D.eser.map((e, i) => `<div class="mz-eser"><div class="mz-cer ${D.cer}"><img src="/img/${esc(e.ref)}" alt=""></div><div class="mz-etiket ${etiketTam(e) ? "ok" : ""}" data-e="${i}"><b>${esc(e.ad || "Adsız")}</b><span>${esc(e.teknik || "teknik?")}</span></div></div>`).join("") || `<p style="color:#fff;opacity:.7;padding:30px">Soldan eser seç, duvara assın!</p>`}</div>
        <div class="mz-etk"></div></div></div>
      <div class="row" style="margin-top:12px"><button class="btn big" data-c="ac" ${D.eser.length >= 3 ? "" : "disabled"}>🎀 Sergiyi aç</button><span class="small">${D.eser.length < 3 ? "Sergi için en az 3 eser seç." : `${D.eser.filter(etiketTam).length}/${D.eser.length} etiket tamam. Etikete tıklayıp yaz.`}</span></div></div></div>`;
    el.querySelector("[data-ad]").oninput = (e) => { D.ad = e.target.value; };
    el.querySelectorAll("[data-o]").forEach((b) => b.onclick = () => { D[b.dataset.o] = b.dataset.v; kaydet(D); salon(); });
    el.querySelectorAll("[data-w]").forEach((b) => b.onclick = () => { const ref = b.dataset.w, i = D.eser.findIndex((e) => e.ref === ref); if (i >= 0) D.eser.splice(i, 1); else if (D.eser.length < 6) { const w = isler().find((z) => z.data.eser === ref); D.eser.push({ ref, ad: w?.data.ad || "", teknik: "", aciklama: "" }); } else toast("En çok 6 eser!"); kaydet(D); salon(); });
    el.querySelectorAll("[data-e]").forEach((b) => b.onclick = () => etiket(+b.dataset.e));
    el.querySelector('[data-c="ac"]').onclick = acilis;
  }
  function etiket(i) {
    const e = D.eser[i], box = el.querySelector(".mz-etk");
    box.innerHTML = `<div class="pj-box"><h3>🏷️ ${i + 1}. eserin etiketi</h3><label>Eserin adı</label><input data-x="ad" maxlength="40" value="${esc(e.ad)}"><label>Teknik</label><select data-x="teknik"><option value="">Seç…</option>${TEKNIK.map((t) => `<option ${e.teknik === t ? "selected" : ""}>${t}</option>`).join("")}</select>
      <label>Açıklama <span class="small muted" data-wc>(${words(e.aciklama)} kelime · en az 8)</span></label><textarea data-x="aciklama" rows="3" maxlength="300" placeholder="Bu eseri nasıl yaptın? Ne anlatıyor? Ziyaretçi neye dikkat etmeli?">${esc(e.aciklama)}</textarea>
      <div class="row"><button class="btn sm" data-c="tamam">✔ Kaydet</button>${i > 0 ? `<button class="btn2 sm" data-c="sola">← Sola al</button>` : ""}</div></div>`;
    box.querySelectorAll("[data-x]").forEach((x) => x.oninput = x.onchange = () => { e[x.dataset.x] = x.value; if (x.dataset.x === "aciklama") box.querySelector("[data-wc]").textContent = `(${words(e.aciklama)} kelime · en az 8)`; });
    box.querySelector('[data-c="tamam"]').onclick = () => { kaydet(D); salon(); };
    const s = box.querySelector('[data-c="sola"]'); if (s) s.onclick = () => { [D.eser[i - 1], D.eser[i]] = [D.eser[i], D.eser[i - 1]]; kaydet(D); salon(); };
    box.querySelector("input").focus();
  }
  function acilis() {
    const tam = D.eser.filter(etiketTam).length; const imza = D.eser.map((e) => e.ref + e.ad + e.aciklama).join("|"); const yeni = imza !== D.imza;
    el.innerHTML = `<div class="mz"><div class="kf-tabela"><span>🎀 “${esc(D.ad)}” sergisi açıldı!</span>${cuzdan()}</div><div class="mz-salon" style="--d:${DUVAR[D.duvar][1]}"><div class="mz-duvar b">${D.eser.map((e, i) => `<div class="mz-eser" data-i="${i}"><div class="mz-cer ${D.cer}"><img src="/img/${esc(e.ref)}" alt=""></div><div class="mz-etiket ok"><b>${esc(e.ad)}</b><span>${esc(e.teknik)}</span><small>${esc(e.aciklama)}</small></div></div>`).join("")}</div><div class="mz-zemin"></div><div class="sn-bilgi">🚶 Ziyaretçiler geliyor…</div></div></div>`;
    const sal = el.querySelector(".mz-salon"); let n = 0; const kisi = 6 + tam * 2;
    const t = setInterval(() => { if (!sal.isConnected) return clearInterval(t); if (n >= kisi) { clearInterval(t); setTimeout(bitis, 2500); return; }
      const z = document.createElement("span"); z.className = "mz-z"; z.textContent = ZIYARETCI[n % ZIYARETCI.length]; z.style.animationDuration = 6 + Math.random() * 3 + "s"; z.style.bottom = 6 + Math.random() * 30 + "px"; sal.appendChild(z);
      const es = sal.querySelectorAll(".mz-eser"); const hedef = es[Math.floor(Math.random() * es.length)]; setTimeout(() => { if (!hedef.isConnected) return; const p = document.createElement("span"); p.className = "mz-tepki"; p.textContent = TEPKI[Math.floor(Math.random() * TEPKI.length)]; hedef.appendChild(p); setTimeout(() => p.remove(), 1600); }, 1500 + Math.random() * 2500);
      setTimeout(() => z.remove(), 9000); n++; }, 450);
    function bitis() {
      let para = 0; if (yeni) { para = kazan(5 + tam * 4, "oyun", true); D.imza = imza; D.acilis++; kaydet(D); window.confetti && window.confetti(); }
      el.querySelector(".sn-bilgi").innerHTML = `👏 ${kisi} ziyaretçi sergini gezdi! ${yeni ? `<b>🪙 +${para} akçe</b> (tam etiket başına +4)` : "<small>Aynı sergiyi tekrar açtın; yeni eser ya da etiket eklersen akçe kazanırsın.</small>"} <button class="btn sm" data-c="don">Küratör masasına dön</button>`;
      el.querySelector('[data-c="don"]').onclick = salon;
    }
  }
  salon();
}
