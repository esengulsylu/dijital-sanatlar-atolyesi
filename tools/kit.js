// İçerik 3D kiti: eser önizleme (3D'de gör), 3D Mangala tahtası, 3D Sanat Dükkânı sahnesi, 3D cezve.
// Ortak: ACES ton eşleme, RoomEnvironment ile PBR yansımaları, bloom, parçacıklar.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { CSS2DRenderer, CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import { planks, wood, plaster, marble, kilimTex, tex, cnv, rnd, seed } from "./tex.js";
import { buildAvatar } from "./avatar.js";

/* ---------------------------------------------------------------- ortak sahne */
function sahne(el, { bg = "#1b1209", bloom = 0.5, kontrol = true, env = true } = {}) {
  const W = () => el.clientWidth || 600, H = () => el.clientHeight || 400;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: false }); r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); r.setSize(W(), H());
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15; r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  el.appendChild(r.domElement); r.domElement.style.display = "block";
  const labels = new CSS2DRenderer(); labels.setSize(W(), H()); labels.domElement.className = "k3-labels"; el.appendChild(labels.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(bg);
  if (env) { const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); }
  const camera = new THREE.PerspectiveCamera(45, W() / H(), 0.05, 200);
  const controls = kontrol ? new OrbitControls(camera, labels.domElement) : null; if (controls) { controls.enableDamping = true; controls.enablePan = false; }
  const comp = new EffectComposer(r); comp.addPass(new RenderPass(scene, camera)); if (bloom) comp.addPass(new UnrealBloomPass(new THREE.Vector2(W(), H()), bloom, 0.4, 0.85)); comp.addPass(new OutputPass());
  const fns = []; const clock = new THREE.Clock(); let dur = false, kare = 0, t0 = performance.now(), yavas = false;
  const rs = () => { if (!el.isConnected) return; r.setSize(W(), H()); labels.setSize(W(), H()); comp.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(rs); ro.observe(el);
  let uyardi = false;
  function loop() { if (dur) return; if (!el.isConnected) return dispose(); const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime; fns.forEach((f) => f(t, dt)); controls?.update(); if (yavas) r.render(scene, camera); else comp.render(); labels.render(scene, camera);
    kare++; if (performance.now() - t0 > 3000) { if (yavas && kare / 3 < 9 && !uyardi) { uyardi = true; dispatchEvent(new CustomEvent("dsa3d-yavas")); } if (kare / 3 < 22) { yavas = true; r.shadowMap.enabled = false; r.setPixelRatio(1); } kare = 0; t0 = performance.now(); } requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
  function dispose() { dur = true; ro.disconnect(); scene.traverse((o) => { o.geometry?.dispose(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach((x) => { Object.values(x).forEach((v) => v && v.isTexture && v.dispose()); x.dispose(); }); if (o.isCSS2DObject) o.element.remove(); }); r.dispose(); r.forceContextLoss(); r.domElement.remove(); labels.domElement.remove(); }
  const etiket = (html, cls = "") => { const k = document.createElement("div"); k.className = "h3d-kap"; const d = document.createElement("div"); d.className = "k3-lb " + cls; d.innerHTML = html; k.appendChild(d); const o = new CSS2DObject(k); o.el = d; return o; };
  return { r, scene, camera, controls, labels, dom: labels.domElement, on: (f) => fns.push(f), dispose, etiket };
}
const isik = (scene, sicak = "#ffd9a8") => { scene.add(new THREE.HemisphereLight("#fff4e0", "#3a2614", 0.7)); const d = new THREE.DirectionalLight(sicak, 2.2); d.position.set(4, 8, 6); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); Object.assign(d.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); d.shadow.bias = -0.0004; scene.add(d); return d; };
const zeminAhsap = (scene, s = 14) => { const P = planks(); P.map.repeat.set(s / 4, s / 4); P.normalMap.repeat.set(s / 4, s / 4); const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshStandardMaterial({ ...P, roughness: 0.5 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m); return m; };
const canvasTex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

/* ================================================================ 3D'de gör */
// tur: cini | kilim | ebru | tezhip | piksel | cerceve
export function viewer3D(el, canvas, tur) {
  const S = sahne(el, { bg: "#20162e", bloom: 0.35 }); const { scene, camera, controls } = S; isik(scene); const T = canvasTex(canvas);
  const oran = canvas.width / canvas.height; camera.position.set(0, 1.6, 4.2); controls.target.set(0, 1.2, 0); controls.minDistance = 1.5; controls.maxDistance = 8; controls.maxPolarAngle = Math.PI * 0.55;
  const duvar = () => { const P = plaster("#e9dcc4"); P.map.repeat.set(3, 2); P.normalMap.repeat.set(3, 2); const w = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), new THREE.MeshStandardMaterial({ ...P, roughness: 0.95, normalScale: new THREE.Vector2(0.4, 0.4) })); w.position.set(0, 2.5, -0.6); w.receiveShadow = true; scene.add(w); };
  zeminAhsap(scene, 12);
  if (tur === "cini") { duvar(); const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ map: T, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, metalness: 0 }); const derz = new THREE.MeshStandardMaterial({ color: "#d9d2c2", roughness: 1 });
    const k = 0.62; for (let i = -1; i <= 1; i++) for (let j = 0; j < 3; j++) { const t = new THREE.Mesh(new THREE.BoxGeometry(k - 0.03, k - 0.03, 0.05), [derz, derz, derz, derz, m, derz]); t.position.set(i * k, 0.85 + j * k, -0.55); t.castShadow = true; g.add(t); } scene.add(g);
    camera.position.set(1.4, 1.6, 2.8); controls.target.set(0, 1.45, -0.5); S.on((t) => { controls.autoRotate = false; }); }
  else if (tur === "kilim") { duvar(); const w = 1.8, h = w / oran; const geo = new THREE.PlaneGeometry(w, h, 30, 30); const p0 = geo.attributes.position.array.slice(); const m = new THREE.MeshStandardMaterial({ map: T, roughness: 1, side: THREE.DoubleSide }); const k = new THREE.Mesh(geo, m); k.position.set(0, 0.35 + h / 2 + 0.3, -0.35); k.castShadow = true; scene.add(k);
    const cubuk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, w + 0.3, 12), new THREE.MeshStandardMaterial({ color: "#6b3e1f", roughness: 0.6 })); cubuk.rotation.z = Math.PI / 2; cubuk.position.set(0, k.position.y + h / 2 + 0.02, -0.35); scene.add(cubuk);
    // püsküller (instancing)
    const pN = 24, pus = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.008, 0.004, 0.14, 4), new THREE.MeshStandardMaterial({ color: "#efe4cc" }), pN), m4 = new THREE.Matrix4(); for (let i = 0; i < pN; i++) { m4.setPosition(-w / 2 + (i + 0.5) * w / pN, k.position.y - h / 2 - 0.07, -0.35); pus.setMatrixAt(i, m4); } scene.add(pus);
    S.on((t) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p0[i * 3], y = p0[i * 3 + 1], a = (h / 2 - y) / h; p.array[i * 3 + 2] = Math.sin(t * 1.6 + x * 3 + y * 2) * 0.05 * a + Math.sin(t * 0.9 + x * 1.3) * 0.03 * a; } p.needsUpdate = true; geo.computeVertexNormals(); });
    camera.position.set(0.8, 1.4, 3.2); controls.target.set(0, k.position.y, -0.3); }
  else if (tur === "ebru" || tur === "tezhip") { const masa = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.6), new THREE.MeshStandardMaterial({ ...wood(), roughness: 0.55 })); masa.position.y = 0.8; masa.receiveShadow = masa.castShadow = true; scene.add(masa);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.8, 0.08), masa.material); l.position.set(a * 1.2, 0.4, b * 0.7); scene.add(l); }
    const w = tur === "tezhip" ? 1 : 1.5, h = w / oran; const geo = new THREE.PlaneGeometry(w, h, 24, 24); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.pow(Math.abs(x) / (w / 2), 3) * 0.04); } geo.computeVertexNormals();
    const mat = tur === "tezhip" ? new THREE.MeshStandardMaterial({ map: T, roughness: 0.35, metalness: 0.45, emissiveMap: T, emissive: "#3a2a08", emissiveIntensity: 0.4 }) : new THREE.MeshStandardMaterial({ map: T, roughness: 0.85 });
    const kag = new THREE.Mesh(geo, mat); kag.rotation.x = -Math.PI / 2; kag.position.set(tur === "tezhip" ? 0.52 : 0, 0.846, 0); kag.castShadow = true; kag.receiveShadow = true; scene.add(kag);
    if (tur === "tezhip") { const sol = new THREE.Mesh(new THREE.PlaneGeometry(1, h, 24, 2), new THREE.MeshStandardMaterial({ color: "#f6efdc", roughness: 0.9 })); const sp = sol.geometry.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, Math.pow(Math.abs(sp.getX(i)) / 0.5, 3) * 0.04); sol.geometry.computeVertexNormals(); sol.rotation.x = -Math.PI / 2; sol.position.set(-0.52, 0.846, 0); scene.add(sol);
      const cilt = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.04, h + 0.12), new THREE.MeshStandardMaterial({ color: "#5a1e24", roughness: 0.5 })); cilt.position.set(0, 0.83, 0); scene.add(cilt); const yazi = cnv(256, 340), x = yazi.getContext("2d"); x.fillStyle = "#f6efdc"; x.fillRect(0, 0, 256, 340); x.fillStyle = "#1a1a1a"; for (let i = 0; i < 14; i++) { x.fillRect(30, 40 + i * 20, 196 - (i % 3) * 20, 3); } sol.material.map = canvasTex(yazi); }
    else { const fircaM = new THREE.MeshStandardMaterial({ color: "#6b3e1f" }); const f = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.4, 8), fircaM); f.rotation.z = 1.3; f.position.set(0.95, 0.87, 0.5); scene.add(f); for (const [c, x] of [["#1d3f8f", -1], ["#c8302e", -0.85], ["#e5b42c", -0.7]]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 16), new THREE.MeshPhysicalMaterial({ color: "#ffffff", transmission: 0.6, roughness: 0.1, thickness: 0.2 })); k.position.set(x, 0.9, 0.55); scene.add(k); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.06, 16), new THREE.MeshStandardMaterial({ color: c })); b.position.set(x, 0.88, 0.55); scene.add(b); } }
    camera.position.set(0, 2.4, 1.9); controls.target.set(0, 0.85, 0); }
  else if (tur === "piksel") { // piksel sanatı → voksel heykel (instancing)
    const N = 32, s = cnv(N), sx = s.getContext("2d"); sx.imageSmoothingEnabled = false; sx.drawImage(canvas, 0, 0, N, N); const d = sx.getImageData(0, 0, N, N).data; const bg = [d[0], d[1], d[2]];
    const list = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; if (d[i + 3] < 50) continue; const fark = Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]); if (fark < 30) continue; list.push([x, y, d[i], d[i + 1], d[i + 2]]); }
    const k = 0.07, vox = new THREE.InstancedMesh(new THREE.BoxGeometry(k * 0.96, k * 0.96, k * 2), new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.05 }), Math.max(1, list.length)); const m4 = new THREE.Matrix4(), c = new THREE.Color();
    list.forEach(([x, y, R, G, B], i) => { m4.setPosition((x - N / 2) * k, 0.4 + (N - y) * k, 0); vox.setMatrixAt(i, m4); vox.setColorAt(i, c.setRGB(R / 255, G / 255, B / 255, THREE.SRGBColorSpace)); }); vox.castShadow = true; vox.count = list.length;
    const kaide = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.4, 0.35, 32), new THREE.MeshStandardMaterial({ ...marble(), roughness: 0.3 })); kaide.position.y = 0.17; kaide.receiveShadow = true; scene.add(kaide); const grp = new THREE.Group(); grp.add(vox); scene.add(grp);
    S.on((t) => { grp.rotation.y = Math.sin(t * 0.5) * 0.6; }); camera.position.set(0, 1.8, 4); controls.target.set(0, 1.5, 0); }
  else { duvar(); const w = oran >= 1 ? 1.8 : 1.8 * oran, h = w / oran; const cer = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.06), new THREE.MeshStandardMaterial({ color: "#c9a227", metalness: 1, roughness: 0.28 })); cer.position.set(0, 1.5, -0.55); cer.castShadow = true; scene.add(cer);
    const res = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: T, roughness: 0.6 })); res.position.set(0, 1.5, -0.515); scene.add(res);
    const sp = new THREE.SpotLight("#fff1d6", 30, 8, 0.5, 0.5, 1.2); sp.position.set(0, 3.6, 1.2); sp.target = res; sp.castShadow = true; scene.add(sp);
    // ziyaretçi ışık hüzmesi (hacimli görünüm)
    const huz = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.4, 24, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: {}, vertexShader: "varying float vY; void main(){ vY=uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "varying float vY; void main(){ gl_FragColor=vec4(1.,.9,.7,(1.-vY)*0.1); }" })); huz.position.set(0, 2.4, 0.3); huz.rotation.x = Math.PI - 0.35; scene.add(huz);
    camera.position.set(0.6, 1.5, 3.2); controls.target.set(0, 1.5, -0.5); }
  // toz parçacıkları
  const n = 120, pp = new Float32Array(n * 3); for (let i = 0; i < n; i++) pp.set([(Math.random() - 0.5) * 6, Math.random() * 3.5, (Math.random() - 0.5) * 4], i * 3); const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pp, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: "#fff0d0", size: 0.02, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(pts); S.on((t) => { pts.rotation.y = t * 0.02; pts.position.y = Math.sin(t * 0.3) * 0.05; });
  return { dispose: S.dispose };
}

/* ================================================================ 3D Mangala tahtası */
export function mangala3D(el, { onPit }) {
  const S = sahne(el, { bg: "#20162e", bloom: 0.3 }); const { scene, camera, controls } = S; isik(scene); zeminAhsap(scene, 16);
  camera.position.set(0, 5.2, 4.6); controls.target.set(0, 0.4, 0.2); controls.minDistance = 4; controls.maxDistance = 10; controls.maxPolarAngle = Math.PI * 0.42; controls.minAzimuthAngle = -0.7; controls.maxAzimuthAngle = 0.7;
  const ah = new THREE.MeshStandardMaterial({ ...wood(), color: "#c98a52", roughness: 0.45, metalness: 0.02 }); ah.map.repeat.set(2, 1);
  const tah = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.5, 2.6), ah); tah.position.y = 0.25; tah.castShadow = tah.receiveShadow = true; scene.add(tah);
  // kuyu ve hazine çukurları (koyu, içe göçük görünüm)
  const ic = new THREE.MeshStandardMaterial({ color: "#3b2210", roughness: 0.8 }); const pitPos = {}, pitMesh = [];
  const kuyu = (i, x, z, rx, rz) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.75, 0.3, 32), ic); m.scale.set(rx, 1, rz); m.position.set(x, 0.38, z); m.userData.pit = i; scene.add(m); pitPos[i] = new THREE.Vector3(x, 0.42, z); pitMesh.push(m);
    const kenar = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 32), new THREE.MeshStandardMaterial({ color: "#8a5a32", roughness: 0.4 })); kenar.rotation.x = Math.PI / 2; kenar.scale.set(rx, rz, 1); kenar.position.set(x, 0.52, z); scene.add(kenar); return m; };
  for (let i = 0; i < 6; i++) kuyu(i, -2.5 + i, 0.6, 0.42, 0.42);
  for (let i = 7; i <= 12; i++) kuyu(i, 2.5 - (i - 7), -0.6, 0.42, 0.42);
  kuyu(6, 3.35, 0, 0.32, 1.05); kuyu(13, -3.35, 0, 0.32, 1.05);
  // taşlar: 48 adet, instancing ile parlak cam boncuklar
  const TN = 48, tasMat = new THREE.MeshPhysicalMaterial({ roughness: 0.15, clearcoat: 1, metalness: 0, transmission: 0.25, thickness: 0.2 });
  const taslar = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 16, 12), tasMat, TN); taslar.castShadow = true; scene.add(taslar);
  const RENK = ["#e8455b", "#3b6fd8", "#ffc83d", "#3da35d", "#a98bff", "#ff8a3d", "#13b5a8", "#ff5fa2"]; const c = new THREE.Color(); for (let i = 0; i < TN; i++) taslar.setColorAt(i, c.set(RENK[i % RENK.length]));
  const cur = Array.from({ length: TN }, () => new THREE.Vector3(0, 3, 0)), hedef = Array.from({ length: TN }, () => new THREE.Vector3()); const m4 = new THREE.Matrix4();
  const sayi = {}; for (const i of Object.keys(pitPos)) { const o = S.etiket("0", "mg-say"); o.position.copy(pitPos[i]).add(new THREE.Vector3(0, 0.05, +i === 6 || +i === 13 ? 1.35 : (+i < 6 ? 0.62 : -0.62))); scene.add(o); sayi[i] = o; }
  const hzE1 = S.etiket("🧑 Senin hazinen", "mg-hz"); hzE1.position.set(3.35, 1.4, 0); scene.add(hzE1); const hzE2 = S.etiket("🤖 Rakip hazinesi", "mg-hz"); hzE2.position.set(-3.35, 1.4, 0); scene.add(hzE2);
  let aktif = [], vurguPit = -1;
  function set(b, vurgu, acik) { aktif = acik || []; vurguPit = vurgu ?? -1; let k = 0; seed(5);
    for (let p = 0; p < 14; p++) { const n = b[p], P = pitPos[p], buyuk = p === 6 || p === 13; sayi[p].el.textContent = n; sayi[p].el.classList.toggle("v", p === vurgu); for (let j = 0; j < n && k < TN; j++, k++) { const a = j * 2.4, r = buyuk ? 0 : Math.min(0.26, 0.06 + j * 0.02); hedef[k].set(P.x + (buyuk ? (rnd() - 0.5) * 0.4 : Math.cos(a) * r), P.y + 0.08 + (buyuk ? Math.floor(j / 6) * 0.07 : Math.floor(j / 7) * 0.09), P.z + (buyuk ? (j / Math.max(1, n) - 0.5) * 1.5 : Math.sin(a) * r)); } }
    pitMesh.forEach((m) => { const p = m.userData.pit; m.material = (aktif.includes(p) ? acikMat : p === vurgu ? vurguMat : ic); }); }
  const acikMat = new THREE.MeshStandardMaterial({ color: "#5a3a18", emissive: "#ffc83d", emissiveIntensity: 0.25, roughness: 0.7 }), vurguMat = new THREE.MeshStandardMaterial({ color: "#3b2210", emissive: "#7cf29c", emissiveIntensity: 0.6 });
  S.on((t, dt) => { for (let i = 0; i < TN; i++) { cur[i].lerp(hedef[i], Math.min(1, dt * 7)); m4.setPosition(cur[i]); taslar.setMatrixAt(i, m4); } taslar.instanceMatrix.needsUpdate = true; acikMat.emissiveIntensity = 0.25 + Math.sin(t * 4) * 0.12; });
  const ray = new THREE.Raycaster(), ms = new THREE.Vector2(); let d0 = null;
  S.dom.addEventListener("pointerdown", (e) => { d0 = [e.clientX, e.clientY]; });
  S.dom.addEventListener("pointerup", (e) => { if (!d0 || Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) > 6) return; const r = S.dom.getBoundingClientRect(); ms.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ms, camera); const h = ray.intersectObjects(pitMesh)[0]; if (h && aktif.includes(h.object.userData.pit)) onPit(h.object.userData.pit); });
  S.dom.addEventListener("pointermove", (e) => { const r = S.dom.getBoundingClientRect(); ms.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ms, camera); const h = ray.intersectObjects(pitMesh)[0]; S.dom.style.cursor = h && aktif.includes(h.object.userData.pit) ? "pointer" : "grab"; });
  return { set, dispose: S.dispose };
}

/* ================================================================ 3D Sanat Dükkânı */
export function dukkan3D(el, { onSec }) {
  const S = sahne(el, { bg: "#2b1a0e", bloom: 0.45, kontrol: true }); const { scene, camera, controls } = S; isik(scene, "#ffe2b8"); zeminAhsap(scene, 16);
  camera.position.set(0, 3.1, 6.2); controls.target.set(0, 1.3, 0); controls.minDistance = 4; controls.maxDistance = 9; controls.maxPolarAngle = Math.PI * 0.47; controls.minAzimuthAngle = -0.6; controls.maxAzimuthAngle = 0.6;
  const P = plaster("#e8d6b8"); P.map.repeat.set(3, 1.5); P.normalMap.repeat.set(3, 1.5); const dm = new THREE.MeshStandardMaterial({ ...P, roughness: 0.95, normalScale: new THREE.Vector2(0.4, 0.4) });
  const arka = new THREE.Mesh(new THREE.PlaneGeometry(12, 5), dm); arka.position.set(0, 2.5, -2.6); arka.receiveShadow = true; scene.add(arka);
  for (const s of [-1, 1]) { const y = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), dm); y.position.set(s * 6, 2.5, 0.4); y.rotation.y = -s * Math.PI / 2; scene.add(y); }
  // raflar ve üstündeki ürünler (instancing)
  const ah = new THREE.MeshStandardMaterial({ ...wood(), roughness: 0.55 });
  for (let r = 0; r < 3; r++) { const raf = new THREE.Mesh(new THREE.BoxGeometry(7, 0.08, 0.5), ah); raf.position.set(0, 1.6 + r * 0.8, -2.35); raf.castShadow = true; scene.add(raf); }
  const UN = 30, urun = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.5, 0.06), new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.1 }), UN), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); seed(8);
  const UR = ["#1f4e9c", "#c8302e", "#1fa3a8", "#e5b42c", "#2f8a4a", "#7a4ea3", "#a8272b"];
  for (let i = 0; i < UN; i++) { const r = i % 3, k = Math.floor(i / 3); q.setFromEuler(new THREE.Euler(-0.15, (rnd() - 0.5) * 0.3, 0)); m4.compose(new THREE.Vector3(-3.2 + k * 0.7 + rnd() * 0.1, 1.9 + r * 0.8, -2.4), q, new THREE.Vector3(1, 0.7 + rnd() * 0.5, 1)); urun.setMatrixAt(i, m4); urun.setColorAt(i, col.set(UR[Math.floor(rnd() * UR.length)])); } urun.castShadow = true; scene.add(urun);
  const hali = new THREE.Mesh(new THREE.PlaneGeometry(3, 4.5), new THREE.MeshStandardMaterial({ map: kilimTex(), roughness: 1 })); hali.rotation.x = -Math.PI / 2; hali.position.set(0, 0.01, 2.6); scene.add(hali);
  // tezgâh
  const tz = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1, 0.9), ah); tz.position.set(0, 0.5, -0.6); tz.castShadow = tz.receiveShadow = true; scene.add(tz);
  const tzUst = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 1.05), new THREE.MeshStandardMaterial({ ...marble(), roughness: 0.25 })); tzUst.position.set(0, 1.04, -0.6); scene.add(tzUst);
  // asma fenerler
  const fen = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 16, 12), new THREE.MeshStandardMaterial({ color: "#ffcf73", emissive: "#ffae3d", emissiveIntensity: 3 }), 3); for (let i = 0; i < 3; i++) { m4.makeTranslation(-2.5 + i * 2.5, 3.9, 0.5); fen.setMatrixAt(i, m4); } scene.add(fen);
  const L1 = new THREE.PointLight("#ffb35c", 14, 10, 1.5); L1.position.set(0, 3.6, 0.8); scene.add(L1);
  // dükkânın kendi ürünü: tezgâhta döner
  const urunG = new THREE.Group(); urunG.position.set(0, 1.12, -0.5); scene.add(urunG); let urunM = null, urunT = null;
  const kaide = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.06, 32), new THREE.MeshStandardMaterial({ color: "#c9a227", metalness: 1, roughness: 0.3 })); kaide.position.y = -0.04; urunG.add(kaide);
  function setUrun(canvas, tur) { if (urunM) { urunG.remove(urunM); urunM.geometry.dispose(); urunT?.dispose(); urunM = null; } if (!canvas) return; urunT = canvasTex(canvas);
    if (tur === "kilim") { urunM = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.02), new THREE.MeshStandardMaterial({ map: urunT, roughness: 1 })); urunM.position.y = 0.42; }
    else if (tur === "ebru") { urunM = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.01), new THREE.MeshStandardMaterial({ map: urunT, roughness: 0.85 })); urunM.position.y = 0.4; }
    else if (tur === "tezhip") { urunM = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.03, 48), [new THREE.MeshStandardMaterial({ color: "#c9a227", metalness: 1, roughness: 0.3 }), new THREE.MeshStandardMaterial({ map: urunT, metalness: 0.4, roughness: 0.35, emissiveMap: urunT, emissive: "#40300a", emissiveIntensity: 0.5 }), new THREE.MeshStandardMaterial({ color: "#c9a227" })]); urunM.rotation.x = Math.PI / 2; urunM.position.y = 0.42; }
    else { const k = new THREE.MeshStandardMaterial({ color: "#efe8da", roughness: 1 }); urunM = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.06), [k, k, k, k, new THREE.MeshPhysicalMaterial({ map: urunT, roughness: 0.1, clearcoat: 1 }), k]); urunM.position.y = 0.4; }
    urunM.castShadow = true; urunG.add(urunM); urunM.scale.setScalar(0.01); }
  // müşteriler (3D karakterler) + konuşma balonları
  const mus = new Map(); const yer = (i, n) => new THREE.Vector3((i - (n - 1) / 2) * 1.6, 0, 0.6);
  function setKuyruk(list, sec) { const ids = new Set(list.map((c) => c.id));
    for (const [id, m] of mus) if (!ids.has(id)) { m.gidiyor = true; m.hedef = new THREE.Vector3(m.a.root.position.x > 0 ? 7 : -7, 0, 3.5); }
    list.forEach((c, i) => { let m = mus.get(c.id); if (!m) { const a = buildAvatar(c.st); a.root.position.set(-7, 0, 3.5); scene.add(a.root); const b = S.etiket("", "dk3-balon"); b.position.y = 2.25; a.root.add(b); b.el.onclick = () => onSec(c.id); ["pointerdown", "pointerup"].forEach((ev) => b.el.addEventListener(ev, (e) => e.stopPropagation())); m = { a, b, hiz: 0 }; mus.set(c.id, m); } m.hedef = yer(i, list.length); m.b.el.innerHTML = c.balon; m.b.el.classList.toggle("sec", c.id === sec); m.a.root.userData.id = c.id; });
  }
  const ray = new THREE.Raycaster(), ms = new THREE.Vector2(); let d0 = null;
  S.dom.addEventListener("pointerdown", (e) => { d0 = [e.clientX, e.clientY]; });
  S.dom.addEventListener("pointerup", (e) => { if (!d0 || Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) > 6) return; const r = S.dom.getBoundingClientRect(); ms.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ms, camera); const objs = [...mus.values()].filter((m) => !m.gidiyor).map((m) => m.a.root); const h = ray.intersectObjects(objs, true)[0]; if (!h) return; let o = h.object; while (o && !o.userData.id) o = o.parent; if (o) onSec(o.userData.id); });
  S.on((t, dt) => { urunG.rotation.y = t * 0.8; if (urunM) urunM.scale.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, dt * 6));
    for (const [id, m] of mus) { const p = m.a.root.position, d = m.hedef.clone().sub(p); d.y = 0; const L = d.length(); if (L > 0.08) { d.normalize(); m.hiz = Math.min(3, L * 3); p.addScaledVector(d, m.hiz * dt); m.a.root.rotation.y = Math.atan2(d.x, d.z); } else { m.hiz = 0; m.a.root.rotation.y += (0 - m.a.root.rotation.y) * Math.min(1, dt * 6); if (m.gidiyor) { scene.remove(m.a.root); m.b.el.parentNode?.remove(); mus.delete(id); continue; } }
      m.a.update(dt, m.hiz, t + id.length); } });
  return { setKuyruk, setUrun, dispose: S.dispose };
}

/* ================================================================ 3D cezve (Torunka Kafe) */
export function cezve3D(el) {
  const S = sahne(el, { bg: "#2b1a0e", bloom: 0.6, kontrol: true }); const { scene, camera, controls } = S; isik(scene, "#ffe2b8");
  camera.position.set(0.9, 1.7, 1.9); controls.target.set(0, 0.95, 0); controls.minDistance = 1.3; controls.maxDistance = 3.5; controls.maxPolarAngle = Math.PI * 0.48;
  const tz = new THREE.Mesh(new THREE.BoxGeometry(3, 0.8, 1.6), new THREE.MeshStandardMaterial({ ...marble(), roughness: 0.3 })); tz.position.y = 0.4; tz.receiveShadow = true; scene.add(tz);
  // ocak
  const ocak = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.06, 32), new THREE.MeshStandardMaterial({ color: "#222", metalness: 0.8, roughness: 0.4 })); ocak.position.y = 0.83; scene.add(ocak);
  const izgara = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 6, 24), new THREE.MeshStandardMaterial({ color: "#111", metalness: 0.9 })); izgara.rotation.x = Math.PI / 2; izgara.position.y = 0.88; scene.add(izgara);
  // bakır cezve (lathe) - PBR metal
  const pr = []; const prof = [[0, 0], [0.16, 0], [0.175, 0.02], [0.17, 0.12], [0.14, 0.24], [0.135, 0.28], [0.155, 0.31], [0.16, 0.32]]; prof.forEach(([x, y]) => pr.push(new THREE.Vector2(x, y)));
  const bakir = new THREE.MeshStandardMaterial({ color: "#d27a42", metalness: 1, roughness: 0.28, side: THREE.DoubleSide });
  const cz = new THREE.Mesh(new THREE.LatheGeometry(pr, 40), bakir); cz.position.y = 0.885; cz.castShadow = true; scene.add(cz);
  const sap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.55, 10), new THREE.MeshStandardMaterial({ color: "#3b2412", roughness: 0.6 })); sap.rotation.z = Math.PI / 2 - 0.35; sap.position.set(0.42, 1.15, 0); scene.add(sap);
  // kahve sıvısı + köpük
  const sivi = new THREE.Mesh(new THREE.CircleGeometry(0.15, 32), new THREE.MeshStandardMaterial({ color: "#2a1508", roughness: 0.2 })); sivi.rotation.x = -Math.PI / 2; scene.add(sivi);
  const kopukGeo = new THREE.SphereGeometry(0.15, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2); const kopuk = new THREE.Mesh(kopukGeo, new THREE.MeshStandardMaterial({ color: "#b98a5a", roughness: 0.95 })); scene.add(kopuk);
  // alev parçacıkları
  const AN = 140, ap = new Float32Array(AN * 3), av = new Float32Array(AN), aa = new Float32Array(AN); const af = (i) => { const a = Math.random() * 6.283, r = 0.2 + Math.random() * 0.03; ap.set([Math.cos(a) * r, 0.87, Math.sin(a) * r], i * 3); av[i] = 0.2 + Math.random() * 0.3; aa[i] = 0; }; for (let i = 0; i < AN; i++) { af(i); aa[i] = Math.random(); }
  const ag = new THREE.BufferGeometry(); ag.setAttribute("position", new THREE.BufferAttribute(ap, 3)); const alev = new THREE.Points(ag, new THREE.PointsMaterial({ color: "#4fa8ff", size: 0.035, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(alev);
  const alevIsik = new THREE.PointLight("#ff8a3d", 0, 2, 2); alevIsik.position.set(0, 0.9, 0); scene.add(alevIsik);
  // buhar
  const BN = 60, bp = new Float32Array(BN * 3); for (let i = 0; i < BN; i++) bp.set([(Math.random() - 0.5) * 0.2, 1.2 + Math.random() * 0.5, (Math.random() - 0.5) * 0.2], i * 3); const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.BufferAttribute(bp, 3));
  const buhar = new THREE.Points(bg, new THREE.PointsMaterial({ color: "#ffffff", size: 0.06, transparent: true, opacity: 0, depthWrite: false })); scene.add(buhar);
  // fincan ve lokum
  const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.09, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.1, clearcoat: 1, side: THREE.DoubleSide })); fin.position.set(-0.6, 0.85, 0.25); scene.add(fin);
  const tabak = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.015, 24), fin.material); tabak.position.set(-0.6, 0.805, 0.25); scene.add(tabak);
  const bardak = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.14, 20, 1, true), new THREE.MeshPhysicalMaterial({ color: "#ffffff", transmission: 0.9, roughness: 0.05, thickness: 0.05, side: THREE.DoubleSide })); bardak.position.set(-0.85, 0.87, 0.1); scene.add(bardak);
  const lokumlar = []; for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), new THREE.MeshStandardMaterial({ color: ["#ff8ab8", "#f6efdc", "#ffd27a"][i], roughness: 0.6 })); l.position.set(-0.4 + i * 0.06, 0.83, 0.45); l.visible = false; scene.add(l); lokumlar.push(l); }
  let st = { su: 0, kopuk: 0, yaniyor: false, alindi: false, lokum: false, su_b: false, yesil: [72, 90] };
  const yesilHalka = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.006, 6, 40), new THREE.MeshBasicMaterial({ color: "#7cf29c", transparent: true, opacity: 0.8 })); yesilHalka.rotation.x = Math.PI / 2; scene.add(yesilHalka);
  S.on((t, dt) => { const sv = Math.min(1, st.su * 0.38), y0 = 0.885 + 0.02 + sv * 0.18; sivi.position.y = y0; sivi.visible = st.su > 0; const k = Math.min(1.08, st.kopuk / 100);
    kopuk.visible = st.su > 0; kopuk.position.y = y0; kopuk.scale.set(1, 0.05 + k * 0.9 + (st.yaniyor ? Math.sin(t * 14) * 0.02 : 0), 1); kopuk.material.color.set(k > 1 ? "#5a3a1a" : "#c49464");
    const yH = 0.885 + 0.02 + 0.18 + (st.yesil[0] / 100) * 0.13; yesilHalka.position.y = yH; yesilHalka.visible = st.yaniyor;
    cz.position.x = st.alindi ? Math.min(0.3, cz.position.x + dt) : 0; sivi.position.x = kopuk.position.x = yesilHalka.position.x = cz.position.x;
    for (let i = 0; i < AN; i++) { aa[i] += dt * 3; ap[i * 3 + 1] += av[i] * dt * 0.5; if (aa[i] > 1) af(i); } ag.attributes.position.needsUpdate = true; alev.visible = st.yaniyor; alevIsik.intensity = st.yaniyor ? 1.5 + Math.sin(t * 20) * 0.3 : 0;
    buhar.material.opacity = st.yaniyor && st.kopuk > 40 ? 0.25 : 0; const b = bg.attributes.position; for (let i = 0; i < BN; i++) { b.array[i * 3 + 1] += dt * 0.15; if (b.array[i * 3 + 1] > 1.8) b.array[i * 3 + 1] = 1.2; } b.needsUpdate = true;
    lokumlar.forEach((l) => (l.visible = st.lokum)); bardak.visible = st.su_b || true; });
  return { set: (o) => { st = { ...st, ...o }; }, dispose: S.dispose };
}
export { buildAvatar };
