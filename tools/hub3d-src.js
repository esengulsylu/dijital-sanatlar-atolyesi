// 3D Sanat Çarşısı: ana menünün 3D sahnesi. Her bölüm bir bina; binaya tıklayınca bölüm açılır.
// Teknikler: PBR (MeshStandard/Physical), prosedürel dokular + normal map (Sobel), emissive tabelalar,
// yansıyan havuz (Reflector), parçacıklar (ateşböceği, fıskiye), hacimli sis katmanları ve ışık hüzmeleri,
// instancing (fener, ağaç, bayrak), bloom son işleme, gölgeler, uyarlanabilir kalite.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { CSS2DRenderer, CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";

/* ---------------------------------------------------------------- prosedürel dokular */
let SEED = 1; const rnd = () => (SEED = (SEED * 16807) % 2147483647) / 2147483647;
function cnv(w, h = w) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
// Yükseklik haritasından normal map (Sobel filtresi)
function normalFromHeight(hc, kuvvet = 2) {
  const w = hc.width, h = hc.height, src = hc.getContext("2d").getImageData(0, 0, w, h).data, out = cnv(w, h), ox = out.getContext("2d"), id = ox.createImageData(w, h), d = id.data;
  const H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y - 1) + 2 * H(x + 1, y) + H(x + 1, y + 1)) - (H(x - 1, y - 1) + 2 * H(x - 1, y) + H(x - 1, y + 1));
    const dy = (H(x - 1, y + 1) + 2 * H(x, y + 1) + H(x + 1, y + 1)) - (H(x - 1, y - 1) + 2 * H(x, y - 1) + H(x + 1, y - 1));
    let nx = -dx * kuvvet, ny = -dy * kuvvet, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const i = (y * w + x) * 4; d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = (nz * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  ox.putImageData(id, 0, 0); return out;
}
const tex = (c, rep = 1, srgb = true) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
function noiseFill(x, w, h, n, a, renk) { for (let i = 0; i < n; i++) { x.fillStyle = renk(); x.globalAlpha = a; x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } x.globalAlpha = 1; }
// Arnavut kaldırımı
function cobble() {
  SEED = 7; const S = 512, al = cnv(S), hm = cnv(S), ro = cnv(S), a = al.getContext("2d"), h = hm.getContext("2d"), r = ro.getContext("2d");
  a.fillStyle = "#3d342c"; a.fillRect(0, 0, S, S); h.fillStyle = "#000"; h.fillRect(0, 0, S, S); r.fillStyle = "#fff"; r.fillRect(0, 0, S, S);
  const n = 11; for (let j = 0; j < n; j++) for (let i = 0; i < n + 1; i++) {
    const cx = (i + (j % 2) * 0.5) * S / n + (rnd() - 0.5) * 8, cy = (j + 0.5) * S / n + (rnd() - 0.5) * 6, rx = S / n * 0.44 + rnd() * 3, ry = S / n * 0.4 + rnd() * 3;
    for (const [dx, dy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) {
      const g = 140 + rnd() * 55 | 0, tone = `rgb(${g + 22},${g + 8},${g - 14})`; a.fillStyle = tone; a.beginPath(); a.ellipse(cx + dx, cy + dy, rx, ry, rnd() * 0.4, 0, 6.283); a.fill();
      const hg = h.createRadialGradient(cx + dx, cy + dy, 1, cx + dx, cy + dy, rx); hg.addColorStop(0, "#fff"); hg.addColorStop(0.7, "#bbb"); hg.addColorStop(1, "#222"); h.fillStyle = hg; h.beginPath(); h.ellipse(cx + dx, cy + dy, rx, ry, 0, 0, 6.283); h.fill();
      r.fillStyle = `rgb(${150 + rnd() * 60 | 0},0,0)`; r.beginPath(); r.ellipse(cx + dx, cy + dy, rx, ry, 0, 0, 6.283); r.fill();
    }
  }
  noiseFill(a, S, S, 9000, 0.12, () => (rnd() < 0.5 ? "#000" : "#fff"));
  return { map: tex(al, 30), normalMap: tex(normalFromHeight(hm, 2), 30, false), roughnessMap: tex(ro, 30, false) };
}
// Sıva (bina duvarı)
function plaster(base) {
  SEED = 3; const S = 256, al = cnv(S), hm = cnv(S), a = al.getContext("2d"), h = hm.getContext("2d");
  a.fillStyle = base; a.fillRect(0, 0, S, S); h.fillStyle = "#808080"; h.fillRect(0, 0, S, S);
  for (let i = 0; i < 2500; i++) { const x = rnd() * S, y = rnd() * S, r = 1 + rnd() * 6, v = rnd(); a.globalAlpha = 0.025; a.fillStyle = v < 0.5 ? "#000" : "#fff"; a.beginPath(); a.arc(x, y, r, 0, 6.283); a.fill(); h.globalAlpha = 0.25; h.fillStyle = v < 0.5 ? "#000" : "#fff"; h.beginPath(); h.arc(x, y, r * 0.6, 0, 6.283); h.fill(); }
  a.globalAlpha = 1; h.globalAlpha = 1;
  // taş sıraları (alt kısım)
  a.fillStyle = "rgba(60,40,20,.18)"; for (let y = S * 0.8; y < S; y += 14) a.fillRect(0, y, S, 2);
  return { map: tex(al, 1), normalMap: tex(normalFromHeight(hm, 1.5), 1, false) };
}
// Kiremit
function tiles() {
  SEED = 5; const S = 256, al = cnv(S), hm = cnv(S), a = al.getContext("2d"), h = hm.getContext("2d");
  a.fillStyle = "#6b2318"; a.fillRect(0, 0, S, S); h.fillStyle = "#000"; h.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 32) for (let x = -16; x < S + 16; x += 32) { const ox = (y / 32) % 2 ? 16 : 0, g = 150 + rnd() * 50 | 0;
    const gr = a.createLinearGradient(0, y, 0, y + 32); gr.addColorStop(0, `rgb(${g + 30},${g * 0.4 | 0},${g * 0.25 | 0})`); gr.addColorStop(1, `rgb(${g * 0.55 | 0},${g * 0.2 | 0},${g * 0.12 | 0})`); a.fillStyle = gr; a.beginPath(); a.ellipse(x + ox, y + 18, 15, 18, 0, 0, Math.PI); a.fill();
    const hg = h.createLinearGradient(0, y, 0, y + 32); hg.addColorStop(0, "#fff"); hg.addColorStop(1, "#333"); h.fillStyle = hg; h.beginPath(); h.ellipse(x + ox, y + 18, 15, 18, 0, 0, Math.PI); h.fill(); }
  return { map: tex(al, 2), normalMap: tex(normalFromHeight(hm, 2), 2, false) };
}
// Mermer (şadırvan)
function marble() {
  SEED = 9; const S = 256, al = cnv(S), a = al.getContext("2d"); a.fillStyle = "#e9e3d6"; a.fillRect(0, 0, S, S);
  for (let k = 0; k < 14; k++) { a.strokeStyle = `rgba(120,110,100,${0.08 + rnd() * 0.15})`; a.lineWidth = 0.5 + rnd() * 2; a.beginPath(); let x = rnd() * S, y = 0; a.moveTo(x, y); while (y < S) { x += (rnd() - 0.5) * 18; y += 6 + rnd() * 10; a.lineTo(x, y); } a.stroke(); }
  return { map: tex(al, 1) };
}
// Ahşap kapı
function wood() {
  SEED = 11; const S = 128, al = cnv(S), a = al.getContext("2d"); a.fillStyle = "#5a3418"; a.fillRect(0, 0, S, S);
  for (let x = 0; x < S; x += 2) { a.fillStyle = `rgba(${rnd() < 0.5 ? "0,0,0" : "255,200,140"},${rnd() * 0.12})`; a.fillRect(x, 0, 1 + rnd() * 2, S); }
  a.fillStyle = "rgba(0,0,0,.45)"; for (let x = 0; x < S; x += 32) a.fillRect(x, 0, 2, S); a.fillStyle = "#c9a227"; a.beginPath(); a.arc(S * 0.8, S * 0.55, 4, 0, 6.283); a.fill();
  return { map: tex(al, 1) };
}
// Tente (çizgili kumaş)
function awning(renk) { const c = cnv(128, 64), x = c.getContext("2d"); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? "#f6efdc" : renk; x.fillRect(i * 16, 0, 16, 64); } x.fillStyle = "rgba(0,0,0,.15)"; x.fillRect(0, 52, 128, 12); return tex(c, 1); }
// Tabela: yazı ve simge, kendi ışığını yayan (emissive) doku
function tabela(ikon, ad, renk) {
  const c = cnv(512, 160), x = c.getContext("2d"); const g = x.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, "#2b1a0e"); g.addColorStop(1, "#1a0f08"); x.fillStyle = g; x.beginPath(); x.roundRect(0, 0, 512, 160, 26); x.fill();
  x.strokeStyle = "#e5b42c"; x.lineWidth = 8; x.beginPath(); x.roundRect(8, 8, 496, 144, 22); x.stroke();
  x.font = "84px serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ikon, 82, 86);
  x.fillStyle = "#ffe9a8"; let s = 54; x.font = `900 ${s}px Nunito, Arial, sans-serif`; while (x.measureText(ad).width > 340 && s > 26) { s -= 2; x.font = `900 ${s}px Nunito, Arial, sans-serif`; } x.textAlign = "left"; x.shadowColor = renk; x.shadowBlur = 18; x.fillText(ad, 140, 84);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* ---------------------------------------------------------------- sahne */
export function mountHub(el, opt) {
  const { sections, onGo, onLow } = opt;
  const W = () => el.clientWidth, H = () => el.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  let pr = Math.min(window.devicePixelRatio || 1, 1.5); renderer.setPixelRatio(pr); renderer.setSize(W(), H());
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.3; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  el.appendChild(renderer.domElement);
  const labels = new CSS2DRenderer(); labels.setSize(W(), H()); labels.domElement.className = "h3d-labels"; el.appendChild(labels.domElement);

  const scene = new THREE.Scene(); const FOG = new THREE.Color("#2a1f4a"); scene.fog = new THREE.FogExp2(FOG, 0.011);
  const camera = new THREE.PerspectiveCamera(48, W() / H(), 0.1, 400); camera.position.set(0, 10, 25);
  const controls = new OrbitControls(camera, labels.domElement); controls.target.set(0, 2.6, -4); controls.enableDamping = true; controls.dampingFactor = 0.06;
  controls.minDistance = 14; controls.maxDistance = 32; controls.maxPolarAngle = Math.PI * 0.46; controls.minPolarAngle = Math.PI * 0.22; controls.minAzimuthAngle = -0.75; controls.maxAzimuthAngle = 0.75; controls.enablePan = false; controls.autoRotate = true; controls.autoRotateSpeed = 0.6;
  controls.addEventListener("start", () => { controls.autoRotate = false; });

  // Gökyüzü: alacakaranlık degrade (shader), yıldızlar, ay
  const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color("#120c2e") }, mid: { value: new THREE.Color("#4a2a6b") }, hor: { value: new THREE.Color("#ff9a62") } },
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "uniform vec3 top,mid,hor; varying vec3 vP; void main(){ float h=vP.y; vec3 c = h>0.15? mix(mid,top,smoothstep(.15,.7,h)) : mix(hor,mid,smoothstep(-.05,.15,h)); gl_FragColor=vec4(c,1.); }" }));
  scene.add(sky);
  { const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const t = rnd() * 6.283, u = 0.25 + rnd() * 0.75, r = 170; p.set([Math.cos(t) * r * Math.sqrt(1 - u * u), u * r, Math.sin(t) * r * Math.sqrt(1 - u * u)], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: "#fff6dd", size: 0.7, fog: false, transparent: true, opacity: 0.85 }))); }
  const moon = new THREE.Mesh(new THREE.SphereGeometry(5, 32, 16), new THREE.MeshBasicMaterial({ color: "#fff3c4", fog: false })); moon.position.set(-60, 70, -120); scene.add(moon);

  // Işıklar
  scene.add(new THREE.HemisphereLight("#b8a8f0", "#4a3020", 1.15));
  const ayIsigi = new THREE.DirectionalLight("#dfe4ff", 1.6); ayIsigi.position.set(14, 26, 30); ayIsigi.castShadow = true; ayIsigi.shadow.mapSize.set(1024, 1024);
  Object.assign(ayIsigi.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 100 }); ayIsigi.shadow.bias = -0.0005; scene.add(ayIsigi);
  const sicak = new THREE.PointLight("#ffb35c", 40, 34, 1.6); sicak.position.set(0, 6, 2); scene.add(sicak); const on = new THREE.SpotLight("#ffd9a8", 120, 60, 0.8, 0.6, 1.2); on.position.set(0, 14, 20); on.target.position.set(0, 0, -10); scene.add(on, on.target);

  // Zemin: arnavut kaldırımı (PBR + normal + roughness)
  const C = cobble(); const zemin = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ ...C, roughness: 0.9, metalness: 0, normalScale: new THREE.Vector2(1.2, 1.2) }));
  zemin.rotation.x = -Math.PI / 2; zemin.receiveShadow = true; scene.add(zemin);

  // Şadırvan + yansıyan havuz
  const M = marble(); const mermer = new THREE.MeshStandardMaterial({ ...M, roughness: 0.35, metalness: 0.05 });
  const havuzKenar = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.5, 0.9, 8, 1, true), mermer); havuzKenar.position.y = 0.45; havuzKenar.castShadow = havuzKenar.receiveShadow = true; scene.add(havuzKenar);
  const kenarUst = new THREE.Mesh(new THREE.TorusGeometry(4.25, 0.22, 8, 8), mermer); kenarUst.rotation.x = Math.PI / 2; kenarUst.rotation.z = Math.PI / 8; kenarUst.position.y = 0.92; scene.add(kenarUst);
  const su = new Reflector(new THREE.CircleGeometry(4.1, 8), { textureWidth: 512, textureHeight: 512, color: 0x5a7fa6, clipBias: 0.003 }); su.rotation.x = -Math.PI / 2; su.rotation.z = Math.PI / 8; su.position.y = 0.7; scene.add(su);
  const sutun = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 2.8, 12), mermer); sutun.position.y = 1.6; sutun.castShadow = true; scene.add(sutun);
  const tas = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 0.4, 0.5, 12), mermer); tas.position.y = 3.1; scene.add(tas);
  const altinTop = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), new THREE.MeshStandardMaterial({ color: "#e5b42c", metalness: 1, roughness: 0.25, emissive: "#5a3d00", emissiveIntensity: 0.6 })); altinTop.position.y = 3.6; scene.add(altinTop);
  // Fıskiye parçacıkları
  const SU_N = 380, suP = new Float32Array(SU_N * 3), suV = new Float32Array(SU_N * 3), suT = new Float32Array(SU_N);
  const suSifirla = (i) => { const a = rnd() * 6.283, s = 0.8 + rnd() * 0.6; suP.set([0, 3.7, 0], i * 3); suV.set([Math.cos(a) * s, 2.6 + rnd() * 1.2, Math.sin(a) * s], i * 3); suT[i] = rnd() * 2; };
  for (let i = 0; i < SU_N; i++) suSifirla(i);
  const suG = new THREE.BufferGeometry(); suG.setAttribute("position", new THREE.BufferAttribute(suP, 3));
  const suPts = new THREE.Points(suG, new THREE.PointsMaterial({ color: "#bfe6ff", size: 0.12, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(suPts);

  // Binalar
  const R = 17, pick = [], binalar = [], T = tiles(), Wd = wood(); const N = sections.length, YAY = 1.62; const aci = (i) => -Math.PI / 2 + THREE.MathUtils.lerp(-YAY, YAY, N > 1 ? i / (N - 1) : 0.5);
  const kapiMat = new THREE.MeshStandardMaterial({ ...Wd, roughness: 0.7 }), cati = new THREE.MeshStandardMaterial({ ...T, roughness: 0.8 });
  const kubbeMat = new THREE.MeshStandardMaterial({ color: "#a9bccf", metalness: 0.55, roughness: 0.32 });
  const pencereMat = new THREE.MeshStandardMaterial({ color: "#2a1a0a", emissive: "#ffb35c", emissiveIntensity: 1.6 });
  sections.forEach((s, i) => {
    const a = aci(i), g = new THREE.Group(); g.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); g.lookAt(0, 0, 0);
    const buyuk = s.key === "carsi"; const bw = buyuk ? 6.2 : 4.6, bh = buyuk ? 4.6 : 3.8, bd = 4;
    const renk = new THREE.Color(s.renk), duvarRenk = "#" + renk.clone().lerp(new THREE.Color("#f7ecd6"), 0.55).getHexString();
    const P = plaster(duvarRenk); const duvarMat = new THREE.MeshStandardMaterial({ ...P, roughness: 0.9, normalScale: new THREE.Vector2(0.35, 0.35), emissive: renk, emissiveIntensity: 0 });
    const govde = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), duvarMat); govde.position.y = bh / 2; govde.castShadow = govde.receiveShadow = true; g.add(govde);
    // Çatı: kubbe ya da kiremit
    if (i % 3 === 0 || buyuk) { const k = new THREE.Mesh(new THREE.SphereGeometry(bw * 0.36, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), kubbeMat); k.position.y = bh; k.castShadow = true; g.add(k); const al = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.8, 8), altinTop.material); al.position.y = bh + bw * 0.36 + 0.3; g.add(al); const kasnak = new THREE.Mesh(new THREE.CylinderGeometry(bw * 0.38, bw * 0.38, 0.3, 24), duvarMat); kasnak.position.y = bh + 0.1; g.add(kasnak); }
    else { const sh = new THREE.Shape(); sh.moveTo(-bw / 2 - 0.3, 0); sh.lineTo(0, 1.7); sh.lineTo(bw / 2 + 0.3, 0); sh.closePath(); const cg = new THREE.ExtrudeGeometry(sh, { depth: bd + 0.6, bevelEnabled: false }); cg.translate(0, 0, -(bd + 0.6) / 2); const c = new THREE.Mesh(cg, cati); c.position.y = bh; c.castShadow = true; g.add(c); }
    // Kemerli kapı + içeriden sıcak ışık
    const ks = new THREE.Shape(); const dw = buyuk ? 1.6 : 1.2, dh = buyuk ? 2.6 : 2.2; ks.moveTo(-dw / 2, 0); ks.lineTo(-dw / 2, dh - dw / 2); ks.absarc(0, dh - dw / 2, dw / 2, Math.PI, 0, true); ks.lineTo(dw / 2, 0); ks.closePath();
    const ic = new THREE.Mesh(new THREE.ShapeGeometry(ks), new THREE.MeshStandardMaterial({ color: "#1a0f08", emissive: "#ff9d3d", emissiveIntensity: 1.2 })); ic.position.set(0, 0.01, bd / 2 + 0.01); g.add(ic);
    const kapi = new THREE.Mesh(new THREE.ExtrudeGeometry(ks, { depth: 0.08, bevelEnabled: false }), kapiMat); kapi.scale.set(0.5, 1, 1); kapi.position.set(-dw * 0.25, 0, bd / 2 + 0.02); kapi.rotation.y = -0.7; g.add(kapi);
    const kemer = new THREE.Mesh(new THREE.TorusGeometry(dw / 2 + 0.08, 0.09, 6, 16, Math.PI), new THREE.MeshStandardMaterial({ color: "#e5b42c", metalness: 0.9, roughness: 0.3 })); kemer.position.set(0, dh - dw / 2, bd / 2 + 0.05); g.add(kemer);
    // Pencereler (emissive)
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), pencereMat); p.position.set(sx * (bw / 2 - 0.85), bh * 0.6, bd / 2 + 0.01); g.add(p); const kafes = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1), new THREE.MeshStandardMaterial({ color: "#3b2412", transparent: true, alphaTest: 0.5, map: (() => { const c = cnv(64), x = c.getContext("2d"); x.strokeStyle = "#fff"; x.lineWidth = 5; for (let k = 0; k <= 64; k += 16) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k, 64); x.stroke(); x.beginPath(); x.moveTo(0, k); x.lineTo(64, k); x.stroke(); } x.globalCompositeOperation = "destination-in"; x.fillRect(0, 0, 64, 64); return tex(c, 1); })(), alphaMap: null })); kafes.position.copy(p.position); kafes.position.z += 0.02; g.add(kafes); }
    // Tente
    const tente = new THREE.Mesh(new THREE.PlaneGeometry(bw * 0.9, 1.1, 1, 4), new THREE.MeshStandardMaterial({ map: awning(s.renk), side: THREE.DoubleSide, roughness: 0.85 }));
    tente.position.set(0, dh + 0.25, bd / 2 + 0.45); tente.rotation.x = -0.9; tente.castShadow = true; g.add(tente);
    // Parlayan tabela
    const tb = tabela(s.ikon, s.ad, s.renk); const tabelaM = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.06), new THREE.MeshStandardMaterial({ map: tb, emissiveMap: tb, emissive: "#ffffff", emissiveIntensity: 0.9, roughness: 0.5 }));
    tabelaM.position.set(0, bh - 0.55, bd / 2 + 0.06); g.add(tabelaM);
    scene.add(g);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.6, bh + 2.5, bd + 1.4), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = (bh + 2.5) / 2; hit.userData.i = binalar.length; g.add(hit); pick.push(hit);
    // Okunaklı etiket (HTML)
    const lb = document.createElement("div"); lb.className = "h3d-lb"; lb.innerHTML = `<b>${s.ikon} ${s.ad}</b>${s.durum && s.durum.length <= 18 ? `<small>${s.durum}</small>` : ""}`; const idx = binalar.length; lb.onclick = () => git(idx);
    const lo = new CSS2DObject(lb); lo.position.set(0, bh + (i % 3 === 0 || buyuk ? bw * 0.36 + 1.4 : 2.4), 0); g.add(lo);
    binalar.push({ g, s, duvarMat, tabelaM, lb, a });
  });

  // Instancing: fenerler (direk + fener + ışık hüzmesi), ağaçlar, bayraklar
  const FN = sections.length, direkG = new THREE.CylinderGeometry(0.08, 0.12, 3.4, 8), fenerG = new THREE.BoxGeometry(0.42, 0.55, 0.42);
  const direkler = new THREE.InstancedMesh(direkG, new THREE.MeshStandardMaterial({ color: "#2b2b30", metalness: 0.8, roughness: 0.4 }), FN);
  const fenerler = new THREE.InstancedMesh(fenerG, new THREE.MeshStandardMaterial({ color: "#ffcf73", emissive: "#ffae3d", emissiveIntensity: 3 }), FN);
  const huzmeMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color("#ffb35c") } },
    vertexShader: "varying float vY; void main(){ vY = uv.y; gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }",
    fragmentShader: "uniform vec3 c; varying float vY; void main(){ gl_FragColor = vec4(c, pow(vY,2.2)*0.22); }" });
  const huzmeler = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 1.6, 3.2, 20, 1, true), huzmeMat, FN);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v1 = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < FN; i++) { const a = i < N - 1 ? (aci(i) + aci(i + 1)) / 2 : aci(N - 1) + 0.25, x = Math.cos(a) * (R - 3.5), z = Math.sin(a) * (R - 3.5);
    m4.compose(v1.set(x, 1.7, z), q, one); direkler.setMatrixAt(i, m4); m4.compose(v1.set(x, 3.6, z), q, one); fenerler.setMatrixAt(i, m4); m4.compose(v1.set(x, 1.75, z), q, one); huzmeler.setMatrixAt(i, m4); }
  direkler.castShadow = true; scene.add(direkler, fenerler, huzmeler);
  // servi ağaçları
  const AN = 46, govdeG = new THREE.CylinderGeometry(0.15, 0.2, 1.2, 6), tepeG = new THREE.ConeGeometry(0.9, 5, 10);
  const agacG = new THREE.InstancedMesh(govdeG, new THREE.MeshStandardMaterial({ color: "#4a2c1d", roughness: 1 }), AN), agacT = new THREE.InstancedMesh(tepeG, new THREE.MeshStandardMaterial({ color: "#1f4d2e", roughness: 0.9 }), AN);
  for (let i = 0; i < AN; i++) { const a = -Math.PI / 2 + THREE.MathUtils.lerp(-2.6, 2.6, i / (AN - 1)) + rnd() * 0.05, r = R + 5.5 + rnd() * 10, x = Math.cos(a) * r, z = Math.sin(a) * r, s = 0.8 + rnd() * 0.7;
    m4.compose(v1.set(x, 0.6 * s, z), q, v1.clone().set(s, s, s)); agacG.setMatrixAt(i, m4); m4.compose(new THREE.Vector3(x, 3.4 * s, z), q, new THREE.Vector3(s, s, s)); agacT.setMatrixAt(i, m4); agacT.setColorAt(i, new THREE.Color().setHSL(0.36 + rnd() * 0.05, 0.45, 0.18 + rnd() * 0.08)); }
  agacT.castShadow = true; scene.add(agacG, agacT);
  // renkli bayraklar (şenlik ipleri)
  const BN = FN * 9, bayrak = new THREE.InstancedMesh(new THREE.ConeGeometry(0.22, 0.45, 3), new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide }), BN); let bi = 0;
  const BR = ["#c8302e", "#e5b42c", "#1d3f8f", "#2f8a4a", "#ff8a3d", "#7a4ea3"];
  for (let i = 0; i < FN - 2; i++) { const a1 = (aci(i) + aci(i + 1)) / 2, a2 = (aci(i + 1) + aci(i + 2)) / 2, r = R - 3.5;
    for (let k = 1; k <= 9; k++) { const t = k / 10, x = THREE.MathUtils.lerp(Math.cos(a1) * r, Math.cos(a2) * r, t), z = THREE.MathUtils.lerp(Math.sin(a1) * r, Math.sin(a2) * r, t), y = 3.6 - Math.sin(t * Math.PI) * 0.7;
      q.setFromEuler(new THREE.Euler(Math.PI, Math.atan2(x, z), 0)); m4.compose(v1.set(x, y - 0.25, z), q, one); bayrak.setMatrixAt(bi, m4); bayrak.setColorAt(bi++, new THREE.Color(BR[k % BR.length])); } }
  scene.add(bayrak); q.identity();

  // Ateşböcekleri (GPU'da hareket eden parçacıklar)
  const AB = 260, abP = new Float32Array(AB * 3), abS = new Float32Array(AB);
  for (let i = 0; i < AB; i++) { const a = rnd() * 6.283, r = 3 + rnd() * 26; abP.set([Math.cos(a) * r, 0.5 + rnd() * 5, Math.sin(a) * r], i * 3); abS[i] = rnd() * 100; }
  const abG = new THREE.BufferGeometry(); abG.setAttribute("position", new THREE.BufferAttribute(abP, 3)); abG.setAttribute("seed", new THREE.BufferAttribute(abS, 1));
  const abMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, pr: { value: pr } },
    vertexShader: "uniform float t,pr; attribute float seed; varying float vA; void main(){ vec3 p=position; p.x+=sin(t*.6+seed)*.8; p.y+=sin(t*.9+seed*1.7)*.5; p.z+=cos(t*.5+seed*.7)*.8; vA=.5+.5*sin(t*2.+seed*3.); vec4 mv=modelViewMatrix*vec4(p,1.); gl_PointSize=(18.*pr)/-mv.z*(.6+vA); gl_Position=projectionMatrix*mv; }",
    fragmentShader: "varying float vA; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,0.,d); gl_FragColor=vec4(1.,.85,.4,a*vA); }" });
  scene.add(new THREE.Points(abG, abMat));

  // Hacimli sis: kayan gürültü dokulu, üst üste saydam katmanlar
  const sisTex = (() => { SEED = 21; const c = cnv(256), x = c.getContext("2d"); for (let i = 0; i < 60; i++) { const g = x.createRadialGradient(rnd() * 256, rnd() * 256, 0, rnd() * 256, rnd() * 256, 40 + rnd() * 60); g.addColorStop(0, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); } return tex(c, 3, false); })();
  const sislar = []; for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.CircleGeometry(55, 48), new THREE.MeshBasicMaterial({ map: sisTex.clone(), color: "#b9a6ff", transparent: true, opacity: 0.12 - k * 0.02, depthWrite: false, fog: true })); m.material.map.needsUpdate = true; m.material.map.repeat.set(3, 3); m.rotation.x = -Math.PI / 2; m.position.y = 0.25 + k * 0.45; scene.add(m); sislar.push(m); }

  // Son işleme: bloom (parlayan tabela, fener, pencere)
  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W(), H()), 0.75, 0.5, 0.82); composer.addPass(bloom); composer.addPass(new OutputPass());
  let useComposer = true;

  // Etkileşim: üzerine gel → bina parlar; tıkla → kamera kapıya uçar, bölüm açılır
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(); let hover = -1, ucus = null;
  const dom = labels.domElement;
  dom.addEventListener("pointermove", (e) => { const r = dom.getBoundingClientRect(); mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(mouse, camera); const h = ray.intersectObjects(pick)[0]; const ni = h ? h.object.userData.i : -1; if (ni !== hover) { if (hover >= 0) binalar[hover].lb.classList.remove("on"); hover = ni; if (hover >= 0) binalar[hover].lb.classList.add("on"); dom.style.cursor = hover >= 0 ? "pointer" : "grab"; } });
  let downAt = null; dom.addEventListener("pointerdown", (e) => { downAt = [e.clientX, e.clientY]; });
  dom.addEventListener("pointerup", (e) => { if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return; if (hover >= 0) git(hover); });
  function git(i) { if (i < 0 || ucus) return; const b = binalar[i]; const hedef = new THREE.Vector3(Math.cos(b.a) * (R - 6.5), 2.6, Math.sin(b.a) * (R - 6.5)), bak = new THREE.Vector3(Math.cos(b.a) * R, 2.2, Math.sin(b.a) * R);
    ucus = { t0: performance.now(), p0: camera.position.clone(), q0: controls.target.clone(), hedef, bak, i }; controls.enabled = false; controls.autoRotate = false; }

  // Uyarlanabilir kalite
  let kare = 0, fpsT = performance.now(), dusuk = 0;
  function kaliteAyar(fps) { if (fps < 28 && dusuk === 0) { dusuk = 1; renderer.shadowMap.enabled = false; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); pr = 1; renderer.setPixelRatio(1); } else if (fps < 24 && dusuk === 1) { dusuk = 2; useComposer = false; sislar.forEach((s) => (s.visible = false)); } else if (fps < 15 && dusuk === 2) { dusuk = 3; onLow && onLow(); } }

  const clock = new THREE.Clock(); let durdu = false;
  function onResize() { if (!el.isConnected) return; renderer.setSize(W(), H()); labels.setSize(W(), H()); composer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); }
  window.addEventListener("resize", onResize);
  function loop() {
    if (durdu) return; if (!el.isConnected) return dispose();
    const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
    abMat.uniforms.t.value = t;
    for (let i = 0; i < SU_N; i++) { suT[i] += dt; const j = i * 3; suV[j + 1] -= 9.8 * dt * 0.7; suP[j] += suV[j] * dt; suP[j + 1] += suV[j + 1] * dt; suP[j + 2] += suV[j + 2] * dt; if (suP[j + 1] < 0.72) suSifirla(i); }
    suG.attributes.position.needsUpdate = true;
    sislar.forEach((s, k) => { s.material.map.offset.x = t * 0.004 * (k % 2 ? 1 : -1); s.material.map.offset.y = t * 0.003; });
    pencereMat.emissiveIntensity = 1.5 + Math.sin(t * 7) * 0.05 + Math.sin(t * 13) * 0.05; sicak.intensity = 28 + Math.sin(t * 3) * 2;
    binalar.forEach((b, i) => { const hd = i === hover ? 1 : 0; b.duvarMat.emissiveIntensity += (hd * 0.25 - b.duvarMat.emissiveIntensity) * 0.15; b.tabelaM.material.emissiveIntensity = 0.9 + hd * (0.6 + Math.sin(t * 6) * 0.2); const s0 = 1 + hd * 0.04; b.g.scale.lerp(v1.set(s0, s0, s0), 0.15); });
    if (ucus) { const k = Math.min(1, (performance.now() - ucus.t0) / 1100), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; camera.position.lerpVectors(ucus.p0, ucus.hedef, e); controls.target.lerpVectors(ucus.q0, ucus.bak, e); if (k >= 1) { const i = ucus.i; ucus = null; onGo(sections[i].key); } }
    if (controls.autoRotate) { const az = controls.getAzimuthalAngle(); if (az > 0.6) controls.autoRotateSpeed = Math.abs(controls.autoRotateSpeed); if (az < -0.6) controls.autoRotateSpeed = -Math.abs(controls.autoRotateSpeed); }
    controls.update();
    if (useComposer) composer.render(); else renderer.render(scene, camera);
    labels.render(scene, camera);
    kare++; const now = performance.now(); if (now - fpsT > 2500) { kaliteAyar((kare * 1000) / (now - fpsT)); kare = 0; fpsT = now; }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  function dispose() { durdu = true; window.removeEventListener("resize", onResize); renderer.dispose(); composer.dispose?.(); scene.traverse((o) => { o.geometry?.dispose(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach((x) => { Object.values(x).forEach((v) => v && v.isTexture && v.dispose()); x.dispose(); }); }); }
  return { dispose, git: (key) => git(sections.findIndex((s) => s.key === key)) };
}
