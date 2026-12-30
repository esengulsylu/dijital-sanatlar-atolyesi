// Oyun Yapım Stüdyosu: kendi piksel karakterini çiz, kendi platform oyununda onunla oyna.
import { kazan, cuzdan } from "./ekonomi.js";
const toast = (m) => window.toast && window.toast(m);
const PAL = ["", "#1b1536", "#ffffff", "#f2c09b", "#c8302e", "#1d3f8f", "#2f8a4a", "#e5b42c", "#7a4ea3", "#ff8a3d", "#6b3e1f", "#33e1ff"];
const N = 12;
const HAZIR = "000011110000000111111000000233233000000333333000000033330000004444444400034444444430033444444330000555555000000550055000000550055000001110011100";
const TEMA = { cayir: { ad: "🌿 Çayır", gok: ["#8fd3ff", "#d8f3ff"], zemin: "#5a9e3a", ic: "#8a5a32" }, col: { ad: "🏜️ Çöl", gok: ["#ffd48a", "#fff1d0"], zemin: "#e0b062", ic: "#b8864a" }, gece: { ad: "🌙 Gece", gok: ["#1b1536", "#3a2f6b"], zemin: "#4b3f8a", ic: "#2a2250" }, kar: { ad: "❄️ Kar", gok: ["#cfe7ff", "#f4fbff"], zemin: "#ffffff", ic: "#9fb7cc" } };

export function oyunyap(el, kaydet, data) {
  let D = { pix: HAZIR, ad: "Kahramanım", tema: "cayir", bolum: 1, bitti: [], ...(data || {}) };
  let pix = D.pix.split("").map(Number), renk = 4;
  const spr = () => { const c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d"); pix.forEach((v, i) => { if (v) { x.fillStyle = PAL[v]; x.fillRect(i % N, Math.floor(i / N), 1, 1); } }); return c; };

  function editor() {
    el.innerHTML = `<div class="oy"><div class="kf-tabela"><span>🕹️ <b>Oyun Yapım Stüdyosu</b></span>${cuzdan()}</div><div class="kf-giris"><div class="ks-2">
      <div><div class="oy-grid">${pix.map((v, i) => `<div data-p="${i}" style="background:${PAL[v] || "transparent"}"></div>`).join("")}</div>
      <div class="oy-pal">${PAL.map((c, i) => `<button data-r="${i}" class="${i === renk ? "on" : ""}" style="background:${c || "repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/10px 10px"}" title="${i ? "" : "Silgi"}"></button>`).join("")}</div>
      <div class="row"><button class="btn2 sm" data-c="temizle">Temizle</button><button class="btn2 sm" data-c="hazir">Hazır karakter</button><button class="btn2 sm" data-c="ayna">↔ Aynala</button></div></div>
      <div><h3>1. Kahramanını çiz</h3><p class="small">12×12 kare. Oyunda bu piksel karakterle koşup zıplayacaksın! İpucu: Ayakları en alt sıraya çiz.</p><div class="oy-onizle"><canvas width="96" height="96" class="oy-pv"></canvas><canvas width="48" height="48" class="oy-pv2"></canvas></div>
      <label>Kahramanın adı</label><input data-ad maxlength="16" value="${D.ad}">
      <h3>2. Dünyanı seç</h3><div class="dk-ch">${Object.entries(TEMA).map(([k, t]) => `<button data-t="${k}" class="${D.tema === k ? "on" : ""}">${t.ad}</button>`).join("")}</div>
      <h3>3. Bölüm seç</h3><div class="oy-bol">${Array.from({ length: 10 }, (_, i) => i + 1).map((b) => `<button data-b="${b}" ${b > Math.max(...D.bitti, 0) + 1 ? "disabled" : ""} class="${D.bitti.includes(b) ? "ok" : ""}">${D.bitti.includes(b) ? "⭐" : b > Math.max(...D.bitti, 0) + 1 ? "🔒" : ""}${b}</button>`).join("")}</div>
      <p class="small">Altınları topla, dikenlerden ve çukurlardan kaç, bayrağa ulaş! Klavye: ← → ile koş, ↑ ya da boşluk ile zıpla.</p></div></div></div></div>`;
    const pv = () => { const s = spr(); [[".oy-pv", 8], [".oy-pv2", 4]].forEach(([q]) => { const c = el.querySelector(q), x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.clearRect(0, 0, c.width, c.height); x.drawImage(s, 0, 0, c.width, c.height); }); };
    pv(); let boya = false;
    const set = (d) => { const i = +d.dataset.p; pix[i] = renk; d.style.background = PAL[renk] || "transparent"; pv(); D.pix = pix.join(""); };
    el.querySelectorAll("[data-p]").forEach((d) => { d.onpointerdown = (e) => { e.preventDefault(); boya = true; set(d); }; d.onpointerenter = () => boya && set(d); });
    document.addEventListener("pointerup", () => { if (boya) { boya = false; kaydet({ ...D }); } }, { once: false });
    el.querySelectorAll("[data-r]").forEach((b) => b.onclick = () => { renk = +b.dataset.r; el.querySelectorAll("[data-r]").forEach((x) => x.classList.toggle("on", x === b)); });
    el.querySelector('[data-c="temizle"]').onclick = () => { pix = pix.map(() => 0); D.pix = pix.join(""); editor(); };
    el.querySelector('[data-c="hazir"]').onclick = () => { pix = HAZIR.split("").map(Number); D.pix = HAZIR; editor(); };
    el.querySelector('[data-c="ayna"]').onclick = () => { const p2 = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) p2.push(pix[y * N + (N - 1 - x)]); pix = p2; D.pix = pix.join(""); editor(); };
    el.querySelector("[data-ad]").oninput = (e) => { D.ad = e.target.value || "Kahramanım"; };
    el.querySelectorAll("[data-t]").forEach((b) => b.onclick = () => { D.tema = b.dataset.t; editor(); });
    el.querySelectorAll("[data-b]").forEach((b) => b.onclick = () => { if (pix.filter(Boolean).length < 10) return toast("Önce kahramanını çiz (en az 10 kare)!"); kaydet({ ...D }); oyna(+b.dataset.b); });
  }

  function seviye(b) { // seed'li bölüm üretimi; T: 0 boş, 1 zemin, 2 platform, 3 diken
    let s = b * 7919 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const W = 60 + b * 12, H = 13, T = Array.from({ length: H }, () => new Array(W).fill(0)), altin = [];
    let x = 0; while (x < W) { const g = x < 6 || x > W - 8 ? 0 : r() < 0.13 + b * 0.012 ? 2 + (r() < 0.3 && b > 3 ? 1 : 0) : 0;
      if (g) { x += g; continue; } const len = 3 + Math.floor(r() * 6); for (let i = 0; i < len && x < W; i++, x++) { T[H - 1][x] = 1; T[H - 2][x] = 1; if (x > 8 && x < W - 8 && r() < 0.06 + b * 0.008) T[H - 3][x] = 3; else if (r() < 0.25) altin.push([x, H - 4]); } }
    for (let i = 10; i < W - 10; i += 6 + Math.floor(r() * 6)) { const y = H - 4 - Math.floor(r() * 2), l = 2 + Math.floor(r() * 4); for (let k = 0; k < l; k++) { T[y][i + k] = 2; if (r() < 0.6) altin.push([i + k, y - 1]); } }
    return { T, W, H, altin: altin.map(([a, c]) => ({ x: a, y: c, al: false })), bayrak: W - 4 };
  }
  function oyna(b) {
    const L = seviye(b), tm = TEMA[D.tema], S = spr(), TS = 32;
    el.innerHTML = `<div class="oy"><div class="kf-tabela"><span>🕹️ ${D.ad} · ${tm.ad} · Bölüm ${b}</span><span class="oy-hud"></span>${cuzdan()}</div>
      <canvas class="oy-cv" width="760" height="416" tabindex="0"></canvas>
      <div class="oy-tus"><button data-k="sol">◀</button><button data-k="sag">▶</button><button data-k="zipla" class="z">⤒ Zıpla</button><button class="btn2 sm" data-c="cik">Stüdyoya dön</button></div></div>`;
    const cv = el.querySelector(".oy-cv"), x = cv.getContext("2d"); x.imageSmoothingEnabled = false; cv.focus();
    const P = { x: 2 * TS, y: 6 * TS, vx: 0, vy: 0, yer: false, yon: 1 }, K = {}; let can = 3, topl = 0, kam = 0, bitti = false, son = performance.now(), t0 = performance.now();
    const solid = (tx, ty) => tx < 0 || (ty >= 0 && ty < L.H && (L.T[ty]?.[tx] === 1 || L.T[ty]?.[tx] === 2));
    const kd = (e) => { const k = { ArrowLeft: "sol", KeyA: "sol", ArrowRight: "sag", KeyD: "sag", ArrowUp: "zipla", KeyW: "zipla", Space: "zipla" }[e.code]; if (k) { K[k] = e.type === "keydown"; e.preventDefault(); } };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", kd);
    el.querySelectorAll("[data-k]").forEach((bt) => { bt.onpointerdown = (e) => { e.preventDefault(); K[bt.dataset.k] = true; }; bt.onpointerup = bt.onpointerleave = () => { K[bt.dataset.k] = false; }; });
    const temiz = () => { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", kd); };
    el.querySelector('[data-c="cik"]').onclick = () => { bitti = true; temiz(); editor(); };
    const olum = () => { can--; if (can <= 0) { bitti = true; temiz(); return sonuc(false); } toast("Ah! Tekrar dene 💪"); P.x = 2 * TS; P.y = 6 * TS; P.vx = P.vy = 0; };
    function f(now) {
      if (bitti || !el.isConnected) return temiz(); const dt = Math.min(0.033, (now - son) / 1000); son = now;
      P.vx = (K.sag ? 1 : 0) - (K.sol ? 1 : 0); if (P.vx) P.yon = P.vx; P.vx *= 220; if (K.zipla && P.yer) { P.vy = -560; P.yer = false; }
      P.vy = Math.min(900, P.vy + 1500 * dt);
      const w = 22, h = 28; // çarpışma kutusu
      let nx = P.x + P.vx * dt; const yS = [Math.floor((P.y + 2) / TS), Math.floor((P.y + h - 2) / TS)];
      for (const ty of yS) { if (P.vx > 0 && solid(Math.floor((nx + w) / TS), ty)) nx = Math.floor((nx + w) / TS) * TS - w - 0.01; if (P.vx < 0 && solid(Math.floor(nx / TS), ty)) nx = (Math.floor(nx / TS) + 1) * TS; }
      P.x = nx; let ny = P.y + P.vy * dt; P.yer = false; const xS = [Math.floor((P.x + 2) / TS), Math.floor((P.x + w - 2) / TS)];
      for (const tx of xS) { if (P.vy > 0 && solid(tx, Math.floor((ny + h) / TS))) { ny = Math.floor((ny + h) / TS) * TS - h; P.vy = 0; P.yer = true; } if (P.vy < 0 && solid(tx, Math.floor(ny / TS)) && L.T[Math.floor(ny / TS)]?.[tx] === 1) { ny = (Math.floor(ny / TS) + 1) * TS; P.vy = 0; } }
      P.y = ny;
      if (P.y > L.H * TS + 40) olum();
      for (const tx of xS) { const ty = Math.floor((P.y + h - 4) / TS); if (L.T[ty]?.[tx] === 3) { olum(); break; } }
      for (const a of L.altin) if (!a.al && Math.abs(a.x * TS + 16 - (P.x + w / 2)) < 22 && Math.abs(a.y * TS + 16 - (P.y + h / 2)) < 24) { a.al = true; topl++; }
      if (P.x / TS >= L.bayrak) { bitti = true; temiz(); return sonuc(true); }
      kam = Math.max(0, Math.min(L.W * TS - 760, P.x - 300));
      // çiz
      const g = x.createLinearGradient(0, 0, 0, 416); g.addColorStop(0, tm.gok[0]); g.addColorStop(1, tm.gok[1]); x.fillStyle = g; x.fillRect(0, 0, 760, 416);
      x.fillStyle = "rgba(255,255,255,.5)"; for (let i = 0; i < 8; i++) { const cx = ((i * 260 - kam * 0.3) % 2100 + 2100) % 2100 - 100; x.beginPath(); x.arc(cx, 60 + (i % 3) * 30, 26, 0, 6.283); x.arc(cx + 30, 60 + (i % 3) * 30, 20, 0, 6.283); x.fill(); }
      const x0 = Math.floor(kam / TS);
      for (let ty = 0; ty < L.H; ty++) for (let tx = x0; tx < x0 + 26 && tx < L.W; tx++) { const v = L.T[ty][tx], px = tx * TS - kam, py = ty * TS;
        if (v === 1) { x.fillStyle = L.T[ty - 1]?.[tx] === 1 ? tm.ic : tm.zemin; x.fillRect(px, py, TS, TS); if (L.T[ty - 1]?.[tx] !== 1) { x.fillStyle = tm.ic; x.fillRect(px, py + 10, TS, TS - 10); x.fillStyle = tm.zemin; x.fillRect(px, py, TS, 10); } }
        if (v === 2) { x.fillStyle = "#b8864a"; x.fillRect(px, py, TS, 14); x.fillStyle = "#8a5a32"; x.fillRect(px, py + 10, TS, 4); }
        if (v === 3) { x.fillStyle = "#9aa0a6"; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(px + k * 11, py + TS); x.lineTo(px + k * 11 + 5, py + 12); x.lineTo(px + k * 11 + 10, py + TS); x.fill(); } } }
      const tt = (now - t0) / 1000;
      for (const a of L.altin) if (!a.al) { const px = a.x * TS - kam + 16, py = a.y * TS + 16 + Math.sin(tt * 4 + a.x) * 3; if (px < -20 || px > 780) continue; x.fillStyle = "#ffc83d"; x.beginPath(); x.ellipse(px, py, 9 * Math.abs(Math.cos(tt * 3 + a.x)) + 2, 10, 0, 0, 6.283); x.fill(); x.strokeStyle = "#b8871f"; x.lineWidth = 2; x.stroke(); }
      const bx = L.bayrak * TS - kam; x.fillStyle = "#6b3e1f"; x.fillRect(bx, 4 * TS, 5, 7 * TS); x.fillStyle = "#c8302e"; x.beginPath(); x.moveTo(bx + 5, 4 * TS); x.lineTo(bx + 50, 4 * TS + 16 + Math.sin(tt * 5) * 4); x.lineTo(bx + 5, 4 * TS + 34); x.fill();
      x.save(); x.translate(P.x - kam + w / 2, P.y + h - 32 + (P.yer && P.vx ? Math.abs(Math.sin(tt * 18)) * -3 : 0)); x.scale(P.yon, 1); x.drawImage(S, -16, 0, 32, 32); x.restore();
      el.querySelector(".oy-hud").textContent = `${"❤️".repeat(can)} · 🪙 ${topl}/${L.altin.length}`;
      requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
    function sonuc(ok) {
      let para = 0; if (ok) { const ilk = !D.bitti.includes(b); para = kazan((ilk ? 10 + b * 2 : 3) + Math.floor(topl / 3), "oyun", true); if (ilk) D.bitti = [...D.bitti, b]; D.bolum = Math.max(D.bolum, b + 1); kaydet({ ...D }); window.confetti && window.confetti(); }
      el.innerHTML = `<div class="oy"><div class="kf-tabela"><span>🕹️ ${D.ad}</span>${cuzdan()}</div><div class="kf-giris"><h2>${ok ? "🏁 Bölüm tamam!" : "Canların bitti 😅"}</h2><p>Toplanan altın: ${topl}/${L.altin.length}${ok ? ` · 🪙 +${para} akçe` : ""}</p>
        <div class="row">${ok && b < 10 ? `<button class="btn big" data-c="sonraki">Bölüm ${b + 1} →</button>` : ""}<button class="btn2" data-c="tekrar">↻ Tekrar oyna</button><button class="btn2" data-c="studyo">🎨 Stüdyoya dön</button></div>
        <p class="small">💡 Gerçek oyun tasarımcıları da önce karakterin piksel çizimini (sprite) yapar, sonra bölümleri tasarlar ve tekrar tekrar test eder.</p></div></div>`;
      const s = el.querySelector('[data-c="sonraki"]'); if (s) s.onclick = () => oyna(b + 1);
      el.querySelector('[data-c="tekrar"]').onclick = () => oyna(b); el.querySelector('[data-c="studyo"]').onclick = editor;
    }
  }
  editor();
}
