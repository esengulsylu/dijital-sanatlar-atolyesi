// Bilim Şenliği Lab: bilgisayarsız, basılı deney malzemesi + veri tablosu + proje posteri üretir.
import { KM } from "./atolye.js";
const toast = (m) => window.toast && window.toast(m);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const TAU = Math.PI * 2, PW = 1240, PH = 1754; // A4, 150 dpi

export const PROJELER = [
  { k: "kontrast", ikon: "🔤", ad: "Hangi renkler en kolay okunur?", soru: "Yazı ve zemin rengi, bir yazıyı uzaktan okumayı etkiler mi?", hip: "Açık zemin üstünde koyu yazı (yüksek kontrast) en kolay okunur.",
    yontem: ["6 renk kartını duvara as.", "Ziyaretçiyi 3 adım uzağa al.", "Her kartta ne yazdığını sor.", "Doğru okursa tabloya ✓, okuyamazsa ✗ koy."], kosul: ["Siyah / beyaz", "Sarı / beyaz", "Lacivert / sarı", "Kırmızı / yeşil", "Açık gri / beyaz", "Beyaz / mor"], olc: "Doğru okuyan kişi sayısı" },
  { k: "nokta", ikon: "🔵", ad: "Noktalar uzaktan karışır mı?", soru: "Yan yana mavi ve sarı noktalar uzaktan hangi renk görünür?", hip: "Uzaklaştıkça mavi ve sarı noktalar yeşil görünür (Seurat'ın yöntemi).",
    yontem: ["Nokta kartlarını duvara as.", "Ziyaretçi 1, 2, 3 ve 4 adım uzaktan baksın.", "Her uzaklıkta 'Hangi rengi görüyorsun?' diye sor.", "Cevabı tabloya yaz."], kosul: ["1 adım", "2 adım", "3 adım", "4 adım"], olc: "\"Yeşil\" diyen kişi sayısı" },
  { k: "opart", ikon: "🌀", ad: "Gözümüz bizi kandırıyor mu?", soru: "Hareketsiz bir resim, hareket ediyormuş gibi görünebilir mi?", hip: "Çizgi ve desenler sık ve kıvrımlı olunca resim daha çok hareket ediyormuş gibi görünür.",
    yontem: ["4 Op Art kartını sırayla göster.", "Ziyaretçi her karta 10 saniye baksın.", "'Kıpırdıyor mu?' diye sor.", "Evet derse tabloya ✓ koy."], kosul: ["Düz çizgiler", "Dalgalı çizgiler", "Şişen dama", "Halkalar"], olc: "\"Kıpırdıyor\" diyen kişi sayısı" },
  { k: "piksel", ikon: "👾", ad: "Kaç piksel tanımaya yeter?", soru: "Bir resmi tanımak için en az kaç kare (piksel) gerekir?", hip: "Kare sayısı arttıkça resmi tanıyan kişi sayısı artar.",
    yontem: ["Kartları en az pikselliden başlayarak göster.", "'Bu ne?' diye sor, ipucu verme.", "Doğru bilirse o kartın altına ✓ koy.", "Bildiği anda sonraki kişiye geç."], kosul: ["4×4", "8×8", "16×16", "32×32"], olc: "Resmi tanıyan kişi sayısı" },
  { k: "flipbook", ikon: "📖", ad: "Kaç resim hareket yaratır?", soru: "Çevir-defterde (flipbook) kare sayısı artınca hareket daha akıcı mı görünür?", hip: "12 kareli defter, 6 karelikten daha akıcı görünür.",
    yontem: ["İki çevir-defteri kes, sırala ve zımbala.", "Ziyaretçi ikisini de çevirsin.", "'Hangisi daha akıcı?' diye sor.", "Seçtiği defteri tabloya işaretle."], kosul: ["6 kareli defter", "12 kareli defter"], olc: "\"Daha akıcı\" diyen kişi sayısı" },
  { k: "simetri", ikon: "🧶", ad: "Kilim motiflerinde simetri avı", soru: "İnsanlar kilim motiflerindeki simetriyi fark edebilir mi?", hip: "Ayna simetrisi, dönme simetrisinden daha kolay fark edilir.",
    yontem: ["Motif kartlarını masaya diz.", "Ziyaretçiye ayna (katla) ve dönme (çevir) simetrisini 1 cümleyle anlat.", "Her kartın simetrisini tahmin etsin.", "Doğru bilirse tabloya ✓ koy."], kosul: ["Elibelinde", "Koçboynuzu", "Nazarlık", "Yıldız"], olc: "Doğru bilen kişi sayısı" },
];

function page(title, sub) { const c = document.createElement("canvas"); c.width = PW; c.height = PH; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, PW, PH); if (title) { x.fillStyle = "#1b1536"; x.font = "900 64px 'Baloo 2', Arial"; x.textAlign = "center"; x.fillText(title, PW / 2, 120); if (sub) { x.font = "600 30px Nunito, Arial"; x.fillStyle = "#555"; x.fillText(sub, PW / 2, 170); } } return [c, x]; }
const foot = (x, t) => { x.fillStyle = "#999"; x.font = "500 22px Nunito, Arial"; x.textAlign = "center"; x.fillText(t || "Dijital Sanatlar Kulübü · Bilim Şenliği", PW / 2, PH - 40); };
function wrapT(x, t, X, Y, W, lh) { const w = String(t).split(/\s+/); let line = "", y = Y; for (const s of w) { const tt = line ? line + " " + s : s; if (x.measureText(tt).width > W && line) { x.fillText(line, X, y); line = s; y += lh; } else line = tt; } x.fillText(line, X, y); return y + lh; }

/* ---------- deney kartları */
const KART = {
  kontrast() { const P = [["#111", "#fff"], ["#f6d10f", "#fff"], ["#f6d10f", "#1f2a6b"], ["#d7261e", "#2f8a4a"], ["#ddd", "#fff"], ["#fff", "#6b2d8f"]]; const W = ["KEDİ", "GÜNEŞ", "KİTAP", "ELMA", "BULUT", "DENİZ"]; const out = [];
    for (let p = 0; p < 3; p++) { const [c, x] = page(); for (let i = 0; i < 2; i++) { const k = p * 2 + i, [fg, bg] = P[k], Y = 60 + i * 840; x.fillStyle = bg; x.fillRect(60, Y, PW - 120, 780); x.strokeStyle = "#bbb"; x.lineWidth = 3; x.strokeRect(60, Y, PW - 120, 780); x.fillStyle = fg; x.font = "900 230px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(W[k], PW / 2, Y + 390); x.textBaseline = "alphabetic"; x.fillStyle = "#888"; x.font = "700 28px Arial"; x.fillText(`Kart ${k + 1}`, 140, Y + 50); } out.push(c); } return out; },
  nokta() { const out = []; for (const [a, b, ad] of [["#1f45d8", "#f6d10f", "Mavi + sarı"], ["#d7261e", "#f6d10f", "Kırmızı + sarı"]]) { const [c, x] = page(`Nokta kartı: ${ad}`, "Yakından bak, sonra uzaklaş!"); let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 9000; i++) { x.fillStyle = R() < 0.5 ? a : b; x.beginPath(); x.arc(110 + R() * (PW - 220), 230 + R() * (PH - 380), 7, 0, TAU); x.fill(); } out.push(c); } return out; },
  opart() { const out = []; const ad = ["Kart 1: Düz çizgiler", "Kart 2: Dalgalı çizgiler", "Kart 3: Şişen dama", "Kart 4: Halkalar"];
    ad.forEach((t, k) => { const [c, x] = page(t, "10 saniye bak. Kıpırdıyor mu?"); const X0 = 100, Y0 = 220, W = PW - 200, H = PH - 360; x.save(); x.beginPath(); x.rect(X0, Y0, W, H); x.clip(); x.fillStyle = "#111";
      if (k === 0) for (let i = 0; i < 40; i += 2) x.fillRect(X0, Y0 + i * H / 40, W, H / 40);
      if (k === 1) for (let i = 0; i < 44; i += 2) { x.beginPath(); for (let X = 0; X <= W; X += 8) x.lineTo(X0 + X, Y0 + i * H / 44 + Math.sin(X / 70 + i * 0.35) * 30); for (let X = W; X >= 0; X -= 8) x.lineTo(X0 + X, Y0 + (i + 1) * H / 44 + Math.sin(X / 70 + (i + 1) * 0.35) * 30); x.fill(); }
      if (k === 2) { const n = 18, cs = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < Math.ceil(H / cs); j++) { if ((i + j) % 2) continue; const cx = X0 + i * cs + cs / 2, cy = Y0 + j * cs + cs / 2, d = Math.hypot(cx - PW / 2, cy - PH / 2), f = 1 + 0.8 * Math.exp(-(d * d) / 120000); x.fillRect(cx - cs * f / 2, cy - cs * f / 2, cs * f, cs * f); } }
      if (k === 3) for (let i = 40; i > 0; i--) { x.fillStyle = i % 2 ? "#111" : "#fff"; x.beginPath(); x.arc(PW / 2 + Math.sin(i * 0.5) * 30, PH / 2, i * 28, 0, TAU); x.fill(); }
      x.restore(); foot(x); out.push(c); }); return out; },
  piksel() { const out = []; const src = document.createElement("canvas"); src.width = src.height = 256; const s = src.getContext("2d"); s.fillStyle = "#fff"; s.fillRect(0, 0, 256, 256);
    s.fillStyle = "#e8455b"; s.beginPath(); s.moveTo(40, 120); s.lineTo(128, 50); s.lineTo(216, 120); s.fill(); s.fillStyle = "#ffc83d"; s.fillRect(64, 120, 128, 100); s.fillStyle = "#3b6fd8"; s.fillRect(110, 160, 36, 60); s.fillStyle = "#33e1ff"; s.fillRect(80, 140, 24, 24); s.fillRect(152, 140, 24, 24); s.fillStyle = "#3da35d"; s.fillRect(0, 220, 256, 36);
    for (const n of [4, 8, 16, 32]) { const [c, x] = page(`Kart: ${n} × ${n} piksel`, "Bu ne? Tahmin et!"); const t = document.createElement("canvas"); t.width = t.height = n; t.getContext("2d").drawImage(src, 0, 0, n, n); x.imageSmoothingEnabled = false; x.drawImage(t, 120, 260, PW - 240, PW - 240); x.strokeStyle = "#ccc"; x.strokeRect(120, 260, PW - 240, PW - 240); foot(x, "Cevap (kartın arkasına yaz): EV"); out.push(c); } return out; },
  flipbook() { const out = []; for (const n of [6, 12]) { const [c, x] = page(`Çevir-defter: ${n} kare`, "Kes, sırala (1 en üstte), sol kenardan zımbala, çevir!"); const cols = 2, rows = Math.ceil(n / cols), cw = (PW - 160) / cols, ch = Math.min(220, (PH - 300) / rows);
      for (let i = 0; i < n; i++) { const X = 80 + (i % cols) * cw, Y = 220 + Math.floor(i / cols) * ch; x.setLineDash([12, 8]); x.strokeStyle = "#999"; x.lineWidth = 2; x.strokeRect(X, Y, cw - 10, ch - 10); x.setLineDash([]); x.fillStyle = "#1b1536"; x.font = "800 26px Arial"; x.textAlign = "left"; x.fillText(String(i + 1), X + 14, Y + 34); const p = i / n; const bx = X + 120 + p * (cw - 220), by = Y + ch - 40 - Math.abs(Math.sin(p * Math.PI * 2)) * (ch - 90); x.fillStyle = "#e8455b"; x.beginPath(); x.arc(bx, by, 22, 0, TAU); x.fill(); x.fillStyle = "#333"; x.fillRect(X + 60, Y + ch - 18, cw - 90, 4); }
      out.push(c); } return out; },
  simetri() { const out = []; const ks = [["elibelinde", "Elibelinde"], ["kocboynuzu", "Koçboynuzu"], ["goz", "Nazarlık"], ["yildiz", "Yıldız"]]; for (let p = 0; p < 2; p++) { const [c, x] = page(); for (let i = 0; i < 2; i++) { const [k, ad] = ks[p * 2 + i], Y = 60 + i * 840, m = KM[k], mh = m.length, mw = m[0].length, sz = Math.min(700 / mw, 600 / mh); x.strokeStyle = "#bbb"; x.lineWidth = 3; x.strokeRect(60, Y, PW - 120, 780); x.fillStyle = "#a8272b"; m.forEach((r, j) => [...r].forEach((v, q) => { if (v === "1") x.fillRect(PW / 2 - mw * sz / 2 + q * sz, Y + 80 + j * sz, sz - 2, sz - 2); })); x.fillStyle = "#1b1536"; x.font = "800 40px Arial"; x.textAlign = "center"; x.fillText(ad, PW / 2, Y + 740); } out.push(c); } return out; },
};

/* ---------- veri tablosu */
function tablo(P) { const [c, x] = page("Veri Toplama Tablosu", P.ad); const N = 20, cols = P.kosul.length, X0 = 80, W = PW - 160, cw = (W - 140) / cols, rh = 62, Y0 = 260;
  x.font = "700 26px Arial"; x.textAlign = "center"; x.fillStyle = "#eef"; x.fillRect(X0, Y0, W, rh * 1.6); x.fillStyle = "#1b1536"; x.fillText("Kişi", X0 + 70, Y0 + 58); P.kosul.forEach((k, i) => wrapT(x, k, X0 + 140 + i * cw + cw / 2, Y0 + 42, cw - 12, 28));
  for (let r = 0; r <= N; r++) { x.strokeStyle = "#999"; x.lineWidth = r === 0 ? 3 : 1.5; const y = Y0 + rh * 1.6 + r * rh; x.beginPath(); x.moveTo(X0, y); x.lineTo(X0 + W, y); x.stroke(); if (r < N) { x.fillStyle = "#666"; x.font = "600 24px Arial"; x.fillText(String(r + 1), X0 + 70, y + 40); } }
  const yb = Y0 + rh * 1.6 + N * rh; x.strokeRect(X0, Y0, W, yb - Y0); for (let i = 0; i <= cols; i++) { const X = X0 + 140 + i * cw; x.beginPath(); x.moveTo(X, Y0); x.lineTo(X, yb); x.stroke(); }
  x.fillStyle = "#fff3c4"; x.fillRect(X0, yb, W, rh); x.strokeRect(X0, yb, W, rh); x.fillStyle = "#1b1536"; x.font = "800 24px Arial"; x.fillText("TOPLAM", X0 + 70, yb + 40);
  x.textAlign = "left"; x.font = "600 24px Arial"; x.fillText("Ölçtüğümüz: " + P.olc + ". Her cevap için ✓ ya da ✗ koy.", X0, yb + rh + 50); foot(x); return c; }

/* ---------- poster */
function poster(P, st) { const c = document.createElement("canvas"); c.width = PW; c.height = PH; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, "#2a1f5c"); g.addColorStop(1, "#5b3fa0"); x.fillStyle = g; x.fillRect(0, 0, PW, PH);
  x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "900 70px 'Baloo 2', Arial"; wrapT(x, st.baslik || P.ad, PW / 2, 120, PW - 140, 76); x.font = "700 30px Nunito, Arial"; x.fillStyle = "#ffc83d"; x.fillText(st.ekip || "Ekibin adları", PW / 2, 280);
  const box = (X, Y, W, H, t, col) => { x.fillStyle = "#fff"; x.beginPath(); x.roundRect(X, Y, W, H, 26); x.fill(); x.fillStyle = col; x.beginPath(); x.roundRect(X, Y, W, 60, [26, 26, 0, 0]); x.fill(); x.fillStyle = "#fff"; x.font = "900 34px 'Baloo 2', Arial"; x.textAlign = "left"; x.fillText(t, X + 24, Y + 44); x.fillStyle = "#1b1536"; x.font = "600 28px Nunito, Arial"; };
  box(60, 330, 540, 330, "❓ Sorumuz", "#ff3d8b"); wrapT(x, P.soru, 84, 430, 490, 38);
  box(640, 330, 540, 330, "💡 Tahminimiz (hipotez)", "#ff8a3d"); wrapT(x, st.hip || P.hip, 664, 430, 490, 38);
  box(60, 700, 1120, 300, "🔬 Ne yaptık?", "#13b5a8"); P.yontem.forEach((y, i) => wrapT(x, `${i + 1}. ${y}`, 84, 800 + i * 48, 1060, 34));
  box(60, 1040, 1120, 430, `📊 Sonuçlar (${st.kisi || "?"} kişiyle)`, "#3b6fd8");
  const vals = P.kosul.map((_, i) => +(st.veri?.[i] || 0)); const mx = Math.max(1, ...vals), bw = Math.min(150, 1000 / P.kosul.length - 30);
  P.kosul.forEach((k, i) => { const X = 110 + i * (1040 / P.kosul.length), h = vals[i] / mx * 240; x.fillStyle = ["#ff3d8b", "#ffc83d", "#33e1ff", "#7cf29c", "#a98bff", "#ff8a3d"][i % 6]; x.fillRect(X, 1400 - h, bw, h); x.fillStyle = "#1b1536"; x.font = "800 28px Arial"; x.textAlign = "center"; x.fillText(String(vals[i]), X + bw / 2, 1390 - h); x.font = "600 20px Arial"; wrapT(x, k, X + bw / 2, 1430, bw + 30, 22); });
  x.textAlign = "left"; x.fillStyle = "#666"; x.font = "600 22px Arial"; x.fillText(P.olc, 84, 1150);
  box(60, 1510, 1120, 190, "✅ Ne öğrendik?", "#3da35d"); wrapT(x, st.sonuc || "Sonucunu buraya yaz.", 84, 1610, 1060, 36);
  return c; }

function printPages(cs, size = "A4") { const mm = size === "A3" ? "297mm;height:420mm" : "210mm;height:297mm"; const f = document.createElement("iframe"); f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0"; document.body.appendChild(f); const d = f.contentDocument; d.open(); d.write(`<html><head><style>@page{size:${size};margin:0}body{margin:0}img{width:${mm};display:block;page-break-after:always}</style></head><body>${cs.map((c) => `<img src="${c.toDataURL("image/png")}">`).join("")}</body></html>`); d.close(); setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 2000); }, 600); }

export function senlik(el, mount) {
  let P = null; const st = { veri: [] };
  const draw = () => {
    if (!P) { el.innerHTML = `<div class="sl"><div class="atl-help"><b>Bilim Şenliği Lab'ı</b> 🔬 Şenlikte bilgisayar yok; o yüzden burada <b>kâğıda basılacak</b> deney malzemeni hazırlıyorsun. 4 adım: <b>1) Deneyini seç → 2) Kartları ve tabloyu yazdır → 3) Şenlikte veri topla → 4) Sonuçları gir, posterini yazdır.</b></div>
      <h3>1. Deneyini seç</h3><div class="slgrid">${PROJELER.map((p) => `<button class="slp" data-p="${p.k}"><span class="sic">${p.ikon}</span><b>${esc(p.ad)}</b><span class="small">${esc(p.soru)}</span></button>`).join("")}</div></div>`;
      el.querySelectorAll("[data-p]").forEach((b) => b.onclick = () => { P = PROJELER.find((x) => x.k === b.dataset.p); st.veri = []; draw(); }); return; }
    el.innerHTML = `<div class="sl"><button class="btn2" id="slB">← Başka deney seç</button><h2 style="margin:10px 0 4px">${P.ikon} ${esc(P.ad)}</h2><p class="lead"><b>Soru:</b> ${esc(P.soru)}</p>
      <div class="slstep"><h3>2. Deney malzemesini yazdır</h3><p>Deneyde ne yapacaksın?</p><ol>${P.yontem.map((y) => `<li>${esc(y)}</li>`).join("")}</ol><div class="row"><button class="btn" data-pr="kart">🖨️ Deney kartlarını yazdır</button><button class="btn" data-pr="tablo">🖨️ Veri tablosunu yazdır</button></div><div class="slprev" id="slPrev"></div></div>
      <div class="slstep"><h3>3. Şenlikte veri topla</h3><p>Tabloyu panoya tak. Her ziyaretçi bir satır. En az <b>10 kişiyle</b> dene. Kimsenin adını yazma; sadece ✓ ya da ✗.</p></div>
      <div class="slstep"><h3>4. Sonuçlarını gir ve posterini yap</h3>
        <label>Posterin başlığı</label><input data-s="baslik" maxlength="70" placeholder="${esc(P.ad)}"><label>Ekip (adlarınız)</label><input data-s="ekip" maxlength="80" placeholder="Örnek: Ayşe K., Mert D.">
        <label>Tahminimiz (değiştirebilirsin)</label><input data-s="hip" maxlength="160" value="${esc(P.hip)}"><label>Kaç kişiyle denediniz?</label><input data-s="kisi" type="number" min="1" max="500">
        <label>${esc(P.olc)}: her koşul için TOPLAM sayıyı yaz</label><div class="slv">${P.kosul.map((k, i) => `<label>${esc(k)}<input type="number" min="0" data-v="${i}"></label>`).join("")}</div>
        <label>Ne öğrendik? (tahminimiz doğru çıktı mı?)</label><textarea data-s="sonuc" rows="2" maxlength="300"></textarea>
        <div class="row" style="margin-top:10px"><button class="btn" id="slPost">👀 Posteri göster</button><button class="btn" data-pr="poster">🖨️ Posteri A3 yazdır</button><button class="btn bigsave" id="slSave">✅ Posterimi öğretmenime teslim et</button></div><div class="slprev" id="slPP"></div></div></div>`;
    el.querySelector("#slB").onclick = () => { P = null; draw(); };
    el.querySelectorAll("[data-s]").forEach((i) => i.oninput = () => st[i.dataset.s] = i.value);
    el.querySelectorAll("[data-v]").forEach((i) => i.oninput = () => st.veri[+i.dataset.v] = i.value);
    const prev = (cs, box) => { el.querySelector(box).innerHTML = cs.map((c) => `<img src="${c.toDataURL("image/jpeg", 0.6)}" alt="Önizleme">`).join(""); };
    prev(KART[P.k]().slice(0, 4), "#slPrev");
    el.querySelectorAll("[data-pr]").forEach((b) => b.onclick = () => { const w = b.dataset.pr; const cs = w === "kart" ? KART[P.k]() : w === "tablo" ? [tablo(P)] : [poster(P, st)]; printPages(cs, w === "poster" ? "A3" : "A4"); });
    el.querySelector("#slPost").onclick = () => prev([poster(P, st)], "#slPP");
    el.querySelector("#slSave").onclick = async (e) => { if (!st.sonuc || !(st.veri || []).some((v) => +v > 0)) return toast("Önce sonuç sayılarını ve 'Ne öğrendik?' kısmını doldur."); e.target.disabled = true; try { await mount.save(poster(P, st), { ad: "Bilim Şenliği: " + (st.baslik || P.ad), not: `${st.ekip || ""} · ${st.kisi || "?"} kişi · ${P.kosul.map((k, i) => k + ": " + (st.veri[i] || 0)).join(", ")} · ${st.sonuc}`, atolye: "senlik", kontrol: ["Deney yapıldı", "Veri toplandı", "Sonuç yazıldı"] }); } catch (er) { toast(er.message); } e.target.disabled = false; };
  };
  draw();
}
