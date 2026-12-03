// "Detrás del cielorraso": a finished room, its ceiling cut open, the VRV indoor unit, ducts and copper in
// the plenum, the layers parted like a section drawing, then the air leaving the slot.
// Everything is built here in code (no model file): ~40k triangles, ~30 draw calls, no real-time shadows.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { channels, momentVis, range, ease } from "./motion.js";

const COL = {
  paper: 0xf3f5f9, plaster: 0xdde0e5, ceiling: 0xe1e4e8, floor: 0xa3a8b0, concrete: 0xaeb4bd,
  steel: 0x93a8c6, steelInk: 0x4d6488, ink: 0x0a0f1c, navy: 0x1b3666, galv: 0xa7afba, galv2: 0x8f98a5,
  foil: 0xd0d5dc, copper: 0xb26f45, rod: 0x59626e, dark: 0x1d222b, wood: 0x1f2735, frame: 0x3b424d,
};

// room, in metres: floor at y 0, ceiling underside at 2.60, 12.5 mm board, plenum to the slab at 3.00
const W = 3, D = 3, CH = 2.6, BT = 0.0125, SB = 3.0125, ST = 0.18, WT = 0.15;
const WIN = { z0: -1.9, z1: 0.5, y0: 0.75, y1: 2.35 };
const EXPLODE = { board: 0, plenum: 0, slab: 0 };
const CUT = { from: 3.0, to: -1.32 };

// camera script: five keyframes, one per moment (landscape framing; portrait is derived in frame())
const KF = {
  pos: [[-1.25, 1.45, 2.8], [-0.2, 1.45, 2.7], [2.15, 2.62, 12.0], [2.7, 1.45, 0.95], [-0.5, 1.45, 2.9]],
  tgt: [[1.35, 2.22, -3.0], [1.25, 2.9, -0.2], [2.15, 2.62, 0.0], [-1.5, 2.3, 0.85], [0.95, 1.85, -3.0]],
  fov: [44, 56, 18, 56, 50],
};
const KFP = {
  pos: [[-0.9, 1.45, 2.85], [0.1, 1.45, 2.6], [2.7, 2.62, 12.0], [2.7, 1.45, 0.95], [-1.6, 1.45, 2.85]],
  tgt: [[0.6, 2.72, -3.0], [1.4, 2.85, -0.2], [2.7, 2.62, 0.0], [-1.5, 3.1, 0.5], [1.8, 1.85, -1.4]],
  fov: [70, 72, 21, 78, 70],
};

const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const box = (x0, x1, y0, y1, z0, z1) => {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return g;
};
const quadFront = (x0, x1, y0, y1, z) => {
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0);
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, z);
  return g;
};
const quadDown = (x0, x1, z0, z1, y) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
  g.rotateX(Math.PI / 2);
  g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  return g;
};
const cyl = (r, len, axis, x, y, z, seg = 24) => {
  const g = new THREE.CylinderGeometry(r, r, len, seg, 1, false);
  if (axis === "x") g.rotateZ(Math.PI / 2);
  if (axis === "z") g.rotateX(Math.PI / 2);
  g.translate(x, y, z);
  return g;
};
const merge = (list) => {
  const g = mergeGeometries(list.map((x) => (x.index ? x.toNonIndexed() : x)), false);
  list.forEach((x) => x.dispose());
  return g;
};
const edgesOf = (list) => mergeGeometries(list.map((g) => new THREE.EdgesGeometry(g, 25)), false);

// straight runs joined by tight bends, like a pipe or rod bent on site
function railPath(points, r) {
  const pts = points.map(v3);
  const path = new THREE.CurvePath();
  let prev = pts[0].clone();
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1], b = pts[i], c = pts[i + 1];
    const p1 = b.clone().addScaledVector(a.clone().sub(b).normalize(), r);
    const p2 = b.clone().addScaledVector(c.clone().sub(b).normalize(), r);
    path.add(new THREE.LineCurve3(prev, p1));
    path.add(new THREE.QuadraticBezierCurve3(p1, b.clone(), p2));
    prev = p2;
  }
  path.add(new THREE.LineCurve3(prev, pts[pts.length - 1].clone()));
  return path;
}

// a flexible duct: a tube whose radius ripples along its length (the wire helix of real flex)
function flexDuct(points, r, segs = 240) {
  const curve = new THREE.CatmullRomCurve3(points.map(v3), false, "centripetal");
  const g = new THREE.TubeGeometry(curve, segs, r, 18, false);
  const pos = g.attributes.position, ring = 19, c = new THREE.Vector3(), p = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    curve.getPointAt(i / segs, c);
    const k = 1 + 0.035 * Math.sin(i * 2.9);
    for (let j = 0; j < ring; j++) {
      const idx = i * ring + j;
      p.fromBufferAttribute(pos, idx).sub(c).multiplyScalar(k).add(c);
      pos.setXYZ(idx, p.x, p.y, p.z);
    }
  }
  g.computeVertexNormals();
  return { g, curve };
}

function canvasTex(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export async function createScene(canvas, opts = {}) {
  const { mobile = false, onProgress = () => {}, dpr = 1.5 } = opts;
  const tick = () => new Promise((r) => setTimeout(r, 0));

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance", stencil: false });
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.localClippingEnabled = true;
  renderer.setClearColor(COL.paper, 1);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COL.paper);
  const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.05, 60);

  // ---------- lighting: studio environment + the window's daylight, no shadow maps ----------
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  pmrem.dispose();
  onProgress(0.2); await tick();

  const sunDir = new THREE.Vector3(-1, -0.62, -0.32).normalize();
  const sun = new THREE.DirectionalLight(0xfff1de, 1.7);
  sun.position.set(1, 0.45, 0.25).multiplyScalar(8);
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xf4f7fc, 0xe4e7ec, 0.55);
  scene.add(hemi);

  // fake ambient occlusion: soft darkening where two room surfaces meet, computed from the room's planes
  const aoU = { uBoardY: { value: CH }, uSlabY: { value: SB } };
  const withAO = (mat, strength = 0.5) => {
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, aoU);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vAoW; varying vec3 vAoN;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvAoW = (modelMatrix * vec4(transformed, 1.0)).xyz; vAoN = normalize(mat3(modelMatrix) * objectNormal);");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", `#include <common>
varying vec3 vAoW; varying vec3 vAoN; uniform float uBoardY; uniform float uSlabY;
float aoP(float d, float w){ return 1.0 - ${strength.toFixed(2)} * w * exp(-abs(d) / 0.36); }
float onixAO(vec3 p, vec3 n){
  if (abs(p.x) > 3.01 || p.z < -3.01) return 1.0;
  float wx = 1.0 - abs(n.x), wy = 1.0 - abs(n.y), wz = 1.0 - abs(n.z);
  float ao = aoP(p.x + 3.0, wx) * aoP(p.x - 3.0, wx) * aoP(p.z + 3.0, wz);
  if (p.y < uBoardY + 0.006) ao *= aoP(p.y, wy) * aoP(p.y - uBoardY, wy);
  else ao *= aoP(p.y - uBoardY - 0.0125, wy) * aoP(p.y - uSlabY, wy);
  return ao;
}
float onixDay(vec3 p){
  if (abs(p.x) > 3.01 || p.z < -3.01 || p.y > uBoardY + 0.006) return 1.0;
  float d = length((p - vec3(3.0, 1.55, -0.7)) * vec3(1.0, 1.3, 0.85));
  return 0.62 + 0.62 * exp(-d / 2.4);
}`)
        .replace("#include <aomap_fragment>", `#include <aomap_fragment>
float fao = onixAO(vAoW, normalize(vAoN));
float fday = onixDay(vAoW);
reflectedLight.indirectDiffuse *= fao * fday; reflectedLight.directDiffuse *= fday; reflectedLight.indirectSpecular *= fao; reflectedLight.directDiffuse *= mix(1.0, fao, 0.55);`);
    };
    return mat;
  };

  const cutPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), CUT.from);
  const clip = [cutPlane];
  const M = {
    plaster: withAO(new THREE.MeshStandardMaterial({ color: COL.plaster, roughness: 0.94, envMapIntensity: 0.42 }), 0.58),
    ceiling: withAO(new THREE.MeshStandardMaterial({ color: COL.ceiling, roughness: 0.96, envMapIntensity: 0.42, clippingPlanes: clip }), 0.6),
    floor: withAO(new THREE.MeshStandardMaterial({ color: COL.floor, roughness: 0.42, envMapIntensity: 0.55 }), 0.5),
    concrete: withAO(new THREE.MeshStandardMaterial({ color: COL.concrete, roughness: 0.92, envMapIntensity: 0.7 })),
    poche: new THREE.MeshBasicMaterial({ color: COL.steel }),
    wood: new THREE.MeshStandardMaterial({ color: COL.wood, roughness: 0.72, metalness: 0, envMapIntensity: 0.3 }),
    dark: new THREE.MeshStandardMaterial({ color: COL.dark, roughness: 0.7 }),
    darkClip: new THREE.MeshBasicMaterial({ color: 0x3a404b, clippingPlanes: clip }),
    frame: new THREE.MeshStandardMaterial({ color: COL.frame, roughness: 0.45, metalness: 0.3 }),
    galv: new THREE.MeshStandardMaterial({ color: COL.galv, roughness: 0.34, metalness: 0.8, envMapIntensity: 1.0 }),
    galv2: new THREE.MeshStandardMaterial({ color: COL.galv2, roughness: 0.42, metalness: 0.6 }),
    foil: new THREE.MeshStandardMaterial({ color: COL.foil, roughness: 0.3, metalness: 0.75, envMapIntensity: 1.15 }),
    rod: new THREE.MeshStandardMaterial({ color: COL.rod, roughness: 0.5, metalness: 0.5 }),
    alu: new THREE.MeshStandardMaterial({ color: 0xeef0f3, roughness: 0.75, metalness: 0 }),
    gap: new THREE.MeshBasicMaterial({ color: 0x4a505b }),
    pvc: new THREE.MeshStandardMaterial({ color: 0xa9b0b9, roughness: 0.5, metalness: 0 }),
    slot: new THREE.MeshBasicMaterial({ color: 0x0d1118 }),
    lightRing: new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.4, metalness: 0.2, clippingPlanes: clip }),
    lightDisc: new THREE.MeshBasicMaterial({ color: 0xfff3df, clippingPlanes: clip, toneMapped: false }),
  };

  // ---------- the room (does not move) ----------
  const room = new THREE.Group();
  const rightWall = [
    box(W, W + WT, 0, WIN.y0, -D, D), box(W, W + WT, WIN.y1, SB, -D, D),
    box(W, W + WT, WIN.y0, WIN.y1, -D, WIN.z0), box(W, W + WT, WIN.y0, WIN.y1, WIN.z1, D),
  ];
  room.add(new THREE.Mesh(merge([
    ...rightWall,
    box(-W - WT, W + WT, 0, SB, -D - WT, -D), // back
    box(-W - WT, -W, 0, SB, -D, D), // left
  ]), M.plaster));
  const floorG = new THREE.PlaneGeometry(2 * W, 2 * D); floorG.rotateX(-Math.PI / 2); floorG.translate(0, 0.001, 0);
  {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const x = c.getContext("2d"), img = x.createImageData(256, 256);
    let s = 3;
    for (let i = 0; i < img.data.length; i += 4) {
      s = (s * 16807) % 2147483647;
      const v = 150 + ((s / 2147483647) * 70) | 0;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    x.putImageData(img, 0, 0); x.filter = "blur(1.5px)"; x.drawImage(c, 0, 0);
    const rough = new THREE.CanvasTexture(c);
    rough.wrapS = rough.wrapT = THREE.RepeatWrapping; rough.repeat.set(5, 5);
    M.floor.roughnessMap = rough; M.floor.roughness = 0.62; M.floor.needsUpdate = true;
  }
  room.add(new THREE.Mesh(floorG, M.floor));
  const reflTex = canvasTex(128, 128, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255,1)");
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = "destination-out"; x.fillStyle = "#000";
    const mz = ((-0.7 - WIN.z0) / (WIN.z1 - WIN.z0)) * h;
    x.filter = "blur(3px)"; x.fillRect(0, mz - 3, w, 6);
  });
  const reflG = new THREE.PlaneGeometry(0.85, WIN.z1 - WIN.z0); reflG.rotateX(-Math.PI / 2); reflG.translate(W - 0.425, 0.0025, (WIN.z0 + WIN.z1) / 2);
  const reflMat = new THREE.MeshBasicMaterial({ map: reflTex, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false });
  room.add(new THREE.Mesh(reflG, reflMat));
  // a flush door on the back wall, for scale: the panel is the wall, read by its 8 mm shadow gap and a slim pull
  room.add(new THREE.Mesh(merge([
    quadFront(2.042, 2.05, 0, 2.108, -D + 0.002), quadFront(2.95, 2.958, 0, 2.108, -D + 0.002), quadFront(2.042, 2.958, 2.1, 2.108, -D + 0.002),
  ]), M.gap));
  room.add(new THREE.Mesh(box(2.13, 2.143, 0.92, 1.22, -D, -D + 0.045), M.galv));
  room.add(new THREE.Mesh(box(-W - WT, W + WT, -ST, 0, -D - WT, D), M.concrete));
  // poché: the cut faces of the section, flat steel blue as in a drawing
  room.add(new THREE.Mesh(merge([
    quadFront(-W - WT, W + WT, -ST, 0, D + 0.0015),
    quadFront(-W - WT, -W, 0, SB, D + 0.0015),
    quadFront(W, W + WT, 0, SB, D + 0.0015),
  ]), M.poche));
  // window: frame, mullion, sky behind
  const fx0 = W + 0.05, fx1 = W + 0.085;
  room.add(new THREE.Mesh(merge([
    box(fx0, fx1, WIN.y1 - 0.05, WIN.y1, WIN.z0, WIN.z1), box(fx0, fx1, WIN.y0, WIN.y0 + 0.05, WIN.z0, WIN.z1),
    box(fx0, fx1, WIN.y0, WIN.y1, WIN.z0, WIN.z0 + 0.05), box(fx0, fx1, WIN.y0, WIN.y1, WIN.z1 - 0.05, WIN.z1),
    box(fx0, fx1, WIN.y0, WIN.y1, -0.72, -0.68),
  ]), M.frame));
  const skyTex = canvasTex(128, 128, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#d6e0ee"); g.addColorStop(0.6, "#eef2f8"); g.addColorStop(1, "#f8fafd");
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    // a low, hazy city line: the room is somewhere in Buenos Aires
    let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let px = 0; px < w; ) {
      const bw = 3 + r() * 9, bh = h * (0.06 + r() * 0.17);
      x.fillStyle = r() > 0.5 ? "#c7d0dc" : "#b9c3d1";
      x.fillRect(px, h - bh, bw, bh); px += bw + (r() > 0.7 ? 2 : 0);
    }
  });
  const glassG = new THREE.PlaneGeometry(WIN.z1 - WIN.z0, WIN.y1 - WIN.y0);
  glassG.rotateY(-Math.PI / 2); glassG.translate(W + 0.12, (WIN.y0 + WIN.y1) / 2, (WIN.z0 + WIN.z1) / 2);
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, toneMapped: false });
  room.add(new THREE.Mesh(glassG, skyMat));
  const duskTex = canvasTex(64, 128, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#1c2b4d"); g.addColorStop(0.55, "#4b5a7e"); g.addColorStop(0.85, "#b98a6c"); g.addColorStop(1, "#d6a27a");
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  const duskMat = new THREE.MeshBasicMaterial({ map: duskTex, toneMapped: false, transparent: true, opacity: 0, depthWrite: false });
  const duskG = glassG.clone(); duskG.translate(-0.004, 0, 0);
  room.add(new THREE.Mesh(duskG, duskMat));
  // the window's light on the floor: the opening projected along the sun direction
  const hit = (y, z) => { const t = y / -sunDir.y; return [W + sunDir.x * t, 0.003, z + sunDir.z * t]; };
  const sunG = new THREE.BufferGeometry();
  const c0 = hit(WIN.y0, WIN.z0), c1 = hit(WIN.y0, WIN.z1), c2 = hit(WIN.y1, WIN.z1), c3 = hit(WIN.y1, WIN.z0);
  sunG.setAttribute("position", new THREE.Float32BufferAttribute([...c0, ...c1, ...c2, ...c3], 3));
  sunG.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  sunG.setIndex([0, 2, 1, 0, 3, 2]);
  const sunTex = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = "#000"; x.fillRect(0, 0, w, h);
    x.filter = "blur(14px)"; x.fillStyle = "#fff";
    const mz = ((-0.7 - WIN.z0) / (WIN.z1 - WIN.z0)) * w;
    x.fillRect(14, 14, mz - 20, h - 28); x.fillRect(mz + 6, 14, w - mz - 20, h - 28);
  });
  const sunMat = new THREE.MeshBasicMaterial({ map: sunTex, color: 0xffdcb0, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  room.add(new THREE.Mesh(sunG, sunMat));
  // blue hour: the window's cool light on the floor once the sun is gone
  const blueMat = new THREE.MeshBasicMaterial({ map: sunTex, color: 0x6f84b3, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  room.add(new THREE.Mesh(sunG, blueMat));
  // a 10 mm shadow-gap skirting, the same detail as the ceiling's perimeter gap
  {
    const gx = new THREE.PlaneGeometry(2 * D, 0.012); gx.rotateY(Math.PI / 2); gx.translate(-W + 0.002, 0.006, 0);
    const gr = new THREE.PlaneGeometry(2 * D, 0.012); gr.rotateY(-Math.PI / 2); gr.translate(W - 0.002, 0.006, 0);
    room.add(new THREE.Mesh(merge([quadFront(-W, W, 0, 0.012, -D + 0.002), gx, gr]), M.gap));
  }
  // the front wall closes the room whenever the camera is inside it
  const frontWall = new THREE.Mesh(box(-W - WT, W + WT, -ST, SB + ST, D, D + WT), M.plaster);
  room.add(frontWall);
  // evening: the recessed lights wash the back wall in three scallops of warm light
  const scallopTex = canvasTex(128, 256, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.save(); x.translate(w / 2, h * 0.04); x.scale(0.25, 1);
    const g = x.createRadialGradient(0, 0, 2, 0, 0, h * 0.96);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.3, "rgba(255,255,255,.62)"); g.addColorStop(0.65, "rgba(255,255,255,.18)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.fillRect(-w * 4, 0, w * 8, h); x.restore();
    x.globalCompositeOperation = "destination-out";
    const cut = x.createRadialGradient(w / 2, -h * 0.06, 2, w / 2, -h * 0.06, h * 0.2);
    cut.addColorStop(0.7, "rgba(0,0,0,1)"); cut.addColorStop(1, "rgba(0,0,0,0)");
    x.save(); x.translate(w / 2, 0); x.scale(2.6, 1); x.translate(-w / 2, 0); x.fillStyle = cut; x.fillRect(0, 0, w, h * 0.3); x.restore();
    x.globalCompositeOperation = "source-over";
  });
  const poolTex = canvasTex(128, 128, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.5, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  const poolMat = new THREE.MeshBasicMaterial({ map: poolTex, color: 0xffd6a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  room.add(new THREE.Mesh(merge([-1.9, -0.3, 1.3].map((px) => { const g = new THREE.PlaneGeometry(1.5, 1.1); g.rotateX(-Math.PI / 2); g.translate(px, 0.004, -2.3); return g; })), poolMat));
  const scallopMat = new THREE.MeshBasicMaterial({ map: scallopTex, color: 0xffd9a8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  room.add(new THREE.Mesh(merge([-1.9, -0.3, 1.3].map((x) => quadFront(x - 0.7, x + 0.7, 0.2, CH - 0.01, -D + 0.003))), scallopMat));
  // soft contact shadow under the model, seen once the camera is outside
  const groundTex = canvasTex(256, 256, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(10,15,28,0.22)"); g.addColorStop(0.55, "rgba(10,15,28,0.08)"); g.addColorStop(1, "rgba(10,15,28,0)");
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  const groundG = new THREE.PlaneGeometry(13, 11); groundG.rotateX(-Math.PI / 2); groundG.translate(0, -ST - 0.01, -0.2);
  room.add(new THREE.Mesh(groundG, new THREE.MeshBasicMaterial({ map: groundTex, transparent: true, depthWrite: false })));
  scene.add(room);

  // ---------- the ceiling board (moves down when the layers part; cut by the section plane) ----------
  const board = new THREE.Group();
  board.add(new THREE.Mesh(box(-W, W, CH, CH + BT, -D, D), M.ceiling));
  // perimeter shadow gap where the board meets the walls
  board.add(new THREE.Mesh(merge([
    quadDown(-W, W, -D, -D + 0.014, CH - 0.0008), quadDown(-W, -W + 0.014, -D, D, CH - 0.0008), quadDown(W - 0.014, W, -D, D, CH - 0.0008),
  ]), M.darkClip));
  const lamps = [-1.9, -0.3, 1.3].map((x) => [x, -2.25]);
  board.add(new THREE.Mesh(merge(lamps.map(([x, z]) => cyl(0.056, 0.008, "y", x, CH - 0.004, z, 28))), M.lightRing));
  board.add(new THREE.Mesh(merge(lamps.map(([x, z]) => cyl(0.04, 0.002, "y", x, CH - 0.0085, z, 28))), M.lightDisc));
  const cutBar = new THREE.Mesh(box(-W, W, CH - 0.003, CH + BT + 0.004, -0.004, 0.004), M.poche);
  board.add(cutBar);
  // the section plane itself, seen while it travels through the board
  const secMat = new THREE.MeshBasicMaterial({ color: COL.steel, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const secPlane = new THREE.Mesh(quadFront(-W, W, CH - 0.16, SB + 0.06, 0), secMat);
  const secLineMat = new THREE.LineBasicMaterial({ color: COL.steelInk, transparent: true, opacity: 0 });
  const secLine = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(2 * W, SB + 0.22 - CH).translate(0, (CH - 0.16 + SB + 0.06) / 2, 0)), secLineMat);
  board.add(secPlane, secLine);
  scene.add(board);

  // ---------- the plenum: indoor unit, supply plenum, flex ducts, slot diffuser, copper ----------
  const plenum = new THREE.Group();
  const U = { x0: 1.2, x1: 2.3, y0: 2.66, y1: 2.9, z0: 0.2, z1: 0.9 };
  const unitBody = box(U.x0, U.x1, U.y0, U.y1, U.z0, U.z1);
  const supplyBox = box(0.95, U.x0, 2.675, 2.885, 0.24, 0.86);
  const slotBox = box(-1.85, 1.25, CH + BT, 2.84, -1.02, -0.78);
  const unitEdges = [unitBody.clone(), supplyBox.clone(), slotBox.clone()];
  plenum.add(new THREE.Mesh(merge([
    unitBody, slotBox,
    cyl(0.1, 0.05, "x", 0.925, 2.78, 0.38), cyl(0.1, 0.05, "x", 0.925, 2.78, 0.72),
    cyl(0.1, 0.05, "z", -0.75, 2.73, -0.755), cyl(0.1, 0.05, "z", 0.45, 2.73, -0.755),
  ]), M.galv));
  plenum.add(new THREE.Mesh(merge([supplyBox, box(U.x1, U.x1 + 0.06, 2.7, 2.86, 0.24, 0.5),
    ...Array.from({ length: 7 }, (_, i) => box(1.34, 2.16, 2.7 + i * 0.024, 2.708 + i * 0.024, U.z0 - 0.012, U.z0 - 0.006))]), M.galv2));
  plenum.add(new THREE.Mesh(box(1.32, 2.18, 2.688, 2.872, U.z0 - 0.007, U.z0), M.dark));
  plenum.add(new THREE.Mesh(merge([cyl(0.012, 0.04, "y", 2.22, U.y0 - 0.02, 0.84, 14), cyl(0.012, 0.26, "x", 2.35, U.y0 - 0.035, 0.84, 14)]), M.pvc));
  // hangers: brackets on the casing and threaded rods to the slab
  const hangers = [[U.x0 + 0.04, U.z0 - 0.02], [U.x1 - 0.04, U.z0 - 0.02], [U.x0 + 0.04, U.z1 + 0.02], [U.x1 - 0.04, U.z1 + 0.02]];
  const slotHangers = [[-1.6, -1.04], [0.95, -1.04]];
  plenum.add(new THREE.Mesh(merge([
    ...hangers.map(([x, z]) => box(x - 0.035, x + 0.035, U.y1 - 0.03, U.y1 - 0.018, z - 0.025, z + 0.025)),
    ...hangers.map(([x, z]) => cyl(0.005, SB - U.y1 + 0.03, "y", x, (SB + U.y1 - 0.03) / 2, z, 8)),
    ...slotHangers.map(([x, z]) => cyl(0.004, SB - 2.84, "y", x, (SB + 2.84) / 2, z, 8)),
  ]), M.rod));
  const flexA = flexDuct([[0.9, 2.78, 0.38], [0.6, 2.79, 0.36], [0.44, 2.77, 0.02], [0.45, 2.745, -0.45], [0.45, 2.73, -0.74]], 0.1);
  const flexB = flexDuct([[0.9, 2.78, 0.72], [0.4, 2.8, 0.73], [-0.45, 2.785, 0.46], [-0.73, 2.75, -0.2], [-0.75, 2.73, -0.74]], 0.1);
  plenum.add(new THREE.Mesh(merge([flexA.g, flexB.g]), M.foil));
  // linear slot diffuser flush with the ceiling: a fine shadow line, aluminium frame, two black slots
  plenum.add(new THREE.Mesh(quadDown(-1.868, 1.268, -0.983, -0.817, CH - 0.001), M.gap));
  plenum.add(new THREE.Mesh(box(-1.85, 1.25, CH - 0.0012, CH + 0.004, -0.965, -0.835), M.alu));
  plenum.add(new THREE.Mesh(merge([quadDown(-1.82, 1.22, -0.94, -0.91, CH - 0.0016), quadDown(-1.82, 1.22, -0.89, -0.86, CH - 0.0016)]), M.slot));
  // copper pair: from the unit along the right wall, up through the slab towards the outdoor unit
  const gasPath = railPath([[U.x1, 2.79, 0.66], [2.8, 2.79, 0.66], [2.8, 2.79, -2.8], [2.8, 3.78, -2.8]], 0.12);
  const liqPath = railPath([[U.x1, 2.74, 0.76], [2.86, 2.74, 0.76], [2.86, 2.74, -2.86], [2.86, 3.78, -2.86]], 0.1);
  const copperU = { uFront: { value: -1 }, uOn: { value: 0 } };
  const copperMat = new THREE.MeshStandardMaterial({ color: COL.copper, roughness: 0.3, metalness: 1, envMapIntensity: 1.25 });
  copperMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, copperU);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vCuS;").replace("#include <uv_vertex>", "#include <uv_vertex>\nvCuS = uv.x;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vCuS; uniform float uFront; uniform float uOn;")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
float cuHead = exp(-pow((vCuS - uFront) * 6.0, 2.0));
float cuTrail = smoothstep(uFront - 0.7, uFront, vCuS) * step(vCuS, uFront);
totalEmissiveRadiance += uOn * (cuHead * 1.8 + cuTrail * 0.45) * vec3(1.0, 0.52, 0.26);`);
  };
  const copperG = merge([new THREE.TubeGeometry(gasPath, 260, 0.02, 10, false), new THREE.TubeGeometry(liqPath, 260, 0.013, 8, false)]);
  plenum.add(new THREE.Mesh(copperG, copperMat));
  // pipe clamps along the wall
  const clampZ = [0.1, -0.8, -1.7, -2.5];
  plenum.add(new THREE.Mesh(merge(clampZ.map((z) => box(2.76, 2.9, 2.72, 2.82, z - 0.015, z + 0.015))), M.rod));
  scene.add(plenum);

  // ---------- the slab above (moves up when the layers part) ----------
  const slab = new THREE.Group();
  const slabG = box(-W - WT, W + WT, SB, SB + ST, -D - WT, D);
  slab.add(new THREE.Mesh(slabG.clone(), M.concrete));
  slab.add(new THREE.Mesh(quadFront(-W - WT, W + WT, SB, SB + ST, D + 0.0015), M.poche));
  scene.add(slab);

  // ---------- the drawing: hairline edges and dimension lines, shown while the layers are apart ----------
  const edgeMat = new THREE.LineBasicMaterial({ color: COL.ink, transparent: true, opacity: 0 });
  const edgeClipMat = new THREE.LineBasicMaterial({ color: COL.ink, transparent: true, opacity: 0, clippingPlanes: clip });
  room.add(new THREE.LineSegments(edgesOf([box(-W - WT, W + WT, -ST, 0, -D - WT, D), box(-W - WT, -W, 0, SB, -D - WT, D), box(W, W + WT, 0, SB, -D, D), box(-W - WT, W + WT, 0, SB, -D - WT, -D)]), edgeMat));
  board.add(new THREE.LineSegments(edgesOf([box(-W, W, CH, CH + BT, -D, D)]), edgeClipMat));
  plenum.add(new THREE.LineSegments(edgesOf(unitEdges), edgeMat));
  slab.add(new THREE.LineSegments(edgesOf([slabG]), edgeMat));

  const dimMat = new THREE.LineBasicMaterial({ color: COL.steelInk, transparent: true, opacity: 0 });
  const dimPos = new Float32Array(3 * 2 * 16);
  const dimG = new THREE.BufferGeometry();
  dimG.setAttribute("position", new THREE.BufferAttribute(dimPos, 3));
  const dims = new THREE.LineSegments(dimG, dimMat);
  dims.frustumCulled = false;
  scene.add(dims);
  const DX = W + WT + 0.2, DZ = D + 0.01;

  // ---------- the air: ribbons leaving the slot along the ceiling, then falling into the room ----------
  const nAir = mobile ? 16 : 22;
  const segs = 44;
  const airPos = [], airTan = [], airSide = [], airT = [], airSeed = [], airIdx = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < nAir; i++) {
    // a Coanda jet: it clings to the ceiling, detaches, then falls into the occupied zone
    const x0 = -1.75 + ((i + rnd()) / nAir) * 2.9;
    const wallDrop = i % 4 === 0;
    const L = wallDrop ? 3.84 : 2.6 + rnd() * 1.0, s = rnd();
    const dx = Math.max(-2.85 - x0, Math.min(2.6 - x0, x0 * 0.4 + (rnd() - 0.5) * 0.5));
    const lane = rnd() * 0.04;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x0, CH - 0.012, -0.9),
      new THREE.Vector3(x0 + dx * 0.08, CH - 0.02 - lane * 0.2, -0.55),
      new THREE.Vector3(x0 + dx * 0.4, CH - 0.035 - lane * 0.5, -0.9 + L * 0.45),
      new THREE.Vector3(x0 + dx * 0.72, CH - 0.07 - lane, -0.9 + L * 0.78),
      new THREE.Vector3(x0 + dx * 0.9, wallDrop ? 2.2 : 2.3 - lane * 2, -0.9 + L * (wallDrop ? 0.985 : 0.94)),
      new THREE.Vector3(x0 + dx, wallDrop ? 0.9 : 1.8 + rnd() * 0.2, -0.9 + L),
    ], false, "centripetal");
    const base = airPos.length / 3;
    for (let k = 0; k <= segs; k++) {
      const t = k / segs, p = curve.getPoint(t), d = curve.getTangent(t);
      airPos.push(p.x, p.y, p.z, p.x, p.y, p.z);
      airTan.push(d.x, d.y, d.z, d.x, d.y, d.z);
      airSide.push(-1, 1);
      airT.push(t, t); airSeed.push(s, s);
      if (k < segs) { const a = base + k * 2; airIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
  }
  const airG = new THREE.BufferGeometry();
  airG.setAttribute("position", new THREE.Float32BufferAttribute(airPos, 3));
  airG.setAttribute("aTan", new THREE.Float32BufferAttribute(airTan, 3));
  airG.setAttribute("aSide", new THREE.Float32BufferAttribute(airSide, 1));
  airG.setAttribute("aT", new THREE.Float32BufferAttribute(airT, 1));
  airG.setAttribute("aSeed", new THREE.Float32BufferAttribute(airSeed, 1));
  airG.setIndex(airIdx);
  const airMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uReveal: { value: 0 }, uTime: { value: 0 }, uColor: { value: new THREE.Color(COL.navy) }, uColor2: { value: new THREE.Color(COL.steel) } },
    vertexShader: `attribute vec3 aTan; attribute float aSide; attribute float aT; attribute float aSeed; varying float vT; varying float vSeed; varying float vEdge;
      void main(){
        vT = aT; vSeed = aSeed; vEdge = aSide;
        vec3 w = (modelMatrix * vec4(position, 1.0)).xyz;
        vec3 side = normalize(cross(aTan, normalize(cameraPosition - w)));
        w += side * aSide * (0.004 + 0.014 * aT);
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }`,
    fragmentShader: `uniform float uReveal; uniform float uTime; uniform vec3 uColor; uniform vec3 uColor2; varying float vT; varying float vSeed; varying float vEdge;
      void main(){
        float core = 1.0 - smoothstep(0.35, 1.0, abs(vEdge));
        float head = uReveal * 1.3 - vSeed * 0.3;
        float shown = 1.0 - smoothstep(head - 0.1, head, vT);
        // comets travelling along each streamline: a long soft tail, a sharp head in the flow direction
        float ph = fract(vT * 1.7 - uTime * 0.32 + vSeed * 5.0);
        float dash = smoothstep(0.0, 0.22, ph) * (1.0 - smoothstep(0.22, 0.25, ph));
        float fade = smoothstep(0.0, 0.04, vT) * (1.0 - smoothstep(0.7, 1.0, vT));
        float a = core * shown * fade * (0.03 + 0.8 * dash) * min(uReveal * 3.0, 1.0);
        gl_FragColor = vec4(mix(uColor, uColor2, smoothstep(0.1, 0.9, vT)), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const veilTex = canvasTex(128, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(147,168,198,0.95)"); g.addColorStop(0.6, "rgba(147,168,198,0.35)"); g.addColorStop(1, "rgba(147,168,198,0)");
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    // soft side edges, so the sheet has no card outline
    x.globalCompositeOperation = "destination-in";
    const e = x.createLinearGradient(0, 0, w, 0);
    e.addColorStop(0, "rgba(0,0,0,0)"); e.addColorStop(0.2, "rgba(0,0,0,1)"); e.addColorStop(0.8, "rgba(0,0,0,1)"); e.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = e; x.fillRect(0, 0, w, h);
  });
  const veilMat = new THREE.MeshBasicMaterial({ map: veilTex, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const veilG = new THREE.PlaneGeometry(4.4, 3.2); veilG.rotateX(Math.PI / 2); veilG.translate(-0.3, CH - 0.03, -0.9 + 1.6);
  const veil = new THREE.Mesh(veilG, veilMat); veil.renderOrder = 1;
  scene.add(veil);
  const air = new THREE.Mesh(airG, airMat);
  air.frustumCulled = false;
  air.renderOrder = 2;
  scene.add(air);

  onProgress(0.5); await tick();

  // ---------- camera ----------
  // each path gets one extra waypoint between moments 2 and 3 (outside the open front), so the flight back
  // into the room never grazes a wall; moments keep their own path positions (see pathU)
  const withWay = (arr, way) => [...arr.slice(0, 3), way, ...arr.slice(3)];
  const curves = (k, wayPos, wayTgt) => [new THREE.CatmullRomCurve3(withWay(k.pos, wayPos).map(v3), false, "centripetal"), new THREE.CatmullRomCurve3(withWay(k.tgt, wayTgt).map(v3), false, "centripetal")];
  const pathU = (t) => {
    const s = t * 4, j = Math.min(Math.floor(s), 3), f = s - j;
    const k = (m) => (m <= 2 ? m : m + 1);
    return (k(j) + f * (k(j + 1) - k(j))) / 5;
  };
  const [curvePos, curveTgt] = curves(KF, [1.6, 1.9, 4.2], [0.2, 2.4, 0.5]);
  const [curvePosP, curveTgtP] = curves(KFP, [2.0, 1.9, 4.2], [-0.5, 2.6, 0.5]);
  const tgt = new THREE.Vector3(), tmpDir = new THREE.Vector3();
  let vw = 1, vh = 1, curDpr = dpr;

  function fovAt(t, arr) {
    const n = arr.length - 1, s = Math.min(Math.floor(t * n), n - 1), f = ease.smooth(t * n - s);
    return arr[s] + (arr[s + 1] - arr[s]) * f;
  }
  // landscape: the subject sits right of centre (the copy column is on the left);
  // portrait: the subject sits in the upper part (the copy is at the bottom), with a wider lens
  function frame(t) {
    const aspect = vw / vh;
    if (aspect < 0.9) {
      const v = fovAt(t, KFP.fov), fullH = vh * 1.34;
      camera.fov = (2 * Math.atan(Math.tan((v * Math.PI) / 360) * 1.34) * 180) / Math.PI;
      camera.aspect = vw / fullH;
      camera.setViewOffset(vw, fullH, 0, vh * 0.34, vw, vh);
    } else {
      const shift = aspect > 1.2 ? 0.1 : 0.04;
      camera.fov = fovAt(t, KF.fov);
      camera.setViewOffset(vw * (1 + 2 * shift), vh, 0, 0, vw, vh);
      camera.aspect = (vw * (1 + 2 * shift)) / vh;
    }
    camera.updateProjectionMatrix();
  }

  const state = { p: -1, ch: channels(0), intro: 1 };
  const dayHemi = [new THREE.Color(0xf4f7fc), new THREE.Color(0xe4e7ec)], duskHemi = [new THREE.Color(0xffe9cf), new THREE.Color(0x3a4250)];
  function update(p, time = 0, intro = state.intro) {
    const ch = channels(p);
    state.p = p; state.ch = ch; state.intro = intro;
    const portrait = vw / vh < 0.9;
    (portrait ? curvePosP : curvePos).getPoint(pathU(ch.t), camera.position);
    (portrait ? curveTgtP : curveTgt).getPoint(pathU(ch.t), tgt);
    // entrance: the first 3D frame matches the poster, then the camera settles 25 cm closer while the sun comes up
    const pre = (1 - ease.out(intro)) * (1 - ease.smooth(range(p, 0, 0.08)));
    if (pre > 0) camera.position.addScaledVector(tmpDir.subVectors(camera.position, tgt).normalize(), 0.25 * pre);
    camera.lookAt(tgt);
    frontWall.visible = camera.position.z < D - 0.02;
    frame(ch.t);

    // the cut
    const zc = CUT.from + (CUT.to - CUT.from) * ch.cut;
    cutPlane.constant = zc;
    cutBar.position.z = zc;
    secPlane.position.z = zc; secLine.position.z = zc;
    const sweep = Math.pow(Math.sin(Math.PI * Math.min(ch.cut, 1)), 0.7);
    secMat.opacity = 0.14 * sweep; secLineMat.opacity = 0.7 * sweep;
    secPlane.visible = secLine.visible = sweep > 0.01;
    cutBar.visible = true;

    // the layers part
    const e = ch.explode;
    board.position.y = EXPLODE.board * e;
    plenum.position.y = EXPLODE.plenum * e;
    slab.position.y = EXPLODE.slab * e;
    aoU.uBoardY.value = CH + EXPLODE.board * e;
    aoU.uSlabY.value = SB + EXPLODE.slab * e;

    // drawing: edges and dimensions
    edgeMat.opacity = 0.6 * ch.drawing; edgeClipMat.opacity = 0.6 * ch.drawing;
    edgeMat.visible = edgeClipMat.visible = ch.drawing > 0.01;
    dimMat.opacity = 0.9 * ch.drawing;
    const yb = CH + EXPLODE.board * e, yt = yb + BT, ys0 = SB + EXPLODE.slab * e, ys1 = ys0 + ST;
    let k = 0;
    const seg = (x0, y0, z0, x1, y1, z1) => { dimPos.set([x0, y0, z0, x1, y1, z1], k); k += 6; };
    seg(DX, yb, DZ, DX, ys1, DZ);
    for (const y of [yb, yt, ys0, ys1]) { seg(DX - 0.035, y - 0.035, DZ, DX + 0.035, y + 0.035, DZ); seg(W + WT + 0.02, y, DZ, DX + 0.06, y, DZ); }
    const ux = U.x1 + 0.12, uz = U.z1 + 0.02;
    seg(ux, U.y0, uz, ux, U.y1, uz);
    for (const y of [U.y0, U.y1]) { seg(ux - 0.025, y - 0.025, uz, ux + 0.025, y + 0.025, uz); seg(U.x1 + 0.07, y, uz, ux + 0.04, y, uz); }
    dimG.attributes.position.needsUpdate = true;
    dims.visible = ch.drawing > 0.01;

    // copper and air
    copperU.uFront.value = -0.2 + ch.copper * 1.5;
    copperU.uOn.value = ch.copperOn;
    airMat.uniforms.uReveal.value = ch.air;
    airMat.uniforms.uTime.value = time;
    air.visible = ch.air > 0.002;
    veilMat.opacity = 0.14 * ch.air; veil.visible = ch.air > 0.002;


    // the room lights come up for the last moment
    const lit = ease.smooth(range(p, 0.82, 0.97));
    M.lightDisc.color.setRGB(1, 0.93, 0.82).multiplyScalar(0.7 + lit * 2.2);
    skyMat.color.setRGB(1 - 0.62 * lit, 1 - 0.54 * lit, 1 - 0.32 * lit);
    const sunUp = 0.55 + 0.45 * ease.out(state.intro);
    sunMat.opacity = 0.8 * sunUp * (1 - lit);
    blueMat.opacity = 0.12 * lit; blueMat.visible = lit > 0.001;
    reflMat.opacity = 0.12 * (1 - lit);
    duskMat.opacity = lit;
    poolMat.opacity = 0.7 * lit;
    // layers at zero opacity are not drawn at all (fewer draw calls on phones)
    sunMat.visible = reflMat.visible = lit < 0.999;
    duskMat.visible = poolMat.visible = lit > 0.001;
    sun.intensity = 1.7 * (1 - 0.85 * lit);
    hemi.color.lerpColors(dayHemi[0], duskHemi[0], lit);
    hemi.groundColor.lerpColors(dayHemi[1], duskHemi[1], lit);
    hemi.intensity = 0.55 * (1 - 0.45 * lit);
    scene.environmentIntensity = 1 - 0.5 * lit;
    scallopMat.opacity = 1.0 * lit;
    scallopMat.visible = lit > 0.001;
    // a slightly darker exposure in the opening lets the sun and the window carry the frame
    renderer.toneMappingExposure = 0.88 + 0.08 * ease.smooth(range(p, 0.12, 0.25)) - 0.06 * lit;
  }

  function resize(w, h, nextDpr = curDpr) {
    vw = w; vh = h; curDpr = nextDpr;
    renderer.setPixelRatio(curDpr);
    renderer.setSize(w, h, false);
    if (state.p >= 0) update(state.p);
  }

  function render() { renderer.render(scene, camera); }

  // anchors of the callouts, in world space at the current state
  const tmp = new THREE.Vector3();
  function labels() {
    const e = state.ch.explode, p = state.p;
    const yb = CH + EXPLODE.board * e, ys0 = SB + EXPLODE.slab * e;
    const list = [
      ["unit", [1.75, U.y1 + EXPLODE.plenum * e, 0.55], momentVis(1, p) * range(state.ch.cut, 0.6, 0.95)],
      ["duct", [0.45, 2.85 + EXPLODE.plenum * e, -0.15], momentVis(1, p) * range(state.ch.cut, 0.6, 0.95)],
      ["slot", [-1.2, CH - 0.01, -0.9], momentVis(3, p)],
      ["plenum", [DX + 0.08, (yb + BT + ys0) / 2, DZ], momentVis(2, p)],
      ["board", [DX + 0.08, yb, DZ], momentVis(2, p)],
      ["slab", [DX + 0.08, ys0 + ST / 2, DZ], momentVis(2, p)],
      ["copper", [2.8, SB + ST + EXPLODE.slab * e + 0.32, -2.8], momentVis(2, p)],
      ["ref", [DX + 0.08, yb - 0.22, DZ], momentVis(2, p)],
      ["unitdim", [U.x1 + 0.12, (U.y0 + U.y1) / 2, U.z1 + 0.02], momentVis(2, p)],
    ];
    return list.map(([key, a, vis]) => {
      tmp.set(a[0], a[1], a[2]).project(camera);
      const behind = tmp.z > 1;
      return { key, x: (tmp.x * 0.5 + 0.5) * vw, y: (-tmp.y * 0.5 + 0.5) * vh, vis: behind ? 0 : vis };
    });
  }

  const animating = () => state.ch.air > 0.002 || state.ch.copperOn > 0.002 || state.intro < 1;

  // compile every program now so the first scroll does not stall on shader compilation
  update(0);
  resize(canvas.clientWidth || 1280, canvas.clientHeight || 720, dpr);
  if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
  else renderer.compile(scene, camera);
  // the air and copper programs only exist once visible: warm them too
  update(0.5); render(); update(0.78); render(); update(1); render(); update(0, 0, 0); render();
  onProgress(1);

  function capture(p, w, h) {
    const keep = [vw, vh, curDpr];
    resize(w, h, 1);
    update(p, 1.7, 0);
    render();
    const done = () => resize(keep[0], keep[1], keep[2]);
    return { canvas: renderer.domElement, done };
  }

  return {
    renderer, update, resize, render, labels, animating, capture,
    setDpr: (d) => resize(vw, vh, d),
    info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }),
    dispose: () => { renderer.dispose(); renderer.forceContextLoss(); },
  };
}
