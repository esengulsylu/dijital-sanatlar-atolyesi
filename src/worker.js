// Dijital Sanatlar Atölyesi — Cloudflare Worker (API)
import { USTA_WEEKS, USTA2_WEEKS, CLASSES, TEST, DEFAULT_WEEKS, DEFAULT_WALL } from "../public/js/content.js";
import SCHEMA from "../schema.sql";

const DAY = 86400000;
const now = () => Date.now();

// ---------------------------------------------------------------- yardımcılar
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
});
const err = (msg, status = 400) => json({ error: msg }, status);
async function body(req) { try { return await req.json(); } catch { return {}; } }
async function sha256(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function randomHex(n = 16) {
  const a = new Uint8Array(n); crypto.getRandomValues(a);
  return [...a].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function b64ToBytes(b64) {
  const bin = atob(b64); const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
const parse = (s, d) => { try { return s ? JSON.parse(s) : d; } catch { return d; } };
const clip = (s, n) => String(s ?? "").slice(0, n);
const titleCase = (s) => String(s || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean)
  .map((w) => w.charAt(0).toLocaleUpperCase("tr-TR") + w.slice(1).toLocaleLowerCase("tr-TR")).join(" ");

async function logEvent(env, sid, type, detail = "", weekId = null) {
  await env.DB.prepare("INSERT INTO events (student_id, week_id, type, detail, created_at) VALUES (?,?,?,?,?)")
    .bind(sid, weekId, clip(type, 40), clip(typeof detail === "string" ? detail : JSON.stringify(detail), 1500), now()).run();
}

// ---------------------------------------------------------------- oturum
async function getSession(req, env) {
  const h = req.headers.get("authorization") || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : "";
  if (!token) return null;
  const s = await env.DB.prepare("SELECT * FROM sessions WHERE token=?").bind(token).first();
  if (!s || s.expires_at < now()) return null;
  return s;
}
async function newSession(env, role, sid) {
  const token = randomHex(24);
  await env.DB.prepare("INSERT INTO sessions (token, student_id, role, created_at, expires_at) VALUES (?,?,?,?,?)")
    .bind(token, sid ?? null, role, now(), now() + (role === "teacher" ? 12 : 60) * DAY).run();
  return token;
}

// ---------------------------------------------------------------- şema ve ilk içerik
let ready = false;
async function ensureSchema(env) {
  if (ready) return;
  const has = await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='settings'").first();
  if (!has) {
    const stmts = SCHEMA.split(";").map((x) => x.replace(/--.*$/gm, "").trim()).filter(Boolean);
    await env.DB.batch(stmts.map((x) => env.DB.prepare(x)));
  }
  const seeded = await env.DB.prepare("SELECT value FROM settings WHERE key='seeded'").first();
  if (!seeded) {
    const t = now();
    const st = [];
    DEFAULT_WEEKS.forEach((w, i) => st.push(env.DB.prepare(
      "INSERT INTO weeks (ord, title, subtitle, color, date_label, blocks, published, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?)"
    ).bind(i + 1, w.title, w.subtitle, w.color, w.date_label, JSON.stringify(w.blocks), w.published, t, t)));
    DEFAULT_WALL.forEach((w, i) => st.push(env.DB.prepare("INSERT INTO wall (ord, title, text, created_at) VALUES (?,?,?,?)").bind(i + 1, w.title, w.text, t)));
    st.push(env.DB.prepare("INSERT INTO settings (key, value) VALUES ('seeded','1')"));
    st.push(env.DB.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('atolye_v1','1')"));
    st.push(env.DB.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('reset_v2','1')"));
    await env.DB.batch(st);
  }
  // Var olan haftalara sanat atölyelerini bir kez ekle (Görev 1: çini + kilim, Görev 2: ebru + tezhip)
  const mig = await env.DB.prepare("SELECT value FROM settings WHERE key='atolye_v1'").first();
  if (!mig) {
    const rows = (await env.DB.prepare("SELECT id, blocks FROM weeks").all()).results;
    const add = { g1: ["cini", "kilim"], g2: ["ebru", "tezhip"] };
    const st = [];
    for (const r of rows) {
      const bl = parse(r.blocks, []);
      const les = bl.find((b) => b.t === "lessons" && add[b.key]);
      if (!les || bl.some((b) => b.t === "atolye")) continue;
      const at = bl.findIndex((b) => b.t === "task"); const pos = at < 0 ? bl.length : at;
      bl.splice(pos, 0, ...add[les.key].map((k, i) => ({ id: "a" + (i + 1), t: "atolye", key: k })));
      st.push(env.DB.prepare("UPDATE weeks SET blocks=?, updated_at=? WHERE id=?").bind(JSON.stringify(bl), now(), r.id));
    }
    st.push(env.DB.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('atolye_v1','1')"));
    await env.DB.batch(st);
  }
  // v2: yeni yıllık plan (37 hafta) + bütün öğrenci verilerinin bir kez sıfırlanması (öğretmen isteğiyle)
  const v2 = await env.DB.prepare("SELECT value FROM settings WHERE key='reset_v2'").first();
  if (!v2) {
    const t = now();
    const st = ["DELETE FROM sessions WHERE role='student'", "DELETE FROM progress", "DELETE FROM submissions", "DELETE FROM tests", "DELETE FROM events", "DELETE FROM questions", "DELETE FROM assets WHERE owner<>'t'", "DELETE FROM students", "DELETE FROM weeks"].map((q) => env.DB.prepare(q));
    DEFAULT_WEEKS.forEach((w, i) => st.push(env.DB.prepare("INSERT INTO weeks (ord, title, subtitle, color, date_label, blocks, published, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?)").bind(i + 1, w.title, w.subtitle, w.color, w.date_label, JSON.stringify(w.blocks), w.published, t, t)));
    st.push(env.DB.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('reset_v2', ?)").bind(String(t)));
    await env.DB.batch(st);
  }
  // v3: "Sanatçı Gibi" lab görevlerini ilgili haftalara bir kez ekle
  const v3 = await env.DB.prepare("SELECT value FROM settings WHERE key='usta_v1'").first();
  if (!v3) {
    const add = USTA_WEEKS; const rows = (await env.DB.prepare("SELECT id, ord, blocks FROM weeks").all()).results; const st = [];
    for (const r of rows) { const a = add[r.ord]; if (!a) continue; const bl = parse(r.blocks, []); if (bl.some((b) => b.lab === "usta")) continue; bl.push({ id: "u1", t: "lab", lab: "usta", ...a }); st.push(env.DB.prepare("UPDATE weeks SET blocks=?, updated_at=? WHERE id=?").bind(JSON.stringify(bl), now(), r.id)); }
    st.push(env.DB.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('usta_v1','1')")); await env.DB.batch(st);
  }
  const v4 = await env.DB.prepare("SELECT value FROM settings WHERE key='usta_v2'").first();
  if (!v4) {
    const rows = (await env.DB.prepare("SELECT id, ord, blocks FROM weeks").all()).results; const st = [];
    for (const r of rows) { const a = USTA2_WEEKS[r.ord]; if (!a) continue; const bl = parse(r.blocks, []); if (bl.some((b) => b.id === "u2")) continue; bl.push({ id: "u2", t: "lab", lab: "usta", ...a }); st.push(env.DB.prepare("UPDATE weeks SET blocks=?, updated_at=? WHERE id=?").bind(JSON.stringify(bl), now(), r.id)); }
    st.push(env.DB.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('usta_v2','1')")); await env.DB.batch(st);
  }
  ready = true;
}

// ---------------------------------------------------------------- görsel/dosya
async function storeAsset(env, owner, b) {
  const mime = String(b.mime || "");
  if (!/^image\/(png|jpeg|webp|gif)$|^application\/pdf$/.test(mime)) return { error: "Sadece resim (PNG, JPG) ya da PDF yükleyebilirsin." };
  const data = String(b.data || "");
  if (data.length > 1_400_000) return { error: "Dosya çok büyük (en fazla yaklaşık 1 MB). Canva'dan indirirken boyutu küçült." };
  const key = randomHex(8);
  const r = await env.DB.prepare("INSERT INTO assets (key, owner, mime, data, name, created_at) VALUES (?,?,?,?,?,?)")
    .bind(key, owner, mime, data, clip(b.name, 120), now()).run();
  return { ref: `${r.meta.last_row_id}.${key}`, mime };
}
async function serveAsset(env, ref) {
  const [id, key] = ref.split(".");
  const a = await env.DB.prepare("SELECT mime, data FROM assets WHERE id=? AND key=?").bind(+id || 0, key || "").first();
  if (!a) return new Response("Bulunamadı", { status: 404 });
  return new Response(b64ToBytes(a.data), { headers: { "content-type": a.mime, "cache-control": "public, max-age=31536000, immutable" } });
}

// ---------------------------------------------------------------- yönlendirme
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;
    try {
      if (p.startsWith("/api/") || p.startsWith("/img/")) await ensureSchema(env);
      if (p.startsWith("/img/")) return serveAsset(env, p.slice(5));
      if (p.startsWith("/api/t/")) return teacherApi(req, env, url);
      if (p.startsWith("/api/")) return studentApi(req, env, url);
      return env.ASSETS.fetch(req);
    } catch (e) {
      return err("Sunucu hatası: " + (e && e.message ? e.message : e), 500);
    }
  },
};

// ================================================================= ÖĞRENCİ API
async function studentApi(req, env, url) {
  const p = url.pathname, m = req.method;

  if (p === "/api/classes") return json({ classes: CLASSES });
  if (p === "/api/names") {
    const cls = url.searchParams.get("cls") || "";
    const { results } = await env.DB.prepare("SELECT id, name FROM students WHERE cls=? ORDER BY name").bind(cls).all();
    return json({ students: results });
  }
  if (p === "/api/register" && m === "POST") {
    const b = await body(req);
    const cls = String(b.cls || ""), pin = String(b.pin || ""), name = titleCase(b.name);
    if (!CLASSES.includes(cls)) return err("Şubeni seç.");
    if (name.length < 3 || name.length > 40 || !/^[\p{L} .'-]+$/u.test(name) || name.split(" ").length < 2) return err("Adını ve soyadını birlikte yaz (sadece harf).");
    if (!/^\d{3,5}$/.test(pin)) return err("PIN 3 ile 5 rakam arasında olmalı. Okul numaranı kullanabilirsin.");
    if (/^(\d)\1+$/.test(pin) || ["123", "1234", "12345", "4321", "321"].includes(pin)) return err("Bu PIN çok kolay tahmin edilir. Başka bir PIN seç.");
    const exists = await env.DB.prepare("SELECT id FROM students WHERE cls=? AND name=?").bind(cls, name).first();
    if (exists) return err("Bu isimle zaten kayıt var. 'Giriş yap' sekmesini kullan; PIN'ini unuttuysan öğretmenine söyle.");
    const salt = randomHex(8);
    const r = await env.DB.prepare("INSERT INTO students (cls, name, nick, pin_hash, salt, created_at, last_seen) VALUES (?,?,?,?,?,?,?)")
      .bind(cls, name, null, await sha256(salt + pin), salt, now(), now()).run();
    const sid = r.meta.last_row_id;
    await logEvent(env, sid, "register", `${cls} ${name}`);
    return json({ token: await newSession(env, "student", sid) });
  }
  if (p === "/api/login" && m === "POST") {
    const b = await body(req);
    const st = await env.DB.prepare("SELECT * FROM students WHERE id=?").bind(+b.studentId || 0).first();
    if (!st) return err("Öğrenci bulunamadı.");
    if (st.locked_until > now()) return err("Çok fazla yanlış deneme. Üç dakika bekle ya da öğretmenine söyle.", 429);
    if ((await sha256(st.salt + String(b.pin || ""))) !== st.pin_hash) {
      const f = st.failed_logins + 1, lock = f >= 5 ? now() + 3 * 60000 : 0;
      await env.DB.prepare("UPDATE students SET failed_logins=?, locked_until=? WHERE id=?").bind(lock ? 0 : f, lock, st.id).run();
      return err("PIN yanlış.", 401);
    }
    await env.DB.prepare("UPDATE students SET failed_logins=0, last_seen=? WHERE id=?").bind(now(), st.id).run();
    await logEvent(env, st.id, "login", "");
    return json({ token: await newSession(env, "student", st.id) });
  }

  // ---- bundan sonrası oturum ister
  const s = await getSession(req, env);
  if (!s || s.role !== "student") return err("Oturumun kapandı. Tekrar giriş yap.", 401);
  const sid = s.student_id;
  await env.DB.prepare("UPDATE students SET last_seen=? WHERE id=?").bind(now(), sid).run();

  if (p === "/api/logout" && m === "POST") {
    await env.DB.prepare("DELETE FROM sessions WHERE token=?").bind(s.token).run();
    return json({ ok: true });
  }
  if (p === "/api/home") {
    const me = await env.DB.prepare("SELECT id, cls, name, nick, tour_done FROM students WHERE id=?").bind(sid).first();
    if (!me) return err("Öğrenci bulunamadı.", 401);
    const weeks = (await env.DB.prepare("SELECT id, ord, title, subtitle, color, date_label, blocks FROM weeks WHERE published=1 ORDER BY ord, id").all()).results
      .map((w) => { const bl = parse(w.blocks, []); const MN = { text: 2, lessons: 10, quiz: 4, game: 5, atolye: 12, lab: 20, task: 10, test: 10, video: 4, link: 2 }; return { ...w, blocks: undefined, mins: bl.reduce((x, b) => x + (MN[b.t] || 0), 0), steps: bl.filter((b) => MN[b.t]).length, tasks: bl.filter((b) => b.t === "task").length, tests: bl.filter((b) => b.t === "test").map((b) => b.key) }; });
    const subs = (await env.DB.prepare("SELECT s.week_id, s.block_id, s.status, s.feedback, s.updated_at, CASE WHEN s.block_id LIKE 'atolye-%' THEN s.data END data, COALESCE(w.title, CASE WHEN s.block_id LIKE 'atolye-%' THEN 'Sanat Atölyesi' WHEN s.block_id LIKE 'cikis-%' THEN 'Çıkış kartı' WHEN s.block_id LIKE 'proje-%' THEN 'TÜBİTAK projem' WHEN s.block_id LIKE 'kitap-%' THEN 'Kitabım: ' || COALESCE(json_extract(s.data,'$.ad'),'') END) title FROM submissions s LEFT JOIN weeks w ON w.id=s.week_id WHERE s.student_id=? ORDER BY s.updated_at DESC").bind(sid).all()).results
      .map((r) => r.data ? { ...r, data: parse(r.data, {}) } : r);
    const tests = (await env.DB.prepare("SELECT test FROM tests WHERE student_id=?").bind(sid).all()).results.map((t) => t.test);
    const prog = (await env.DB.prepare("SELECT week_id, data FROM progress WHERE student_id=?").bind(sid).all()).results.map((r) => ({ week_id: r.week_id, data: parse(r.data, {}) }));
    const wall = (await env.DB.prepare("SELECT id, title, text, asset FROM wall ORDER BY ord, id").all()).results;
    const qs = (await env.DB.prepare("SELECT id, text, answer, answered_at FROM questions WHERE student_id=? ORDER BY id DESC LIMIT 20").bind(sid).all()).results;
    return json({ me, weeks, subs, tests, prog, wall, questions: qs });
  }
  if (p.startsWith("/api/week/")) {
    const id = +p.split("/")[3];
    const w = await env.DB.prepare("SELECT * FROM weeks WHERE id=? AND published=1").bind(id).first();
    if (!w) return err("Bu hafta henüz açılmadı.", 404);
    const pr = await env.DB.prepare("SELECT data FROM progress WHERE student_id=? AND week_id=?").bind(sid, id).first();
    const subs = (await env.DB.prepare("SELECT block_id, data, status, feedback, score, submitted_at FROM submissions WHERE student_id=? AND week_id=?").bind(sid, id).all()).results
      .map((r) => ({ ...r, data: parse(r.data, {}) }));
    const tests = (await env.DB.prepare("SELECT test FROM tests WHERE student_id=?").bind(sid).all()).results.map((t) => t.test);
    await logEvent(env, sid, "week_open", "", id);
    return json({ week: { ...w, blocks: parse(w.blocks, []) }, progress: parse(pr?.data, {}), subs, tests });
  }
  if (p === "/api/lonca") { // loncaların ortak hazineye katkısı ve üye sayıları (sıralama yok)
    const rows = (await env.DB.prepare("SELECT data FROM progress WHERE week_id=0").all()).results; const loncalar = {}, uye = {};
    for (const r of rows) { const d = parse(r.data, {}); if (!d.lonca) continue; uye[d.lonca] = (uye[d.lonca] || 0) + 1; loncalar[d.lonca] = (loncalar[d.lonca] || 0) + (+d.kazanc || 0); }
    return json({ loncalar, uye });
  }
  if (p === "/api/proje") {
    const r = await env.DB.prepare("SELECT data, status, feedback FROM submissions WHERE student_id=? AND week_id=0 AND block_id='proje-tubitak'").bind(sid).first();
    return json({ proje: r ? parse(r.data, {}).proje || null : null, status: r?.status || null, feedback: r?.feedback || "" });
  }
  if (p === "/api/progress" && m === "POST") {
    const b = await body(req);
    const wid = +b.weekId || 0;
    const cur = await env.DB.prepare("SELECT data FROM progress WHERE student_id=? AND week_id=?").bind(sid, wid).first();
    const merged = { ...parse(cur?.data, {}), ...(b.data || {}) };
    const str = JSON.stringify(merged);
    if (str.length > 60000) return err("Kayıt çok büyük.");
    await env.DB.prepare("INSERT INTO progress (student_id, week_id, data, updated_at) VALUES (?,?,?,?) ON CONFLICT(student_id, week_id) DO UPDATE SET data=excluded.data, updated_at=excluded.updated_at")
      .bind(sid, wid, str, now()).run();
    return json({ ok: true });
  }
  if (p === "/api/submission" && m === "POST") {
    const b = await body(req);
    const wid = +b.weekId || 0, bid = clip(b.blockId, 40);
    const str = JSON.stringify(b.data || {});
    if (str.length > 30000) return err("Yazdıkların çok uzun.");
    const cur = await env.DB.prepare("SELECT status FROM submissions WHERE student_id=? AND week_id=? AND block_id=?").bind(sid, wid, bid).first();
    if (cur?.status === "approved") return err("Bu görev öğretmenin tarafından onaylandı; artık değiştirilemez.");
    const status = b.submit ? "submitted" : (cur?.status === "returned" ? "returned" : (cur?.status === "submitted" ? "submitted" : "draft"));
    const t = now();
    await env.DB.prepare(`INSERT INTO submissions (student_id, week_id, block_id, data, status, created_at, updated_at, submitted_at) VALUES (?,?,?,?,?,?,?,?)
      ON CONFLICT(student_id, week_id, block_id) DO UPDATE SET data=excluded.data, status=excluded.status, updated_at=excluded.updated_at, submitted_at=COALESCE(excluded.submitted_at, submissions.submitted_at)`)
      .bind(sid, wid, bid, str, status, t, t, b.submit ? t : null).run();
    if (b.submit) await logEvent(env, sid, "submit", bid, wid);
    return json({ ok: true, status });
  }
  if (p === "/api/upload" && m === "POST") {
    const r = await storeAsset(env, "s" + sid, await body(req));
    if (r.error) return err(r.error);
    await logEvent(env, sid, "upload", r.ref);
    return json(r);
  }
  if (p === "/api/test" && m === "POST") {
    const b = await body(req);
    const test = String(b.test || "");
    if (!["on", "son", "gec"].includes(test)) return err("Test bulunamadı.");
    const ans = Array.isArray(b.answers) ? b.answers.map((x) => +x) : [];
    if (ans.length !== TEST.length || ans.some((x) => !(x >= 0 && x <= 3))) return err("Bütün soruları cevapla.");
    const done = await env.DB.prepare("SELECT id FROM tests WHERE student_id=? AND test=?").bind(sid, test).first();
    if (done) return json({ ok: true, already: true });
    const score = ans.reduce((a, x, i) => a + (x === TEST[i][2] ? 1 : 0), 0);
    await env.DB.prepare("INSERT INTO tests (student_id, test, answers, changes, score, started_at, finished_at) VALUES (?,?,?,?,?,?,?)")
      .bind(sid, test, ans.join(""), (b.changes || []).join(","), score, +b.startedAt || null, now()).run();
    await logEvent(env, sid, "test", test);
    return json({ ok: true });
  }
  if (p === "/api/event" && m === "POST") {
    const b = await body(req);
    await logEvent(env, sid, b.type || "olay", b.detail || "", b.weekId || null);
    return json({ ok: true });
  }
  if (p === "/api/question" && m === "POST") {
    const b = await body(req);
    const text = clip(String(b.text || "").trim(), 500);
    if (text.length < 3) return err("Sorunu biraz daha açık yaz.");
    await env.DB.prepare("INSERT INTO questions (student_id, text, created_at) VALUES (?,?,?)").bind(sid, text, now()).run();
    return json({ ok: true });
  }
  if (p === "/api/tour-done" && m === "POST") {
    await env.DB.prepare("UPDATE students SET tour_done=1 WHERE id=?").bind(sid).run();
    return json({ ok: true });
  }
  return err("Bulunamadı.", 404);
}

// ================================================================= ÖĞRETMEN API
async function teacherApi(req, env, url) {
  const p = url.pathname, m = req.method;
  if (p === "/api/t/login" && m === "POST") {
    const b = await body(req);
    if (!env.TEACHER_PASSWORD) return err("TEACHER_PASSWORD tanımlanmamış. Cloudflare'de Worker ayarlarından ekle.", 500);
    if (String(b.password || "") !== env.TEACHER_PASSWORD) return err("Şifre yanlış.", 401);
    return json({ token: await newSession(env, "teacher", null) });
  }
  const s = await getSession(req, env);
  if (!s || s.role !== "teacher") return err("Öğretmen oturumu kapandı.", 401);
  const all = async (sql, ...a) => (await env.DB.prepare(sql).bind(...a).all()).results;

  if (p === "/api/t/overview") {
    const students = await all("SELECT id, cls, name, nick, created_at, last_seen FROM students ORDER BY cls, name");
    const subs = await all("SELECT student_id, week_id, block_id, status FROM submissions");
    const tests = await all("SELECT student_id, test, score FROM tests");
    const weeks = await all("SELECT id, ord, title, published, blocks FROM weeks ORDER BY ord, id");
    const qOpen = (await env.DB.prepare("SELECT COUNT(*) n FROM questions WHERE answer IS NULL").first()).n;
    const pending = (await env.DB.prepare("SELECT COUNT(*) n FROM submissions WHERE status='submitted'").first()).n;
    return json({ students, subs, tests, weeks: weeks.map((w) => ({ ...w, blocks: parse(w.blocks, []) })), qOpen, pending });
  }
  if (p === "/api/t/weeks") {
    const weeks = await all("SELECT * FROM weeks ORDER BY ord, id");
    return json({ weeks: weeks.map((w) => ({ ...w, blocks: parse(w.blocks, []) })) });
  }
  if (p === "/api/t/week" && m === "POST") {
    const b = await body(req);
    let blocks = b.blocks;
    if (typeof blocks === "string") { try { blocks = JSON.parse(blocks); } catch { return err("Bloklar JSON biçiminde değil. Virgül ya da tırnak eksik olabilir."); } }
    if (!Array.isArray(blocks)) return err("Bloklar bir liste olmalı.");
    const t = now();
    const vals = [clip(b.title, 120) || "Yeni hafta", clip(b.subtitle, 200), clip(b.color, 20) || "#a98bff", clip(b.date_label, 40), JSON.stringify(blocks), b.published ? 1 : 0, +b.ord || 0];
    if (b.id) {
      await env.DB.prepare("UPDATE weeks SET title=?, subtitle=?, color=?, date_label=?, blocks=?, published=?, ord=?, updated_at=? WHERE id=?").bind(...vals, t, +b.id).run();
      return json({ ok: true, id: +b.id });
    }
    const r = await env.DB.prepare("INSERT INTO weeks (title, subtitle, color, date_label, blocks, published, ord, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?)").bind(...vals, t, t).run();
    return json({ ok: true, id: r.meta.last_row_id });
  }
  if (p === "/api/t/week-delete" && m === "POST") {
    const b = await body(req);
    const n = (await env.DB.prepare("SELECT COUNT(*) n FROM submissions WHERE week_id=?").bind(+b.id).first()).n;
    if (n && !b.force) return err(`Bu haftada ${n} öğrenci teslimi var. Silmek yerine yayından kaldırmanı öneririm.`);
    await env.DB.prepare("DELETE FROM weeks WHERE id=?").bind(+b.id).run();
    return json({ ok: true });
  }
  if (p === "/api/t/submissions") {
    const wk = +url.searchParams.get("week") || 0, st = url.searchParams.get("status") || "";
    let sql = "SELECT s.*, st.name, st.cls, st.nick, COALESCE(w.title, CASE WHEN s.block_id LIKE 'atolye-%' THEN 'Sanat Atölyesi' WHEN s.block_id LIKE 'cikis-%' THEN 'Çıkış kartı' END) week_title FROM submissions s JOIN students st ON st.id=s.student_id LEFT JOIN weeks w ON w.id=s.week_id WHERE 1=1";
    const a = [];
    if (url.searchParams.get("week") === "atolye") sql += " AND s.block_id LIKE 'atolye-%'";
    else if (url.searchParams.get("week") === "cikis") sql += " AND s.block_id LIKE 'cikis-%'";
    else if (wk) { sql += " AND s.week_id=?"; a.push(wk); }
    if (st) { sql += " AND s.status=?"; a.push(st); }
    sql += " ORDER BY s.updated_at DESC LIMIT 400";
    const rows = await all(sql, ...a);
    return json({ subs: rows.map((r) => ({ ...r, data: parse(r.data, {}) })) });
  }
  if (p === "/api/t/eserler") {
    const rows = await all("SELECT s.id, s.student_id, s.week_id, s.block_id, s.status, s.feedback, s.updated_at, s.data, st.name, st.cls, COALESCE(w.title, 'Lab / Atölye') week_title FROM submissions s JOIN students st ON st.id=s.student_id LEFT JOIN weeks w ON w.id=s.week_id WHERE s.data LIKE '%\"eser\"%' ORDER BY s.updated_at DESC LIMIT 1000");
    return json({ eserler: rows.map((r) => ({ ...r, data: parse(r.data, {}) })) });
  }
  if (p === "/api/t/flag" && m === "POST") {
    const b = await body(req); const r = await env.DB.prepare("SELECT data FROM submissions WHERE id=?").bind(+b.id).first(); if (!r) return err("Teslim bulunamadı.", 404);
    const d = parse(r.data, {}); if (b.senlik !== undefined) d._senlik = !!b.senlik; if (Array.isArray(b.tk)) d._tk = b.tk.slice(0, 10).map(String);
    await env.DB.prepare("UPDATE submissions SET data=? WHERE id=?").bind(JSON.stringify(d), +b.id).run(); return json({ ok: true });
  }
  if (p === "/api/t/projeler") {
    const rows = await all("SELECT s.id, s.status, s.feedback, s.updated_at, s.submitted_at, s.data, st.name, st.cls FROM submissions s JOIN students st ON st.id=s.student_id WHERE s.block_id='proje-tubitak' ORDER BY s.updated_at DESC LIMIT 500");
    return json({ projeler: rows.map((r) => ({ ...r, data: parse(r.data, {}).proje || {} })) });
  }
  if (p === "/api/t/review" && m === "POST") {
    const b = await body(req);
    if (!["approved", "returned", "submitted"].includes(b.status)) return err("Durum geçersiz.");
    await env.DB.prepare("UPDATE submissions SET status=?, feedback=?, score=?, updated_at=? WHERE id=?").bind(b.status, clip(b.feedback, 2000), clip(b.score, 200), now(), +b.id).run();
    return json({ ok: true });
  }
  if (p.startsWith("/api/t/student/")) {
    const id = +p.split("/")[4];
    const st = await env.DB.prepare("SELECT id, cls, name, nick, created_at, last_seen FROM students WHERE id=?").bind(id).first();
    if (!st) return err("Öğrenci bulunamadı.", 404);
    const prog = (await all("SELECT p.week_id, p.data, w.title FROM progress p LEFT JOIN weeks w ON w.id=p.week_id WHERE p.student_id=?", id)).map((r) => ({ ...r, data: parse(r.data, {}) }));
    const subs = (await all("SELECT s.*, COALESCE(w.title, CASE WHEN s.block_id LIKE 'atolye-%' THEN 'Sanat Atölyesi' WHEN s.block_id LIKE 'cikis-%' THEN 'Çıkış kartı' END) week_title FROM submissions s LEFT JOIN weeks w ON w.id=s.week_id WHERE s.student_id=? ORDER BY s.week_id, s.updated_at", id)).map((r) => ({ ...r, data: parse(r.data, {}) }));
    const tests = await all("SELECT * FROM tests WHERE student_id=?", id);
    const events = await all("SELECT e.*, w.title week_title FROM events e LEFT JOIN weeks w ON w.id=e.week_id WHERE e.student_id=? ORDER BY e.id DESC LIMIT 400", id);
    const questions = await all("SELECT * FROM questions WHERE student_id=? ORDER BY id DESC", id);
    return json({ student: st, prog, subs, tests, events, questions });
  }
  if (p === "/api/t/pin" && m === "POST") {
    const b = await body(req);
    if (!/^\d{3,5}$/.test(String(b.pin || ""))) return err("PIN 3 ile 5 rakam arasında olmalı.");
    const salt = randomHex(8);
    await env.DB.prepare("UPDATE students SET pin_hash=?, salt=?, failed_logins=0, locked_until=0 WHERE id=?").bind(await sha256(salt + b.pin), salt, +b.studentId).run();
    return json({ ok: true });
  }
  if (p === "/api/t/delete-student" && m === "POST") {
    const id = +(await body(req)).studentId;
    await env.DB.batch(["students WHERE id", "sessions WHERE student_id", "progress WHERE student_id", "submissions WHERE student_id", "tests WHERE student_id", "events WHERE student_id", "questions WHERE student_id"]
      .map((x) => env.DB.prepare(`DELETE FROM ${x}=?`).bind(id)));
    await env.DB.prepare("DELETE FROM assets WHERE owner=?").bind("s" + id).run();
    return json({ ok: true });
  }
  if (p === "/api/t/reset-test" && m === "POST") {
    const b = await body(req);
    await env.DB.prepare("DELETE FROM tests WHERE student_id=? AND test=?").bind(+b.studentId, String(b.test)).run();
    return json({ ok: true });
  }
  if (p === "/api/t/upload" && m === "POST") {
    const r = await storeAsset(env, "t", await body(req));
    return r.error ? err(r.error) : json(r);
  }
  if (p === "/api/t/wall") return json({ wall: await all("SELECT * FROM wall ORDER BY ord, id") });
  if (p === "/api/t/wall-save" && m === "POST") {
    const items = (await body(req)).items || [];
    const st = [env.DB.prepare("DELETE FROM wall")];
    items.slice(0, 40).forEach((w, i) => st.push(env.DB.prepare("INSERT INTO wall (ord, title, text, asset, created_at) VALUES (?,?,?,?,?)").bind(i + 1, clip(w.title, 120), clip(w.text, 600), clip(w.asset, 60) || null, now())));
    await env.DB.batch(st);
    return json({ ok: true });
  }
  if (p === "/api/t/questions") return json({ questions: await all("SELECT q.*, s.name, s.cls FROM questions q JOIN students s ON s.id=q.student_id ORDER BY q.answer IS NOT NULL, q.id DESC LIMIT 300") });
  if (p === "/api/t/answer" && m === "POST") {
    const b = await body(req);
    await env.DB.prepare("UPDATE questions SET answer=?, answered_at=? WHERE id=?").bind(clip(b.answer, 1000), now(), +b.id).run();
    return json({ ok: true });
  }
  if (p === "/api/t/export") {
    return json({
      students: await all("SELECT id, cls, name, nick, created_at, last_seen FROM students ORDER BY cls, name"),
      tests: await all("SELECT * FROM tests"),
      subs: (await all("SELECT s.*, w.title week_title FROM submissions s LEFT JOIN weeks w ON w.id=s.week_id")).map((r) => ({ ...r, data: parse(r.data, {}) })),
      prog: (await all("SELECT * FROM progress")).map((r) => ({ ...r, data: parse(r.data, {}) })),
      events: await all("SELECT student_id, week_id, type, COUNT(*) n FROM events GROUP BY student_id, week_id, type"),
      weeks: (await all("SELECT id, title FROM weeks")),
    });
  }
  return err("Bulunamadı.", 404);
}
