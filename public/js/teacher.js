// Dijital Sanatlar Atölyesi — öğretmen paneli
import { TEST, TEST_NAMES, FAQ, LESSONS, QUIZ, STEPS, GAMES } from "./content.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $("#app");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toast = (m) => { const t = document.createElement("div"); t.className = "toast"; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); };
const store = { get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch {} } };
let TOKEN = store.get("dsa-teacher");
async function api(path, data) {
  const opt = { headers: { "content-type": "application/json" } };
  if (TOKEN) opt.headers.authorization = "Bearer " + TOKEN;
  if (data !== undefined) { opt.method = "POST"; opt.body = JSON.stringify(data); }
  const r = await fetch(path, opt); const j = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== "/api/t/login") { TOKEN = null; store.set("dsa-teacher", null); login(); throw new Error(j.error || "Oturum kapandı."); }
  if (!r.ok) throw new Error(j.error || "Bir sorun oldu.");
  return j;
}
const fmt = (t) => t ? new Date(t).toLocaleString("tr-TR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "–";
const ago = (t) => { if (!t) return "–"; const m = Math.round((Date.now() - t) / 60000); return m < 2 ? "şimdi çevrimiçi" : m < 60 ? m + " dk önce" : m < 1440 ? Math.round(m / 60) + " sa önce" : fmt(t); };
const ST = { draft: "Taslak", submitted: "Teslim edildi", approved: "Onaylandı", returned: "Düzeltme istendi" };
const fileLink = (ref) => `<a href="/img/${esc(ref)}" target="_blank" rel="noopener"><img src="/img/${esc(ref)}" alt="öğrenci dosyası" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'Dosyayı aç (PDF)'}))"></a>`;

/* ================================================================ giriş */
function login() {
  app.innerHTML = `<main class="wrap" style="max-width:440px;padding-top:16vh"><div class="card"><h2>Öğretmen paneli</h2><label for="pw">Şifre</label><input id="pw" type="password" autocomplete="current-password"><p class="err" id="e"></p><button class="btn" id="go" style="width:100%">Giriş</button><p class="small muted">Şifre, Cloudflare'de TEACHER_PASSWORD olarak tanımladığın şifredir.</p></div></main>`;
  const go = async () => { try { const r = await api("/api/t/login", { password: $("#pw").value }); TOKEN = r.token; store.set("dsa-teacher", TOKEN); main(); } catch (e) { $("#e").textContent = e.message; } };
  $("#go").onclick = go; $("#pw").onkeydown = (e) => e.key === "Enter" && go();
}

/* ================================================================ iskelet */
let TAB = "genel", O = null;
async function main() {
  O = await api("/api/t/overview");
  app.innerHTML = `<header class="top"><div class="wrap"><span class="logo">Dijital Sanatlar Atölyesi · Öğretmen</span><div class="me"><a class="btn3" href="/" target="_blank" style="text-decoration:none;padding:10px 16px;border-radius:14px">Öğrenci ekranı</a><button class="btn3" id="out">Çıkış</button></div></div></header>
  <main class="wrap"><div class="tabsT">${[["genel", "Genel bakış"], ["teslim", `Teslimler${O.pending ? ` (${O.pending})` : ""}`], ["eser", "🖼️ Eser galerisi"], ["senlik", "🔬 Bilim şenliği seçkisi"], ["proje", "🧪 TÜBİTAK projeleri"], ["test", "Testler"], ["hafta", "Haftalar ve içerik"], ["soru", `Sorular${O.qOpen ? ` (${O.qOpen})` : ""}`], ["duvar", "Başarılar duvarı"], ["veri", "Veriyi dışa aktar"]].map(([k, t]) => `<button data-t="${k}" class="${TAB === k ? "on" : ""}">${t}</button>`).join("")}</div><div id="view"></div></main>`;
  $("#out").onclick = () => { TOKEN = null; store.set("dsa-teacher", null); login(); };
  $$("[data-t]").forEach((b) => b.onclick = () => { TAB = b.dataset.t; main(); });
  try { await VIEW[TAB]($("#view")); } catch (e) { $("#view").innerHTML = `<p class="err">${esc(e.message)}</p>`; }
}
const taskBlocks = () => O.weeks.flatMap((w) => w.blocks.filter((b) => b.t === "task").map((b) => ({ w, b })));

const TK = ["Göreve uygun", "Özgün / kendi emeği", "Okunaklı ve düzenli", "Emek ve özen görülüyor", "Sergiye hazır"];
async function eserView(v, onlySel) {
  const d = await api("/api/t/eserler"); let E = d.eserler; const cls = [...new Set(E.map((e) => e.cls))].sort(), labs = [...new Set(E.map((e) => e.data.atolye || "?"))].sort();
  v.innerHTML = `${onlySel ? `<div class="box" style="margin-bottom:10px"><b>Bilim şenliği seçkisi:</b> Galeride ⭐ ile seçtiğin eserler burada. "Hepsini yazdır" ile A4 olarak basabilir, tek tek indirebilirsin.</div><div class="row"><button class="btn" id="prAll">🖨️ Hepsini A4 yazdır</button><button class="btn" id="prA3">🖨️ Hepsini A3 yazdır (poster)</button><button class="btn2" id="dlAll">⬇️ Hepsini indir</button></div>` : ""}
    <div class="row" style="margin:10px 0"><select id="gC" style="width:auto"><option value="">Bütün şubeler</option>${cls.map((c) => `<option>${esc(c)}</option>`).join("")}</select><select id="gL" style="width:auto"><option value="">Bütün lab/atölyeler</option>${labs.map((c) => `<option>${esc(c)}</option>`).join("")}</select><select id="gS" style="width:auto"><option value="">Her durum</option><option value="submitted">Bakılacak</option><option value="approved">Onaylı</option><option value="returned">Düzeltme istendi</option></select><span class="small muted" id="gN"></span></div><div class="egal" id="gal"></div>`;
  const draw = () => {
    const c = $("#gC").value, l = $("#gL").value, st = $("#gS").value;
    const L = E.filter((e) => (!onlySel || e.data._senlik) && (!c || e.cls === c) && (!l || e.data.atolye === l) && (!st || e.status === st));
    $("#gN").textContent = L.length + " eser";
    $("#gal").innerHTML = L.map((e) => `<div class="ecard ${e.data._senlik ? "sel" : ""}" data-e="${e.id}"><a href="/img/${esc(e.data.eser)}" target="_blank"><img src="/img/${esc(e.data.eser)}" loading="lazy" alt=""></a>
      <div class="ein"><b>${esc(e.data.ad || "")}</b><span class="small">${esc(e.cls)} · ${esc(e.name)}</span><span class="small muted">${esc(e.data.atolye || "")} · ${esc(e.week_title || "")}</span>${e.data.not ? `<span class="small">💬 ${esc(e.data.not)}</span>` : ""}
      ${e.data.kontrol ? `<span class="small" style="color:#11703a">Öğrenci kontrol listesi: ✓ ${esc(e.data.kontrol)}</span>` : ""}
      <div class="tk">${TK.map((t) => `<label><input type="checkbox" data-tk="${esc(t)}" ${(e.data._tk || []).includes(t) ? "checked" : ""}>${esc(t)}</label>`).join("")}</div>
      <div class="row">${e.status === "approved" ? `<span class="pill ok">Onaylı ✓</span>` : `<button class="btn" data-st="approved">Onayla</button>`}<button class="btn2" data-st="returned">Düzeltme iste</button><button class="btn2 star" data-sel>${e.data._senlik ? "⭐ Seçildi" : "☆ Şenliğe seç"}</button><a class="btn2" href="/img/${esc(e.data.eser)}" download="${esc((e.cls + "-" + e.name + "-" + (e.data.ad || "eser")).replace(/[^\wçğıöşüÇĞİÖŞÜ-]+/g, "_"))}.jpg">⬇️</a></div></div></div>`).join("") || "<p>Henüz eser yok.</p>";
    $$("[data-e]").forEach((card) => { const e = E.find((x) => x.id === +card.dataset.e);
      $$("[data-tk]", card).forEach((cb) => cb.onchange = async () => { e.data._tk = $$("[data-tk]", card).filter((x) => x.checked).map((x) => x.dataset.tk); await api("/api/t/flag", { id: e.id, tk: e.data._tk }); });
      $("[data-sel]", card).onclick = async () => { e.data._senlik = !e.data._senlik; await api("/api/t/flag", { id: e.id, senlik: e.data._senlik }); draw(); };
      $$("[data-st]", card).forEach((b) => b.onclick = async () => { const fb = b.dataset.st === "returned" ? window.prompt("Öğrenciye kısa not (ne düzeltmeli?)", e.feedback || "") : e.feedback || ""; if (fb === null) return; await api("/api/t/review", { id: e.id, status: b.dataset.st, feedback: fb, score: "" }); e.status = b.dataset.st; e.feedback = fb; draw(); });
    });
  };
  ["#gC", "#gL", "#gS"].forEach((q) => $(q).onchange = draw); draw();
  if (onlySel) {
    const sel = () => E.filter((e) => e.data._senlik);
    const pr = (size) => { const f = document.createElement("iframe"); f.style.cssText = "position:fixed;width:0;height:0;border:0"; document.body.appendChild(f); f.contentDocument.write(`<html><head><style>@page{size:${size};margin:8mm}body{font-family:Arial}div{page-break-after:always;text-align:center}img{max-width:100%;max-height:${size === "A3" ? "390mm" : "260mm"}}</style></head><body>${sel().map((e) => `<div><img src="${location.origin}/img/${esc(e.data.eser)}"><p>${esc(e.data.ad || "")} · ${esc(e.cls)} ${esc(e.name)}</p></div>`).join("")}</body></html>`); f.contentDocument.close(); setTimeout(() => { f.contentWindow.print(); setTimeout(() => f.remove(), 3000); }, 1500); };
    $("#prAll").onclick = () => pr("A4"); $("#prA3").onclick = () => pr("A3");
    $("#dlAll").onclick = () => sel().forEach((e, i) => setTimeout(() => { const a = document.createElement("a"); a.href = "/img/" + e.data.eser; a.download = `${e.cls}-${e.name}-${e.data.ad || "eser"}.jpg`; a.click(); }, i * 400));
  }
}
const VIEW = {
  async eser(v) { await eserView(v, false); },
  async senlik(v) { await eserView(v, true); },
  async proje(v) {
    const d = await api("/api/t/projeler"); const L = d.projeler;
    const ST = ["Yarışmayı tanı", "Konu", "Soru ve hipotez", "Kaynaklar", "Yöntem ve etik", "Takvim", "Veri", "Rapor"], KEYS = ["tanis", "konu", "soru", "kaynak", "yontem", "takvim", "veri", "rapor"];
    const row = (lab, val) => val ? `<p><b>${lab}:</b> ${esc(val).replace(/\n/g, "<br>")}</p>` : "";
    v.innerHTML = `<p class="sub">Öğrencilerin TÜBİTAK 2204-B Proje Lab'daki çalışmaları. Taslaklar kendiliğinden kaydedilir; "Gönderildi" olanlar danışmanlık için size yollananlar. Not yazmak için "Düzeltme iste" deyin: öğrenci notu Proje Lab'ın en üstünde görür.</p>
      ${L.length ? "" : "<p class='muted'>Henüz Proje Lab'ı açan öğrenci yok.</p>"}<div class="pj-tlist">${L.map((e) => { const P = e.data, n = KEYS.filter((k) => P.bitti?.[k]).length, ad = (P.fikir || [])[P.secim];
      return `<details class="card pj-t" data-id="${e.id}"><summary><b>${esc(e.name)}</b> <span class="pill">${esc(e.cls)}</span> · ${esc(P.baslik || ad || "Konu seçilmedi")} <span class="pill ${e.status === "submitted" ? "warn" : e.status === "approved" ? "ok" : ""}">${{ draft: "Taslak", submitted: "Gönderildi", returned: "Düzeltme istendi", approved: "Onaylandı" }[e.status] || e.status}</span><div class="pbar" style="margin-top:6px"><i style="width:${n / 8 * 100}%"></i></div><span class="small">${n}/8 adım: ${ST.filter((_, i) => P.bitti?.[KEYS[i]]).join(", ") || "-"}</span></summary>
        ${row("Seçtiği fikir", ad)}${row("Araştırma sorusu", P.soruM)}${row("Hipotez", P.hipo)}${row("Değişkenler", P.bag ? `Değiştirdiği: ${P.bag} · Ölçtüğü: ${P.olc} · Sabit: ${P.sabit || "-"}` : "")}${row("Amaç", P.amac)}${row("Yöntem türü", P.ytur)}${row("Malzemeler", P.malz)}${row("Adımlar", P.adimlar)}${row("Örneklem/tekrar", P.tekrar)}
        ${P.etik && Object.values(P.etik).some(Boolean) ? `<p class="err"><b>Etik/izin gerekebilir:</b> ${Object.keys(P.etik).filter((k) => P.etik[k]).map((k) => ({ insan: "insan katılımcı", anket: "anket", hayvan: "canlı hayvan", kimya: "kimyasal/ısı/elektrik", kurum: "okul dışı kurum" }[k])).join(", ")}</p>` : ""}
        ${(P.kaynaklar || []).length ? `<p><b>Kaynaklar (${P.kaynaklar.length}):</b></p><ol>${P.kaynaklar.map((k) => `<li>${esc(k.y)} (${esc(k.t)}). <i>${esc(k.b)}</i> ${esc(k.u || "")}</li>`).join("")}</ol>` : ""}
        ${row("Benzer projelerden farkı", P.fark)}${row("Bulgular", P.bulgu)}${row("Sonuç", P.sonuc)}${row("Öneriler", P.oneri)}${row("Özet", P.ozet)}
        ${e.feedback ? `<p class="small"><b>Son notunuz:</b> ${esc(e.feedback)}</p>` : ""}
        <div class="row"><button class="btn2" data-pst="returned">✏️ Not yaz / düzeltme iste</button><button class="btn" data-pst="approved">✅ Onayla (proje tamam)</button></div></details>`; }).join("")}</div>`;
    v.querySelectorAll("[data-pst]").forEach((b) => b.onclick = async () => { const card = b.closest("[data-id]"), id = +card.dataset.id, e = L.find((x) => x.id === id); const fb = b.dataset.pst === "returned" ? window.prompt("Öğrenciye kısa not (bir sonraki adım ne olmalı?)", e.feedback || "") : e.feedback || ""; if (fb === null) return; await api("/api/t/review", { id, status: b.dataset.pst, feedback: fb, score: "" }); VIEW.proje(v); });
  },
  /* ------------------------------------------------ genel */
  async genel(v) {
    const tb = taskBlocks();
    const clsList = [...new Set(O.students.map((s) => s.cls))];
    const sub = {}; O.subs.forEach((s) => sub[s.student_id + ":" + s.week_id + ":" + s.block_id] = s.status);
    const tst = {}; O.tests.forEach((t) => tst[t.student_id + ":" + t.test] = t.score);
    const online = O.students.filter((s) => Date.now() - s.last_seen < 5 * 60000).length;
    v.innerHTML = `<div class="kpi"><div><b>${O.students.length}</b>kayıtlı öğrenci</div><div><b>${online}</b>şu an çevrimiçi</div><div><b>${O.pending}</b>bakılacak teslim</div><div><b>${O.qOpen}</b>cevap bekleyen soru</div></div>
    <div class="row" style="margin-bottom:10px"><label for="fc" style="margin:0">Şube</label><select id="fc" style="width:auto"><option value="">Hepsi</option>${clsList.map((c) => `<option>${c}</option>`).join("")}</select><span class="small muted">Satıra tıkla: öğrencinin bütün hareketleri, cevapları ve dosyaları açılır. Renkler: <span class="dot draft"></span>taslak <span class="dot submitted"></span>teslim <span class="dot approved"></span>onay <span class="dot returned"></span>düzeltme</span></div>
    <div class="scroll"><table><thead><tr><th>Şube</th><th>Ad Soyad</th><th>Son görülme</th><th>Ön test</th><th>Son test</th><th>Gecikmeli</th>${tb.map(({ b }) => `<th title="${esc(b.title)}">${esc(b.id)}</th>`).join("")}</tr></thead><tbody id="tb"></tbody></table></div>`;
    const draw = () => {
      const c = $("#fc").value;
      $("#tb").innerHTML = O.students.filter((s) => !c || s.cls === c).map((s) => `<tr class="click" data-s="${s.id}"><td>${esc(s.cls)}</td><td><b>${esc(s.name)}</b></td><td>${ago(s.last_seen)}</td>${["on", "son", "gec"].map((t) => `<td>${tst[s.id + ":" + t] ?? "–"}${tst[s.id + ":" + t] != null ? "/17" : ""}</td>`).join("")}${tb.map(({ w, b }) => { const st = sub[s.id + ":" + w.id + ":" + b.id]; return `<td><span class="dot ${st || ""}" title="${st ? ST[st] : "başlanmadı"}"></span></td>`; }).join("")}</tr>`).join("") || `<tr><td colspan="9">Henüz kayıtlı öğrenci yok.</td></tr>`;
      $$("[data-s]").forEach((r) => r.onclick = () => student(+r.dataset.s));
    };
    $("#fc").onchange = draw; draw();
  },

  /* ------------------------------------------------ teslimler */
  async teslim(v) {
    v.innerHTML = `<div class="row"><select id="fw" style="width:auto"><option value="">Bütün haftalar</option><option value="atolye">Sanat Atölyesi eserleri</option><option value="cikis">Çıkış kartları</option>${O.weeks.map((w) => `<option value="${w.id}">${esc(w.title)}</option>`).join("")}</select><select id="fs" style="width:auto"><option value="submitted">Bakılacaklar</option><option value="">Hepsi</option><option value="approved">Onaylananlar</option><option value="returned">Düzeltme istenenler</option><option value="draft">Taslaklar</option></select></div><div id="list"></div>`;
    const load = async () => {
      const { subs } = await api(`/api/t/submissions?week=${$("#fw").value}&status=${$("#fs").value}`);
      $("#list").innerHTML = subs.length ? subs.map(subCard).join("") : `<p class="muted" style="margin-top:20px">Bu filtrede teslim yok.</p>`;
      bindReview($("#list"), load);
    };
    $("#fw").onchange = $("#fs").onchange = load; load();
  },

  /* ------------------------------------------------ testler */
  async test(v) {
    const d = await api("/api/t/export");
    const by = {}; d.tests.forEach((t) => (by[t.student_id] ||= {})[t.test] = t);
    const rows = d.students.map((s) => ({ s, t: by[s.id] || {} }));
    const both = rows.filter((r) => r.t.on && r.t.son);
    const mean = (a) => a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(2) : "–";
    const itemP = (k) => TEST.map((q, i) => { const a = d.tests.filter((t) => t.test === k); return a.length ? Math.round(a.filter((t) => +t.answers[i] === q[2]).length / a.length * 100) : null; });
    const pOn = itemP("on"), pSon = itemP("son");
    v.innerHTML = `<div class="kpi"><div><b>${d.tests.filter((t) => t.test === "on").length}</b>ön test</div><div><b>${d.tests.filter((t) => t.test === "son").length}</b>son test</div><div><b>${both.length}</b>iki testi de çözen</div><div><b>${mean(both.map((r) => r.t.on.score))} → ${mean(both.map((r) => r.t.son.score))}</b>ortalama (ikisini de çözenler)</div></div>
    <p class="small muted">Bu sayfa betimseldir. Anlamlılık testleri (Wilcoxon ya da bağımlı t, Friedman) için "Veriyi dışa aktar" sekmesindeki madde düzeyindeki CSV'yi SPSS ya da R'ye aktar.</p>
    <h3>Madde doğru yüzdeleri</h3><div class="scroll"><table><thead><tr><th>#</th><th>Soru</th><th>Ön test %</th><th>Son test %</th></tr></thead><tbody>${TEST.map((q, i) => `<tr><td>${i + 1}</td><td>${esc(q[0])}</td><td>${pOn[i] ?? "–"}</td><td>${pSon[i] ?? "–"}</td></tr>`).join("")}</tbody></table></div>
    <h3 style="margin-top:20px">Öğrenci puanları</h3><div class="scroll"><table><thead><tr><th>Şube</th><th>Ad</th><th>Ön</th><th>Son</th><th>Gecikmeli</th><th>Ön test süresi</th><th></th></tr></thead><tbody>${rows.map(({ s, t }) => `<tr><td>${esc(s.cls)}</td><td>${esc(s.name)}</td>${["on", "son", "gec"].map((k) => `<td>${t[k]?.score ?? "–"}</td>`).join("")}<td>${t.on?.started_at ? Math.round((t.on.finished_at - t.on.started_at) / 60000) + " dk" : "–"}</td><td>${["on", "son", "gec"].filter((k) => t[k]).map((k) => `<button class="btn2 small" data-reset="${s.id}:${k}" style="min-height:34px;padding:4px 10px">${TEST_NAMES[k]} sıfırla</button>`).join(" ")}</td></tr>`).join("")}</tbody></table></div>`;
    $$("[data-reset]").forEach((b) => b.onclick = async () => { const [sid, k] = b.dataset.reset.split(":"); if (!confirmBox(`${TEST_NAMES[k]} silinsin mi? Öğrenci testi yeniden çözebilir.`)) return; await api("/api/t/reset-test", { studentId: +sid, test: k }); toast("Silindi."); main(); });
  },

  /* ------------------------------------------------ haftalar */
  async hafta(v) {
    const { weeks } = await api("/api/t/weeks");
    v.innerHTML = `<div class="row" style="justify-content:space-between"><p class="muted" style="margin:0">Her hafta bir içerik sayfasıdır. Yayında olanları öğrenciler görür. Sırayı "Sıra" numarasıyla belirlersin.</p><button class="btn" id="nw">+ Yeni hafta ekle</button></div>
    <div class="scroll" style="margin-top:12px"><table><thead><tr><th>Sıra</th><th>Başlık</th><th>Tarih</th><th>Blok</th><th>Durum</th><th></th></tr></thead><tbody>${weeks.map((w) => `<tr><td>${w.ord}</td><td><b>${esc(w.title)}</b><br><span class="small muted">${esc(w.subtitle || "")}</span></td><td>${esc(w.date_label || "")}</td><td>${w.blocks.length}</td><td>${w.published ? `<span class="pill ok">Yayında</span>` : `<span class="pill">Gizli</span>`}</td><td><button class="btn2" data-e="${w.id}" style="min-height:36px;padding:4px 12px">Düzenle</button> <button class="btn2" data-p="${w.id}" style="min-height:36px;padding:4px 12px">${w.published ? "Gizle" : "Yayınla"}</button></td></tr>`).join("")}</tbody></table></div><div id="ed"></div>`;
    $("#nw").onclick = () => editor({ title: "", subtitle: "", color: "#a98bff", date_label: "", blocks: [{ id: "b1", t: "text", md: "Bu haftanın açıklamasını buraya yaz." }], published: 0, ord: weeks.length + 1 });
    $$("[data-e]").forEach((b) => b.onclick = () => editor(weeks.find((w) => w.id === +b.dataset.e)));
    $$("[data-p]").forEach((b) => b.onclick = async () => { const w = weeks.find((x) => x.id === +b.dataset.p); await api("/api/t/week", { ...w, published: w.published ? 0 : 1 }); toast(w.published ? "Gizlendi." : "Yayınlandı! Öğrenciler artık görebilir."); main(); });
  },

  /* ------------------------------------------------ sorular */
  async soru(v) {
    const { questions } = await api("/api/t/questions");
    v.innerHTML = `<p class="muted">Usta Asistan'da cevap bulamayan öğrencilerin soruları. Cevabın öğrencinin ana sayfasında görünür. Sık gelen soruları <code>content.js</code> içindeki FAQ listesine ekleyebilirsin.</p>` + (questions.map((q) => `<div class="subc"><b>${esc(q.cls)} · ${esc(q.name)}</b> <span class="small muted">${fmt(q.created_at)}</span><p>${esc(q.text)}</p><textarea data-a="${q.id}" placeholder="Cevabın">${esc(q.answer || "")}</textarea><button class="btn" data-save="${q.id}" style="margin-top:8px">${q.answer ? "Cevabı güncelle" : "Cevapla"}</button></div>`).join("") || `<p>Henüz soru yok.</p>`);
    $$("[data-save]").forEach((b) => b.onclick = async () => { await api("/api/t/answer", { id: +b.dataset.save, answer: $(`[data-a="${b.dataset.save}"]`).value }); toast("Cevap gönderildi."); });
  },

  /* ------------------------------------------------ başarılar duvarı */
  async duvar(v) {
    const { wall } = await api("/api/t/wall");
    let items = wall.map((w) => ({ title: w.title, text: w.text, asset: w.asset }));
    const draw = () => {
      v.innerHTML = `<p class="muted">Öğrencilerin ana sayfasında "Tebrikler" başlığı altında görünür. Bitirdiğiniz her projeyi buraya ekleyerek çocukları kutlayabilirsin. İstersen bir görsel (örneğin sergiden bir fotoğraf, yüz göstermeden) ekle.</p>
      ${items.map((w, i) => `<div class="subc"><label>Başlık</label><input data-i="${i}" data-f="title" value="${esc(w.title)}"><label>Tebrik mesajı</label><textarea data-i="${i}" data-f="text">${esc(w.text || "")}</textarea><div class="row" style="margin-top:8px"><input type="file" accept="image/*" data-img="${i}" style="width:auto">${w.asset ? `<img src="/img/${esc(w.asset)}" style="max-height:80px;border-radius:8px" alt="">` : ""}<button class="btn2" data-del="${i}">Sil</button></div></div>`).join("")}
      <div class="row"><button class="btn2" id="add">+ Kart ekle</button><button class="btn" id="sv">Kaydet</button></div>`;
      $$("[data-f]").forEach((x) => x.oninput = () => items[+x.dataset.i][x.dataset.f] = x.value);
      $$("[data-del]").forEach((x) => x.onclick = () => { items.splice(+x.dataset.del, 1); draw(); });
      $$("[data-img]").forEach((x) => x.onchange = async () => { try { const r = await uploadT(x.files[0]); items[+x.dataset.img].asset = r.ref; draw(); } catch (e) { toast(e.message); } });
      $("#add").onclick = () => { items.push({ title: "", text: "" }); draw(); };
      $("#sv").onclick = async () => { await api("/api/t/wall-save", { items: items.filter((w) => w.title) }); toast("Kaydedildi."); };
    };
    draw();
  },

  /* ------------------------------------------------ dışa aktar */
  async veri(v) {
    v.innerHTML = `<div class="card"><h3>Araştırma verisini indir</h3><p>Her dosya Excel'de açılır (noktalı virgül ayraçlı, Türkçe karakterli). Öğrenci adları yerine istersen katılımcı kodu sütununu kullan (K001, K002…; kayıt sırasına göre).</p>
    <div class="row"><button class="btn" data-x="tests">Testler (madde düzeyi, M1–M17)</button><button class="btn" data-x="subs">Teslimler ve cevaplar</button><button class="btn" data-x="prog">İlerleme ve oyunlar</button><button class="btn" data-x="events">Hareket sayıları</button></div>
    <p class="small muted" style="margin-top:12px">Madde düzeyindeki test verisi (1 = doğru, 0 = yanlış) KR-20 ve madde analizi içindir. Rubrik puanlarını teslimlerdeki "Puan" alanına yazdıysan teslimler dosyasında görünür.</p></div>`;
    $$("[data-x]").forEach((b) => b.onclick = async () => {
      const d = await api("/api/t/export");
      const code = {}; d.students.slice().sort((a, b) => a.id - b.id).forEach((s, i) => code[s.id] = "K" + String(i + 1).padStart(3, "0"));
      const stu = {}; d.students.forEach((s) => stu[s.id] = s);
      const wk = {}; d.weeks.forEach((w) => wk[w.id] = w.title);
      const base = (id) => [code[id], stu[id]?.cls, stu[id]?.name];
      let H = [], R = [];
      if (b.dataset.x === "tests") {
        H = ["Kod", "Sube", "Ad", "Test", "Puan", ...TEST.map((_, i) => "M" + (i + 1)), ...TEST.map((_, i) => "Secim" + (i + 1)), "SureDk", "DegistirmeSayisi", "Bitis"];
        R = d.tests.map((t) => [...base(t.student_id), t.test, t.score, ...TEST.map((q, i) => +t.answers[i] === q[2] ? 1 : 0), ...TEST.map((_, i) => "abcd"[+t.answers[i]]), t.started_at ? ((t.finished_at - t.started_at) / 60000).toFixed(1) : "", (t.changes || "").split(",").reduce((a, x) => a + (+x || 0), 0), fmt(t.finished_at)]);
      } else if (b.dataset.x === "subs") {
        const keys = [...new Set(d.subs.flatMap((s) => Object.keys(s.data)))];
        H = ["Kod", "Sube", "Ad", "Hafta", "Gorev", "Durum", "Puan", "OgretmenNotu", "TeslimZamani", ...keys];
        R = d.subs.map((s) => [...base(s.student_id), wk[s.week_id] || (/^atolye-/.test(s.block_id) ? "Sanat Atölyesi" : /^cikis-/.test(s.block_id) ? "Çıkış kartı" : s.week_id), s.block_id, ST[s.status], s.score || "", s.feedback || "", fmt(s.submitted_at), ...keys.map((k) => { const x = s.data[k]; return typeof x === "string" && /^\d+\.[0-9a-f]{16}$/.test(x) ? location.origin + "/img/" + x : x ?? ""; })]);
      } else if (b.dataset.x === "prog") {
        H = ["Kod", "Sube", "Ad", "Hafta", "TamamlanmaYuzdesi", "OkunanDersSayisi", "KontrolDenemeleri", "OyunSonuclari", "TamamlananAdim", "Ham"];
        R = d.prog.map((p) => { const dt = p.data; const les = Object.keys(dt).filter((k) => k.startsWith("les_")).reduce((a, k) => a + dt[k].length, 0); const quiz = Object.keys(dt).filter((k) => /^(quiz|chk)_/.test(k)).map((k) => Object.values(dt[k]).map((q) => q.tries).join("")).join(" "); const games = JSON.stringify(Object.fromEntries(Object.entries(dt).filter(([k]) => k.startsWith("game_") || k === "games").map(([k, x]) => [k, k === "games" ? Object.fromEntries(Object.entries(x).map(([g, r]) => [g, { ...r, pix: undefined }])) : x]))); const steps = Object.keys(dt).filter((k) => k.startsWith("steps_")).reduce((a, k) => a + Object.values(dt[k]).filter(Boolean).length, 0); return [...base(p.student_id), p.week_id ? (wk[p.week_id] || p.week_id) : "Genel (oyun köşesi)", dt.pct ?? "", les, quiz, games, steps, JSON.stringify({ ...dt, games: undefined })]; });
      } else {
        H = ["Kod", "Sube", "Ad", "Hafta", "HareketTuru", "Sayi"];
        R = d.events.map((e) => [...base(e.student_id), e.week_id ? (wk[e.week_id] || e.week_id) : "", e.type, e.n]);
      }
      const q = (x) => `"${String(x ?? "").replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
      const csv = "\ufeff" + [H, ...R].map((r) => r.map(q).join(";")).join("\r\n");
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = `dijital-sanatlar-${b.dataset.x}-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    });
  },
};

/* ================================================================ teslim kartı ve değerlendirme */
function fieldLabel(weekId, blockId, k) {
  const w = O.weeks.find((x) => x.id === weekId); const b = w?.blocks.find((x) => x.id === blockId);
  if (k === "_chal") return "Meydan okuma";
  if (/^cikis-/.test(blockId)) return { his: "Nasıl hissetti", ogrendim: "Ne öğrendi", sevdim: "En çok neyi sevdi", soru: "Aklındaki soru" }[k] || k;
  if (k === "eser") return "Eser"; if (k === "atolye") return "Lab / atölye";
  if (/^atolye-/.test(blockId)) return { eser: "Eser", ad: "Eserin adı", not: "Öğrencinin notu", atolye: "Atölye" }[k] || k;
  if (/^kitap-/.test(blockId)) return { ad: "Kitabın adı", kitap: "Kitap" }[k] || k;
  if (blockId === "proje-tubitak") return { ad: "Proje adı", proje: "Proje özeti" }[k] || k;
  return b?.fields?.find((f) => f.k === k)?.label || k;
}
// Kitap ve TÜBİTAK projesi gibi iç içe verileri okunur göster ([object Object] yerine)
function icVeri(k, v) {
  if (k === "kitap" && v && typeof v === "object") return `<b>${esc(v.baslik || "")}</b> · ${esc(v.tur || "")}${v.yazar ? ` · Yazar: ${esc(v.yazar)}` : ""}${(v.sayfalar || []).map((m, i) => `<p style="margin:6px 0"><span class="small">Sayfa ${i + 1}:</span> ${esc(m || "").replace(/\n/g, "<br>")}</p>`).join("")}`;
  if (k === "proje" && v && typeof v === "object") { const ad = (v.fikir || [])[v.secim]; const r = (l, x) => x ? `<p style="margin:4px 0"><b>${l}:</b> ${esc(x)}</p>` : ""; return `${r("Konu", v.baslik || ad)}${r("Araştırma sorusu", v.soruM)}${r("Hipotez", v.hipo)}${r("Yöntem", v.ytur)}${r("Sonuç", v.sonuc)}<p class="small">Projenin tamamı: 🧪 TÜBİTAK projeleri sekmesinde.</p>`; }
  if (Array.isArray(v)) return esc(v.map((x) => typeof x === "object" ? JSON.stringify(x) : x).join(", "));
  if (v && typeof v === "object") return Object.entries(v).map(([a, b]) => `${esc(a)}: ${esc(typeof b === "object" ? JSON.stringify(b) : b)}`).join("<br>");
  return null;
}
function subCard(s) {
  const entries = Object.entries(s.data || {}).filter(([k]) => !(k === "adim" && s.block_id === "proje-tubitak"));
  return `<div class="subc" data-sub="${s.id}"><div class="row" style="justify-content:space-between"><div><b>${esc(s.cls)} · ${esc(s.name)}</b><br><span class="small">${esc(s.week_title || "")} · ${esc(s.block_id)} · güncelleme ${fmt(s.updated_at)}</span></div><span class="pill ${s.status === "approved" ? "ok" : s.status === "submitted" ? "wait" : s.status === "returned" ? "back" : ""}">${ST[s.status]}</span></div>
  <dl>${entries.map(([k, v]) => `<dt>${esc(fieldLabel(s.week_id, s.block_id, k))}</dt><dd>${typeof v === "string" && /^\d+\.[0-9a-f]{16}$/.test(v) ? fileLink(v) : typeof v === "string" && /^https:\/\//.test(v) ? `<a href="${esc(v)}" target="_blank" rel="noopener">${esc(v)}</a>` : icVeri(k, v) ?? esc(v === true ? "evet" : v)}</dd>`).join("")}</dl>
  <label>Notun (öğrenci görür)</label><textarea data-fb>${esc(s.feedback || "")}</textarea>
  <label>Puan / rubrik (öğrenci görmez; dışa aktarımda çıkar)</label><input data-sc value="${esc(s.score || "")}" placeholder="Örnek: KD4 TI3 OZ4 TU3">
  <div class="row" style="margin-top:10px"><button class="btn" data-rv="approved">Onayla</button><button class="btn2" data-rv="returned">Düzeltme iste</button><button class="btn2" data-rv="submitted">Sadece notu kaydet</button></div></div>`;
}
function bindReview(root, reload) {
  $$("[data-sub]", root).forEach((c) => $$("[data-rv]", c).forEach((b) => b.onclick = async () => {
    await api("/api/t/review", { id: +c.dataset.sub, status: b.dataset.rv, feedback: $("[data-fb]", c).value, score: $("[data-sc]", c).value });
    toast(b.dataset.rv === "approved" ? "Onaylandı." : b.dataset.rv === "returned" ? "Öğrenciye düzeltme notu gitti." : "Kaydedildi."); reload && reload();
  }));
}

/* ================================================================ öğrenci ayrıntısı */
async function student(id) {
  const d = await api("/api/t/student/" + id);
  const m = document.createElement("div"); m.className = "modal"; document.body.appendChild(m);
  const close = () => m.remove();
  const names = { register: "Kayıt oldu", login: "Giriş yaptı", week_open: "Haftayı açtı", submit: "Teslim etti", upload: "Dosya yükledi", test: "Test çözdü", game: "Oyun bitirdi", game_open: "Oyun açtı", atolye: "Atölyede eser kaydetti", atolye_open: "Atölyeyi açtı", lab_open: "Lab'ı açtı", assistant: "Asistanda okudu" };
  m.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(d.student.cls)} · ${esc(d.student.name)}</h2><button class="btn2" id="x">Kapat</button></div>
  <p class="small muted">Kayıt: ${fmt(d.student.created_at)} · Son görülme: ${ago(d.student.last_seen)}</p>
  <div class="row"><input id="np" maxlength="5" inputmode="numeric" placeholder="Yeni PIN" style="width:140px"><button class="btn2" id="rp">PIN'i sıfırla</button><button class="btn2" id="del" style="color:#a3122e">Öğrenciyi sil</button></div>
  <h3 style="margin-top:20px">Testler</h3>${d.tests.length ? `<table><tr><th>Test</th><th>Puan</th><th>Cevaplar</th><th>Süre</th></tr>${d.tests.map((t) => `<tr><td>${TEST_NAMES[t.test]}</td><td>${t.score}/17</td><td style="font-family:monospace">${[...t.answers].map((a, i) => +a === TEST[i][2] ? "✓" : "abcd"[+a]).join(" ")}</td><td>${t.started_at ? Math.round((t.finished_at - t.started_at) / 60000) + " dk" : "–"}</td></tr>`).join("")}</table>` : "<p>Henüz test yok.</p>"}
  <h3 style="margin-top:20px">Teslimler</h3><div id="ss">${d.subs.map((s) => subCard({ ...s, cls: d.student.cls, name: d.student.name })).join("") || "<p>Henüz teslim yok.</p>"}</div>
  <h3 style="margin-top:20px">Haftalık ilerleme</h3><table><tr><th>Hafta</th><th>%</th><th>Kontrol soruları (deneme sayıları)</th><th>Oyunlar</th></tr>${d.prog.map((p) => `<tr><td>${esc(p.week_id ? p.title : "Oyun Köşesi")}</td><td>${p.data.pct ?? ""}</td><td>${Object.keys(p.data).filter((k) => /^(quiz|chk)_/.test(k)).map((k) => Object.values(p.data[k]).map((q) => q.tries).join(",")).join(" ")}</td><td class="small">${esc(Object.entries(p.data).filter(([k]) => k.startsWith("game_") || k === "games").map(([k, x]) => k === "games" ? Object.keys(x).join(", ") : k.slice(5) + " ✓").join(" · "))}</td></tr>`).join("")}</table>
  ${d.questions.length ? `<h3 style="margin-top:20px">Soruları</h3>${d.questions.map((q) => `<p>• ${esc(q.text)} ${q.answer ? `<br><i>Cevap: ${esc(q.answer)}</i>` : ""}</p>`).join("")}` : ""}
  <h3 style="margin-top:20px">Bütün hareketler (son 400)</h3><div class="scroll" style="max-height:360px"><table><tr><th>Zaman</th><th>Hafta</th><th>Hareket</th><th>Ayrıntı</th></tr>${d.events.map((e) => `<tr><td>${fmt(e.created_at)}</td><td>${esc(e.week_title || "")}</td><td>${esc(names[e.type] || e.type)}</td><td class="small">${esc(e.detail || "")}</td></tr>`).join("")}</table></div></div>`;
  $("#x", m).onclick = close; m.onclick = (e) => e.target === m && close();
  $("#rp", m).onclick = async () => { try { await api("/api/t/pin", { studentId: id, pin: $("#np", m).value }); toast("PIN değiştirildi. Öğrenciye yeni PIN'i söyle."); } catch (e) { toast(e.message); } };
  $("#del", m).onclick = async () => { if (!confirmBox(`${d.student.name} ve bütün verileri silinsin mi? Bu geri alınamaz.`)) return; await api("/api/t/delete-student", { studentId: id }); close(); main(); };
  bindReview($("#ss", m), () => { close(); student(id); });
}
// Panel normal bir web sayfasında açıldığı için tarayıcının onay kutusu kullanılabilir.
const confirmBox = (msg) => window.confirm(msg);

/* ================================================================ hafta düzenleyici */
const TEMPLATES = {
  text: () => ({ t: "text", h: "", md: "Metni buraya yaz. **Kalın** için iki yıldız, liste için satır başına - koy." }),
  video: () => ({ t: "video", h: "Video başlığı", url: "https://www.youtube.com/watch?v=...", cap: "" }),
  link: () => ({ t: "link", h: "Bağlantı başlığı", text: "", url: "https://" }),
  task: () => ({ t: "task", title: "Teslim: ...", prompt: "Görevi anlat.", fields: [{ k: "cevap", type: "long", label: "Cevabın" }, { k: "canva", type: "canva", label: "Canva paylaşım bağlantın" }, { k: "dosya", type: "image", label: "PNG dosyan" }] }),
  quiz: () => ({ t: "quiz", key: "intro" }),
  lessons: () => ({ t: "lessons", key: "intro" }),
  game: () => ({ t: "game", key: "piksel" }),
  atolye: () => ({ t: "atolye", key: "ebru" }),
  lab: () => ({ t: "lab", lab: "tasarim", preset: "afis", h: "Ürün atölyesi", brief: "Bu haftanın ürünü: ..." }),
  test: () => ({ t: "test", key: "son" }),
  brief: () => ({ t: "brief", level: "Çırak", text: "Müzenin isteği..." }),
};
function editor(w) {
  const ed = $("#ed"); const uid = () => "b" + Math.random().toString(36).slice(2, 7);
  ed.innerHTML = `<div class="card" style="margin-top:20px"><h3>${w.id ? "Haftayı düzenle" : "Yeni hafta"}</h3>
  <div class="about"><div><label>Başlık</label><input id="eT" value="${esc(w.title)}"><label>Alt başlık</label><input id="eS" value="${esc(w.subtitle || "")}"><label>Tarih etiketi</label><input id="eD" value="${esc(w.date_label || "")}" placeholder="Örnek: 9-13 Şubat"></div>
  <div><label>Renk</label><input id="eC" type="color" value="${esc(w.color || "#a98bff")}" style="height:48px"><label>Sıra</label><input id="eO" type="number" value="${w.ord || 0}"><label class="chk" style="margin-top:16px"><input type="checkbox" id="eP" ${w.published ? "checked" : ""}><span>Öğrencilere yayınla</span></label></div></div>
  <h4>İçerik blokları</h4><p class="small muted">Aşağıdaki düğmelerle blok ekle ya da metni doğrudan düzenle. Bloklar yukarıdan aşağı sırayla görünür. Görev (task) alan türleri: <code>text</code>, <code>long</code>, <code>choice</code> (options ile), <code>canva</code>, <code>image</code>. Hazır içerik anahtarları: dersler/kontrol <code>${Object.keys(LESSONS).join(", ")}</code>; oyunlar <code>${GAMES.map((g) => g.key).join(", ")}</code>; testler <code>on, son, gec</code>; Canva adımları <code>${Object.keys(STEPS).join(", ")}</code>.</p>
  <div class="row">${Object.keys(TEMPLATES).map((k) => `<button class="btn2" data-add="${k}" style="min-height:38px;padding:4px 12px">+ ${{ text: "Metin", video: "Video", link: "Bağlantı", task: "Görev/teslim", quiz: "Kontrol soruları", lessons: "Dersler", game: "Oyun", atolye: "Sanat atölyesi (ebru/cini/kilim/tezhip)", lab: "Lab görevi (tasarim/renk/piksel/animasyon/storyboard/karakter/foto/kinetik/oyunkart)", test: "Test", brief: "Sipariş zarfı" }[k]}</button>`).join("")}<label class="btn2" style="min-height:38px;padding:8px 12px;margin:0;font-weight:800;cursor:pointer">+ Görsel yükle<input type="file" accept="image/*" id="eImg" hidden></label></div>
  <textarea id="eB" class="jsonbox" style="margin-top:10px">${esc(JSON.stringify(w.blocks, null, 2))}</textarea>
  <p class="err" id="eE"></p><div class="row"><button class="btn" id="eSave">Kaydet</button>${w.id ? `<button class="btn2" id="eDel" style="color:#a3122e">Haftayı sil</button>` : ""}<button class="btn2" id="eX">Vazgeç</button></div></div>`;
  ed.scrollIntoView({ behavior: "smooth" });
  const push = (b) => { let arr; try { arr = JSON.parse($("#eB").value); } catch { $("#eE").textContent = "Önce metindeki JSON hatasını düzelt."; return; } arr.push({ id: uid(), ...b }); $("#eB").value = JSON.stringify(arr, null, 2); };
  $$("[data-add]", ed).forEach((b) => b.onclick = () => push(TEMPLATES[b.dataset.add]()));
  $("#eImg").onchange = async (e) => { try { const r = await uploadT(e.target.files[0]); push({ t: "image", asset: r.ref, cap: "" }); toast("Görsel eklendi."); } catch (er) { toast(er.message); } };
  $("#eX").onclick = () => ed.innerHTML = "";
  if ($("#eDel")) $("#eDel").onclick = async () => { if (!confirmBox("Bu hafta silinsin mi?")) return; try { await api("/api/t/week-delete", { id: w.id }); main(); } catch (e) { $("#eE").textContent = e.message; } };
  $("#eSave").onclick = async () => {
    $("#eE").textContent = "";
    try {
      const blocks = JSON.parse($("#eB").value);
      const ids = blocks.map((b) => b.id); if (ids.some((x) => !x) || new Set(ids).size !== ids.length) throw new Error("Her bloğun farklı bir \"id\" değeri olmalı.");
      await api("/api/t/week", { id: w.id, title: $("#eT").value, subtitle: $("#eS").value, date_label: $("#eD").value, color: $("#eC").value, ord: +$("#eO").value, published: $("#eP").checked, blocks });
      toast("Kaydedildi."); main();
    } catch (e) { $("#eE").textContent = e.message.includes("JSON") ? "Bloklar JSON biçiminde değil: virgül, tırnak ya da parantez eksik olabilir." : e.message; }
  };
}
async function uploadT(file) {
  if (!file) throw new Error("Dosya seçilmedi.");
  const img = await createImageBitmap(file); const s = Math.min(1, 1600 / Math.max(img.width, img.height));
  const cv = document.createElement("canvas"); cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
  const cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height);
  let q = 0.88, data = cv.toDataURL("image/jpeg", q).split(",")[1];
  while (data.length > 1_300_000 && q > 0.4) { q -= 0.12; data = cv.toDataURL("image/jpeg", q).split(",")[1]; }
  return api("/api/t/upload", { mime: "image/jpeg", data, name: file.name });
}

TOKEN ? main().catch(() => login()) : login();
