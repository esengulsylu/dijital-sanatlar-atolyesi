// Dijital Sanatlar Atölyesi — öğrenci uygulaması
import { LESSONS, STEPS, CHAL, QUIZ, TEST, TEST_NAMES, FAQ, FACTS, ARTISTS, PLAN, HEDEFLER, GAMES, MOTIFS, motif, MUZE } from "./content.js";
import { ATOLYE, ATOLYE_FN } from "./atolye.js";
import { LABS, LAB_FN, PRESETS, drawAvatar } from "./labs.js";
import { YEAR_WEEKS } from "./weeks.js";
import { proje, PRJ_INFO } from "./proje.js";
import { rutbe } from "./carsi.js";
import { dukkan } from "./dukkan.js";
import { kafe } from "./kafe.js";
import { kitap } from "./kitap.js";
import { mangala } from "./mangala.js";
import { karagoz } from "./karagoz.js";
import { oyunyap } from "./oyunyap.js";
import { ajans } from "./ajans.js";
import { sinema } from "./sinema.js";
import { renkgoz } from "./renkgoz.js";
import { muze } from "./muze.js";
import { telif } from "./telif.js";
import { matrakci } from "./matrakci.js";
import { carsiSayfa, unvan, cerceve, akce as akceNow, LONCALAR } from "./ekonomi.js";
Object.assign(GAME_FN, { dukkan, kafe, kitap, mangala, karagoz, oyunyap, ajans, sinema, renkgoz, muze, telif, matrakci });
import { ART } from "./lessonart.js";
let curStop = null;
const stopScene = () => { if (curStop) { try { curStop(); } catch {} curStop = null; } };
import { GAME_FN, PIX_COLS } from "./games.js";
import { garden, paint, BAND_STYLES, confetti } from "./art.js";

/* ================================================================ yardımcılar */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $("#app");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toast = (m) => { const t = document.createElement("div"); t.className = "toast"; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), Math.max(2600, m.length * 55)); };
window.toast = toast;
window.confetti = (...a) => confetti(...a);
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
let TOKEN = store.get("dsa-token");
async function api(path, data) {
  const opt = { headers: { "content-type": "application/json" } };
  if (TOKEN) opt.headers.authorization = "Bearer " + TOKEN;
  if (data !== undefined) { opt.method = "POST"; opt.body = JSON.stringify(data); }
  let r;
  try { r = await fetch(path, opt); } catch { throw new Error("İnternet bağlantısı yok gibi görünüyor. Biraz sonra tekrar dene."); }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== "/api/login") { TOKEN = null; store.set("dsa-token", null); location.hash = "#giris"; route(); }
  if (!r.ok) throw new Error(j.error || "Bir sorun oldu.");
  return j;
}
const event = (type, detail = "", weekId = null) => api("/api/event", { type, detail, weekId }).catch(() => {});
const md = (s) => esc(s).split(/\n{2,}/).map((p) => {
  const f = (x) => x.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  if (/^- /m.test(p)) return "<ul>" + p.split("\n").map((l) => `<li>${f(l.replace(/^- /, ""))}</li>`).join("") + "</ul>";
  return `<p>${f(p).replace(/\n/g, "<br>")}</p>`;
}).join("");
const LEVELS = ["Yeni Tasarımcı", "Çırak", "Kalfa", "Usta", "İmzalı Usta"];
const LOGO = `<svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="lg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#ff3d8b"/><stop offset="1" stop-color="#33e1ff"/></linearGradient></defs><rect width="40" height="40" rx="10" fill="url(#lg)"/><path d="M20 6l6 10-6 6-6-6zM20 34l6-10-6-6-6 6zM6 20l10-6 6 6-6 6zM34 20l-10-6-6 6 6 6z" fill="#fff"/><circle cx="20" cy="20" r="3" fill="#1b1536"/></svg>`;

let H = null; // ana sayfa verisi
let stopBg = garden($("#bg"));

/* ================================================================ yönlendirme */
async function route() {
  closeAsk(); stopScene();
  // sayfa değişince o sayfaya ait açık pencereleri kapat (ders saati pencereleri id'li, onlar kalır)
  document.querySelectorAll(".modal-bg:not([id]), .g3-bg").forEach((m) => m.remove());
  const h = location.hash.slice(1);
  if (!TOKEN) return renderLogin();
  try {
    if (h.startsWith("hafta-")) return await renderWeek(+h.slice(6));
    if (h.startsWith("oyun-")) return await renderGame(h.slice(5));
    if (h.startsWith("atolye-")) return await renderAtolye(h.slice(7));
    if (h.startsWith("lab-")) return await renderLab(h.slice(4));
    if (h === "karakterim") return await renderOnboard(true);
    if (h === "proje") return await renderProje();
    if (h === "carsi") return await renderCarsi();
    return await renderHome();
  } catch (e) { app.innerHTML = `<div class="wrap" style="padding:20vh 16px;color:#fff"><h2>Bir sorun oldu</h2><p>${esc(e.message)}</p><button class="btn" onclick="location.reload()">Yeniden dene</button></div>`; }
}
addEventListener("hashchange", route);
const go = (h) => { if (location.hash === h) route(); else location.hash = h; };

/* ================================================================ giriş / kayıt */
async function renderLogin() {
  $("#askBtn").classList.add("hide");
  app.innerHTML = `<main class="login">
    <div><h1>Dijital Sanatlar Atölyesi</h1>
      <p class="lead">Kilim motiflerinden piksel sanatına, ebrudan animasyona… Burada oynayarak öğreniyor, kendi eserlerini üretiyorsun.</p>
      <p style="color:#cfc8f5">Arka planda gördüğün ışıklı bahçe de bir dijital sanat eseri: bilgisayar onu her an yeniden çiziyor.</p></div>
    <div class="card">
      <div class="tabs" role="tablist"><button class="on" data-tab="in">Giriş yap</button><button data-tab="up">İlk kez geldim</button></div>
      <div id="tabIn">
        <label for="lCls">Şuben</label><select id="lCls"><option value="">Seç</option></select>
        <label for="lName">Adın</label><select id="lName" disabled><option>Önce şubeni seç</option></select>
        <label for="lPin">PIN</label><input id="lPin" type="password" inputmode="numeric" maxlength="5" autocomplete="off">
        <p class="err" id="lErr"></p><button class="btn" id="lGo" style="width:100%">Atölyeye gir</button>
      </div>
      <div id="tabUp" class="hide">
        <label for="rCls">Şuben</label><select id="rCls"><option value="">Seç</option></select>
        <label for="rName">Adın ve soyadın</label><input id="rName" autocomplete="off" placeholder="Örnek: Ayşe Yılmaz">
        <label for="rPin">Kendine bir PIN seç (3-5 rakam)</label><input id="rPin" type="password" inputmode="numeric" maxlength="5" autocomplete="off">
        <label for="rPin2">PIN'i tekrar yaz</label><input id="rPin2" type="password" inputmode="numeric" maxlength="5" autocomplete="off">
        <div class="box small" style="margin-top:10px"><b>PIN'ini unutma!</b> Her girişte bu PIN'i yazacaksın. Kolay hatırlamak için istersen <b>okul numaranı</b> PIN yapabilirsin. Unutursan öğretmenin sıfırlar.</div>
        <p class="err" id="rErr"></p><button class="btn" id="rGo" style="width:100%">Kaydımı oluştur</button>
      </div>
    </div></main>`;
  const { classes } = await api("/api/classes");
  for (const s of ["#lCls", "#rCls"]) $(s).insertAdjacentHTML("beforeend", classes.map((c) => `<option>${c}</option>`).join(""));
  $$("[data-tab]").forEach((b) => b.onclick = () => { $$("[data-tab]").forEach((x) => x.classList.toggle("on", x === b)); $("#tabIn").classList.toggle("hide", b.dataset.tab !== "in"); $("#tabUp").classList.toggle("hide", b.dataset.tab !== "up"); });
  $("#lCls").onchange = async () => {
    const sel = $("#lName"); sel.disabled = true; sel.innerHTML = "<option>Yükleniyor…</option>";
    const { students } = await api("/api/names?cls=" + encodeURIComponent($("#lCls").value));
    sel.innerHTML = students.length ? `<option value="">Adını seç</option>` + students.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join("") : `<option value="">Bu şubede kayıt yok. "İlk kez geldim"e tıkla.</option>`;
    sel.disabled = !students.length;
  };
  const doLogin = async () => {
    $("#lErr").textContent = "";
    try { const r = await api("/api/login", { studentId: +$("#lName").value, pin: $("#lPin").value }); TOKEN = r.token; store.set("dsa-token", TOKEN); go("#ana"); }
    catch (e) { $("#lErr").textContent = e.message; }
  };
  $("#lGo").onclick = doLogin; $("#lPin").onkeydown = (e) => { if (e.key === "Enter") doLogin(); };
  $("#rGo").onclick = async () => {
    $("#rErr").textContent = "";
    if ($("#rPin").value !== $("#rPin2").value) { $("#rErr").textContent = "İki PIN aynı değil."; return; }
    try { const r = await api("/api/register", { cls: $("#rCls").value, name: $("#rName").value, pin: $("#rPin").value }); TOKEN = r.token; store.set("dsa-token", TOKEN); go("#ana"); }
    catch (e) { $("#rErr").textContent = e.message; }
  };
}

/* ================================================================ ortak üst çubuk */
function levelOf(subs) { const n = subs.filter((s) => s.status !== "draft").length; return n >= 16 ? 4 : n >= 10 ? 3 : n >= 5 ? 2 : n >= 2 ? 1 : 0; }
const ME0 = () => H?.prog.find((p) => p.week_id === 0)?.data || {};
// Çarşı oyunu (atölye siparişleri) verisi: akçe ve tamamlanan siparişler
Object.defineProperty(window, "DSA_ME", { get: () => H?.me, configurable: true });
// Kitaplar ayrı bir ilerleme kaydında (week_id 901) durur
window.DSA_KITAP = {
  get: () => H?.prog.find((p) => p.week_id === 901)?.data?.kitaplar || [],
  set: (list) => { let r = H?.prog.find((p) => p.week_id === 901); if (!r && H) { r = { week_id: 901, data: {} }; H.prog.push(r); } if (r) r.data.kitaplar = list; api("/api/progress", { weekId: 901, data: { kitaplar: list } }).catch((e) => toast(e.message)); },
};
window.DSA_FILM = {
  get: () => H?.prog.find((p) => p.week_id === 902)?.data?.filmler || [],
  set: (list) => { let r = H?.prog.find((p) => p.week_id === 902); if (!r && H) { r = { week_id: 902, data: {} }; H.prog.push(r); } if (r) r.data.filmler = list; api("/api/progress", { weekId: 902, data: { filmler: list } }).catch((e) => toast(e.message)); },
};
window.DSA_ESER = { kaydet: async (cv, meta) => { await saveWork(cv, meta); H = await api("/api/home"); }, liste: () => myWorks() };
window.DSA_3D = () => import("./hub3d.js?v=18");
window.DSA_WEBGL = (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } })();
// 3D içerikler: WebGL var ve öğrenci "Basit görünüm" seçmediyse
window.DSA_3DOK = () => window.DSA_WEBGL && store.get("dsa-gorunum") !== "kutu";
addEventListener("dsa3d-yavas", () => { if (store.get("dsa-gorunum") === "kutu" || store.get("dsa-3d-zorla")) return; store.set("dsa-gorunum", "kutu"); toast("Bu bilgisayarda 3D çok yavaş çalışıyor, basit görünüme geçtim. İstersen ana menüdeki '3D Sanat Çarşısı görünümüne geç' düğmesiyle geri açabilirsin."); setTimeout(route, 300); });
window.DSA_TOP = () => { const t = document.querySelector("header.top"); if (t) { t.outerHTML = topbar(!!document.querySelector("header.top .nav")); bindTop(); } };
window.DSA_GAME = {
  get: () => ME0(),
  set: (patch) => { let g0 = H?.prog.find((p) => p.week_id === 0); if (!g0 && H) { g0 = { week_id: 0, data: {} }; H.prog.push(g0); } if (g0) Object.assign(g0.data, patch); api("/api/progress", { weekId: 0, data: patch }).catch(() => {}); },
};
const roleOf = () => ROLES.find((r) => r.k === ME0().role) || ROLES[0];
function topbar(home = false) {
  const lv = H ? levelOf(H.subs) : 0;
  return `<header class="top"><div class="wrap">
    <a class="logo" href="#ana">${LOGO}<span>Dijital Sanatlar Atölyesi</span></a>
    <nav class="nav">${[["ana", "🏠", "Ana menü"], ["haftalar", "📅", "Haftalar"], ["atolyeler", "🎨", "Atölyeler"], ["lablar", "🧪", "Lab'lar"], ["oyunlar", "🎮", "Oyunlar"], ["carsi", "🛒", "Çarşı"], ["erken", "🚀", "Erken bitirdim"]].map(([h, i, t]) => { const cur = location.hash.slice(1) || "ana"; const on = cur === h || (h === "haftalar" && cur.startsWith("hafta-")) || (h === "atolyeler" && cur.startsWith("atolye-")) || (h === "lablar" && cur.startsWith("lab-")) || (h === "oyunlar" && cur.startsWith("oyun-")) || (h === "erken" && cur === "proje"); return `<a href="#${h}" class="${on ? "on" : ""} ${h === "erken" ? "nav-erken" : ""}"><span>${i}</span>${t}</a>`; }).join("")}</nav>
    <div class="me"><a href="#carsi" class="cuz-top" title="Çarşı Mağazası">🪙 <b data-cuzdan>${H ? akceNow() : 0}</b></a><canvas id="tAv" width="44" height="44" class="tav" aria-hidden="true" ${H && cerceve() ? `style="border:4px solid transparent;background:${cerceve()} border-box;border-radius:50%"` : ""}></canvas><span><b>${esc(H?.me?.name || "")}</b>${H && ME0().lonca ? ` ${LONCALAR.find((l) => l.key === ME0().lonca)?.ikon || ""}` : ""}<br><span class="small" style="opacity:.8">${H && unvan() ? esc(unvan()) : esc(roleOf().ad)}</span></span><span class="lvl" title="Seviyen">${LEVELS[lv]}</span><button class="btn3" id="out">Çıkış</button></div>
  </div></header>`;
}
function bindTop() {
  const hd = document.querySelector("header.top"); if (hd) document.documentElement.style.setProperty("--hh", hd.offsetHeight + "px");
  $("#out").onclick = async () => { await api("/api/logout", {}).catch(() => {}); TOKEN = null; store.set("dsa-token", null); location.hash = "#giris"; route(); };
  $("#askBtn").classList.remove("hide");
  const av = $("#tAv"); if (av && ME0().avatar) drawAvatar(av, ME0().avatar);
  startClock();
}
/* ================================================================ ders saati: 14.20-15.00 · teneffüs · 15.10-15.50 */
const SLOTS = [{ ad: "1. ders", s: 14 * 60 + 20, e: 15 * 60 }, { ad: "Teneffüs", s: 15 * 60, e: 15 * 60 + 10, brk: true }, { ad: "2. ders", s: 15 * 60 + 10, e: 15 * 60 + 50 }];
function classPhase(d = new Date()) {
  const m = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; const k = SLOTS.findIndex((x) => m >= x.s && m < x.e); if (k < 0) return null;
  const sl = SLOTS[k], left = sl.e - m; const total = k === 0 ? left + 40 : k === 1 ? 40 : left;
  return { ...sl, k, left, total, last: k === 2 };
}
const today = () => new Date().toISOString().slice(0, 10);
const POOL = () => { const out = []; Object.values(LESSONS).forEach((L) => L.forEach((x) => x.check && out.push(x.check))); Object.values(QUIZ).forEach((L) => L.forEach((q) => out.push([q[0], q[1], q[2], q[3] || ""]))); return out.concat(EXTRA_Q); };
const EXTRA_Q = [
  ["Renk çemberinde karşı karşıya duran renklere ne denir?", ["Tamamlayıcı renkler", "Benzer renkler", "Soğuk renkler"], 0, "Tamamlayıcı renkler yan yana gelince birbirini parlatır."],
  ["Afişte en büyük yazı genellikle hangisi olmalı?", ["Slogan / başlık", "Tarih", "Okulun adresi"], 0, "Göz önce en büyük yazıyı okur."],
  ["Piksel nedir?", ["Ekrandaki en küçük renkli kare", "Bir fırça türü", "Bir müzik aleti"], 0, "Bütün dijital resimler piksellerden oluşur."],
  ["Animasyonda saniyede gösterilen resimlere ne denir?", ["Kare", "Katman", "Filtre"], 0, "Kare sayısı arttıkça hareket daha akıcı görünür."],
  ["Seurat resimlerini neyle yapardı?", ["Küçük noktalarla", "Kalın siyah çizgilerle", "Kumaş parçalarıyla"], 0, "Bu tekniğe noktacılık denir."],
  ["Mondrian hangi renkleri kullanırdı?", ["Kırmızı, sarı, mavi, siyah ve beyaz", "Sadece yeşil tonları", "Gökkuşağının bütün renkleri"], 0, "Ana renkler ve kalın siyah çizgiler."],
  ["Op Art eserleri gözümüze nasıl görünür?", ["Hareket ediyormuş gibi", "Bulanık ve silik", "Sesli"], 0, "Op Art, gözü yanıltan desenlerle hareket etkisi yaratır."],
  ["İnternetten bulduğun bir resmi kullanmadan önce ne yapmalısın?", ["Kullanım iznine bakıp kaynağını yazmalıyım", "Rengini değiştirip kendi resmim gibi kullanmalıyım", "Hiçbir şey, internetteki her şey serbesttir"], 0, "Her görselin bir sahibi vardır."],
  ["Üçler kuralında ana nesneyi nereye koyarız?", ["Çizgilerin kesiştiği noktalara", "Tam köşeye", "Fotoğrafın dışına"], 0, "Kesişim noktaları fotoğrafı daha canlı yapar."],
  ["Storyboard ne işe yarar?", ["Filmi çekmeden önce kare kare planlamaya", "Renkleri karıştırmaya", "Bilgisayarı kapatmaya"], 0, "Animasyon ve filmler önce storyboard'la planlanır."],
  ["Bir logonun en önemli özelliği nedir?", ["Sade ve akılda kalıcı olması", "Çok sayıda küçük yazı içermesi", "Her gün değişmesi"], 0, "İyi logo bir bakışta tanınır."],
  ["Kontrast neden önemlidir?", ["Yazının kolay okunması için", "Dosyanın küçük olması için", "Bilgisayarın hızlanması için"], 0, "Açık zemine koyu yazı, koyu zemine açık yazı."],
];
let clockOn = false, popOpen = false;
function startClock() {
  if (clockOn) return; clockOn = true;
  const run = () => {
    const P2 = classPhase();
    $$("[data-clk]").forEach((c) => { c.innerHTML = !P2 ? "🕑 Ders 14.20'de başlar" : `🕑 <b>${P2.ad}</b> · ${Math.floor(P2.left)}:${String(Math.floor((P2.left % 1) * 60)).padStart(2, "0")} kaldı`; c.classList.toggle("warn", !!P2 && !P2.brk && P2.left <= 5); });
    if (!TOKEN || !H || location.hash === "#karakterim") return;
    if (!P2) return;
    const d = today();
    // son 4 dakika: kapanış ekranı
    if (!P2.brk && P2.left <= 4) { if (!$("#closing")) closing(P2); return; } else $("#closing")?.remove();
    // 2. dersin son 10 dakikası: çıkış kartı
    if (P2.last && P2.left <= 10 && !store.get("dsa-exit-" + d) && !$("#exitcard") && !popOpen) return exitCard();
    // sürpriz soru: her dersin 12. ve 25. dakikası civarında bir kez
    if (!P2.brk && !popOpen && !$("#exitcard")) { const into = 40 - P2.left; for (const at of [12, 25]) { const k = `dsa-pq-${d}-${P2.k}-${at}`; if (into >= at && into < at + 3 && !store.get(k)) { store.set(k, "1"); popQuiz(); break; } } }
  };
  run(); setInterval(run, 1000);
}
function closing(P2) {
  const d = document.createElement("div"); d.id = "closing"; d.className = "modal-bg";
  d.innerHTML = P2.last ? `<div class="modal closing"><h2>⏰ Ders bitiyor!</h2><p class="lead">Bütün çalışmaların <b>otomatik kaydedildi</b>. Hiçbir şey kaybolmayacak. 👍</p><ol class="clist"><li>${store.get("dsa-exit-" + today()) ? "✅ Çıkış kartını doldurdun" : `📝 <a href="#" id="clEx">Çıkış kartını doldur</a>`}</li><li>🚪 Hesabından çık</li><li>🪑 Sandalyeni masanın altına it, masanı topla</li><li>💻 Bilgisayarı kapat</li></ol><button class="btn bigsave" id="clOut" style="width:100%">Hesabımdan çık 🚪</button></div>`
    : `<div class="modal closing"><h2>☕ Teneffüs geliyor!</h2><p class="lead">Çalışmaların <b>otomatik kaydedildi</b>. 15.10'da kaldığın yerden devam edeceğiz.</p><button class="btn" id="clOk" style="width:100%">Tamam</button></div>`;
  document.body.appendChild(d);
  $("#clOut") && ($("#clOut").onclick = async () => { await api("/api/logout", {}).catch(() => {}); TOKEN = null; store.set("dsa-token", null); d.remove(); location.hash = "#giris"; route(); });
  $("#clOk") && ($("#clOk").onclick = () => { d.remove(); d.id = "x"; const k = document.createElement("i"); k.id = "closing"; k.hidden = true; document.body.appendChild(k); });
  $("#clEx") && ($("#clEx").onclick = (e) => { e.preventDefault(); d.remove(); exitCard(true); });
}
function exitCard(force = false) {
  const d = document.createElement("div"); d.id = "exitcard"; d.className = "modal-bg";
  d.innerHTML = `<div class="modal"><h2>📝 Çıkış kartı</h2><p>Dersten çıkmadan önce 1 dakikanı ayır. Cevapların sadece öğretmenine gider.</p>
    <label>Bugün kendini nasıl hissettin?</label><div class="emo-row">${["😄", "🙂", "😐", "😕", "😣"].map((e) => `<button data-em="${e}">${e}</button>`).join("")}</div>
    <label>1. Bugün ne öğrendim ya da yaptım?</label><input id="ex1" maxlength="200" placeholder="Bir cümle yaz">
    <label>2. En çok neyi sevdim?</label><input id="ex2" maxlength="200">
    <label>3. Aklımda kalan bir soru (varsa)</label><input id="ex3" maxlength="200">
    <div class="row" style="justify-content:space-between;margin-top:12px"><button class="btn2" id="exL">Sonra</button><button class="btn bigsave" id="exOk">Gönder ✅</button></div></div>`;
  document.body.appendChild(d); let em = "";
  $$("[data-em]", d).forEach((b) => b.onclick = () => { em = b.dataset.em; $$("[data-em]", d).forEach((x) => x.classList.toggle("on", x === b)); });
  $("#exL", d).onclick = () => d.remove();
  $("#exOk", d).onclick = async () => {
    const a = $("#ex1", d).value.trim(); if (!em || a.length < 3) return toast("Bir yüz seç ve ilk soruyu yaz.");
    try { await api("/api/submission", { weekId: 0, blockId: "cikis-" + today(), data: { his: em, ogrendim: a, sevdim: $("#ex2", d).value, soru: $("#ex3", d).value }, submit: true }); store.set("dsa-exit-" + today(), "1"); d.remove(); confetti(); toast("Teşekkürler! Çıkış kartın öğretmenine gitti."); }
    catch (e) { toast(e.message); }
  };
}
function popQuiz() {
  const pool = POOL(); const q = pool[Math.floor(Math.random() * pool.length)]; if (!q) return; popOpen = true;
  const d = document.createElement("div"); d.className = "modal-bg"; d.id = "popq";
  d.innerHTML = `<div class="modal pop"><span class="pill" style="background:var(--gold)">⚡ Sürpriz soru!</span><h2 style="margin-top:10px">${esc(q[0])}</h2><div class="lopts">${q[1].map((o, j) => `<button class="opt" data-pq="${j}">${esc(o)}</button>`).join("")}</div><p class="lfb" id="pqf"></p><button class="btn" id="pqx" style="width:100%;margin-top:8px">Derse dön</button></div>`;
  document.body.appendChild(d); let tries = 0;
  $$("[data-pq]", d).forEach((b) => b.onclick = () => {
    if ($(".opt.ok", d)) return; tries++; const j = +b.dataset.pq;
    if (j === q[2]) { b.classList.add("ok"); $("#pqf", d).textContent = "✓ Doğru! " + (q[3] || ""); if (tries === 1) confetti(); event("popquiz", `ok:${tries}:${q[0].slice(0, 60)}`); const g0 = H?.prog.find((p) => p.week_id === 0); const n = ((g0?.data?.popq) || 0) + (tries === 1 ? 1 : 0); if (g0) g0.data.popq = n; api("/api/progress", { weekId: 0, data: { popq: n } }).catch(() => {}); }
    else { b.classList.add("bad"); b.disabled = true; $("#pqf", d).textContent = "Bir daha dene!"; event("popquiz", `yanlis:${q[0].slice(0, 60)}`); }
  });
  $("#pqx", d).onclick = () => { d.remove(); popOpen = false; };
}
/* ================================================================ roller ve rozetler */
const ROLES = [
  { k: "illustrator", ad: "Dijital İllüstratör", ikon: "🖌️", acik: "Hikâyeleri resimle anlatır, karakterler çizer." },
  { k: "grafik", ad: "Grafik Tasarımcı", ikon: "🔤", acik: "Afiş, logo, kapak: mesajı yazı ve şekille güçlendirir." },
  { k: "animator", ad: "Animasyon Sanatçısı", ikon: "🎬", acik: "Resimlere hareket ve hayat verir." },
  { k: "piksel", ad: "Piksel Ustası", ikon: "👾", acik: "Kare kare çizer, oyun dünyaları kurar." },
  { k: "gelenek", ad: "Geleneksel Sanatlar Ustası", ikon: "🏺", acik: "Ebru, çini, kilim ve tezhibi dijitalde yaşatır." },
  { k: "oyun", ad: "Oyun Tasarımcısı", ikon: "🎲", acik: "Kurallar, karakterler ve adil oyunlar tasarlar." },
];
const BADGES = [
  ["ilk", "🌟", "İlk Eser", "İlk eserini teslim et", (m, d) => d.works >= 1],
  ["karakter", "🦸", "Karakter Yaratıcı", "Karakterini oluştur", (m) => !!m.avatar],
  ["tasarim", "🎨", "Tasarım Stüdyosu", "Tasarım Stüdyosu'nda 3 eser yap", (m) => (m.atolye?.tasarim || 0) >= 3],
  ["renk", "🌈", "Renk Büyücüsü", "Renk Lab'da bir palet kaydet", (m) => !!m.atolye?.renk],
  ["piksel", "👾", "Piksel Ressamı", "Piksel Lab'da bir eser kaydet ya da Piksel oyununu bitir", (m) => !!m.atolye?.piksel || !!m.games?.piksel],
  ["animasyon", "🎬", "Hareket Ustası", "Animasyon Lab'da bir animasyon kaydet", (m) => !!m.atolye?.animasyon],
  ["storyboard", "🗂️", "Hikâye Planlayıcı", "Storyboard Lab'da 6 kare planla", (m) => !!m.atolye?.storyboard],
  ["foto", "📷", "Göz Ustası", "Fotoğraf Lab'da bir fotoğraf düzenle", (m) => !!m.atolye?.foto],
  ["kinetik", "🔤", "Kelime Dansçısı", "Kinetik Yazı Lab'da bir eser kaydet", (m) => !!m.atolye?.kinetik],
  ["senlik", "🔬", "Genç Bilim İnsanı", "Bilim Şenliği posterini teslim et", (m) => !!m.atolye?.senlik],
  ["usta", "🖼️", "Sanatçı Gibi", "Sanatçı Gibi lab'ında bir eser kaydet", (m) => !!m.atolye?.usta],
  ["oyunkart", "🎲", "Oyun Tasarımcısı", "Kendi oyununu tasarla (Maarifin Kalbinde Oyun)", (m) => !!m.atolye?.oyunkart],
  ["ebru", "💧", "Ebruzen", "Ebru Teknesi'nde bir eser kaydet", (m) => !!m.atolye?.ebru],
  ["cini", "🏺", "Çinici", "Çini Atölyesi'nde bir karo kaydet", (m) => !!m.atolye?.cini],
  ["kilim", "🧶", "Dokumacı", "Kilim Tezgâhı'nda bir kilim kaydet", (m) => !!m.atolye?.kilim],
  ["tezhip", "✨", "Müzehhip", "Tezhip Masası'nda bir şemse kaydet", (m) => !!m.atolye?.tezhip],
  ["dort", "👑", "Dört Sanatın Ustası", "Ebru, çini, kilim ve tezhibin hepsini yap", (m) => ["ebru", "cini", "kilim", "tezhip"].every((k) => m.atolye?.[k])],
  ["oyuncu", "🕹️", "Oyun Kâşifi", "3 farklı oyunu bitir", (m) => Object.keys(m.games || {}).length >= 3],
  ["meydan", "🎯", "Meydan Okuyucu", "3 meydan okuma kartını tamamla", (m) => (m.meydan || 0) >= 3],
  ["meydan10", "🔥", "Durdurulamaz", "10 meydan okuma kartını tamamla", (m) => (m.meydan || 0) >= 10],
  ["proje1", "🧭", "Konu Avcısı", "TÜBİTAK Proje Lab'da konunu seç (2 adım)", (m) => (m.proje_adim || 0) >= 2],
  ["proje", "🧪", "Genç Araştırmacı", "TÜBİTAK Proje Lab'ın 8 adımını bitir", (m) => (m.proje_adim || 0) >= 8],
  ["akce", "🪙", "Ahi Esnafı", "Çarşı siparişlerinden 100 akçe kazan", (m) => (m.akce || 0) >= 100],
  ["icazet", "📜", "İcazetli Usta", "Bir atölyede 4 siparişi tamamlayıp Usta ol", (m) => Object.values(m.usta || {}).some((a) => a.length >= 4)],
  ["mangala", "🎲", "Mangala Ustası", "Mangala'da bilgisayarı 3 kez yen", (m) => (m.games?.mangala?.kazan || 0) >= 3],
  ["yazar", "✒️", "Genç Yazar", "Bir kitap yazıp yayınla", () => (window.DSA_KITAP?.get() || []).some((k) => k.yayinda)],
  ["dukkan", "🏪", "Çarşının Gözdesi", "Sanat Dükkânı'nda 5. güne ulaş", (m) => (m.games?.dukkan?.gun || 1) >= 5],
  ["kahve", "☕", "Kahve Ustası", "Torunka Kafe'de 3 vardiya çalış", (m) => (m.games?.kafe?.vardiya || 0) >= 3],
  ["lonca", "🏛️", "Lonca Üyesi", "Bir loncaya katıl", (m) => !!m.lonca],
  ["bilgi", "💡", "Bilge", "10 bilgi sorusunu doğru bil", (m) => (m.bilgi || 0) >= 10],
  ["karagoz", "🎭", "Hayalî", "Karagöz perdesinde 2 oyun sahnele", (m) => (m.games?.karagoz?.oyunlar || 0) >= 2],
  ["oyunyap", "🕹️", "Oyun Tasarımcısı", "Kendi karakterinle 3 bölüm bitir", (m) => (m.games?.oyunyap?.bitti || []).length >= 3],
  ["ajans", "💡", "Reklamcı", "Reklam Ajansı'nda 3 müşteriyi 3 yıldızla memnun et", (m) => (m.games?.ajans?.biten || []).length >= 3],
  ["sinema", "🎬", "Yönetmen", "Bir animasyon filmini sinemada göster", (m) => (m.games?.sinema?.gosterim || 0) >= 1],
  ["renkgoz", "👓", "Erişilebilirlik Kahramanı", "Renk Gözlüğü'nde 4 tasarımı düzelt", (m) => (m.games?.renkgoz?.biten || []).length >= 4],
  ["muze", "🏛️", "Küratör", "Kendi sergini aç", (m) => (m.games?.muze?.acilis || 0) >= 1],
  ["telif", "⚖️", "Adil Hâkim", "Telif Mahkemesi'nde 8 davayı doğru karara bağla", (m) => (m.games?.telif?.dogru || []).length >= 8],
  ["matrakci", "🗺️", "Matrakçı", "Matrakçı'da 3 harita görevini tamamla", (m) => (m.games?.matrakci?.biten || []).length >= 3],
  ["pq", "⚡", "Hızlı Düşünür", "3 sürpriz soruyu ilk denemede bil", (m) => (m.popq || 0) >= 3],
  ["bilgi", "💡", "Bilgi Kâşifi", "5 \"Biliyor muydun?\" bilgisini oku", (m) => (m.facts || 0) >= 5],
  ["onay", "✅", "Onaylı Sanatçı", "Öğretmeninden 3 onay al", (m, d) => d.approved >= 3],
  ["usta", "🏅", "Usta", "10 eser teslim et", (m, d) => d.works >= 10],
];
function badgeState() { const m = ME0(); const d = { works: (H?.subs || []).filter((s) => s.status !== "draft").length, approved: (H?.subs || []).filter((s) => s.status === "approved").length }; return BADGES.map(([k, ic, ad, nasil, f]) => ({ k, ic, ad, nasil, on: !!f(m, d) })); }

/* ================================================================ rozetler (oyunlardan) */
function badges() { return badgeState().filter((b) => b.on).map((b) => b.ad); }
function badgesOld(prog) {
  const g = prog.find((p) => p.week_id === 0)?.data?.games || {};
  const b = [];
  if (g.simetri) b.push("Simetri Ustası");
  if (g.motif && g.motif.err <= 2) b.push("Motif Avcısı");
  if (g.ebru && g.ebru.colors >= 4) b.push("Su Ressamı");
  if (g.afis && g.afis.correct >= 3) b.push("Afiş Dedektifi");
  if (g.piksel) b.push("Piksel Ressamı");
  if ((prog.find((p) => p.week_id === 0)?.data?.facts || 0) >= 5) b.push("Bilgi Kâşifi");
  const at = prog.find((p) => p.week_id === 0)?.data?.atolye || {};
  if (at.ebru) b.push("Ebruzen"); if (at.cini) b.push("Çinici"); if (at.kilim) b.push("Dokumacı"); if (at.tezhip) b.push("Müzehhip");
  if (["ebru", "cini", "kilim", "tezhip"].every((k) => at[k])) b.push("Dört Sanatın Ustası");
  return b;
}
async function saveGame(key, result, weekId, blockId) {
  const g0 = H?.prog.find((p) => p.week_id === 0)?.data?.games || {};
  g0[key] = { ...result, at: Date.now() };
  await api("/api/progress", { weekId: 0, data: { games: g0 } }).catch(() => {});
  if (weekId) await api("/api/progress", { weekId, data: { ["game_" + blockId]: { ...result, at: Date.now() } } }).catch(() => {});
  event("game", JSON.stringify({ key, ...result, pix: undefined }), weekId || null);
  confetti();
}

// Atölye eserini kaydet: görseli yükle, öğretmene teslim et, ilerlemeye işle
async function saveWork(canvas, meta, weekId, blockId, labBlock = false) {
  let q = 0.9, data = canvas.toDataURL("image/jpeg", q).split(",")[1];
  while (data.length > 1_300_000 && q > 0.4) { q -= 0.12; data = canvas.toDataURL("image/jpeg", q).split(",")[1]; }
  const up = await api("/api/upload", { mime: "image/jpeg", data, name: meta.atolye + ".jpg" });
  const bid = "atolye-" + meta.atolye + "-" + Date.now().toString(36);
  const nm = ATOLYE.find((a) => a.key === meta.atolye)?.ad || LABS.find((a) => a.key === meta.atolye)?.ad || meta.atolye;
  await api("/api/submission", { weekId: weekId && labBlock ? weekId : 0, blockId: weekId && labBlock ? blockId : bid, data: { eser: up.ref, ad: meta.ad, not: meta.not, atolye: nm, kontrol: (meta.kontrol || []).join(" · "), ...(meta.meydan ? { meydan: meta.meydan } : {}) }, submit: true });
  const g0 = H?.prog.find((p) => p.week_id === 0); const at = { ...(g0?.data?.atolye || {}) }; at[meta.atolye] = (at[meta.atolye] || 0) + 1;
  const md = (g0?.data?.meydan || 0) + (meta.meydan ? 1 : 0);
  if (g0) { g0.data.atolye = at; g0.data.meydan = md; } else H?.prog.push({ week_id: 0, data: { atolye: at, meydan: md } });
  await api("/api/progress", { weekId: 0, data: { atolye: at, ...(meta.meydan ? { meydan: md } : {}) } }).catch(() => {});
  if (weekId && !labBlock) await api("/api/progress", { weekId, data: { ["atolye_" + blockId]: up.ref } }).catch(() => {});
  event("atolye", meta.atolye, weekId || null);
  confetti(); toast("Eserin kaydedildi ve öğretmenine gönderildi. Harika iş!");
  return up.ref;
}
const myWorks = () => (H?.subs || []).filter((s) => /^atolye-/.test(s.block_id) && s.data?.eser);
const workGrid = (list) => `<div class="works">${list.map((s) => `<figure class="work"><img src="/img/${esc(s.data.eser)}" alt="${esc(s.data.ad || "")}" loading="lazy"><figcaption><b>${esc(s.data.ad || "")}</b><span class="small muted">${esc(s.data.atolye || "")}</span>${statusPill(s.status)}${s.feedback ? `<div class="fb"><b>Öğretmenin notu:</b> ${esc(s.feedback)}</div>` : ""}</figcaption></figure>`).join("")}</div>`;
const museumFig = (m) => `<figure class="mfig"><a href="${m.url}" target="_blank" rel="noopener"><img src="${m.src}" alt="${esc(m.t)}" loading="lazy" referrerpolicy="no-referrer"></a><figcaption><b>${esc(m.t)}</b><span>${esc(m.d)}</span><span class="cr">The Metropolitan Museum of Art, açık erişim (kamu malı)</span></figcaption></figure>`;

/* ================================================================ ana sayfa */
async function renderHome() {
  H = await api("/api/home");
  const subMap = {}; H.subs.forEach((s) => subMap[s.week_id + ":" + s.block_id] = s);
  const pct = (w) => H.prog.find((p) => p.week_id === w.id)?.data?.pct || 0;
  const next = H.weeks.find((w) => pct(w) < 100) || H.weeks[H.weeks.length - 1];
  const bd = badges(H.prog);
  const lv = levelOf(H.subs);
  const MINS = { text: 2, lessons: 10, quiz: 4, game: 5, atolye: 12, lab: 20, task: 10, test: 10, video: 4, link: 2 };
  const tot = next ? next.mins || 0 : 0, remM = Math.round(tot * (1 - pct(next || {}) / 100));
  const SEC = {
    haftalar: ["📅", "Haftalar", "#5b8def"], atolyeler: ["🎨", "Sanat Atölyeleri", "#13b5a8"], lablar: ["🧪", "Lab'lar", "#a98bff"], oyunlar: ["🎮", "Oyun Köşesi", "#ff8a3d"],
    erken: ["🚀", "Erken bitirdim", "#ffc83d"], rozetler: ["🏅", "Rozetlerim", "#e5b42c"], eserler: ["🖼️", "Eserlerim ve teslimlerim", "#ff5fa2"], galeri: ["🏛️", "Galeri", "#d0605a"], ders: ["🗺️", "Ders haritası", "#7cd38a"],
  };
  const sec = location.hash.slice(1) === "tebrik" ? "eserler" : location.hash.slice(1) === "teslimler" || location.hash.slice(1) === "sorular" ? "eserler" : location.hash.slice(1);
  const P = {
    haftalar: `<section class="sec" id="haftalar"><h2>Haftalar</h2><p class="sub">Her hafta yeni içerik açılıyor. Bir karta tıkla ve başla.</p>
    <div class="yearbar"><b>Yıllık ilerlemem</b><div class="wbar"><i style="width:${Math.round(H.weeks.reduce((a, w) => a + pct(w), 0) / Math.max(1, H.weeks.length))}%"></i></div><span>${H.weeks.filter((w) => pct(w) >= 100).length} / ${H.weeks.length} hafta tamam · ${(H.subs || []).filter((s) => s.status !== "draft").length} eser teslim</span></div>
    <div class="grid">${H.weeks.map((w, i) => { const p = pct(w); return `<a class="week" href="#hafta-${w.id}" style="--c:${esc(w.color)};text-decoration:none"><div class="band"><canvas data-art="${BAND_STYLES[i % BAND_STYLES.length]}" data-seed="${w.id}"></canvas></div>
      <div class="in"><span class="small muted">${esc(w.date_label || "")}</span><strong>${esc(w.title)}</strong><span class="small">${esc(w.subtitle || "")}</span>
      <div class="bar" style="margin-top:auto"><i style="width:${p}%"></i></div><span class="small">${p >= 100 ? "Tamamlandı ✓" : p ? "%" + p + " tamam" : "Henüz başlamadın"}</span></div></a>`; }).join("")}</div></section>`,
    atolyeler: `<section class="sec" id="atolyeler"><h2>Sanat Atölyeleri</h2><p class="sub">Geleneksel sanatları bilgisayarda gerçekten yap: ebru teknesi, çini karosu, kilim tezgâhı, tezhip masası. <b>🛍️ Çarşı siparişleri:</b> Müşterilerin isteklerini yap, akçe kazan, Çıraklıktan Ustalığa yüksel!</p><div class="crs-cuzdan">🪙 <b>${ME0().akce || 0}</b> akçe · ${ATOLYE.map((a) => { const n = (ME0().usta?.[a.key] || []).length; const r = rutbe(n); return `${esc(a.ad.split(" ")[0])}: ${r[2]} ${r[1]} (${n}/6)`; }).join(" · ")}</div>
    <div class="grid">${ATOLYE.map((a) => `<a class="atcard" href="#atolye-${a.key}" style="--c:${a.renk};text-decoration:none"><canvas data-atp="${a.key}" width="360" height="200" aria-hidden="true"></canvas><div class="in"><strong>${esc(a.ad)}</strong><span>${esc(a.kisa)}</span><span class="small" style="opacity:.8">${esc(a.ipucu)}</span><span class="go">${(ME0().usta?.[a.key] || []).length ? `${rutbe((ME0().usta[a.key]).length)[2]} ${rutbe((ME0().usta[a.key]).length)[1]} · siparişlere devam →` : "🛍️ Sipariş al, atölyeye gir →"}</span></div></a>`).join("")}</div>
    </section>`,
    lablar: `<section class="sec" id="lablar"><h2>Lab'lar</h2><p class="sub">Ürünlerini burada, panelin içinde yap: afiş, kart, karakter, animasyon, piksel sanatı… Kaydettiğin her eser öğretmenine gider ve portfolyona eklenir.</p>
    <div class="grid labgrid">${LABS.map((a) => `<a class="labcard" href="#lab-${a.key}" style="--c:${a.renk};text-decoration:none"><span class="lic">${a.ikon}</span><strong>${esc(a.ad)}</strong><span>${esc(a.kisa)}</span><span class="go">Lab'a gir →</span></a>`).join("")}</div></section>`,
    oyunlar: `<section class="sec" id="oyunlar"><h2>🎮 Oyun Köşesi</h2><p class="sub">Yarış yok, puan tablosu yok. Oyna, akçe kazan, rozetini al! Oyun arasında bilgi soruları çıkar: doğru bilene +5 akçe.</p>
    <a class="erk-big" href="#carsi" style="background:linear-gradient(120deg,#e5b42c,#c8302e)"><span class="erk-ic">🛒</span><div><b>Çarşı: Loncalar ve Mağaza</b><span>🪙 ${akceNow()} akçen var. ${ME0().lonca ? `${LONCALAR.find((l) => l.key === ME0().lonca)?.ikon} ${LONCALAR.find((l) => l.key === ME0().lonca)?.ad} loncasındasın.` : "Henüz bir loncaya katılmadın!"} Unvan, çerçeve, süs ve oyun özellikleri al.</span></div><span class="btn">Çarşıya git →</span></a>
    <div class="grid">${GAMES.map((g) => `<a class="game" href="#oyun-${g.key}" style="--c:${g.renk};text-decoration:none">${g.yeni ? `<span class="g-yeni">YENİ</span>` : ""}<strong>${esc(g.ad)}</strong><span>${esc(g.acik)}</span><span style="margin-top:auto;font-weight:800">Oyna →</span></a>`).join("")}</div></section>`,
    erken: `<section class="sec erken" id="erken"><h2>⚡ Erken bitirenler alanı</h2><p class="sub">Haftanın işini bitirdin mi? Boş durma, buradan birini seç! Hepsi kendiliğinden kaydedilir.</p>
    <a class="erk-big" href="#proje"><span class="erk-ic">🧪</span><div><b>TÜBİTAK Proje Lab</b><span>Kendi araştırma sorunu bul, deneyini planla, raporunu yaz. 2204-B Ortaokul Araştırma Projeleri Yarışması'na adım adım hazırlan. Son başvuru: ${esc(PRJ_INFO.bit)}.</span><div class="wbar"><i style="width:${Math.round(((ME0().proje_adim || 0) / 8) * 100)}%"></i></div><span class="small">${ME0().proje_adim || 0} / 8 adım</span></div><span class="btn">${ME0().proje_adim ? "Devam et →" : "Başla →"}</span></a>
    <div class="erk-grid">
      <a href="#lab-${["tasarim", "piksel", "animasyon", "karakter", "kinetik", "usta"][Math.floor(Math.random() * 6)]}"><span>🎯</span><b>Meydan okuma kartı çek</b><small>Bir lab aç, üstteki "🎯 Meydan okuma" düğmesine bas. 3 kart = rozet!</small></a>
      <a href="#lab-usta"><span>🖼️</span><b>Sanatçı gibi üret</b><small>Escher, Warhol, Kandinsky, Mondrian, Seurat, Vera Molnár…</small></a>
      <a href="#lab-senlik"><span>🔬</span><b>Bilim Şenliği deneyi</b><small>Kâğıtla yapılan kolay deneyler ve A3 poster.</small></a>
      <a href="#oyunlar"><span>🎮</span><b>Oyun oyna</b><small>Motif avı, simetri, ebru ve daha fazlası.</small></a>
      <a href="#rozetler"><span>🏅</span><b>Rozet avı</b><small>Hangi rozetler eksik? Birini hedefle!</small></a>
      <a href="#atolyeler"><span>💧</span><b>Geleneksel sanat atölyesi</b><small>Ebru, çini, kilim, tezhip.</small></a>
    </div></section>`,
    rozetler: `<section class="sec" id="rozetler"><h2>Rozet vitrinim</h2><p class="sub">${badgeState().filter((b) => b.on).length} / ${BADGES.length} rozet. Kilitli rozetlerin altında nasıl kazanacağın yazıyor.</p>
    <div class="badges">${badgeState().map((b) => `<div class="bdg ${b.on ? "on" : ""}"><span class="bic">${b.on ? b.ic : "🔒"}</span><b>${esc(b.ad)}</b><span class="small">${esc(b.nasil)}</span></div>`).join("")}</div></section>`,
    eserler: `<section class="sec"><h2>🖼️ Eserlerim</h2>${myWorks().length ? workGrid(myWorks()) : `<p class="sub">Henüz eserin yok. <a href="#atolyeler">Sanat Atölyeleri</a>'nde ya da <a href="#lablar">Lab'larda</a> ilk eserini yap!</p>`}</section>
  ${H.subs.some((s) => !/^(atolye|cikis|proje)-/.test(s.block_id)) ? `<section class="sec" id="teslimler"><h2>Teslimlerim</h2><p class="sub">Öğretmeninin notları burada görünür.</p><div class="sublist">${H.subs.filter((s) => !/^(atolye|cikis|proje)-/.test(s.block_id)).map((s) => `<div class="sub-i"><div><b>${esc(s.title || "Hafta")}</b> · <span class="small muted">${esc(s.block_id)}</span></div>${statusPill(s.status)}${s.feedback ? `<div class="fb"><b>Öğretmenin notu:</b> ${esc(s.feedback)}</div>` : ""}</div>`).join("")}</div></section>` : ""}
  ${H.questions.length ? `<section class="sec" id="sorular"><h2>Sorularım</h2><div class="sublist">${H.questions.map((q) => `<div class="sub-i"><div><b>Soru:</b> ${esc(q.text)}</div>${q.answer ? `<div class="fb"><b>Öğretmenin cevabı:</b> ${esc(q.answer)}</div>` : `<span class="pill wait">Cevap bekleniyor</span>`}</div>`).join("")}</div></section>` : ""}
  ${H.wall.length ? `<section class="sec" id="tebrik"><h2>Tebrikler, harika işler çıkardınız!</h2><p class="sub">Bu yıl birlikte yaptıklarımız</p>
    <div class="wall">${H.wall.map((w) => `<div class="cheer"><div class="ribbon"></div><h3>${esc(w.title)}</h3><p>${esc(w.text || "")}</p>${w.asset ? `<img src="/img/${esc(w.asset)}" alt="${esc(w.title)}" loading="lazy">` : ""}</div>`).join("")}</div></section>` : ""}`,
    galeri: `<section class="sec" id="galeri"><h2>Dijital Sanat Galerisi</h2><p class="sub">Dijital sanatla neler yapılıyor? Türkiye'den ve dünyadan örnekler. Görseller, bu atölyenin bilgisayarının o türü andıran kendi çizimleridir.</p>
    <h3 style="color:#fff">Müzeden gerçek eserler</h3><p class="sub" style="margin-top:-6px">Atölyede öğrendiğin sanatların yüzlerce yıllık örnekleri. Bir resme tıklarsan müzenin sayfası açılır.</p>
    <div class="museum">${["tabak", "pano", "ebrualbum", "tugra", "heybe", "kandil", "ebrukaro", "saz"].map((k) => museumFig(MUZE[k])).join("")}</div>
    <h3 style="color:#fff;margin-top:26px">Dijital sanatçılar</h3>
    <div class="grid">${ARTISTS.map((a, i) => `<article class="artist"><canvas data-art="${a.art}" data-seed="${i + 3}" aria-hidden="true"></canvas><div class="in"><span class="pill" style="background:${a.renk}">${esc(a.alan)}</span><h3 style="margin-top:8px">${esc(a.ad)}</h3><p>${esc(a.metin)}</p><p><b>Eser:</b> ${esc(a.eser)}</p><div class="q">Düşün: ${esc(a.soru)}</div></div></article>`).join("")}</div></section>`,
    ders: `<section class="sec" id="ders"><h2>Dijital Sanatlar dersi</h2><p class="sub">Bu derste ne yapıyoruz, neden yapıyoruz? Yolculuk haritamız burada.</p>
    <div class="goals">${HEDEFLER.map((g, i) => `<div class="goal" style="--c:${["#ff3d8b", "#33e1ff", "#ffc83d", "#7cf29c", "#a98bff"][i]};animation-delay:${i * 0.12}s"><span class="gic">${["🏺", "🧑‍🎨", "🎭", "📣", "🌈"][i]}</span><span>${esc(g)}</span></div>`).join("")}</div>
    <p class="goal-note">Burada not kaygısı yok: deniyoruz, yanılıyoruz, yeniden yapıyoruz. Ürün kadar üretirken yaşadığın süreç de önemli.</p>
    ${PLAN.map((d, di) => `<div class="road"><h3>${esc(d.d)}</h3><div class="stations">${d.t.map((t, i) => { const st = di === 0 ? (i < 7 ? "done" : i === 7 ? "now" : "next") : "later"; return `<div class="station ${st}" style="--i:${i}"><span class="dot">${st === "done" ? "✓" : roadIcon(t)}</span><span class="stx">${esc(t)}</span>${st === "now" ? `<span class="here">Şimdi buradayız!</span>` : ""}</div>`; }).join("")}</div></div>`).join("")}
  </section>`,
  };
  const nAt = Object.values(ME0().usta || {}).reduce((a, x) => a + x.length, 0);
  const DURUM = { haftalar: `${H.weeks.filter((w) => pct(w) >= 100).length} / ${H.weeks.length} hafta tamam`, atolyeler: "Ebru · Çini · Kilim · Tezhip" + (nAt ? ` · ${nAt} sipariş` : ""), lablar: `${LABS.length} lab: afiş, piksel, animasyon…`, oyunlar: `${GAMES.length} oyun`, erken: "TÜBİTAK Proje Lab ve meydan okumalar", rozetler: `${badgeState().filter((b) => b.on).length} / ${BADGES.length} rozet`, eserler: `${myWorks().length} eser`, galeri: "Müze eserleri ve dijital sanatçılar", ders: "Bu derste ne yapıyoruz?" };
  const hub = `<section class="hello">
    <div><div class="herome"><a href="#karakterim" title="Karakterini değiştir"><canvas id="heroAv" width="150" height="150"></canvas></a><div><span class="pill" style="background:var(--gold)">${roleOf().ikon} ${esc(roleOf().ad)}</span><h1 style="margin:6px 0">Merhaba ${esc(String(H.me.name).split(" ")[0])}!</h1></div></div>
      <p>Bugün yeni bir şey üretmeye hazır mısın? Seviyen: <b style="color:var(--gold)">${LEVELS[lv]}</b>. ${lv < 4 ? "Görevleri teslim ettikçe yükseleceksin." : "Atölyenin imzalı ustasısın!"}</p>
      <div>${badgeState().filter((b) => b.on).slice(0, 5).map((b) => `<span class="badge">${b.ic} ${esc(b.ad)}</span>`).join("")}${badgeState().filter((b) => b.on).length > 5 ? `<a class="badge" href="#rozetler" style="text-decoration:none">+${badgeState().filter((b) => b.on).length - 5} rozet →</a>` : ""}${badgeState().some((b) => b.on) ? "" : `<span class="small" style="color:#cfc8f5">Eser yaptıkça rozet toplayacaksın. <a href="#rozetler" style="color:#ffc83d">Rozetlerine bak →</a></span>`}</div>
    </div>
    ${next ? `<div class="now" id="nowCard" style="--c:${esc(next.color)}"><span class="pill" style="background:rgba(255,255,255,.25);color:#fff">Şimdi sırada · ${esc(next.date_label || "")}</span><h3>${esc(next.title)}</h3><p>${esc(next.subtitle || "")}</p>
      <div class="bar" style="background:rgba(255,255,255,.3);margin:10px 0"><i style="width:${pct(next)}%"></i></div>
      <a class="btn2" style="display:inline-block;text-decoration:none;padding:11px 22px;border-radius:14px;font-weight:800" href="#hafta-${next.id}">${pct(next) ? "Devam et" : "Başla"} →</a><div class="wtip" id="htip" style="margin-top:10px"></div>
      <svg class="deco" viewBox="0 0 100 100">${motif("goz", 100).replace(/<\/?svg[^>]*>/g, "")}</svg></div>` : `<div class="now"><h3>Yakında yeni içerik geliyor!</h3></div>`}
  </section>
  <div class="hub">
    <a class="hub-t hub-carsi" href="#carsi" style="--c:#c8302e"><span class="hub-i">🛒</span><b>Çarşı</b><small>🪙 ${akceNow()} akçe · Lonca ve mağaza</small></a>
    ${Object.entries(SEC).map(([k, [ic, ad, c]]) => `<a class="hub-t" href="#${k}" style="--c:${c}"><span class="hub-i">${ic}</span><b>${ad}</b><small>${DURUM[k] || ""}</small></a>`).join("")}
  </div>`;
  const webgl = (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } })();
  const g3 = !SEC[sec] && webgl && store.get("dsa-gorunum") !== "kutu";
  const hub3 = `<div class="h3d-wrap"><div id="h3d" class="h3d"><div class="h3d-yuk">🏙️ Sanat Çarşısı yükleniyor…</div></div>
    <div class="h3d-ust"><a href="#karakterim" class="h3d-av" title="Karakterini değiştir"><canvas id="heroAv" width="150" height="150"></canvas></a><div><b>Merhaba ${esc(String(H.me.name).split(" ")[0])}!</b><span>${roleOf().ikon} ${esc(roleOf().ad)} · ${LEVELS[lv]} · 🏅 ${badgeState().filter((b) => b.on).length}</span></div></div>
    ${next ? `<a class="h3d-hafta" href="#hafta-${next.id}" style="--c:${esc(next.color)}"><small>Şimdi sırada · ${esc(next.date_label || "")}</small><b>${esc(next.title)}</b><div class="wbar"><i style="width:${pct(next)}%"></i></div><span class="btn">${pct(next) ? "Devam et" : "Başla"} →</span><div class="wtip" id="htip"></div></a>` : ""}
    <div class="h3d-alt"><span>⌨️ <b>WASD / oklar</b>: yürü · 🖱️ <b>Yere tıkla</b>: oraya git · <b>Sürükle</b>: kamerayı döndür · Kapıya git: <b>E</b> ile gir</span><button class="btn2 sm" data-gor="kutu">🔲 Basit görünüm</button></div></div>`;
  app.innerHTML = topbar(true) + `<main class="wrap">${SEC[sec] ? `<div class="secbar"><a class="btn2 geri" href="#ana">← Ana menü</a><h1>${SEC[sec][0]} ${SEC[sec][1]}</h1></div>${P[sec]}` : g3 ? hub3 : hub + (webgl ? `<p style="text-align:center"><button class="btn2" data-gor="3d">🏙️ 3D Sanat Çarşısı görünümüne geç</button></p>` : "")}
  </main><footer>Dijital Sanatlar Atölyesi · ODTÜ Geliştirme Vakfı Okulları · Bu atölyede yaptığın her şey yalnızca öğretmenine görünür.</footer>`;
  bindTop();
  $$("[data-gor]").forEach((b) => b.onclick = () => { store.set("dsa-gorunum", b.dataset.gor); renderHome(); });
  if (g3) {
    const L0 = Object.entries(SEC).map(([k, [ic, ad, c]]) => [k, ic, ad, c, DURUM[k] || ""]); L0.splice(Math.floor(L0.length / 2), 0, ["carsi", "🛒", "Çarşı", "#c8302e", `🪙 ${akceNow()} akçe`]); const SL = L0.map(([key, ikon, ad, renk, durum]) => ({ key, ikon, ad: ad.replace("Eserlerim ve teslimlerim", "Eserlerim"), renk, durum }));
    const GIK = { simetri: "🪞", motif: "🧩", ebru: "💧", afis: "🔎", piksel: "👾" };
    const w3 = { usta: ME0().usta || {}, games: GAMES.map((g) => ({ key: g.key, ad: g.ad, renk: g.renk, ikon: (g.ad.match(/^\p{Extended_Pictographic}/u) || [GIK[g.key] || "🎮"])[0] })), eserler: myWorks().map((w) => ({ ref: w.data.eser, ad: w.data.ad, atolye: w.data.atolye })), rozetler: badgeState(), labs: LABS.map((l) => ({ key: l.key, ad: l.ad, ikon: l.ikon, renk: l.renk })) };
    let st3 = null; try { st3 = JSON.parse(sessionStorage.getItem("dsa-3d") || "null"); } catch {}
    window.DSA_3D().then(({ mountWorld }) => { const box = $("#h3d"); if (!box) return; box.querySelector(".h3d-yuk")?.remove(); mountWorld(box, { sections: SL, avatar: ME0().avatar || {}, ad: String(H.me.name).split(" ")[0], data: w3, state: st3, save: (v) => { try { sessionStorage.setItem("dsa-3d", JSON.stringify(v)); } catch {} }, onGo: (k) => { location.hash = "#" + k; }, onLow: () => toast("Bu bilgisayarda 3D yavaş çalışıyor. Alttaki 'Basit görünüm' düğmesiyle kutulara geçebilirsin.") }); })
      .catch((e) => { console.error(e); store.set("dsa-gorunum", "kutu"); renderHome(); });
  }
  $$("canvas[data-art]").forEach((c) => paint(c, c.dataset.art, +c.dataset.seed));
  $$("canvas[data-atp]").forEach((c) => atPreview(c, c.dataset.atp));
  const hv = $("#heroAv"); if (hv) { const av = ME0().avatar || {}; let t0 = performance.now(); const lp = () => { if (!document.body.contains(hv)) return; drawAvatar(hv, av, (performance.now() - t0) / 1000); requestAnimationFrame(lp); }; lp(); }
  window.scrollTo(0, 0);
  setAskCtx(["giris", "teslim", "ders", "oyun"]);
  if (!H.me.tour_done || !ME0().avatar) return renderOnboard();
  const ht = $("#htip"); if (ht) { const tk2 = () => { if (!document.body.contains(ht)) return clearInterval(iv); const P2 = classPhase(); ht.innerHTML = !P2 ? `Bu haftanın adımları yaklaşık <b>${remM} dk</b> sürer. Çalışmaların otomatik kaydedilir.` : P2.brk ? "☕ Teneffüs! Çalışmaların otomatik kaydedildi." : remM > P2.total ? `⚡ Bu haftanın işi ~${remM} dk, bugün ${Math.floor(P2.total)} dk dersimiz kaldı. Önce ürün (Lab) adımını yap!` : "👍 Süren yetiyor, haftanın adımlarına devam et."; }; const iv = setInterval(tk2, 5000); tk2(); }
  startFacts();
}
const roadIcon = (t) => { const m = [[/motif|kilim/i, "🧶"], [/sahne|tiyatro/i, "🎭"], [/telif|etik/i, "⚖️"], [/canva|nedir/i, "💻"], [/renk|ilke/i, "🎨"], [/tipograf|afiş/i, "🔤"], [/kart|gün/i, "💌"], [/farkındalık|sosyal/i, "📣"], [/ayra/i, "🔖"], [/yapay/i, "🤖"], [/motif|kilim/i, "🧶"], [/sergi/i, "🖼️"], [/storyboard|animasyon/i, "🎬"], [/logo|kampanya/i, "⭐"], [/sahne|tiyatro/i, "🎭"], [/piksel/i, "👾"], [/müze|sanatçı/i, "🏛️"], [/telif|etik/i, "⚖️"], [/minyatür/i, "🖌️"]]; return (m.find(([r]) => r.test(t)) || [0, "✨"])[1]; };
const statusPill = (s) => ({ draft: `<span class="pill">Taslak</span>`, submitted: `<span class="pill wait">Teslim edildi, öğretmen bakacak</span>`, approved: `<span class="pill ok">Onaylandı ✓</span>`, returned: `<span class="pill back">Düzeltme istendi</span>` }[s] || "");

/* ================================================================ site turu */
function tour() {
  if ($("#tour")) return;
  const steps = [
    ["#nowCard", "Şimdi sırada", "Bu hafta yapman gereken her şey bu kartın arkasında. Tıkla ve başla."],
    ["#haftalar", "Haftalar", "Öğretmenin her hafta buraya yeni içerik ekler. Bitirdiklerin yeşil işaret alır."],
    ["#atolyeler", "Sanat Atölyeleri", "Ebru, çini, kilim ve tezhibi burada gerçekten yapıyorsun. Eserin kaydedilir ve öğretmenine gider."],
    ["#oyunlar", "Oyun Köşesi", "Erken bitirdiğinde ya da mola verdiğinde oyun oyna, rozet topla."],
    ["#galeri", "Galeri", "Dijital sanatla neler yapıldığını burada keşfet."],
    ["#askBtn", "Usta Asistan", "Takıldığın her an bana bas. Sorunun cevabı büyük ihtimalle bende!"],
  ].filter((s) => $(s[0]));
  let i = 0;
  const ov = document.createElement("div"); ov.id = "tour"; document.body.appendChild(ov);
  const show = () => {
    $$(".spot").forEach((x) => x.classList.remove("spot"));
    if (i >= steps.length) { ov.remove(); api("/api/tour-done", {}).catch(() => {}); if (H) H.me.tour_done = 1; return; }
    const [sel, h, t] = steps[i], el = $(sel); el.scrollIntoView({ block: "center", behavior: "instant" }); el.classList.add("spot");
    setTimeout(() => {
      ov.innerHTML = `<div class="tip" style="bottom:20px;left:50%;transform:translateX(-50%)"><span class="small muted">${i + 1}/${steps.length}</span><h3>${h}</h3><p>${t}</p><div class="row"><button class="btn" id="tNext">${i === steps.length - 1 ? "Başlayalım!" : "İleri"}</button><button class="btn2" id="tSkip">Turu geç</button></div></div>`;
      $("#tNext").onclick = () => { i++; show(); }; $("#tSkip").onclick = () => { i = steps.length; show(); };
    }, 350);
  };
  show();
}

/* ================================================================ kısa bilgiler */
let factTimer = null;
function startFacts() {
  if (factTimer) return;
  const pop = () => {
    if ($("#fact") || $("#tour")) return;
    const seen = +(store.get("dsa-fact") || 0), f = FACTS[seen % FACTS.length]; store.set("dsa-fact", seen + 1);
    const d = document.createElement("div"); d.id = "fact"; d.setAttribute("role", "status");
    d.innerHTML = `<b>Biliyor muydun?</b><p style="margin:6px 0 10px">${esc(f)}</p><button class="btn2" id="factX">Kapat</button>`;
    document.body.appendChild(d);
    $("#factX").onclick = () => d.remove(); setTimeout(() => d.remove(), 20000);
    const g0 = H?.prog.find((p) => p.week_id === 0); const n = (g0?.data?.facts || 0) + 1;
    if (g0) g0.data.facts = n; else H?.prog.push({ week_id: 0, data: { facts: n } });
    api("/api/progress", { weekId: 0, data: { facts: n } }).catch(() => {});
  };
  setTimeout(pop, 25000); factTimer = setInterval(pop, 4 * 60000);
}

/* ================================================================ hafta sayfası */
async function renderWeek(id) {
  if (!H) H = await api("/api/home");
  const W = await api("/api/week/" + id);
  const wk = W.week, P = W.progress || {}, SUB = {}; W.subs.forEach((s) => SUB[s.block_id] = s);
  const saveP = (data) => { Object.assign(P, data); return api("/api/progress", { weekId: id, data }).catch(() => {}); };
  app.innerHTML = topbar() + `<main class="wrap"><section class="whead" style="--c:${esc(wk.color)}"><a href="#haftalar" style="color:#cfc8f5">← Haftalar</a><br><span class="tag">${esc(wk.date_label || "")}</span><h1>${esc(wk.title)}</h1><p style="color:#e3defc;font-size:19px">${esc(wk.subtitle || "")}</p><div class="bar" style="max-width:420px"><i id="wpct" style="width:0%"></i></div></section>
    <div class="wsticky" id="wst"><div class="wrow"><b id="wpt">%0</b><div class="wbar"><i id="wpct2"></i></div><span class="small" id="wrem"></span><span class="clk" data-clk></span></div><div class="wsteps" id="wsteps"></div><div class="wtip" id="wtip"></div></div>
    <div id="blocks"></div><a class="erk-cta" href="#erken">⚡ Bu haftayı bitirdin mi? <b>Erken bitirenler alanına git</b> (TÜBİTAK Proje Lab, meydan okumalar, sanatçılar) →</a></main><footer>Bitirdiğin her adım kendiliğinden kaydedilir.</footer>`;
  bindTop();
  const holder = $("#blocks"), dones = {};
  const MIN = { text: 2, lessons: 10, quiz: 4, game: 5, atolye: 12, lab: 20, task: 10, test: 10, video: 4, brief: 1, link: 2, image: 1 };
  const LBL = (b) => ({ text: "Giriş", lessons: "Konu anlatımı", quiz: "Mini test", game: "Oyun", atolye: "Atölye", lab: "Ürün (Lab)", task: "Teslim", test: "Test", video: "Video", brief: "Görev", link: "Bağlantı", image: "Görsel" }[b.t] || b.t);
  const steps = wk.blocks.filter((b) => MIN[b.t] && b.t !== "brief" && b.t !== "image");
  $("#wsteps").innerHTML = steps.map((b, i) => `<a href="#" class="wstep" data-go="${b.id}"><span class="n">${i + 1}</span><span>${esc(LBL(b))}<br><small>~${MIN[b.t]} dk</small></span></a>`).join("");
  $$("[data-go]").forEach((a) => a.onclick = (e) => { e.preventDefault(); document.getElementById("blk-" + a.dataset.go)?.scrollIntoView({ behavior: "smooth", block: "start" }); });
  // ders saatine göre rehber: kalan süreyi ve sıradaki adımı söyler
  let tmr = null;
  const tick = () => {
    if (!$("#wtip")) return clearInterval(tmr);
    const P2 = classPhase(); const open = steps.filter((b) => !(dones[b.id] && dones[b.id]())); const need = open.reduce((a, b) => a + MIN[b.t], 0);
    const m = P2 ? Math.floor(P2.total) : 0;
    $("#wtip").innerHTML = !open.length ? "🎉 Bu haftanın bütün adımlarını bitirdin! Lab'larda yeni bir eser yap ya da Oyun Köşesi'ne geç." : !P2 ? `Sıradaki adım: <b>${esc(LBL(open[0]))}</b> (~${MIN[open[0].t]} dk). Her şey otomatik kaydediliyor.` : P2.brk ? "☕ Teneffüs! Çalışmaların otomatik kaydedildi. 15.10'da kaldığın yerden devam edersin." : need > m ? `⚡ Kalan adımlar ~<b>${need} dk</b>, bugün <b>${m} dk</b> dersimiz kaldı. Önce <b>${esc(LBL(open.find((b) => b.t === "lab" || b.t === "atolye" || b.t === "task") || open[0]))}</b> adımını yap.` : `👍 Yolundasın. Sıradaki adım: <b>${esc(LBL(open[0]))}</b> (~${MIN[open[0].t]} dk).`;
  };
  tmr = setInterval(tick, 5000);
  const update = () => {
    const keys = Object.keys(dones); const n = keys.filter((k) => dones[k]()).length;
    const pct = keys.length ? Math.round(n / keys.length * 100) : 100;
    $("#wpct").style.width = pct + "%"; $("#wpct2").style.width = pct + "%"; $("#wpt").textContent = "%" + pct;
    let first = true; const rem = steps.filter((b) => !(dones[b.id] && dones[b.id]())).reduce((a, b) => a + MIN[b.t], 0);
    $("#wrem").textContent = rem ? `Kalan: ~${rem} dk` : "Hepsi tamam ✓";
    $$("[data-go]").forEach((a) => { const d = dones[a.dataset.go] && dones[a.dataset.go](); a.classList.toggle("done", !!d); a.classList.toggle("cur", !d && first); if (!d) first = false; });
    tick();
    if (P.pct !== pct) { const was = P.pct || 0; saveP({ pct }); if (pct === 100 && was < 100) { confetti(); toast("Bu haftanın bütün adımlarını bitirdin. Harikasın!"); } }
  };
  const tags = new Set(["teslim"]);
  for (const b of wk.blocks) {
    const sec = document.createElement("section"); sec.className = "blk"; sec.id = "blk-" + b.id; holder.appendChild(sec);
    const R = BLOCK[b.t]; if (!R) continue;
    const d = R(sec, b, { id, P, saveP, SUB, update, tags, W });
    if (d) dones[b.id] = d;
  }
  setAskCtx([...tags]); update(); startFacts();
}

const BLOCK = {
  text(el, b) { el.innerHTML = `<div class="card">${b.h ? `<h3>${esc(b.h)}</h3>` : ""}${md(b.md || "")}</div>`; },
  brief(el, b) { el.innerHTML = `<div class="brief"><span class="env">Anadolu Motif Müzesi'nden yeni bir sipariş zarfı · Seviye: ${esc(b.level || "")}</span><q>${esc(b.text)}</q><p style="margin:0;color:#cfc8f5" class="small">Müze hayalidir; bu atölye için uydurulmuştur. Teslim edince bir üst seviyeye geçeceksin!</p></div>`; },
  image(el, b) { el.innerHTML = `<figure class="card" style="margin:0"><img src="/img/${esc(b.asset)}" alt="${esc(b.cap || "")}" loading="lazy" style="border-radius:14px;margin:0 auto">${b.cap ? `<figcaption class="small muted" style="margin-top:8px">${esc(b.cap)}</figcaption>` : ""}</figure>`; },
  video(el, b) {
    const m = String(b.url || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    el.innerHTML = `<div class="card">${b.h ? `<h3>${esc(b.h)}</h3>` : ""}${m ? `<div style="position:relative;aspect-ratio:16/9"><iframe src="https://www.youtube-nocookie.com/embed/${m[1]}" title="${esc(b.h || "video")}" style="position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:14px" allowfullscreen loading="lazy"></iframe></div>` : /^https:\/\//.test(b.url || "") ? `<a class="btn" style="display:inline-block;text-decoration:none" href="${esc(b.url)}" target="_blank" rel="noopener">Videoyu aç</a>` : ""}${b.cap ? `<p class="small muted">${esc(b.cap)}</p>` : ""}</div>`;
  },
  link(el, b) { el.innerHTML = `<div class="card"><h3>${esc(b.h || "Bağlantı")}</h3>${b.text ? `<p>${esc(b.text)}</p>` : ""}${/^https:\/\//.test(b.url || "") ? `<a class="btn" style="display:inline-block;text-decoration:none" href="${esc(b.url)}" target="_blank" rel="noopener">Aç</a>` : ""}</div>`; },

  lessons(el, b, C) {
    const L = LESSONS[b.key] || []; const k = "les_" + b.id, ck = "chk_" + b.id; const seen = new Set(C.P[k] || []); const chk = C.P[ck] || {}; let i = 0;
    C.tags.add("ders"); C.tags.add("hak");
    const passed = (j) => !L[j].check || chk[j]?.ok;
    const draw = () => {
      seen.add(i); C.saveP({ [k]: [...seen] }); C.update();
      stopScene();
      const S = L[i], im = S.img || [];
      const vis = S.art ? `<div class="lart" id="art${b.id}"></div>` : im.length ? `<div class="lvis"><div class="lmain">${museumFig(im[0])}</div>${im.length > 1 ? `<div class="lthumbs">${im.map((m, j) => `<button data-im="${j}" class="${j ? "" : "on"}" aria-label="${esc(m.t)}"><img src="${m.src}" alt="" loading="lazy" referrerpolicy="no-referrer"></button>`).join("")}</div>` : ""}</div>` : S.v;
      const vid = S.yt ? `<div class="lvid"><h4>▶ Video: ${esc(S.yt.t)}</h4><div class="vbox"><iframe src="https://www.youtube-nocookie.com/embed/${S.yt.id}?rel=0" title="${esc(S.yt.t)}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div><p class="small muted">${esc(S.yt.d)}</p></div>` : "";
      const Q = S.check, st = chk[i] || { tries: 0, ok: false };
      const chkHtml = Q ? `<div class="lchk ${st.ok ? "ok" : ""}"><span class="pill" style="background:#ffc83d">Mini kontrol</span><p class="lq">${esc(Q[0])}</p><div class="lopts">${Q[1].map((o, j) => `<button class="opt${st.ok && j === Q[2] ? " ok" : ""}" data-co="${j}">${esc(o)}</button>`).join("")}</div><p class="lfb" id="fb${b.id}">${st.ok ? "✓ " + esc(Q[3]) : ""}</p></div>` : "";
      el.innerHTML = `<div class="card lcard"><div class="row" style="justify-content:space-between"><span class="pill">Ders ${i + 1} / ${L.length}</span><span class="small muted">${L.filter((x) => x.check).length ? `Mini kontrol: ${L.filter((x, j) => x.check && chk[j]?.ok).length} / ${L.filter((x) => x.check).length}` : ""}</span></div>
        <div class="lesson ${S.art ? "wide" : ""}" style="margin-top:10px"><div class="ltext"><h3>${S.h}</h3>${S.p}</div><div>${vis}</div></div>${vid}${chkHtml}
        <div class="row" style="justify-content:space-between;margin-top:14px"><button class="btn2" data-d="-1" ${i ? "" : "disabled"}>← Önceki</button><div class="dots">${L.map((_, j) => `<i class="${j === i ? "on" : seen.has(j) ? "seen" : ""}"></i>`).join("")}</div><button class="btn" data-d="1">${i === L.length - 1 ? "Dersler bitti ✓" : "Sonraki →"}</button></div></div>`;
      if (S.art && ART[S.art]) { try { curStop = ART[S.art]($("#art" + b.id, el), S.artOpt || {}) || null; } catch (e) { console.error(e); } }
      $$("[data-im]", el).forEach((x) => x.onclick = () => { $(".lmain", el).innerHTML = museumFig(im[+x.dataset.im]); $$("[data-im]", el).forEach((y) => y.classList.toggle("on", y === x)); });
      $$("[data-co]", el).forEach((x) => x.onclick = () => {
        const r = chk[i] ||= { tries: 0, ok: false }; if (r.ok) return; r.tries++;
        const j = +x.dataset.co, fb = $("#fb" + b.id, el);
        if (j === Q[2]) { r.ok = true; r.at = Date.now(); x.classList.add("ok"); fb.textContent = "✓ " + Q[3]; $(".lchk", el).classList.add("ok"); if (r.tries === 1) confetti(); event("check", `${b.key}:${i}:ok:${r.tries}`, C.id); }
        else { r.wrong = [...(r.wrong || []), j]; x.classList.add("bad"); x.disabled = true; fb.textContent = "Bir daha düşün. İpucu: " + Q[4]; event("check", `${b.key}:${i}:yanlis:${j}`, C.id); }
        C.saveP({ [ck]: chk }); C.update();
      });
      $$("[data-d]", el).forEach((x) => x.onclick = () => {
        const n = i + +x.dataset.d;
        if (+x.dataset.d > 0 && !passed(i)) { toast("Önce mini kontrol sorusunu doğru cevapla. Yanlış yaparsan ipucu çıkar."); $(".lchk", el)?.scrollIntoView({ block: "center", behavior: "smooth" }); $(".lchk", el)?.classList.add("shake"); setTimeout(() => $(".lchk", el)?.classList.remove("shake"), 500); return; }
        if (n >= 0 && n < L.length) { i = n; draw(); el.scrollIntoView({ block: "start" }); } else if (n >= L.length) toast("Dersleri bitirdin! Aşağıdaki adımla devam et.");
      });
    };
    draw();
    return () => seen.size >= L.length && L.every((_, j) => passed(j));
  },

  quiz(el, b, C) {
    const Q = QUIZ[b.key] || []; const k = "quiz_" + b.id; const st = C.P[k] || {};
    el.innerHTML = `<div class="card"><h3>Kendini kontrol et</h3><p class="muted">Bu bir sınav değil. Yanlış yaparsan ipucunu okuyup tekrar dene.</p>${Q.map((q, i) => `<div style="margin:16px 0"><p style="font-weight:800;margin:0 0 6px">${i + 1}. ${esc(q[0])}</p>${q[1].map((o, j) => `<button class="opt" data-q="${i}" data-o="${j}">${esc(o)}</button>`).join("")}<p class="small" id="${b.id}f${i}"></p></div>`).join("")}</div>`;
    const show = (i, ok) => { const f = $("#" + b.id + "f" + i, el); f.style.color = ok ? "#11703a" : "#a3122e"; f.textContent = (ok ? "Doğru! " : "Tekrar dene. İpucu: ") + Q[i][3]; if (ok) $(`.opt[data-q="${i}"][data-o="${Q[i][2]}"]`, el).classList.add("ok"); };
    Object.entries(st).forEach(([i, r]) => r.ok && show(+i, true));
    $$(".opt", el).forEach((x) => x.onclick = () => {
      const i = +x.dataset.q, j = +x.dataset.o; const r = st[i] ||= { tries: 0, ok: false }; if (r.ok) return; r.tries++;
      r.ok = j === Q[i][2]; show(i, r.ok); C.saveP({ [k]: st }); C.update();
    });
    return () => Q.every((_, i) => st[i]?.ok);
  },

  game(el, b, C) {
    const g = GAMES.find((x) => x.key === b.key); const k = "game_" + b.id;
    C.tags.add("oyun");
    const done = () => !!C.P[k];
    el.innerHTML = `<div class="card" style="border-top:10px solid ${g?.renk || "#a98bff"}"><h3>Oyun: ${esc(g?.ad || b.key)}</h3><p>${esc(g?.acik || "")}</p>${done() ? `<p class="pill ok">Bu oyunu bitirdin ✓ İstersen tekrar oynayabilirsin.</p>` : ""}<button class="btn" id="go${b.id}">Oyunu başlat</button><div id="gm${b.id}" style="margin-top:12px"></div></div>`;
    $("#go" + b.id, el).onclick = (e) => {
      e.target.remove();
      GAME_FN[b.key]($("#gm" + b.id, el), async (res) => { C.P[k] = res; await saveGame(b.key, res, C.id, b.id); C.update(); });
    };
    return done;
  },

  atolye(el, b, C) {
    const a = ATOLYE.find((x) => x.key === b.key); if (!a) return;
    const k = "atolye_" + b.id; C.tags.add("atolye");
    const done = () => !!C.P[k];
    el.innerHTML = `<div class="card atblk" style="border-top:10px solid ${a.renk}"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><span class="pill" style="background:${a.renk};color:#fff">Sanat Atölyesi</span><h3 style="margin:8px 0 4px">${esc(a.ad)}</h3><p style="margin:0">${esc(a.kisa)}</p></div>${done() ? `<span class="pill ok">Bu atölyede eser yaptın ✓</span>` : ""}</div>
      <button class="btn" id="ao${b.id}" style="margin-top:12px">Atölyeyi aç</button><div id="am${b.id}"></div></div>`;
    $("#ao" + b.id, el).onclick = (e) => {
      e.target.remove();
      ATOLYE_FN[b.key]($("#am" + b.id, el), { save: async (cv, meta) => { const ref = await saveWork(cv, meta, C.id, b.id); C.P[k] = ref; C.update(); } });
      event("atolye_open", b.key, C.id);
    };
    return done;
  },

  lab(el, b, C) {
    const a = LABS.find((x) => x.key === b.lab); if (!a) return;
    const sub = C.SUB[b.id]; C.tags.add("atolye");
    const done = () => !!(C.SUB[b.id] && C.SUB[b.id].status !== "draft");
    const show = () => { const s = C.SUB[b.id]; return s ? `<div class="labdone">${s.data?.eser ? `<img src="/img/${esc(s.data.eser)}" alt="">` : ""}<div><b>Teslim ettiğin eser:</b> ${esc(s.data?.ad || "")}<br>${statusPill(s.status)}${s.feedback ? `<div class="fb"><b>Öğretmenin notu:</b> ${esc(s.feedback)}</div>` : ""}<p class="small muted">İstersen yeniden yapıp tekrar teslim edebilirsin; yenisi eskisinin yerine geçer.</p></div></div>` : ""; };
    el.innerHTML = `<div class="card labblk" style="border-top:10px solid ${a.renk}"><span class="pill" style="background:${a.renk};color:#fff">${a.ikon} ${esc(a.ad)}${b.preset && PRESETS[b.preset] ? " · " + esc(PRESETS[b.preset].ad) : ""}</span><h3 style="margin:8px 0 4px">${esc(b.h || a.ad)}</h3><p style="margin:0 0 6px">${b.brief || esc(a.kisa)}</p><div id="ld${b.id}">${show()}</div>
      <button class="btn" id="lo${b.id}" style="margin-top:10px">${sub ? "Lab'ı yeniden aç" : "Lab'ı aç ve üret"}</button><div id="lm${b.id}"></div></div>`;
    $("#lo" + b.id, el).onclick = (e) => {
      e.target.remove();
      LAB_FN[b.lab]($("#lm" + b.id, el), { preset: b.preset, mode: b.mode, brief: b.brief, save: async (cv, meta) => { await saveWork(cv, meta, C.id, b.id, true); const W2 = await api("/api/week/" + C.id); W2.subs.forEach((s) => C.SUB[s.block_id] = s); $("#ld" + b.id, el).innerHTML = show(); C.update(); } });
      event("lab_open", b.lab, C.id);
    };
    return done;
  },

  task(el, b, C) {
    const sub = C.SUB[b.id] || { data: {}, status: "draft" }; const data = { ...(sub.data || {}) };
    const steps = STEPS[b.steps] || []; const sk = "steps_" + b.id; const chk = C.P[sk] || {};
    steps.forEach((s) => C.tags.add(s.f)); C.tags.add("geri"); C.tags.add("link"); C.tags.add("indir");
    const locked = sub.status === "approved";
    el.innerHTML = `<div class="card" style="border-top:10px solid var(--pink)"><h3>${esc(b.title || "Görev")}</h3>${b.prompt ? md(b.prompt) : ""}
      ${steps.length ? `<h4>Canva'da adım adım</h4><p class="muted small">Her adımı yapınca kutucuğunu işaretle. Takılırsan sağ alttaki <b>Usta Asistan</b>'a bas; o adımın sorularını gösterir.</p>${steps.map((s, i) => `<label class="chk${chk[i] ? " done" : ""}"><input type="checkbox" data-s="${i}" ${chk[i] ? "checked" : ""}><span><b>${i + 1}. ${esc(s.t)}</b><br>${esc(s.d)}</span></label>`).join("")}` : ""}
      <h4 style="margin-top:20px">Teslim</h4>
      <div id="f${b.id}">${(b.fields || []).map((f) => field(f, data[f.k], locked)).join("")}</div>
      ${b.challenge ? `<div class="box" style="margin-top:16px"><b>Usta Meydan Okuması (erken bitirenler için):</b> ${esc(CHAL[b.challenge] || b.challenge)}<label class="chk" style="margin-top:8px"><input type="checkbox" id="ch${b.id}" ${data._chal ? "checked" : ""} ${locked ? "disabled" : ""}><span>Meydan okumayı yaptım</span></label></div>` : ""}
      <div class="row" style="margin-top:14px"><button class="btn" id="sb${b.id}" ${locked ? "disabled" : ""}>${sub.status === "submitted" ? "Güncelleyip yeniden teslim et" : "Teslim et"}</button><span class="saved" id="sv${b.id}">${sub.status !== "draft" || Object.keys(data).length ? "Kaydedildi" : ""}</span></div>
      <div id="st${b.id}">${statusBox(sub)}</div></div>`;
    let tmr = null;
    const save = (submit = false) => api("/api/submission", { weekId: C.id, blockId: b.id, data, submit }).then((r) => { sub.status = r.status; $("#sv" + b.id, el).textContent = "Kaydedildi " + new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }); return r; });
    const later = () => { $("#sv" + b.id, el).textContent = "Kaydediliyor…"; clearTimeout(tmr); tmr = setTimeout(() => save().catch((e) => toast(e.message)), 900); };
    $$("[data-s]", el).forEach((c) => c.onchange = () => { chk[c.dataset.s] = c.checked ? Date.now() : 0; c.closest(".chk").classList.toggle("done", c.checked); C.saveP({ [sk]: chk }); C.update(); });
    $$("[data-k]", el).forEach((inp) => {
      if (inp.type === "file") inp.onchange = async () => {
        const fl = inp.files[0]; if (!fl) return; const box = $("#up_" + inp.dataset.k, el); box.textContent = "Yükleniyor…";
        try { const r = await upload(fl); data[inp.dataset.k] = r.ref; box.innerHTML = preview(r.ref, r.mime); save().catch(() => {}); toast("Dosyan yüklendi!"); event("upload", inp.dataset.k, C.id); }
        catch (e) { box.textContent = e.message; }
      };
      else inp.oninput = inp.onchange = () => { data[inp.dataset.k] = inp.value; later(); };
    });
    const ch = $("#ch" + b.id, el); if (ch) ch.onchange = () => { data._chal = ch.checked; later(); };
    $("#sb" + b.id, el).onclick = async () => {
      if (steps.length && !steps.every((_, i) => chk[i])) { toast("Önce Canva adımlarının hepsini işaretle."); return; }
      for (const f of b.fields || []) {
        const v = String(data[f.k] || "").trim();
        if (!v) { toast(`"${f.label}" kutusunu doldur.`); return; }
        if (f.type === "canva" && !/^https:\/\/(www\.)?canva\.com\//.test(v)) { toast("Canva bağlantın https://www.canva.com ile başlamalı."); return; }
      }
      try { await save(true); $("#st" + b.id, el).innerHTML = statusBox(sub); confetti(); toast("Teslim ettin! Öğretmenin bakacak."); H = await api("/api/home"); $(".lvl").textContent = LEVELS[levelOf(H.subs)]; C.update(); }
      catch (e) { toast(e.message); }
    };
    return () => sub.status !== "draft";
  },

  test(el, b, C) {
    const key = b.key; const done = () => C.W.tests.includes(key);
    C.tags.add("test");
    const intro = { on: "Bu testi projeye başlamadan çözüyorsun. Bilmediğin soruların olması çok normal; en doğru bildiğini seç.", son: "Aynı soruları şimdi bir daha çöz. Bakalım neler öğrendin!", gec: "Aynı soruları bir kez daha çöz. Hatırladığın kadarını cevapla." }[key] || "";
    const draw = () => {
      if (done()) { el.innerHTML = `<div class="card" style="border-top:10px solid var(--cyan)"><h3>${esc(TEST_NAMES[key] || "Test")}</h3><p class="pill ok">Bu testi tamamladın. Teşekkürler!</p></div>`; return; }
      el.innerHTML = `<div class="card" style="border-top:10px solid var(--cyan)"><h3>${esc(TEST_NAMES[key] || "Test")}</h3><p>${intro}</p><p class="muted small">17 soru · Bu testte doğru-yanlış gösterilmez · Not değildir · Bitirince "Testi gönder"e bas.</p><button class="btn" id="tb${b.id}">Teste başla</button><div id="tq${b.id}"></div></div>`;
      $("#tb" + b.id, el).onclick = (e) => {
        e.target.remove(); const ans = Array(TEST.length).fill(-1), ch = Array(TEST.length).fill(0), t0 = Date.now();
        const box = $("#tq" + b.id, el);
        box.innerHTML = TEST.map((q, i) => `<div style="margin:18px 0"><p style="font-weight:800;margin:0 0 6px">${i + 1}. ${esc(q[0])}</p>${q[1].map((o, j) => `<button class="opt" data-q="${i}" data-o="${j}">${"abcd"[j]}) ${esc(o)}</button>`).join("")}</div>`).join("") + `<p class="small muted" id="tl${b.id}"></p><button class="btn" id="ts${b.id}">Testi gönder</button>`;
        const upd = () => { $("#tl" + b.id, el).textContent = `Cevaplanan: ${ans.filter((a) => a >= 0).length} / ${TEST.length}`; }; upd();
        $$(".opt", box).forEach((x) => x.onclick = () => { const i = +x.dataset.q, j = +x.dataset.o; if (ans[i] >= 0 && ans[i] !== j) ch[i]++; ans[i] = j; $$(`.opt[data-q="${i}"]`, box).forEach((y) => y.classList.toggle("sel", +y.dataset.o === j)); upd(); });
        $("#ts" + b.id, el).onclick = async () => {
          const miss = ans.findIndex((a) => a < 0); if (miss >= 0) { toast(`${miss + 1}. soruyu cevaplamadın.`); $$(".opt", box)[miss * 4].scrollIntoView({ block: "center" }); return; }
          try { await api("/api/test", { test: key, answers: ans, changes: ch, startedAt: t0 }); C.W.tests.push(key); confetti(); toast("Testini gönderdin. Teşekkürler!"); draw(); C.update(); }
          catch (er) { toast(er.message); }
        };
      };
    };
    draw();
    return done;
  },
};

function field(f, v, locked) {
  const id = "fld_" + f.k, dis = locked ? "disabled" : "";
  if (f.type === "long") return `<label for="${id}">${esc(f.label)}</label><textarea id="${id}" data-k="${esc(f.k)}" ${dis}>${esc(v || "")}</textarea>`;
  if (f.type === "choice") return `<label for="${id}">${esc(f.label)}</label><select id="${id}" data-k="${esc(f.k)}" ${dis}><option value="">Seç</option>${(f.options || []).map((o) => `<option ${o === v ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
  if (f.type === "image") return `<label for="${id}">${esc(f.label)}</label><input type="file" id="${id}" data-k="${esc(f.k)}" accept="image/png,image/jpeg,image/webp,application/pdf" ${dis}><div id="up_${esc(f.k)}">${v ? preview(v) : `<span class="small muted">Canva'dan indirdiğin PNG ya da PDF dosyasını seç.</span>`}</div>`;
  if (f.type === "canva") return `<label for="${id}">${esc(f.label)}</label><input type="url" id="${id}" data-k="${esc(f.k)}" placeholder="https://www.canva.com/design/..." value="${esc(v || "")}" ${dis}>`;
  return `<label for="${id}">${esc(f.label)}</label><input type="text" id="${id}" data-k="${esc(f.k)}" value="${esc(v || "")}" ${dis}>`;
}
const preview = (ref, mime) => (mime === "application/pdf" || /pdf/i.test(mime || "")) ? `<a href="/img/${esc(ref)}" target="_blank" rel="noopener">Yüklediğin PDF'i aç</a>` : `<img class="thumb" src="/img/${esc(ref)}" alt="Yüklediğin dosya">`;
const statusBox = (s) => s.status === "draft" ? "" : `<div class="status ${s.status}">${{ submitted: "Teslim ettin. Öğretmenin bakacak.", approved: "Öğretmenin onayladı. Tebrikler!", returned: "Öğretmenin düzeltme istedi. Notunu oku, düzelt ve yeniden teslim et." }[s.status] || ""}${s.feedback ? `<div class="fb"><b>Öğretmenin notu:</b> ${esc(s.feedback)}</div>` : ""}</div>`;

async function upload(file) {
  let mime = file.type, data;
  if (mime === "application/pdf") {
    if (file.size > 1_000_000) throw new Error("PDF en fazla 1 MB olabilir. Canva'dan PNG olarak indir.");
    data = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.readAsDataURL(file); });
  } else if (/^image\//.test(mime)) {
    const img = await createImageBitmap(file);
    const s = Math.min(1, 1400 / Math.max(img.width, img.height));
    const cv = document.createElement("canvas"); cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
    const cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height);
    let q = 0.88; data = cv.toDataURL("image/jpeg", q).split(",")[1];
    while (data.length > 1_300_000 && q > 0.4) { q -= 0.12; data = cv.toDataURL("image/jpeg", q).split(",")[1]; }
    mime = "image/jpeg";
  } else throw new Error("Sadece resim (PNG, JPG) ya da PDF yükleyebilirsin.");
  return api("/api/upload", { mime, data, name: file.name });
}

/* ================================================================ oyun sayfası */
async function renderGame(key) {
  if (!H) H = await api("/api/home");
  const g = GAMES.find((x) => x.key === key);
  if (!g) { location.hash = "#oyunlar"; return; }
  app.innerHTML = topbar() + `<main class="wrap"><section class="whead"><a href="#oyunlar" style="color:#cfc8f5">← Oyun Köşesi</a><h1>${esc(g.ad)}</h1></section><div class="card" id="gbox"></div>
    ${key === "piksel" && H.prog.find((p) => p.week_id === 0)?.data?.games?.piksel?.pix ? `<div class="card" style="margin-top:16px"><h3>Son kaydettiğin piksel eserin</h3><div class="pixgrid" style="max-width:240px">${H.prog.find((p) => p.week_id === 0).data.games.piksel.pix.split("").map((c) => `<div style="background:${PIX_COLS[+c]}"></div>`).join("")}</div></div>` : ""}</main><footer></footer>`;
  bindTop(); setAskCtx(["oyun", "teslim"]);
  event("game_open", key);
  const gdata = ME0().games?.[key];
  const cb = key === "kitap"
    ? async (k) => { await api("/api/submission", { weekId: 0, blockId: "kitap-" + k.id, data: { ad: k.baslik, kitap: { baslik: k.baslik, tur: k.tur, yazar: k.yazar, sayfalar: k.sayfalar.map((p) => p.m) } }, submit: true }); event("kitap_yayin", k.baslik); }
    : async (res) => { await saveGame(key, res); const g0 = H?.prog.find((p) => p.week_id === 0); if (g0) { g0.data.games = { ...(g0.data.games || {}), [key]: { ...res, at: Date.now() } }; } };
  GAME_FN[key]($("#gbox"), cb, gdata);
}

/* ================================================================ lab sayfası */
/* ================================================================ Çarşı: loncalar + mağaza */
async function renderCarsi() {
  H = await api("/api/home");
  app.innerHTML = topbar() + `<main class="wrap wide"><section class="whead" style="--c:#e5b42c"><a href="#oyunlar" style="color:#cfc8f5">← Oyun Köşesi</a><h1>🛒 Çarşı: Loncalar ve Mağaza</h1><p style="color:#e3defc;font-size:18px;margin:0">Oyunlardan kazandığın akçelerle unvan, çerçeve, dükkân ve kafe süsleri, oyun özellikleri satın al. Bir loncaya katıl!</p></section><div class="card" id="cbox"></div></main><footer></footer>`;
  bindTop(); event("game_open", "carsi"); await carsiSayfa($("#cbox"), api);
}
/* ================================================================ TÜBİTAK Proje Lab */
async function renderProje() {
  H = await api("/api/home"); const r = await api("/api/proje");
  app.innerHTML = topbar() + `<main class="wrap wide"><section class="whead" style="--c:#13b5a8"><a href="#erken" style="color:#cfc8f5">← Erken bitirenler</a><h1>🧪 TÜBİTAK Proje Lab</h1><p style="color:#e3defc;font-size:18px;margin:0">Kendi sorunu bul, araştır, raporunu yaz. 2204-B Ortaokul Öğrencileri Araştırma Projeleri Yarışması'na adım adım hazırlan. Yazdıkların kendiliğinden kaydedilir.</p></section><div class="card" id="pbox"></div></main><footer>Projen yalnızca öğretmenine görünür.</footer>`;
  bindTop(); event("lab_open", "proje");
  const mk = (P, submit) => api("/api/submission", { weekId: 0, blockId: "proje-tubitak", data: { proje: P, ad: P.baslik || "", adim: Object.values(P.bitti || {}).filter(Boolean).length }, submit });
  proje($("#pbox"), { data: r.proje, feedback: r.status === "returned" ? r.feedback : r.feedback || "", draft: (P) => mk(P, false), submit: (P) => mk(P, true),
    adim: async (n) => { const g0 = H?.prog.find((p) => p.week_id === 0); if (g0) g0.data.proje_adim = n; await api("/api/progress", { weekId: 0, data: { proje_adim: n } }).catch(() => {}); } });
}

async function renderLab(key) {
  H = await api("/api/home");
  const a = LABS.find((x) => x.key === key); if (!a) { location.hash = "#lablar"; return; }
  const mine = () => myWorks().filter((s) => s.data.atolye === a.ad);
  app.innerHTML = topbar() + `<main class="wrap wide"><section class="whead" style="--c:${a.renk}"><a href="#lablar" style="color:#cfc8f5">← Lab'lar</a><h1>${a.ikon} ${esc(a.ad)}</h1><p style="color:#e3defc;font-size:18px;margin:0">${esc(a.kisa)}</p>
    <div class="row" style="margin-top:10px">${LABS.filter((x) => x.key !== key).map((x) => `<a class="btn3" href="#lab-${x.key}" style="text-decoration:none">${x.ikon} ${esc(x.ad)}</a>`).join("")}</div></section>
    <div class="card" id="abox"></div><div id="amine" class="sec"></div></main><footer>Eserlerin yalnızca öğretmenine görünür.</footer>`;
  bindTop(); setAskCtx(["atolye", "oyun"]); event("lab_open", key);
  const showMine = () => { const m = mine(); $("#amine").innerHTML = m.length ? `<h2>Bu lab'daki eserlerim</h2>${workGrid(m)}` : ""; };
  showMine();
  LAB_FN[key]($("#abox"), { save: async (cv, meta) => { await saveWork(cv, meta); H = await api("/api/home"); showMine(); } });
}

/* ================================================================ ilk giriş: ders tanıtımı → konular → karakter → rol */
async function renderOnboard(edit = false) {
  if (!H) H = await api("/api/home");
  const av = { govde: "yuvarlak", goz: "iri", agiz: "gulus", bas: "sac", aksesuar: "yok", desen: "duz", c1: "#ff8a3d", c2: "#3b6fd8", ...(ME0().avatar || {}) };
  let role = ME0().role || "", step = edit ? 2 : 0, raf = 0;
  const months = {}; YEAR_WEEKS.forEach((w) => { const m = (w.date_label.match(/(Eylül|Ekim|Kasım|Aralık|Ocak|Şubat|Mart|Nisan|Mayıs|Haziran)/g) || ["?"]).pop(); (months[m] ||= []).push(w); });
  const OPT = { govde: [["yuvarlak", "Yuvarlak"], ["kare", "Kare"], ["uzun", "Uzun"], ["damla", "Damla"], ["yildiz", "Yıldız"]], goz: [["iri", "İri"], ["nokta", "Nokta"], ["mutlu", "Gülen"], ["kararli", "Kararlı"], ["gozluk", "Gözlüklü"], ["tek", "Tek göz"]], agiz: [["gulus", "Gülüş"], ["kocaman", "Kocaman"], ["dil", "Dil"], ["sasir", "Şaşkın"], ["disli", "Dişli"]], bas: [["sac", "Saç"], ["kulak", "Kedi kulağı"], ["anten", "Anten"], ["tac", "Taç"], ["sapka", "Şapka"], ["boynuz", "Koçboynuzu"], ["yok", "Yok"]], aksesuar: [["yok", "Yok"], ["pelerin", "Pelerin"], ["firca", "Sihirli fırça"], ["kalkan", "Kilim kalkan"], ["kanat", "Kanat"]], desen: [["duz", "Düz"], ["cizgili", "Çizgili"], ["noktali", "Puantiyeli"], ["kilim", "Kilim motifli"]] };
  const C1 = ["#ff8a3d", "#3b6fd8", "#3da35d", "#a98bff", "#e8455b", "#13b5a8", "#ffc83d", "#f2c48d"], C2 = ["#3b6fd8", "#ffc83d", "#1b1536", "#ffffff", "#e8455b", "#3da35d"];
  const draw = () => {
    cancelAnimationFrame(raf);
    const dots = `<div class="obdots">${["Ders", "Konular", "Karakter", "Rol"].map((t, i) => `<span class="${i === step ? "on" : i < step ? "ok" : ""}">${i + 1}. ${t}</span>`).join("")}</div>`;
    let body = "";
    if (step === 0) body = `<h1>Dijital Sanatlar Atölyesi'ne hoş geldin!</h1><p class="lead">Dijital Sanatlar, sanatı bilgisayarla buluşturan bir derstir. Burada geleneksel sanatlarımızı tanıyacak, bilgisayarda afiş, karakter, animasyon ve oyun tasarlayacak, eserlerinle bir sergi açacaksın.</p>
      <h3>Bu dersin amacı</h3><div class="goals">${HEDEFLER.map((g, i) => `<div class="goal" style="--c:${["#ff3d8b", "#33e1ff", "#ffc83d", "#7cf29c", "#a98bff"][i]};animation-delay:${i * 0.12}s"><span class="gic">${["🏺", "🧑‍🎨", "🎭", "📣", "🌈"][i]}</span><span>${esc(g)}</span></div>`).join("")}</div>
      <div class="box" style="margin-top:16px"><b>Not kaygısı yok!</b> Deniyoruz, yanılıyoruz, yeniden yapıyoruz. Ürettikçe rozet kazanır, Çırak'tan Usta'ya yükselirsin.</div>`;
    else if (step === 1) body = `<h1>Bu yıl neler yapacağız?</h1><p class="lead">37 haftalık yolculuğumuz. Her ay yeni bir konu, yeni bir lab!</p><div class="obmonths">${Object.entries(months).map(([m, ws], i) => `<div class="obm" style="animation-delay:${i * 0.07}s"><h4>${m}</h4><ul>${ws.map((w) => `<li><span>${roadIcon(w.title)}</span>${esc(w.title)}</li>`).join("")}</ul></div>`).join("")}</div>`;
    else if (step === 2) body = `<h1>Kendi karakterini yarat!</h1><p class="lead">Bu karakter atölyede seni temsil edecek. Sonra istediğin zaman değiştirebilirsin.</p>
      <div class="obchar"><canvas id="obAv" width="340" height="340"></canvas><div>${Object.entries(OPT).map(([k, o]) => `<h4>${{ govde: "Gövde", goz: "Gözler", agiz: "Ağız", bas: "Baş", aksesuar: "Aksesuar", desen: "Desen" }[k]}</h4><div class="seg">${o.map(([v, t]) => `<button data-ok="${k}" data-ov="${v}" class="${av[k] === v ? "on" : ""}">${t}</button>`).join("")}</div>`).join("")}
      <h4>Renkler</h4><div class="pal">${C1.map((c) => `<button data-c1="${c}" style="background:${c}" class="${av.c1 === c ? "on" : ""}" aria-label="renk"></button>`).join("")}</div><div class="pal" style="margin-top:6px">${C2.map((c) => `<button data-c2="${c}" style="background:${c}" class="${av.c2 === c ? "on" : ""}" aria-label="ikinci renk"></button>`).join("")}</div></div></div>`;
    else body = `<h1>Hangi dijital sanatçı olacaksın?</h1><p class="lead">Bir rol seç. Bütün lab'ları yine kullanacaksın; rolün senin uzmanlık alanın olacak. Eser yaptıkça rozet kazanıp Çırak → Kalfa → Usta olacaksın.</p>
      <div class="roles">${ROLES.map((r) => `<button class="role ${role === r.k ? "on" : ""}" data-role="${r.k}"><span class="ric">${r.ikon}</span><b>${esc(r.ad)}</b><span class="small">${esc(r.acik)}</span></button>`).join("")}</div>`;
    app.innerHTML = `<main class="wrap ob">${dots}<div class="card obcard">${body}<div class="row" style="justify-content:space-between;margin-top:18px">${step && !(edit && step === 2) ? `<button class="btn2" id="obB">← Geri</button>` : "<span></span>"}<button class="btn" id="obN">${step === 3 ? "Atölyeye gir! 🚀" : "İleri →"}</button></div></div></main>`;
    $("#askBtn").classList.add("hide");
    if (step === 2) { const cv = $("#obAv"); let t0 = performance.now(); const lp = () => { if (!document.body.contains(cv)) return; drawAvatar(cv, av, (performance.now() - t0) / 1000); raf = requestAnimationFrame(lp); }; lp();
      $$("[data-ok]").forEach((b) => b.onclick = () => { av[b.dataset.ok] = b.dataset.ov; $$(`[data-ok="${b.dataset.ok}"]`).forEach((x) => x.classList.toggle("on", x === b)); });
      $$("[data-c1]").forEach((b) => b.onclick = () => { av.c1 = b.dataset.c1; $$("[data-c1]").forEach((x) => x.classList.toggle("on", x === b)); });
      $$("[data-c2]").forEach((b) => b.onclick = () => { av.c2 = b.dataset.c2; $$("[data-c2]").forEach((x) => x.classList.toggle("on", x === b)); }); }
    if (step === 3) $$("[data-role]").forEach((b) => b.onclick = () => { role = b.dataset.role; $$("[data-role]").forEach((x) => x.classList.toggle("on", x === b)); });
    $("#obB") && ($("#obB").onclick = () => { step--; draw(); });
    $("#obN").onclick = async () => {
      if (step === 3 && !role) return toast("Bir rol seç.");
      if (step < 3 && !(edit && step === 2)) { step++; draw(); return; }
      const data = { avatar: av, ...(role ? { role } : {}) };
      const g0 = H.prog.find((p) => p.week_id === 0); if (g0) Object.assign(g0.data, data); else H.prog.push({ week_id: 0, data });
      await api("/api/progress", { weekId: 0, data }).catch(() => {});
      if (!H.me.tour_done) { await api("/api/tour-done", {}).catch(() => {}); H.me.tour_done = 1; }
      confetti(); toast(edit ? "Karakterin güncellendi!" : "Rozet kazandın: Karakter Yaratıcı 🦸"); location.hash = "#ana"; route();
    };
  };
  draw();
}

/* ================================================================ atölye sayfası */
async function renderAtolye(key) {
  H = await api("/api/home");
  const a = ATOLYE.find((x) => x.key === key);
  if (!a) { location.hash = "#atolyeler"; return; }
  const mine = () => myWorks().filter((s) => s.data.atolye === a.ad);
  app.innerHTML = topbar() + `<main class="wrap wide"><section class="whead" style="--c:${a.renk}"><a href="#atolyeler" style="color:#cfc8f5">← Atölyeler</a><h1>${esc(a.ad)}</h1><p style="color:#e3defc;font-size:18px;margin:0">${esc(a.kisa)}</p>
    <div class="row" style="margin-top:10px">${ATOLYE.filter((x) => x.key !== key).map((x) => `<a class="btn3" href="#atolye-${x.key}" style="text-decoration:none">${esc(x.ad)}</a>`).join("")}</div></section>
    <div class="card" id="abox"></div><div id="amine" class="sec"></div></main><footer>Eserlerin yalnızca öğretmenine görünür.</footer>`;
  bindTop(); setAskCtx(["atolye", "oyun"]);
  event("atolye_open", key);
  const showMine = () => { const m = mine(); $("#amine").innerHTML = m.length ? `<h2>Bu atölyedeki eserlerim</h2>${workGrid(m)}` : ""; };
  showMine();
  ATOLYE_FN[key]($("#abox"), { save: async (cv, meta) => { await saveWork(cv, meta); H = await api("/api/home"); showMine(); } });
}
// Ana sayfa atölye kartı küçük resimleri
function atPreview(c, k) {
  const x = c.getContext("2d"), W = c.width, Hh = c.height; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  if (k === "ebru") { x.fillStyle = "#efe6cf"; x.fillRect(0, 0, W, Hh); const cs = ["#1d3f8f", "#c8302e", "#e5b42c", "#2f7d5b", "#f4ecd8"]; for (let i = 0; i < 60; i++) { const cx0 = r() * W, cy = r() * Hh, rad = 6 + r() * 26; x.fillStyle = cs[i % 5]; x.beginPath(); for (let t = 0; t <= 40; t++) { const a = t / 40 * 6.283, px = cx0 + Math.cos(a) * rad, py = cy + Math.sin(a) * rad; const ox = 22 * Math.sin(py / 18); t ? x.lineTo(px + ox, py) : x.moveTo(px + ox, py); } x.fill(); } }
  else if (k === "cini") { x.fillStyle = "#fbf8f0"; x.fillRect(0, 0, W, Hh); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const X = i * 95 - 10, Y = j * 95 - 40; x.strokeStyle = "#1a1a1a"; x.lineWidth = 2; x.fillStyle = (i + j) % 2 ? "#1f4e9c" : "#1fa3a8"; x.beginPath(); x.ellipse(X + 47, Y + 47, 30, 14, (i + j) * 0.8, 0, 6.283); x.fill(); x.stroke(); x.fillStyle = "#c8302e"; x.beginPath(); x.arc(X + 47, Y + 47, 9, 0, 6.283); x.fill(); x.stroke(); } }
  else if (k === "kilim") { const cs = ["#a8272b", "#23305e", "#d39b2a", "#efe4cc"]; const P = 12; for (let y = 0; y < Hh / P; y++) for (let i = 0; i < W / P; i++) { const d = Math.abs((i % 10) - 5) + Math.abs((y % 10) - 5); x.fillStyle = d < 2 ? cs[3] : d < 4 ? cs[1] : d === 4 ? cs[2] : cs[0]; x.fillRect(i * P, y * P, P, P); } }
  else { x.fillStyle = "#1d2f6f"; x.fillRect(0, 0, W, Hh); const g = x.createLinearGradient(0, 0, W, Hh); g.addColorStop(0, "#8a6a12"); g.addColorStop(0.5, "#f3d77a"); g.addColorStop(1, "#9c7414"); x.fillStyle = g; x.strokeStyle = g; x.translate(W / 2, Hh / 2); for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-14, -30, -6, -70, 0, -86); x.bezierCurveTo(6, -70, 14, -30, 0, 0); x.fill(); } x.beginPath(); x.lineWidth = 3; x.arc(0, 0, 92, 0, 6.283); x.stroke(); x.setTransform(1, 0, 0, 1, 0, 0); }
}

/* ================================================================ Usta Asistan */
let askTags = ["giris", "teslim"];
function setAskCtx(tags) { askTags = tags; if (!$("#askPanel").classList.contains("hide")) listFaq(); }
function listFaq() {
  const q = $("#askQ").value.trim().toLocaleLowerCase("tr");
  let items = FAQ.map((f, i) => ({ f, i }));
  if (q) {
    const w = q.split(/\s+/).filter((x) => x.length > 1);
    items = items.map((o) => ({ ...o, s: w.filter((x) => (o.f[1] + " " + o.f[2]).toLocaleLowerCase("tr").includes(x)).length })).filter((o) => o.s).sort((a, b) => b.s - a.s);
  } else items = items.filter((o) => askTags.includes(o.f[0]));
  $("#askCtx").innerHTML = q ? `<b>${items.length} cevap bulundu</b>` : "<b>Bu sayfada sık sorulanlar</b>";
  const list = items.length ? items : FAQ.map((f, i) => ({ f, i }));
  $("#askList").innerHTML = list.slice(0, 14).map((o) => `<details class="faq" data-f="${o.i}"><summary>${esc(o.f[1])}</summary><div>${esc(o.f[2])}</div></details>`).join("") + (q && !items.length ? `<p class="small">Tam eşleşme bulamadım; aşağıdan öğretmenine sorabilirsin.</p>` : "");
  $$("#askList details").forEach((d) => d.ontoggle = () => { if (d.open) event("assistant", FAQ[+d.dataset.f][1]); });
}
function closeAsk() { $("#askPanel").classList.add("hide"); $("#askBtn").setAttribute("aria-expanded", "false"); }
$("#askBtn").onclick = () => { const hidden = $("#askPanel").classList.toggle("hide"); $("#askBtn").setAttribute("aria-expanded", String(!hidden)); if (!hidden) { listFaq(); $("#askQ").focus(); } };
$("#askClose").onclick = closeAsk;
$("#askQ").oninput = listFaq;
$("#askSend").onclick = async () => {
  try { await api("/api/question", { text: $("#askTeacher").value }); $("#askTeacher").value = ""; toast("Sorun öğretmenine gitti. Cevabı ana sayfada 'Sorularım'da görünecek."); }
  catch (e) { toast(e.message); }
};

route();
