// Oyunlar: her oyun mount(el, done) ile açılır; done(sonuç) oyun bitince çağrılır.
import { MOTIFS, motif } from "./content.js";

const toast = (m) => window.toast && window.toast(m);
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
const COLS = ["#e8455b", "#3b6fd8", "#13b5a8", "#ffc83d", "#3da35d", "#a98bff", "#1b1536", "#ffffff"];

export const GAME_FN = {
  /* ------------------------------------------------ Motif Eşleştir */
  motif(el, done) {
    const t0 = Date.now(); let err = 0, pick = null; const ok = new Set();
    const L = shuffle(MOTIFS.map((_, i) => i)), R = shuffle(MOTIFS.map((_, i) => i));
    el.innerHTML = `<h3>Motif Eşleştir</h3><p class="muted">Soldan bir motif seç, sağdan anlamını bul. Altısını da eşleştirince oyun biter.</p>
    <div class="match"><div>${L.map((i) => `<button data-l="${i}">${motif(MOTIFS[i].k)}<span>${MOTIFS[i].ad}</span></button>`).join("")}</div>
    <div>${R.map((i) => `<button data-r="${i}"><span>${MOTIFS[i].anl}</span></button>`).join("")}</div></div><p class="small" id="gm"></p>`;
    const gm = el.querySelector("#gm"), upd = () => { gm.textContent = `Doğru: ${ok.size}/6 · Hatalı deneme: ${err}`; }; upd();
    el.querySelectorAll("[data-l]").forEach((b) => b.onclick = () => { if (ok.has(+b.dataset.l)) return; el.querySelectorAll("[data-l]").forEach((x) => x.classList.remove("pick")); b.classList.add("pick"); pick = +b.dataset.l; });
    el.querySelectorAll("[data-r]").forEach((b) => b.onclick = () => {
      if (pick === null) { toast("Önce soldan bir motif seç."); return; }
      const r = +b.dataset.r;
      if (ok.has(r)) return;
      if (r === pick) {
        ok.add(r); b.classList.add("ok"); const l = el.querySelector(`[data-l="${r}"]`); l.classList.remove("pick"); l.classList.add("ok"); pick = null;
        if (ok.size === 6) { toast("Harika! Bütün motifleri eşleştirdin."); done({ err, sn: Math.round((Date.now() - t0) / 1000) }); }
      } else { err++; b.classList.add("bad"); setTimeout(() => b.classList.remove("bad"), 300); }
      upd();
    });
  },

  /* ------------------------------------------------ Ebru Teknesi */
  ebru(el, done) {
    let col = COLS[0], tool = "drop", polys = [], start = null, drops = 0, combs = 0; const used = new Set();
    el.innerHTML = `<h3>Ebru Teknesi</h3><p class="muted">1) Bir renk seç ve teknenin üstüne tıklayarak boya damlat (en az 5 damla). 2) <b>Tarak</b> ya da <b>Biz</b> aracını seç, teknede fareyle bir çizgi çek: boyalar o yönde akar. Her ebru tektir!</p>
    <div class="pal">${COLS.map((c, i) => `<button data-c="${c}" style="background:${c}" aria-label="renk ${i + 1}" class="${i ? "" : "on"}"></button>`).join("")}</div>
    <div class="row" style="margin:10px 0"><button class="btn" data-t="drop">Damla</button><button class="btn2" data-t="comb">Tarak</button><button class="btn2" data-t="biz">Biz</button>
    <label class="small" style="margin:0;display:flex;gap:6px;align-items:center">Damla boyu <input type="range" id="sz" min="15" max="60" value="35" style="width:120px"></label><button class="btn2" id="clr">Temizle</button></div>
    <canvas class="gcanvas" width="800" height="520"></canvas><p class="small" id="eb"></p><button class="btn" id="fin">Teknemi bitirdim</button>`;
    const cv = el.querySelector("canvas"), cx = cv.getContext("2d");
    const draw = () => { cx.fillStyle = "#f4ecd8"; cx.fillRect(0, 0, 800, 520); for (const p of polys) { cx.fillStyle = p.c; cx.beginPath(); p.pts.forEach(([x, y], i) => i ? cx.lineTo(x, y) : cx.moveTo(x, y)); cx.closePath(); cx.fill(); } };
    const upd = () => { el.querySelector("#eb").textContent = `Damla: ${drops} · Çekiş: ${combs} · Renk: ${used.size}`; };
    draw(); upd();
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 800 / r.width, (e.clientY - r.top) * 520 / r.height]; };
    // Damla: mevcut boyaları dışa iter (marbling dönüşümü)
    const drop = (c, r) => {
      for (const p of polys) p.pts = p.pts.map(([x, y]) => { const dx = x - c[0], dy = y - c[1], L2 = dx * dx + dy * dy; if (!L2) return [x, y]; const f = Math.sqrt(1 + r * r / L2); return [c[0] + dx * f, c[1] + dy * f]; });
      const n = 160; polys.push({ c: col, pts: Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos(i / n * 6.2832), c[1] + r * Math.sin(i / n * 6.2832)]) });
    };
    // Tarak çizgisi: çizgiye yakın boyalar çizgi yönünde kayar
    const tine = (a, b, off) => {
      let mx = b[0] - a[0], my = b[1] - a[1]; const len = Math.hypot(mx, my); if (len < 5) return; mx /= len; my /= len;
      const nx = -my, ny = mx, ax = a[0] + nx * off, ay = a[1] + ny * off, al = Math.min(len * 0.5, 120), lam = 18;
      for (const p of polys) p.pts = p.pts.map(([x, y]) => { const d = Math.abs((x - ax) * nx + (y - ay) * ny), z = al * lam / (d + lam); return [x + mx * z, y + my * z]; });
    };
    el.querySelectorAll("[data-c]").forEach((b) => b.onclick = () => { col = b.dataset.c; el.querySelectorAll("[data-c]").forEach((x) => x.classList.toggle("on", x === b)); });
    el.querySelectorAll("[data-t]").forEach((b) => b.onclick = () => { tool = b.dataset.t; el.querySelectorAll("[data-t]").forEach((x) => x.className = x === b ? "btn" : "btn2"); });
    el.querySelector("#clr").onclick = () => { polys = []; draw(); };
    cv.onpointerdown = (e) => { start = pos(e); if (tool === "drop") { drop(start, +el.querySelector("#sz").value); drops++; used.add(col); draw(); upd(); start = null; } };
    cv.onpointerup = (e) => { if (!start) return; const end = pos(e); (tool === "comb" ? [-90, -45, 0, 45, 90] : [0]).forEach((o) => tine(start, end, o)); combs++; draw(); upd(); start = null; };
    el.querySelector("#fin").onclick = () => {
      if (drops < 5 || combs < 1) { toast("En az 5 damla at ve en az 1 kez tarak ya da biz çek."); return; }
      toast("Ebrun hazır! Her ebru tektir, seninki de öyle."); done({ drops, combs, colors: used.size });
    };
  },

  /* ------------------------------------------------ Afiş Dedektifi */
  afis(el, done) {
    const P = (bg, fg, big, small, bs, ss) => `<div class="poster" style="background:${bg};color:${fg}"><div style="font-size:${bs}px;font-weight:800;line-height:1.05">${big}</div><div style="flex:1;display:grid;place-items:center"><div style="width:40%;aspect-ratio:1;border-radius:50%;background:${fg};opacity:.8"></div></div><div style="font-size:${ss}px">${small}</div></div>`;
    const R = [
      [P("#3b6fd8", "#fff", "HER ÇOCUK OKULDA!", "Eğitim hakkı", 24, 10), P("#ece6da", "#d9d2c4", "Her çocuğun okula gitme hakkı vardır ve bu çok önemlidir", "eğitim", 11, 11), 0, "A'da slogan büyük ve zeminle yazı arasında güçlü kontrast var. B'de yazı soluk ve küçük; göz tutunacak bir yer bulamıyor."],
      [P("#e8455b", "#fff", "küçük slogan", "OYUN BENİM HAKKIM", 10, 22), P("#e8455b", "#fff", "OYUN BENİM HAKKIM", "oyun hakkı", 22, 10), 1, "B'de en önemli mesaj (slogan) en büyük yazı. A'da önemsiz yazı büyük, slogan küçük kalmış."],
      [P("#13b5a8", "#fff", "SU HAYATTIR", "Sağlıklı yaşam hakkı", 24, 10), P("#13b5a8", "#fff", "Temiz su, sağlıklı besin, düzenli uyku, spor ve doktor kontrolü her çocuğun sağlıklı büyümesi için gereklidir", "sağlık", 10, 9), 0, "A'nın sloganı kısa ve tek fikirli. B'de cümle çok uzun; afişe bakan kişi birkaç saniyede okuyamaz."],
      [P("#f4ecd8", "#e0c56a", "KORU BENİ", "korunma hakkı", 24, 10), P("#1b1536", "#fff", "KORU BENİ", "korunma hakkı", 24, 10), 1, "B'de koyu zemin üstüne beyaz yazı güçlü kontrast yaratıyor. A'da krem üstüne açık sarı zor okunuyor."],
    ];
    let k = 0; const ans = [];
    const one = () => {
      if (k >= R.length) {
        el.innerHTML = `<h3>Afiş Dedektifi tamam!</h3><p>${R.length} turdan ${ans.filter((a) => a).length} tanesinde iyi afişi buldun. Şimdi bu sırları kendi afişinde kullan: büyük slogan, güçlü kontrast, kısa mesaj.</p>`;
        done({ correct: ans.filter((a) => a).length, total: R.length }); return;
      }
      const r = R[k];
      el.innerHTML = `<h3>Afiş Dedektifi · Tur ${k + 1}/${R.length}</h3><p class="muted">Bir bakışta hangisi daha iyi anlaşılıyor? Üstüne tıkla.</p>
      <div class="match"><button data-p="0" style="display:block;padding:8px">A${r[0]}</button><button data-p="1" style="display:block;padding:8px">B${r[1]}</button></div><div id="pd"></div>`;
      el.querySelectorAll("[data-p]").forEach((b) => b.onclick = () => {
        const pd = el.querySelector("#pd"); if (pd.textContent) return;
        const okk = +b.dataset.p === r[2]; ans.push(okk ? 1 : 0);
        pd.innerHTML = `<p><b style="color:${okk ? "#11703a" : "#a3122e"}">${okk ? "Doğru!" : "Bu sefer olmadı."}</b> ${r[3]}</p><button class="btn" id="nx">Sonraki tur</button>`;
        pd.querySelector("#nx").onclick = () => { k++; one(); };
      });
    };
    one();
  },

  /* ------------------------------------------------ Simetri Aynası */
  simetri(el, done) {
    let col = COLS[0], strokes = 0, last = null, down = false, mode = 2;
    el.innerHTML = `<h3>Simetri Aynası</h3><p class="muted">Tuvale çiz; ayna senin çizgini aynı anda öbür tarafa da çizer. Çinilerde ve kilimlerde ustalar bu simetriyi kullanır.</p>
    <div class="pal">${COLS.slice(0, 7).map((c, i) => `<button data-c="${c}" style="background:${c}" aria-label="renk ${i + 1}" class="${i ? "" : "on"}"></button>`).join("")}</div>
    <div class="row" style="margin:10px 0"><button class="btn" data-m="2">2 ayna</button><button class="btn2" data-m="4">4 ayna</button><button class="btn2" data-m="8">8 ayna</button><button class="btn2" id="clr">Temizle</button></div>
    <canvas class="gcanvas" width="600" height="600" style="max-width:600px;background:#fff"></canvas><p></p><button class="btn" id="fin">Eserim hazır</button>`;
    const cv = el.querySelector("canvas"), cx = cv.getContext("2d"); cx.lineCap = "round"; cx.lineWidth = 6;
    const guides = () => { cx.save(); cx.strokeStyle = "#eee"; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(300, 0); cx.lineTo(300, 600); if (mode >= 4) { cx.moveTo(0, 300); cx.lineTo(600, 300); } if (mode === 8) { cx.moveTo(0, 0); cx.lineTo(600, 600); cx.moveTo(600, 0); cx.lineTo(0, 600); } cx.stroke(); cx.restore(); };
    const clear = () => { cx.fillStyle = "#fff"; cx.fillRect(0, 0, 600, 600); guides(); };
    clear();
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 600 / r.width - 300, (e.clientY - r.top) * 600 / r.height - 300]; };
    const mirrors = ([x, y]) => { const m = [[x, y], [-x, y]]; if (mode >= 4) m.push([x, -y], [-x, -y]); if (mode === 8) m.push([y, x], [-y, x], [y, -x], [-y, -x]); return m; };
    const line = (a, b) => { cx.strokeStyle = col; cx.lineWidth = 6; const A = mirrors(a), B = mirrors(b); A.forEach((p, i) => { cx.beginPath(); cx.moveTo(p[0] + 300, p[1] + 300); cx.lineTo(B[i][0] + 300, B[i][1] + 300); cx.stroke(); }); };
    cv.onpointerdown = (e) => { down = true; last = pos(e); cv.setPointerCapture(e.pointerId); strokes++; };
    cv.onpointermove = (e) => { if (!down) return; const p = pos(e); line(last, p); last = p; };
    cv.onpointerup = () => { down = false; };
    el.querySelectorAll("[data-c]").forEach((b) => b.onclick = () => { col = b.dataset.c; el.querySelectorAll("[data-c]").forEach((x) => x.classList.toggle("on", x === b)); });
    el.querySelectorAll("[data-m]").forEach((b) => b.onclick = () => { mode = +b.dataset.m; el.querySelectorAll("[data-m]").forEach((x) => x.className = x === b ? "btn" : "btn2"); clear(); });
    el.querySelector("#clr").onclick = clear;
    el.querySelector("#fin").onclick = () => { if (strokes < 3) { toast("Biraz daha çiz: en az 3 çizgi."); return; } toast("Ne güzel bir simetri!"); done({ strokes, mode }); };
  },

  /* ------------------------------------------------ Piksel Ressamı */
  piksel(el, done) {
    const N = 16; let col = COLS[0], down = false; const cells = Array(N * N).fill(7);
    el.innerHTML = `<h3>Piksel Ressamı</h3><p class="muted">Eski bilgisayar oyunlarındaki resimler küçük karelerden (piksellerden) yapılırdı. Bir renk seç, karelere tıkla ya da sürükle. Bir kalp, bir motif ya da bir karakter yap!</p>
    <div class="pal">${COLS.map((c, i) => `<button data-c="${i}" style="background:${c}" aria-label="renk ${i + 1}" class="${i ? "" : "on"}"></button>`).join("")}</div>
    <div class="pixgrid" style="margin:12px 0">${cells.map((_, i) => `<div data-i="${i}"></div>`).join("")}</div>
    <div class="row"><button class="btn2" id="clr">Temizle</button><button class="btn" id="fin">Eserimi kaydet</button></div>`;
    const g = el.querySelector(".pixgrid");
    const paint = (t) => { const i = t?.dataset?.i; if (i === undefined) return; cells[+i] = +col; t.style.background = COLS[col]; };
    col = 0;
    g.onpointerdown = (e) => { down = true; g.setPointerCapture(e.pointerId); paint(document.elementFromPoint(e.clientX, e.clientY)); };
    g.onpointermove = (e) => { if (down) paint(document.elementFromPoint(e.clientX, e.clientY)); };
    g.onpointerup = () => { down = false; };
    el.querySelectorAll("[data-c]").forEach((b) => b.onclick = () => { col = +b.dataset.c; el.querySelectorAll("[data-c]").forEach((x) => x.classList.toggle("on", x === b)); });
    el.querySelector("#clr").onclick = () => { cells.fill(7); g.querySelectorAll("div").forEach((d) => d.style.background = "#fff"); };
    el.querySelector("#fin").onclick = () => {
      const filled = cells.filter((c) => c !== 7).length;
      if (filled < 10) { toast("En az 10 kare boya."); return; }
      toast("Piksel eserin kaydedildi!"); done({ filled, pix: cells.join("") });
    };
  },
};
export const PIX_COLS = COLS;
