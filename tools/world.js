// 3D Sanat Çarşısı dünyası: öğrencinin 3D karakteri meydanda yürür, binalara girer, iç mekânlarda istasyonları kullanır.
// PBR + prosedürel dokular/normal map, emissive, yansıma (Reflector), parçacıklar, hacimli sis, instancing, bloom.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { CSS2DRenderer, CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import { seed, rnd, cnv, tex, normalFromHeight, cobble, plaster, tiles, marble, wood, awning, tabela, planks, kilimTex, ebruTex, ciniTex, semseTex, ekranTex, rozetTex } from "./tex.js";
import { buildAvatar } from "./avatar.js";

const IC_MEKAN = { atolyeler: 1, oyunlar: 1, eserler: 1, rozetler: 1, lablar: 1 };
const NPC_ST = [{ govde: "kare", c1: "#3b6fd8", c2: "#ffc83d", goz: "iri", bas: "sapka" }, { govde: "uzun", c1: "#3da35d", c2: "#f2c48d", goz: "mutlu", bas: "sac" }, { govde: "damla", c1: "#a98bff", c2: "#ff8ab8", goz: "nokta", bas: "kulak" }, { govde: "yuvarlak", c1: "#e8455b", c2: "#1b1536", goz: "gozluk", bas: "yok", desen: "cizgili" }, { govde: "yildiz", c1: "#ffc83d", c2: "#c8302e", goz: "iri", bas: "tac" }, { govde: "kare", c1: "#13b5a8", c2: "#ffffff", goz: "kararli", bas: "anten", desen: "noktali" }, { govde: "uzun", c1: "#ff8a3d", c2: "#6b3e1f", goz: "nokta", bas: "boynuz", desen: "kilim" }];

export function mountWorld(el, opt) {
  const { sections, onGo, onLow, avatar, data, state, save } = opt;
  const W = () => el.clientWidth, H = () => el.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  let pr = Math.min(window.devicePixelRatio || 1, 1.5); renderer.setPixelRatio(pr); renderer.setSize(W(), H());
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.3; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; el.appendChild(renderer.domElement);
  const labels = new CSS2DRenderer(); labels.setSize(W(), H()); labels.domElement.className = "h3d-labels"; el.appendChild(labels.domElement);
  const dom = labels.domElement;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, W() / H(), 0.1, 400);
  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera)); const bloom = new UnrealBloomPass(new THREE.Vector2(W(), H()), 0.7, 0.5, 0.85); composer.addPass(bloom); composer.addPass(new OutputPass());
  let useComposer = true, dusuk = 0;

  // ---- oyuncu
  const oy = buildAvatar(avatar || {}); scene.add(oy.root);
  const P = { pos: new THREE.Vector3(0, 0, 9), yon: Math.PI, hiz: 0, hedef: null, eylem: null };
  const isim = document.createElement("div"); isim.className = "h3d-isim"; isim.textContent = opt.ad || ""; const isimO = new CSS2DObject(isim); isimO.position.y = 2.15; oy.root.add(isimO);
  const ipucu = document.createElement("div"); ipucu.className = "h3d-ipucu"; ["pointerdown", "pointerup"].forEach((ev) => ipucu.addEventListener(ev, (e) => e.stopPropagation())); ipucu.style.display = "none"; const ipKap = document.createElement("div"); ipKap.className = "h3d-kap"; ipKap.appendChild(ipucu); const ipO = new CSS2DObject(ipKap); ipO.position.y = 2.6; oy.root.add(ipO);
  let kamYaw = 0, kamPitch = 0.42, kamDist = 9, kamHedef = new THREE.Vector3();

  // ---- oda (mekân) yönetimi
  let oda = null; // { grup, ad, colliders:[{x,z,r}|{box}], sinir:{r}|{w,d}, etkiler:[], guncelle(t,dt), npc:[], kapilar }
  const etkiler = []; let yakin = null;
  const ortak = { sicak: null };
  function temizle() { if (!oda) return; scene.remove(oda.grup); oda.grup.traverse((o) => { o.geometry?.dispose(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach((x) => { Object.values(x).forEach((v) => v && v.isTexture && v.dispose()); x.dispose(); }); if (o.isCSS2DObject) o.element.remove(); }); etkiler.length = 0; oda = null; }
  function lbl(grup, metin, alt, y, x = 0, z = 0, cls = "") { const d = document.createElement("div"); d.className = "h3d-lb " + cls; d.innerHTML = `<b>${metin}</b>${alt ? `<small>${alt}</small>` : ""}`; ["pointerdown", "pointerup"].forEach((ev) => d.addEventListener(ev, (e) => e.stopPropagation())); const kap = document.createElement("div"); kap.className = "h3d-kap"; kap.appendChild(d); const o = new CSS2DObject(kap); o.position.set(x, y, z); grup.add(o); return d; }
  function etkiEkle(e) { etkiler.push(e); if (e.lb) e.lb.onclick = (ev) => { ev.stopPropagation(); yuruVeYap(e); }; }
  function yuruVeYap(e) { P.hedef = new THREE.Vector3(e.x, 0, e.z); P.eylem = e; }

  /* ================================================================ MEYDAN */
  function meydan(spawnKey) {
    temizle(); const g = new THREE.Group(); scene.add(g); oda = { grup: g, ad: "meydan", col: [], sinir: { r: 26 } };
    scene.background = null; scene.fog = new THREE.FogExp2("#2a1f4a", 0.011);
    const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color("#120c2e") }, mid: { value: new THREE.Color("#4a2a6b") }, hor: { value: new THREE.Color("#ff9a62") } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: "uniform vec3 top,mid,hor; varying vec3 vP; void main(){ float h=vP.y; vec3 c = h>0.15? mix(mid,top,smoothstep(.15,.7,h)) : mix(hor,mid,smoothstep(-.05,.15,h)); gl_FragColor=vec4(c,1.); }" }));
    g.add(sky);
    { seed(2); const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const t = rnd() * 6.283, u = 0.25 + rnd() * 0.75, r = 170; p.set([Math.cos(t) * r * Math.sqrt(1 - u * u), u * r, Math.sin(t) * r * Math.sqrt(1 - u * u)], i * 3); } const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.add(new THREE.Points(gg, new THREE.PointsMaterial({ color: "#fff6dd", size: 0.7, fog: false, transparent: true, opacity: 0.85 }))); }
    const moon = new THREE.Mesh(new THREE.SphereGeometry(5, 32, 16), new THREE.MeshBasicMaterial({ color: "#fff3c4", fog: false })); moon.position.set(-60, 70, -120); g.add(moon);
    g.add(new THREE.HemisphereLight("#b8a8f0", "#4a3020", 1.15));
    const ay = new THREE.DirectionalLight("#dfe4ff", 1.6); ay.position.set(14, 26, 30); ay.castShadow = true; ay.shadow.mapSize.set(1024, 1024); Object.assign(ay.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 100 }); ay.shadow.bias = -0.0005; g.add(ay);
    const sicak = new THREE.PointLight("#ffb35c", 40, 34, 1.6); sicak.position.set(0, 6, 2); g.add(sicak);
    const C = cobble(); const zemin = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ ...C, roughness: 0.9, normalScale: new THREE.Vector2(1.1, 1.1) })); zemin.rotation.x = -Math.PI / 2; zemin.receiveShadow = true; zemin.userData.zemin = 1; g.add(zemin);
    // şadırvan
    const M = marble(); const mermer = new THREE.MeshStandardMaterial({ ...M, roughness: 0.35 });
    const kenar = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.5, 0.9, 8, 1, true), mermer); kenar.position.y = 0.45; kenar.castShadow = kenar.receiveShadow = true; g.add(kenar);
    const ku = new THREE.Mesh(new THREE.TorusGeometry(4.25, 0.22, 8, 8), mermer); ku.rotation.x = Math.PI / 2; ku.rotation.z = Math.PI / 8; ku.position.y = 0.92; g.add(ku);
    const su = new Reflector(new THREE.CircleGeometry(4.1, 8), { textureWidth: 512, textureHeight: 512, color: 0x5a7fa6, clipBias: 0.003 }); su.rotation.x = -Math.PI / 2; su.rotation.z = Math.PI / 8; su.position.y = 0.7; g.add(su);
    const sutun = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 2.8, 12), mermer); sutun.position.y = 1.6; sutun.castShadow = true; g.add(sutun);
    const tas = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 0.4, 0.5, 12), mermer); tas.position.y = 3.1; g.add(tas);
    const altin = new THREE.MeshStandardMaterial({ color: "#e5b42c", metalness: 1, roughness: 0.25, emissive: "#5a3d00", emissiveIntensity: 0.6 });
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), altin); top.position.y = 3.6; g.add(top);
    oda.col.push({ x: 0, z: 0, r: 4.9 });
    const SN = 380, sp = new Float32Array(SN * 3), sv = new Float32Array(SN * 3); const sf = (i) => { const a = rnd() * 6.283, s = 0.8 + rnd() * 0.6; sp.set([0, 3.7, 0], i * 3); sv.set([Math.cos(a) * s, 2.6 + rnd() * 1.2, Math.sin(a) * s], i * 3); }; for (let i = 0; i < SN; i++) sf(i);
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); g.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: "#bfe6ff", size: 0.12, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })));
    // binalar
    const R = 17, N = sections.length, YAY = 1.62, aci = (i) => -Math.PI / 2 + THREE.MathUtils.lerp(-YAY, YAY, N > 1 ? i / (N - 1) : 0.5);
    const T = tiles(), Wd = wood(); const kapiMat = new THREE.MeshStandardMaterial({ ...Wd, roughness: 0.7 }), cati = new THREE.MeshStandardMaterial({ ...T, roughness: 0.8 }), kubbeMat = new THREE.MeshStandardMaterial({ color: "#a9bccf", metalness: 0.55, roughness: 0.32 }), pencereMat = new THREE.MeshStandardMaterial({ color: "#2a1a0a", emissive: "#ffb35c", emissiveIntensity: 1.6 });
    const binalar = [];
    sections.forEach((s, i) => {
      const a = aci(i), b = new THREE.Group(); b.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); b.lookAt(0, 0, 0);
      const buyuk = s.key === "carsi", bw = buyuk ? 6.2 : 4.6, bh = buyuk ? 4.6 : 3.8, bd = 4; const renk = new THREE.Color(s.renk), dr = "#" + renk.clone().lerp(new THREE.Color("#f7ecd6"), 0.55).getHexString();
      const Pl = plaster(dr); const duvarMat = new THREE.MeshStandardMaterial({ ...Pl, roughness: 0.9, normalScale: new THREE.Vector2(0.35, 0.35), emissive: renk, emissiveIntensity: 0 });
      const gv = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), duvarMat); gv.position.y = bh / 2; gv.castShadow = gv.receiveShadow = true; b.add(gv);
      if (i % 3 === 0 || buyuk) { const k = new THREE.Mesh(new THREE.SphereGeometry(bw * 0.36, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), kubbeMat); k.position.y = bh; k.castShadow = true; b.add(k); const al = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.8, 8), altin); al.position.y = bh + bw * 0.36 + 0.3; b.add(al); const ks = new THREE.Mesh(new THREE.CylinderGeometry(bw * 0.38, bw * 0.38, 0.3, 24), duvarMat); ks.position.y = bh + 0.1; b.add(ks); }
      else { const sh = new THREE.Shape(); sh.moveTo(-bw / 2 - 0.3, 0); sh.lineTo(0, 1.7); sh.lineTo(bw / 2 + 0.3, 0); sh.closePath(); const cg = new THREE.ExtrudeGeometry(sh, { depth: bd + 0.6, bevelEnabled: false }); cg.translate(0, 0, -(bd + 0.6) / 2); const c = new THREE.Mesh(cg, cati); c.position.y = bh; c.castShadow = true; b.add(c); }
      const ks = new THREE.Shape(), dw = buyuk ? 1.6 : 1.2, dh = buyuk ? 2.6 : 2.2; ks.moveTo(-dw / 2, 0); ks.lineTo(-dw / 2, dh - dw / 2); ks.absarc(0, dh - dw / 2, dw / 2, Math.PI, 0, true); ks.lineTo(dw / 2, 0); ks.closePath();
      const ic = new THREE.Mesh(new THREE.ShapeGeometry(ks), new THREE.MeshStandardMaterial({ color: "#1a0f08", emissive: IC_MEKAN[s.key] ? "#ffcf7a" : "#ff9d3d", emissiveIntensity: IC_MEKAN[s.key] ? 1.8 : 1.2 })); ic.position.set(0, 0.01, bd / 2 + 0.01); b.add(ic);
      const kp = new THREE.Mesh(new THREE.ExtrudeGeometry(ks, { depth: 0.08, bevelEnabled: false }), kapiMat); kp.scale.set(0.5, 1, 1); kp.position.set(-dw * 0.25, 0, bd / 2 + 0.02); kp.rotation.y = -0.7; b.add(kp);
      const km = new THREE.Mesh(new THREE.TorusGeometry(dw / 2 + 0.08, 0.09, 6, 16, Math.PI), new THREE.MeshStandardMaterial({ color: "#e5b42c", metalness: 0.9, roughness: 0.3 })); km.position.set(0, dh - dw / 2, bd / 2 + 0.05); b.add(km);
      for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), pencereMat); p.position.set(sx * (bw / 2 - 0.85), bh * 0.6, bd / 2 + 0.01); b.add(p); }
      const te = new THREE.Mesh(new THREE.PlaneGeometry(bw * 0.9, 1.1, 1, 4), new THREE.MeshStandardMaterial({ map: awning(s.renk), side: THREE.DoubleSide, roughness: 0.85 })); te.position.set(0, dh + 0.25, bd / 2 + 0.45); te.rotation.x = -0.9; te.castShadow = true; b.add(te);
      const tb = tabela(s.ikon, s.ad, s.renk); const tm = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.06), new THREE.MeshStandardMaterial({ map: tb, emissiveMap: tb, emissive: "#ffffff", emissiveIntensity: 0.9 })); tm.position.set(0, bh - 0.55, bd / 2 + 0.06); b.add(tm);
      g.add(b); oda.col.push({ x: b.position.x, z: b.position.z, r: buyuk ? 3.9 : 3.3 });
      const kapi = new THREE.Vector3(Math.cos(a) * (R - bd / 2 - 1.4), 0, Math.sin(a) * (R - bd / 2 - 1.4));
      const lb = lbl(b, `${s.ikon} ${s.ad}`, s.durum && s.durum.length <= 18 ? s.durum : "", bh + (i % 3 === 0 || buyuk ? 1.5 : 1.2));
      const e = { x: kapi.x, z: kapi.z, r: 2.2, lb, ad: IC_MEKAN[s.key] ? `🚪 ${s.ad}: içeri gir` : `🚪 ${s.ad}`, yap: () => { if (IC_MEKAN[s.key]) iceri(s.key); else git(s.key); }, vurgu: (v) => { duvarMat.emissiveIntensity = v ? 0.22 : 0; tm.material.emissiveIntensity = v ? 1.5 : 0.9; } };
      etkiEkle(e); binalar.push({ s, a, kapi });
    });
    // instancing: fenerler, ağaçlar, bayraklar
    const FN = N + 1, dir = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.12, 3.4, 8), new THREE.MeshStandardMaterial({ color: "#2b2b30", metalness: 0.8, roughness: 0.4 }), FN), fen = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.55, 0.42), new THREE.MeshStandardMaterial({ color: "#ffcf73", emissive: "#ffae3d", emissiveIntensity: 3 }), FN);
    const hm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color("#ffb35c") } }, vertexShader: "varying float vY; void main(){ vY = uv.y; gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }", fragmentShader: "uniform vec3 c; varying float vY; void main(){ gl_FragColor = vec4(c, pow(vY,2.2)*0.22); }" });
    const huz = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 1.6, 3.2, 20, 1, true), hm, FN); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), bir = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < FN; i++) { const a = i < N - 1 ? (aci(i) + aci(i + 1)) / 2 : i === N - 1 ? aci(0) - 0.3 : aci(N - 1) + 0.3, x = Math.cos(a) * (R - 3.5), z = Math.sin(a) * (R - 3.5); m4.compose(v.set(x, 1.7, z), q, bir); dir.setMatrixAt(i, m4); m4.compose(v.set(x, 3.6, z), q, bir); fen.setMatrixAt(i, m4); m4.compose(v.set(x, 1.75, z), q, bir); huz.setMatrixAt(i, m4); oda.col.push({ x, z, r: 0.35 }); }
    dir.castShadow = true; g.add(dir, fen, huz);
    const AN = 46, ag1 = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.15, 0.2, 1.2, 6), new THREE.MeshStandardMaterial({ color: "#4a2c1d" }), AN), ag2 = new THREE.InstancedMesh(new THREE.ConeGeometry(0.9, 5, 10), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9 }), AN); seed(17);
    for (let i = 0; i < AN; i++) { const a = -Math.PI / 2 + THREE.MathUtils.lerp(-2.6, 2.6, i / (AN - 1)) + rnd() * 0.05, r = R + 5.5 + rnd() * 10, x = Math.cos(a) * r, z = Math.sin(a) * r, s = 0.8 + rnd() * 0.7; m4.compose(v.set(x, 0.6 * s, z), q, new THREE.Vector3(s, s, s)); ag1.setMatrixAt(i, m4); m4.compose(v.set(x, 3.4 * s, z), q, new THREE.Vector3(s, s, s)); ag2.setMatrixAt(i, m4); ag2.setColorAt(i, new THREE.Color().setHSL(0.36 + rnd() * 0.05, 0.45, 0.18 + rnd() * 0.08)); }
    ag2.castShadow = true; g.add(ag1, ag2);
    const BN = (N - 1) * 9, bay = new THREE.InstancedMesh(new THREE.ConeGeometry(0.22, 0.45, 3), new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide }), BN); let bi = 0; const BR = ["#c8302e", "#e5b42c", "#1d3f8f", "#2f8a4a", "#ff8a3d", "#7a4ea3"];
    for (let i = 0; i < N - 2; i++) { const a1 = (aci(i) + aci(i + 1)) / 2, a2 = (aci(i + 1) + aci(i + 2)) / 2, r = R - 3.5; for (let k = 1; k <= 9; k++) { const t = k / 10, x = THREE.MathUtils.lerp(Math.cos(a1) * r, Math.cos(a2) * r, t), z = THREE.MathUtils.lerp(Math.sin(a1) * r, Math.sin(a2) * r, t), y = 3.6 - Math.sin(t * Math.PI) * 0.7; q.setFromEuler(new THREE.Euler(Math.PI, Math.atan2(x, z), 0)); m4.compose(v.set(x, y - 0.25, z), q, bir); bay.setMatrixAt(bi, m4); bay.setColorAt(bi++, new THREE.Color(BR[k % BR.length])); } }
    bay.count = bi; g.add(bay); q.identity();
    // ateşböcekleri + hacimli sis
    const abm = atesbocegi(g, 260, 26); const sis = sisKatman(g, 55, "#b9a6ff");
    // NPC'ler
    const npc = NPC_ST.map((st, i) => { const a = buildAvatar(st); a.root.scale.setScalar(0.9); const ang = rnd() * 6.283, r = 7 + rnd() * 5; a.root.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r); g.add(a.root); return { a, hedef: null, bekle: rnd() * 3, hiz: 0 }; });
    oda.guncelle = (t, dt) => {
      for (let i = 0; i < SN; i++) { const j = i * 3; sv[j + 1] -= 9.8 * dt * 0.7; sp[j] += sv[j] * dt; sp[j + 1] += sv[j + 1] * dt; sp[j + 2] += sv[j + 2] * dt; if (sp[j + 1] < 0.72) sf(i); } sg.attributes.position.needsUpdate = true;
      abm.uniforms.t.value = t; sis.forEach((s, k) => { s.material.map.offset.x = t * 0.004 * (k % 2 ? 1 : -1); s.material.map.offset.y = t * 0.003; });
      pencereMat.emissiveIntensity = 1.5 + Math.sin(t * 7) * 0.05; sicak.intensity = 38 + Math.sin(t * 3) * 2;
      npc.forEach((n) => { const p = n.a.root.position; if (!n.hedef) { n.bekle -= dt; n.hiz *= 0.9; if (n.bekle < 0) { const ang = rnd() * 6.283, r = 6 + rnd() * 7.5; n.hedef = new THREE.Vector3(Math.cos(ang) * r, 0, Math.sin(ang) * r); } } else { const d = n.hedef.clone().sub(p); d.y = 0; const L = d.length(); if (L < 0.3) { n.hedef = null; n.bekle = 1.5 + rnd() * 4; } else { d.normalize(); n.hiz = 1.6; p.addScaledVector(d, n.hiz * dt); itme(p, 0.5); const yy = Math.atan2(d.x, d.z); n.a.root.rotation.y += angDiff(yy, n.a.root.rotation.y) * Math.min(1, dt * 8); } } n.a.update(dt, n.hiz, t); });
    };
    oda.bina = binalar;
    // oyuncuyu yerleştir
    const sb = spawnKey && binalar.find((b) => b.s.key === spawnKey);
    if (sb) { P.pos.set(sb.kapi.x * 0.85, 0, sb.kapi.z * 0.85); P.yon = Math.atan2(-sb.kapi.x, -sb.kapi.z); kamYaw = Math.atan2(-sb.kapi.x, -sb.kapi.z); } else { P.pos.set(0, 0, 9); P.yon = Math.PI; kamYaw = 0; }
    kamPitch = 0.42; kamDist = 10; ustYazi("🏙️ Sanat Çarşısı", "Yürü, bir binanın kapısına git ve içeri gir!");
  }

  /* ================================================================ İÇ MEKÂNLAR */
  function salon(w, d, duvarRenk, baslik) {
    temizle(); const g = new THREE.Group(); scene.add(g); oda = { grup: g, ad: "ic", col: [], sinir: { w: w / 2 - 0.8, d: d / 2 - 0.8 } };
    scene.background = new THREE.Color("#1b1209"); scene.fog = new THREE.Fog("#2b1a0e", 14, 45);
    g.add(new THREE.HemisphereLight("#ffe2b8", "#3a2614", 1.1));
    const Pk = planks(); Pk.map.repeat.set(w / 4, d / 4); Pk.normalMap.repeat.set(w / 4, d / 4);
    const zemin = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ ...Pk, roughness: 0.55, metalness: 0.05 })); zemin.rotation.x = -Math.PI / 2; zemin.receiveShadow = true; zemin.userData.zemin = 1; g.add(zemin);
    const hali = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(8, w * 0.45), Math.min(5, d * 0.35)), new THREE.MeshStandardMaterial({ map: kilimTex(), roughness: 1 })); hali.rotation.x = -Math.PI / 2; hali.position.y = 0.01; hali.receiveShadow = true; hali.userData.zemin = 1; g.add(hali);
    const Pl = plaster(duvarRenk); Pl.map.repeat.set(3, 1.2); Pl.normalMap.repeat.set(3, 1.2); const dm = new THREE.MeshStandardMaterial({ ...Pl, roughness: 0.92, normalScale: new THREE.Vector2(0.4, 0.4) });
    const hh = 5.2; for (const [x, z, ry, L] of [[0, -d / 2, 0, w], [0, d / 2, Math.PI, w], [-w / 2, 0, Math.PI / 2, d], [w / 2, 0, -Math.PI / 2, d]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(L, hh), dm); m.position.set(x, hh / 2, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m); const s = new THREE.Mesh(new THREE.BoxGeometry(L, 0.3, 0.12), new THREE.MeshStandardMaterial({ color: "#5a3418" })); s.position.set(x, 0.15, z); s.rotation.y = ry; g.add(s); const ust = new THREE.Mesh(new THREE.BoxGeometry(L, 0.25, 0.2), new THREE.MeshStandardMaterial({ color: "#e5b42c", metalness: 0.6, roughness: 0.4 })); ust.position.set(x, 3.4, z); ust.rotation.y = ry; g.add(ust); }
    const tavan = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: "#3d2717", roughness: 1 })); tavan.rotation.x = Math.PI / 2; tavan.position.y = hh; g.add(tavan);
    for (let x = -w / 2 + 2; x < w / 2; x += 3) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.35, d), new THREE.MeshStandardMaterial({ color: "#5a3418", roughness: 0.8 })); k.position.set(x, hh - 0.18, 0); g.add(k); }
    // asma fenerler + ışık
    const fnN = Math.max(2, Math.round(w / 6)); const fen = new THREE.InstancedMesh(new THREE.SphereGeometry(0.32, 16, 12), new THREE.MeshStandardMaterial({ color: "#ffcf73", emissive: "#ffae3d", emissiveIntensity: 1.1 }), fnN * 2), m4 = new THREE.Matrix4();
    let k = 0; for (let i = 0; i < fnN; i++) for (const zz of [-d / 2.8, -d / 8]) { const x = -w / 2 + (i + 0.5) * w / fnN; m4.setPosition(x, hh - 0.45, zz); fen.setMatrixAt(k++, m4); } g.add(fen);
    for (let i = 0; i < Math.min(3, fnN); i++) { const L = new THREE.PointLight("#ffb35c", 28, 16, 1.5); L.position.set(-w / 2 + (i + 0.5) * w / Math.min(3, fnN), hh - 1.4, 0); g.add(L); }
    const toz = atesbocegi(g, 160, Math.max(w, d) / 2, true);
    // çıkış kapısı
    const kx = 0, kz = d / 2 - 0.05; const ksh = new THREE.Shape(); ksh.moveTo(-0.8, 0); ksh.lineTo(-0.8, 1.9); ksh.absarc(0, 1.9, 0.8, Math.PI, 0, true); ksh.lineTo(0.8, 0); ksh.closePath();
    const cik = new THREE.Mesh(new THREE.ShapeGeometry(ksh), new THREE.MeshStandardMaterial({ color: "#1a0f08", emissive: "#8fb6ff", emissiveIntensity: 1.4 })); cik.position.set(kx, 0.01, kz - 0.01); cik.rotation.y = Math.PI; g.add(cik);
    const geri = oda; etkiEkle({ x: kx, z: kz - 1.4, r: 1.8, lb: lbl(g, "🚪 Çarşıya dön", "", 3.2, kx, kz - 0.3), ad: "🚪 Çarşıya dön", yap: () => meydan(geri.anahtar) });
    oda.guncelle = (t) => { toz.uniforms.t.value = t; };
    P.pos.set(0, 0, Math.max(0, d / 2 - 5.5)); P.yon = Math.PI; kamYaw = 0; kamPitch = 0.5; kamDist = 7.5; ustYazi(baslik, "Bir istasyona yürü ve tıkla!");
    return g;
  }
  function istasyon(g, x, z, ry, nesne, ikon, ad, alt, yap, vurguMat, gizli) {
    nesne.position.set(x, 0, z); nesne.rotation.y = ry; nesne.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.add(nesne);
    const lb = lbl(nesne, `${ikon} ${ad}`, alt, 2.7, 0, 0, gizli ? "ist kucuk" : "ist"); const fx = new THREE.Vector3(0, 0, 1.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry);
    oda.col.push({ x, z, r: 1.0 });
    etkiEkle({ x: x + fx.x, z: z + fx.z, r: 1.7, lb, ad: `${ikon} ${ad}`, yap, vurgu: (v) => { if (vurguMat) vurguMat.emissiveIntensity = v ? (vurguMat.userData.e0 || 1) * 2 : vurguMat.userData.e0 || 1; } });
  }
  // Eşyaları sol duvar → arka duvar → sağ duvar boyunca dizer (giriş tarafı ve orta boş kalır)
  function uDiz(N, ara, duvar = 1.6) { const d = Math.max(12, Math.min(26, Math.ceil(N * ara / 3.2))); let w = Math.max(16, N * ara - 2 * (d - 5) + 2 * duvar); w = Math.min(w, 40); const yan = d - 4.5 - duvar, arka = w - 2 * duvar, L = yan * 2 + arka, adim = L / Math.max(1, N), pos = [];
    for (let i = 0; i < N; i++) { let t = (i + 0.5) * adim; if (t < yan) pos.push({ x: -w / 2 + duvar, z: d / 2 - 4.5 - t, ry: Math.PI / 2 }); else if (t < yan + arka) pos.push({ x: -w / 2 + duvar + (t - yan), z: -d / 2 + duvar, ry: 0 }); else pos.push({ x: w / 2 - duvar, z: -d / 2 + duvar + (t - yan - arka), ry: -Math.PI / 2 }); }
    return { w, d, pos }; }
  const masa = (ust, w = 1.8, dd = 1.1) => { const m = new THREE.Group(); const ah = new THREE.MeshStandardMaterial({ ...wood(), roughness: 0.6 }); const t = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, dd), ah); t.position.y = 0.9; m.add(t); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), ah); l.position.set(a * (w / 2 - 0.1), 0.45, b * (dd / 2 - 0.1)); m.add(l); } if (ust) { ust.position.y = 0.96; m.add(ust); } return m; };
  function iceri(key) {
    const D = data || {};
    if (key === "atolyeler") {
      const g = salon(18, 13, "#e8d6b8", "🎨 Sanat Atölyeleri");
      const tekne = new THREE.Group(); const kasa = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.25, 1.1), new THREE.MeshStandardMaterial({ color: "#6b3e1f" })); tekne.add(kasa); const emat = new THREE.MeshStandardMaterial({ map: ebruTex(), roughness: 0.05, metalness: 0.1, emissive: "#ffffff", emissiveMap: null, emissiveIntensity: 0 }); const yuzey = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 0.95), emat); yuzey.rotation.x = -Math.PI / 2; yuzey.position.y = 0.13; tekne.add(yuzey);
      const kilimMat = new THREE.MeshStandardMaterial({ map: kilimTex(), roughness: 0.9 }); const tezgah = new THREE.Group(); const ah = new THREE.MeshStandardMaterial({ color: "#6b3e1f" }); for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.4, 0.12), ah); d.position.set(s * 1, 1.2, 0); tezgah.add(d); } const ustk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.14), ah); ustk.position.y = 2.35; tezgah.add(ustk); const kl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), kilimMat); kl.position.set(0, 1.3, 0); tezgah.add(kl);
      const cini = masa((() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.8), new THREE.MeshStandardMaterial({ map: ciniTex(), roughness: 0.15, metalness: 0.05 })); return m; })());
      const tez = masa((() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshStandardMaterial({ map: semseTex(), emissive: "#f3d77a", emissiveMap: semseTex(), emissiveIntensity: 0.5, metalness: 0.4, roughness: 0.3 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.06; m.material.userData.e0 = 0.5; return m; })());
      const L = [["ebru", "💧", "Ebru Teknesi", masa(tekne)], ["cini", "🟦", "Çini Atölyesi", cini], ["kilim", "🧶", "Kilim Tezgâhı", tezgah], ["tezhip", "✨", "Tezhip Masası", tez]];
      L.forEach(([k, ic, ad, o], i) => { const x = -6 + i * 4; istasyon(g, x, -4.2, 0, o, ic, ad, (D.usta?.[k] || []).length ? `${(D.usta[k] || []).length}/6 sipariş` : "", () => git("atolye-" + k)); });
    } else if (key === "oyunlar") {
      const L = D.games || []; const U = uDiz(L.length, 2.2); const g = salon(U.w, U.d, "#cfc2ea", "🎮 Oyun Salonu");
      L.forEach((oyn, i) => { const { x, z, ry } = U.pos[i];
        const mk = new THREE.Group(); const kasaMat = new THREE.MeshStandardMaterial({ color: oyn.renk, roughness: 0.4, metalness: 0.2 }); const kasa = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 0.9), kasaMat); kasa.position.y = 1.1; mk.add(kasa);
        const ekT = ekranTex(oyn.ikon || "🎮", oyn.ad, oyn.renk); const ekM = new THREE.MeshStandardMaterial({ map: ekT, emissiveMap: ekT, emissive: "#ffffff", emissiveIntensity: 1.1 }); ekM.userData.e0 = 1.1; const ek = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), ekM); ek.position.set(0, 1.55, 0.456); mk.add(ek);
        const pano = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.5), new THREE.MeshStandardMaterial({ color: "#1b1536" })); pano.position.set(0, 0.95, 0.6); pano.rotation.x = -0.4; mk.add(pano); for (const [bx, c] of [[-0.25, "#c8302e"], [0.05, "#ffc83d"], [0.3, "#33e1ff"]]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 12), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.5 })); d.position.set(bx, 1.03, 0.62); d.rotation.x = -0.4; mk.add(d); }
        istasyon(g, x, z, ry, mk, oyn.ikon || "🎮", oyn.ad.replace(/^\S+\s/, ""), "", () => git("oyun-" + oyn.key), ekM, true); });
    } else if (key === "eserler") {
      const L = (D.eserler || []).slice(0, 14); const U = uDiz(Math.max(L.length, 4), 3.2, 0.2); const w = U.w; const g = salon(U.w, U.d, "#5a1e24", "🖼️ Sergi Salonum");
      const loader = new THREE.TextureLoader();
      if (!L.length) { const sh = new THREE.Group(); const sp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.8, 0.1), new THREE.MeshStandardMaterial({ color: "#6b3e1f" })); sp.position.y = 0.9; sh.add(sp); const tu = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1), new THREE.MeshStandardMaterial({ color: "#fffdf6" })); tu.position.set(0, 1.5, 0.08); sh.add(tu); istasyon(g, 0, -2, 0, sh, "🎨", "Henüz eserin yok", "Atölyede ilk eserini yap!", () => git("atolyeler")); }
      L.forEach((e, i) => { const { x, z, ry } = U.pos[i]; const fr = new THREE.Group();
        const cer = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.7, 0.12), new THREE.MeshStandardMaterial({ color: "#c9a227", metalness: 0.9, roughness: 0.3 })); cer.position.y = 2.2; fr.add(cer);
        const t = loader.load("/img/" + e.ref); t.colorSpace = THREE.SRGBColorSpace; const res = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.45), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); res.position.set(0, 2.2, 0.07); fr.add(res);
        const sp = new THREE.SpotLight("#fff1d6", 25, 6, 0.6, 0.5, 1.2); sp.position.set(0, 4.6, 1.6); sp.target = res; fr.add(sp);
        fr.position.set(x, 0, z); fr.rotation.y = ry; g.add(fr); const lb = lbl(fr, `🖼️ ${e.ad || "Eserim"}`, e.atolye || "", 3.4); const fx = new THREE.Vector3(0, 0, 1.6).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry);
        etkiEkle({ x: x + fx.x, z: z + fx.z, r: 1.8, lb, ad: `🖼️ ${e.ad || "Eserim"}`, yap: () => git("eserler") }); });
      const muze = masa(null, 1.2, 0.8); istasyon(g, L.length ? 0 : 4, L.length ? 0 : -2, L.length ? Math.PI : 0, muze, "🏛️", "Müze Küratörü", "Kendi sergini kur", () => git("oyun-muze"));
    } else if (key === "rozetler") {
      const L = D.rozetler || []; const U = uDiz(L.length, 1.7, 1.4); const g = salon(U.w, U.d, "#1d2a5e", "🏅 Rozet Salonu");
      const kaideMat = new THREE.MeshStandardMaterial({ ...marble(), roughness: 0.3 }); const donen = [];
      L.forEach((b, i) => { const { x, z, ry } = U.pos[i]; const kd = new THREE.Group(); kd.rotation.y = ry; const k = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 1, 16), kaideMat); k.position.y = 0.5; kd.add(k);
        const rt = rozetTex(b.ic, b.on); const md = new THREE.MeshStandardMaterial({ map: rt, emissiveMap: rt, emissive: b.on ? "#ffffff" : "#000000", emissiveIntensity: b.on ? 0.7 : 0, metalness: b.on ? 0.6 : 0.2, roughness: 0.35, side: THREE.DoubleSide }); md.userData.e0 = b.on ? 0.7 : 0.1; const madalya = new THREE.Mesh(new THREE.CircleGeometry(0.6, 32), md); madalya.position.y = 1.75; kd.add(madalya); donen.push(madalya);
        kd.position.set(x, 0, z); g.add(kd); oda.col.push({ x, z, r: 0.6 }); const lb = lbl(kd, `${b.on ? b.ic : "🔒"} ${b.ad}`, b.on ? "Kazandın!" : b.nasil, 2.3, 0, 0, "kucuk " + (b.on ? "on2" : "kilit")); const fz = new THREE.Vector3(0, 0, 1.1).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); etkiEkle({ x: x + fz.x, z: z + fz.z, r: 1.0, lb, ad: `${b.on ? b.ic : "🔒"} ${b.ad}: ${b.on ? "kazandın!" : b.nasil}`, yap: () => {} }); });
      const g0 = oda.guncelle; oda.guncelle = (t, dt) => { g0(t, dt); donen.forEach((m, i) => (m.rotation.y = t * 0.8 + i)); };
    } else if (key === "lablar") {
      const L = D.labs || []; const U = uDiz(L.length, 2.6); const g = salon(U.w, U.d, "#d9e4ef", "🧪 Lab Salonu");
      L.forEach((lb0, i) => { const { x, z, ry } = U.pos[i]; const ekT = ekranTex(lb0.ikon, lb0.ad, lb0.renk); const ekM = new THREE.MeshStandardMaterial({ map: ekT, emissiveMap: ekT, emissive: "#ffffff", emissiveIntensity: 1 }); ekM.userData.e0 = 1;
        const ek = new THREE.Group(); const mon = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.06), new THREE.MeshStandardMaterial({ color: "#1b1536" })); mon.position.y = 0.72; ek.add(mon); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.05), ekM); sc.position.set(0, 0.72, 0.035); ek.add(sc); const ay = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.08), new THREE.MeshStandardMaterial({ color: "#333" })); ay.position.y = 0.1; ek.add(ay);
        istasyon(g, x, z, ry, masa(ek, 1.6, 0.9), lb0.ikon, lb0.ad, "", () => git("lab-" + lb0.key), ekM, true); });
    }
    oda.anahtar = key; save && save({ oda: key });
  }

  /* ================================================================ ortak efektler */
  function atesbocegi(g, n, R, toz) {
    const p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { const a = rnd() * 6.283, r = (toz ? 0 : 3) + rnd() * R; p.set([Math.cos(a) * r, 0.4 + rnd() * (toz ? 4 : 5), Math.sin(a) * r], i * 3); s[i] = rnd() * 100; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(p, 3)); geo.setAttribute("seed", new THREE.BufferAttribute(s, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, pr: { value: pr }, c: { value: new THREE.Color(toz ? "#fff0d0" : "#ffd966") }, k: { value: toz ? 7 : 18 } },
      vertexShader: "uniform float t,pr,k; attribute float seed; varying float vA; void main(){ vec3 p=position; p.x+=sin(t*.4+seed)*.6; p.y+=sin(t*.6+seed*1.7)*.4; p.z+=cos(t*.35+seed*.7)*.6; vA=.5+.5*sin(t*2.+seed*3.); vec4 mv=modelViewMatrix*vec4(p,1.); gl_PointSize=(k*pr)/-mv.z*(.6+vA); gl_Position=projectionMatrix*mv; }",
      fragmentShader: "uniform vec3 c; varying float vA; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(c, smoothstep(.5,0.,d)*vA); }" });
    g.add(new THREE.Points(geo, m)); return m;
  }
  function sisKatman(g, R, renk) {
    seed(21); const c = cnv(256), x = c.getContext("2d"); for (let i = 0; i < 60; i++) { const gg = x.createRadialGradient(rnd() * 256, rnd() * 256, 0, rnd() * 256, rnd() * 256, 40 + rnd() * 60); gg.addColorStop(0, "rgba(255,255,255,.35)"); gg.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gg; x.fillRect(0, 0, 256, 256); }
    const L = []; for (let k = 0; k < 4; k++) { const t = tex(c, 3, false); const m = new THREE.Mesh(new THREE.CircleGeometry(R, 48), new THREE.MeshBasicMaterial({ map: t, color: renk, transparent: true, opacity: 0.12 - k * 0.02, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.25 + k * 0.45; g.add(m); L.push(m); } return L;
  }
  const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
  function itme(p, rr = 0.45) { for (const c of oda.col) { const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), m = c.r + rr; if (d < m && d > 1e-4) { p.x = c.x + (dx / d) * m; p.z = c.z + (dz / d) * m; } }
    const s = oda.sinir; if (s.r) { const d = Math.hypot(p.x, p.z); if (d > s.r) { p.x *= s.r / d; p.z *= s.r / d; } } else { p.x = Math.max(-s.w, Math.min(s.w, p.x)); p.z = Math.max(-s.d, Math.min(s.d, p.z)); } }
  const ustBaslik = document.createElement("div"); ustBaslik.className = "h3d-oda"; el.appendChild(ustBaslik);
  function ustYazi(a, b) { ustBaslik.innerHTML = `<b>${a}</b><span>${b}</span>`; ustBaslik.classList.remove("gel"); void ustBaslik.offsetWidth; ustBaslik.classList.add("gel"); }
  function git(hash) { save && save({ oda: oda?.ad === "ic" ? oda.anahtar : hash }); onGo(hash); }

  /* ================================================================ girdi */
  const tus = {}; const kd = (e) => { if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return; const k = { KeyW: "i", ArrowUp: "i", KeyS: "g", ArrowDown: "g", KeyA: "s", ArrowLeft: "s", KeyD: "d", ArrowRight: "d" }[e.code]; if (k) { tus[k] = e.type === "keydown"; e.preventDefault(); P.hedef = null; P.eylem = null; } if (e.type === "keydown" && (e.code === "KeyE" || e.code === "Enter") && yakin) yakin.yap(); };
  window.addEventListener("keydown", kd); window.addEventListener("keyup", kd);
  const ray = new THREE.Raycaster(), ms = new THREE.Vector2(); let surukle = null;
  dom.addEventListener("pointerdown", (e) => { surukle = { x: e.clientX, y: e.clientY, yaw: kamYaw, pitch: kamPitch, oynadi: false }; dom.setPointerCapture?.(e.pointerId); });
  dom.addEventListener("pointermove", (e) => { if (!surukle) return; const dx = e.clientX - surukle.x, dy = e.clientY - surukle.y; if (Math.hypot(dx, dy) > 6) surukle.oynadi = true; if (surukle.oynadi) { kamYaw = surukle.yaw - dx * 0.006; kamPitch = Math.max(0.15, Math.min(1.1, surukle.pitch + dy * 0.004)); } });
  dom.addEventListener("pointerup", (e) => { const s = surukle; surukle = null; if (!s || s.oynadi) return; const r = dom.getBoundingClientRect(); ms.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ms, camera);
    const hits = ray.intersectObjects(oda.grup.children, true); const h = hits.find((x) => x.object.userData.zemin) || hits[0]; if (!h) return;
    // tıklanan noktaya en yakın etkileşim (istasyon/kapı) 2.5 birim içindeyse ona git
    let en = null, ed = 2.6; for (const et of etkiler) { const d = Math.hypot(et.x - h.point.x, et.z - h.point.z); if (d < ed) { ed = d; en = et; } }
    if (en && !h.object.userData.zemin) return yuruVeYap(en); P.hedef = new THREE.Vector3(h.point.x, 0, h.point.z); P.eylem = null; isaret(h.point); });
  dom.addEventListener("wheel", (e) => { kamDist = Math.max(5, Math.min(16, kamDist + e.deltaY * 0.01)); e.preventDefault(); }, { passive: false });
  const halka = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 24), new THREE.MeshBasicMaterial({ color: "#ffc83d", transparent: true, opacity: 0, depthWrite: false })); halka.rotation.x = -Math.PI / 2; scene.add(halka); let halkaT = 0;
  function isaret(p) { halka.position.set(p.x, 0.04, p.z); halkaT = 1; }

  /* ================================================================ döngü */
  const clock = new THREE.Clock(); let durdu = false, kare = 0, fpsT = performance.now();
  function onResize() { if (!el.isConnected) return; renderer.setSize(W(), H()); labels.setSize(W(), H()); composer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); }
  window.addEventListener("resize", onResize);
  const ileri = new THREE.Vector3(), sag = new THREE.Vector3(), yonV = new THREE.Vector3();
  function loop() {
    if (durdu) return; if (!el.isConnected) return dispose();
    const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
    // hareket
    ileri.set(-Math.sin(kamYaw), 0, -Math.cos(kamYaw)); sag.set(Math.cos(kamYaw), 0, -Math.sin(kamYaw)); yonV.set(0, 0, 0);
    if (tus.i) yonV.add(ileri); if (tus.g) yonV.sub(ileri); if (tus.d) yonV.add(sag); if (tus.s) yonV.sub(sag);
    if (yonV.lengthSq() === 0 && P.hedef) { yonV.copy(P.hedef).sub(P.pos); yonV.y = 0; const kalan = yonV.length(); const eyl = P.eylem && Math.hypot(P.pos.x - P.eylem.x, P.pos.z - P.eylem.z) < Math.min(1.6, P.eylem.r || 1.6); if (eyl || kalan < (P.eylem ? 0.6 : 0.25)) { yonV.set(0, 0, 0); P.hedef = null; if (P.eylem) { const e = P.eylem; P.eylem = null; e.yap(); } }
      else { yonV.normalize(); for (const c of oda.col) { if (c.r < 0.6) continue; const ox = c.x - P.pos.x, oz = c.z - P.pos.z, ileriMes = ox * yonV.x + oz * yonV.z; if (ileriMes <= 0 || ileriMes > Math.min(kalan, 7)) continue; const yanX = ox - yonV.x * ileriMes, yanZ = oz - yonV.z * ileriMes, yan = Math.hypot(yanX, yanZ), pay = c.r + 0.9; if (yan < pay) { const k = (pay - yan) / pay * 2.2; const nx = yan > 1e-3 ? -yanX / yan : -yonV.z, nz = yan > 1e-3 ? -yanZ / yan : yonV.x; yonV.x += nx * k; yonV.z += nz * k; } } } }
    const hedefHiz = yonV.lengthSq() ? 4.2 : 0; P.hiz += (hedefHiz - P.hiz) * Math.min(1, dt * 10);
    if (yonV.lengthSq()) { yonV.normalize(); P.pos.addScaledVector(yonV, P.hiz * dt); P.yon += angDiff(Math.atan2(yonV.x, yonV.z), P.yon) * Math.min(1, dt * 12); }
    itme(P.pos); oy.root.position.copy(P.pos); oy.root.rotation.y = P.yon; oy.update(dt, P.hiz, t);
    // yakın etkileşim
    let en = null, ed = 1e9; for (const e of etkiler) { const d = Math.hypot(e.x - P.pos.x, e.z - P.pos.z); if (d < e.r && d < ed) { ed = d; en = e; } }
    if (en !== yakin) { if (yakin) { yakin.vurgu && yakin.vurgu(false); yakin.lb?.classList.remove("on"); } yakin = en; if (yakin) { yakin.vurgu && yakin.vurgu(true); yakin.lb?.classList.add("on"); ipucu.innerHTML = `${yakin.ad}<br><small>tıkla ya da <b>E</b> tuşu</small>`; ipucu.style.display = ""; ipucu.onclick = () => yakin && yakin.yap(); } else ipucu.style.display = "none"; }
    // kamera (üçüncü kişi)
    kamHedef.lerp(new THREE.Vector3(P.pos.x, 1.4, P.pos.z), Math.min(1, dt * 6));
    const cx = kamHedef.x + Math.sin(kamYaw) * Math.cos(kamPitch) * kamDist, cz = kamHedef.z + Math.cos(kamYaw) * Math.cos(kamPitch) * kamDist, cy = kamHedef.y + Math.sin(kamPitch) * kamDist;
    camera.position.lerp(new THREE.Vector3(cx, oda.ad === "ic" ? Math.min(cy, 4.1) : cy, cz), Math.min(1, dt * 5)); camera.lookAt(kamHedef);
    if (halkaT > 0) { halkaT -= dt * 1.2; halka.material.opacity = halkaT; halka.scale.setScalar(1 + (1 - halkaT)); }
    oda.guncelle && oda.guncelle(t, dt);
    if (useComposer) composer.render(); else renderer.render(scene, camera); labels.render(scene, camera);
    kare++; const now = performance.now(); if (now - fpsT > 2500) { const fps = (kare * 1000) / (now - fpsT); kare = 0; fpsT = now;
      if (fps < 28 && dusuk === 0) { dusuk = 1; renderer.shadowMap.enabled = false; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); renderer.setPixelRatio(1); } else if (fps < 24 && dusuk === 1) { dusuk = 2; useComposer = false; } else if (fps < 15 && dusuk === 2) { dusuk = 3; onLow && onLow(); } }
    requestAnimationFrame(loop);
  }
  if (state && state.oda && IC_MEKAN[state.oda]) iceri(state.oda); else meydan(state && state.oda);
  requestAnimationFrame(loop);
  function dispose() { durdu = true; window.removeEventListener("resize", onResize); window.removeEventListener("keydown", kd); window.removeEventListener("keyup", kd); temizle(); renderer.dispose(); renderer.forceContextLoss(); }
  return { dispose };
}
