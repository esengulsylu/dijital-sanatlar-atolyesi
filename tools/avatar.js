// Öğrencinin 2D karakterinden 3D karakter: gövde biçimi, göz, ağız, baş süsü, aksesuar, desen ve renkler.
// Yürüme animasyonu: ayaklar adım atar, kollar sallanır, gövde zıplar ve hafifçe yalpalar.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

function desenTex(st) {
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
  x.fillStyle = st.c1; x.fillRect(0, 0, 256, 256); x.fillStyle = st.c2;
  if (st.desen === "cizgili") for (let y = 0; y < 256; y += 32) x.fillRect(0, y, 256, 12);
  else if (st.desen === "noktali") for (let y = 16; y < 256; y += 40) for (let i = 16; i < 256; i += 40) { x.beginPath(); x.arc(i + (y / 40 % 2) * 20, y, 8, 0, 6.283); x.fill(); }
  else if (st.desen === "kilim") { for (let y = 0; y < 256; y += 64) for (let i = 0; i < 256; i += 64) { x.beginPath(); x.moveTo(i + 32, y + 8); x.lineTo(i + 56, y + 32); x.lineTo(i + 32, y + 56); x.lineTo(i + 8, y + 32); x.closePath(); x.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function govdeGeo(g) {
  if (g === "kare") return new RoundedBoxGeometry(1.0, 1.05, 0.8, 4, 0.22);
  if (g === "uzun") return new THREE.CapsuleGeometry(0.36, 0.62, 8, 20);
  if (g === "damla") { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, y = -0.5 + t * 1.15, r = t < 0.55 ? Math.sin((t / 0.55) * Math.PI / 2) * 0.52 : 0.52 * Math.cos(((t - 0.55) / 0.45) * Math.PI / 2) ** 1.4; pts.push(new THREE.Vector2(Math.max(0.001, r), y)); } return new THREE.LatheGeometry(pts, 28); }
  if (g === "yildiz") { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.28 : 0.6, a = Math.PI / 2 + i * Math.PI / 5; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); const geo = new THREE.ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 4 }); geo.translate(0, 0, -0.18); return geo; }
  const geo = new THREE.SphereGeometry(0.55, 32, 24); geo.scale(1, 1.08, 0.9); return geo;
}

export function buildAvatar(st0 = {}) {
  const st = { govde: "yuvarlak", goz: "nokta", agiz: "gulus", bas: "yok", aksesuar: "yok", desen: "duz", c1: "#ff8a3d", c2: "#ffc83d", ...st0 };
  const root = new THREE.Group(), govde = new THREE.Group(); root.add(govde);
  const mat = new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: desenTex(st), roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.35 });
  const mat2 = new THREE.MeshPhysicalMaterial({ color: st.c2, roughness: 0.5, clearcoat: 0.4 });
  const siyah = new THREE.MeshStandardMaterial({ color: "#14101f", roughness: 0.3 }), beyaz = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.25 });
  const yuz = 0.42; // yüzün öne uzaklığı
  const body = new THREE.Mesh(govdeGeo(st.govde), mat); body.castShadow = true; govde.add(body); govde.position.y = 0.82;
  const frontZ = st.govde === "yildiz" ? 0.3 : st.govde === "uzun" ? 0.37 : st.govde === "kare" ? 0.41 : yuz + 0.04;
  // gözler
  const gozY = st.govde === "uzun" ? 0.32 : 0.16, gx = st.govde === "uzun" ? 0.15 : 0.19;
  const goz = (x, buyuk) => { const g = new THREE.Group(); if (buyuk) { const w = new THREE.Mesh(new THREE.SphereGeometry(buyuk, 20, 14), beyaz); w.scale.z = 0.6; g.add(w); const p = new THREE.Mesh(new THREE.SphereGeometry(buyuk * 0.48, 16, 12), siyah); p.position.z = buyuk * 0.45; g.add(p); const parlak = new THREE.Mesh(new THREE.SphereGeometry(buyuk * 0.14, 8, 6), beyaz); parlak.position.set(buyuk * 0.18, buyuk * 0.2, buyuk * 0.8); g.add(parlak); } else { const p = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), siyah); p.scale.z = 0.5; g.add(p); } g.position.set(x, gozY, frontZ); govde.add(g); return g; };
  const gozler = [];
  if (st.goz === "tek") gozler.push(goz(0, 0.2));
  else if (st.goz === "iri" || st.goz === "gozluk") { gozler.push(goz(-gx, 0.13), goz(gx, 0.13)); if (st.goz === "gozluk") { const cm = new THREE.MeshStandardMaterial({ color: "#1b1536", metalness: 0.6, roughness: 0.3 }); for (const s of [-gx, gx]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 24), cm); r.position.set(s, gozY, frontZ + 0.08); govde.add(r); } const k = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.08, 6), cm); k.rotation.z = Math.PI / 2; k.position.set(0, gozY, frontZ + 0.08); govde.add(k); } }
  else if (st.goz === "mutlu") { for (const s of [-gx, gx]) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 6, 12, Math.PI), siyah); a.position.set(s, gozY - 0.02, frontZ + 0.01); govde.add(a); } }
  else if (st.goz === "kararli") { gozler.push(goz(-gx, 0), goz(gx, 0)); for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.03), siyah); k.position.set(s * gx, gozY + 0.12, frontZ + 0.01); k.rotation.z = s * 0.35; govde.add(k); } }
  else gozler.push(goz(-gx, 0), goz(gx, 0));
  // ağız
  const agY = gozY - 0.24;
  if (st.agiz === "kocaman" || st.agiz === "disli") { const m = new THREE.Mesh(new THREE.CircleGeometry(0.15, 20, Math.PI, Math.PI), new THREE.MeshStandardMaterial({ color: "#5a1020" })); m.position.set(0, agY + 0.06, frontZ + 0.005); govde.add(m); if (st.agiz === "disli") { const d = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.02), beyaz); d.position.set(0, agY + 0.035, frontZ + 0.012); govde.add(d); } }
  else if (st.agiz === "sasir") { const m = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.02, 8, 16), siyah); m.position.set(0, agY, frontZ); govde.add(m); }
  else if (st.agiz === "ciddi") { const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.02), siyah); m.position.set(0, agY, frontZ); govde.add(m); }
  else { const m = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 6, 16, Math.PI), siyah); m.rotation.z = Math.PI; m.position.set(0, agY + 0.08, frontZ); govde.add(m); if (st.agiz === "dil") { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshStandardMaterial({ color: "#ff6b8a" })); d.position.set(0.02, agY - 0.03, frontZ + 0.01); govde.add(d); } }
  // yanaklar
  for (const s of [-1, 1]) { const y = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), new THREE.MeshBasicMaterial({ color: "#ff8fa8", transparent: true, opacity: 0.55 })); y.position.set(s * (gx + 0.1), agY + 0.07, frontZ - 0.01); govde.add(y); }
  // baş süsü
  const tepe = st.govde === "uzun" ? 0.72 : st.govde === "yildiz" ? 0.62 : 0.6;
  if (st.bas === "sac") { for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.14 + (i % 3) * 0.02, 12, 10), mat2); const a = (i / 9) * Math.PI * 2; b.position.set(Math.cos(a) * 0.22, tepe + Math.sin(i) * 0.03, Math.sin(a) * 0.18 - 0.03); govde.add(b); } }
  else if (st.bas === "kulak") { for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.3, 4), mat2); k.position.set(s * 0.25, tepe - 0.02, 0); k.rotation.z = -s * 0.35; govde.add(k); } }
  else if (st.bas === "anten") { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 6), siyah); c.position.y = tepe + 0.12; govde.add(c); const t = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshStandardMaterial({ color: st.c2, emissive: st.c2, emissiveIntensity: 2 })); t.position.y = tepe + 0.32; govde.add(t); }
  else if (st.bas === "tac") { const s = new THREE.Shape(); s.moveTo(-0.22, 0); for (let i = 0; i <= 4; i++) { s.lineTo(-0.22 + i * 0.11, i % 2 ? 0.1 : 0.24); } s.lineTo(0.22, 0); s.closePath(); const g = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: "#e5b42c", metalness: 1, roughness: 0.25, emissive: "#5a3d00", emissiveIntensity: 0.4 })); g.position.set(0, tepe - 0.05, 0); govde.add(g); }
  else if (st.bas === "sapka") { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 24), mat2); k.position.y = tepe - 0.02; govde.add(k); const u = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.3, 20), mat2); u.position.y = tepe + 0.14; govde.add(u); }
  else if (st.bas === "boynuz") { for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.045, 8, 16, Math.PI * 1.4), mat2); b.position.set(s * 0.3, tepe - 0.05, 0); b.rotation.y = s * Math.PI / 2; govde.add(b); } }
  // kollar ve ayaklar
  const kolGeo = new THREE.CapsuleGeometry(0.07, 0.25, 4, 8), kollar = [];
  for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * (st.govde === "uzun" ? 0.4 : 0.52), 0.02, 0); const k = new THREE.Mesh(kolGeo, mat2); k.position.y = -0.16; k.castShadow = true; piv.add(k); piv.rotation.z = s * 0.35; govde.add(piv); kollar.push(piv); }
  const ayaklar = []; for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), mat2); a.scale.set(1, 0.6, 1.35); a.position.set(s * 0.2, 0.09, 0.04); a.castShadow = true; root.add(a); ayaklar.push(a); }
  // aksesuar
  let pelerin = null, kanatlar = [];
  if (st.aksesuar === "pelerin") { const g = new THREE.PlaneGeometry(0.8, 0.9, 6, 8); pelerin = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: st.c2, side: THREE.DoubleSide, roughness: 0.8 })); pelerin.position.set(0, -0.05, -0.42); pelerin.userData.p0 = g.attributes.position.array.slice(); govde.add(pelerin); }
  else if (st.aksesuar === "firca") { const f = new THREE.Group(); const sap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.6, 8), new THREE.MeshStandardMaterial({ color: "#6b3e1f" })); f.add(sap); const uc = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 10), new THREE.MeshStandardMaterial({ color: st.c2, emissive: st.c2, emissiveIntensity: 2.5 })); uc.position.y = 0.36; f.add(uc); f.position.set(0, -0.3, 0.08); kollar[1].add(f); }
  else if (st.aksesuar === "kalkan") { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#a8272b"; x.fillRect(0, 0, 128, 128); x.fillStyle = "#d39b2a"; x.beginPath(); x.moveTo(64, 14); x.lineTo(110, 64); x.lineTo(64, 114); x.lineTo(18, 64); x.closePath(); x.fill(); x.fillStyle = "#23305e"; x.beginPath(); x.moveTo(64, 40); x.lineTo(88, 64); x.lineTo(64, 88); x.lineTo(40, 64); x.closePath(); x.fill(); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const k = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 24), [new THREE.MeshStandardMaterial({ color: "#6b3e1f" }), new THREE.MeshStandardMaterial({ map: tx }), new THREE.MeshStandardMaterial({ color: "#6b3e1f" })]); k.rotation.x = Math.PI / 2; k.rotation.y = Math.PI / 2; k.position.set(-0.08, -0.25, 0.05); kollar[0].add(k); }
  else if (st.aksesuar === "kanat") { for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(0.3, 0.35, 0.65, 0.3, 0.7, 0.05); sh.bezierCurveTo(0.5, -0.05, 0.4, -0.25, 0, -0.1); const k = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: st.c2, emissiveIntensity: 0.6, transparent: true, opacity: 0.85, side: THREE.DoubleSide })); k.scale.x = s; const piv = new THREE.Group(); piv.position.set(s * 0.12, 0.15, -0.4); piv.add(k); govde.add(piv); kanatlar.push(piv); } }
  // gölge yuvarlağı
  const golge = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.28, depthWrite: false })); golge.rotation.x = -Math.PI / 2; golge.position.y = 0.02; root.add(golge);
  let faz = 0, gozT = 2 + Math.random() * 3;
  function update(dt, hiz, t) {
    const yurur = hiz > 0.05; faz += dt * (yurur ? 9 * Math.min(1.4, hiz / 3) + 3 : 2);
    const adim = yurur ? Math.sin(faz) : 0;
    ayaklar[0].position.z = 0.04 + adim * 0.18; ayaklar[1].position.z = 0.04 - adim * 0.18; ayaklar[0].position.y = 0.09 + Math.max(0, adim) * 0.08; ayaklar[1].position.y = 0.09 + Math.max(0, -adim) * 0.08;
    govde.position.y = 0.82 + (yurur ? Math.abs(Math.sin(faz)) * 0.08 : Math.sin(t * 2) * 0.015); govde.rotation.z = yurur ? Math.sin(faz) * 0.06 : 0; govde.rotation.x = yurur ? 0.08 : 0;
    kollar[0].rotation.x = yurur ? -adim * 0.8 : Math.sin(t * 2) * 0.05; kollar[1].rotation.x = yurur ? adim * 0.8 : -Math.sin(t * 2) * 0.05;
    const nefes = 1 + (yurur ? 0 : Math.sin(t * 2) * 0.02); body.scale.set(nefes, 1 / nefes, nefes);
    gozT -= dt; const kirp = gozT < 0.12; if (gozT < 0) gozT = 2.5 + Math.random() * 3; gozler.forEach((g) => (g.scale.y = kirp ? 0.1 : 1));
    if (pelerin) { const p = pelerin.geometry.attributes.position, p0 = pelerin.userData.p0; for (let i = 0; i < p.count; i++) { const y = p0[i * 3 + 1], k = (0.45 - y) / 0.9; p.array[i * 3 + 2] = p0[i * 3 + 2] - k * (yurur ? 0.35 : 0.08) + Math.sin(t * 6 + p0[i * 3] * 4 + y * 3) * 0.04 * k; } p.needsUpdate = true; }
    kanatlar.forEach((k, i) => (k.rotation.y = (i ? -1 : 1) * (0.3 + Math.sin(t * (yurur ? 14 : 4)) * 0.35)));
  }
  return { root, update };
}
