import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { SCENES, createHistoria, pose, type Figure } from "./empresa-historia";

/**
 * Maqueta 3D de una empresa (three.js): tienda, almacén, proveedores, taller y oficina alrededor
 * del núcleo de Odoo. No toca la página: recibe órdenes y devuelve avisos, para poder dibujarse en
 * otro hilo (empresa-hilo.ts). Quien la conecta con la página es empresa-lienzo.ts.
 */

export type Salida = HTMLCanvasElement | OffscreenCanvas;

export type Inicio = {
  type: "start";
  canvas: Salida;
  width: number;
  height: number;
  /** Densidad de la pantalla. */
  ratio: number;
  /** Móvil o equipo modesto: empieza con sombras más baratas. */
  light: boolean;
  /** Cara del cubo de Odoo, ya dibujada. */
  face: ImageBitmap;
  /** Movimiento reducido: solo dibuja cuando algo cambia. */
  still: boolean;
};

export type Orden =
  | Inicio
  | { type: "resize"; width: number; height: number }
  | { type: "visible"; on: boolean }
  | { type: "pointer"; kind: "down" | "move" | "up" | "cancel" | "leave"; x: number; y: number }
  | { type: "select"; index: number }
  | { type: "focus"; index: number | null }
  | { type: "story"; scene: number }
  | { type: "dispose" };

export type Aviso =
  /** Sitio (x, y) y opacidad de cada etiqueta; en la historia, escena, frases ya ocurridas y avance (0 a 1). */
  | { type: "frame"; labels: [number, number, number][]; story?: [number, number, number] }
  | { type: "pick"; index: number | null }
  | { type: "cursor"; pointer: boolean }
  | { type: "ready" }
  | { type: "fail" };

const C = {
  top: 0x1d4675,
  side: 0x0c2140,
  road: 0x102b4f,
  mark: 0x6f9dc9,
  wall: 0xe4eef8,
  wallBlue: 0xa9cbea,
  roof: 0x2a6ba5,
  roofDark: 0x1b4a7a,
  accent: 0x5aa9e6,
  ice: 0xb5dcfb,
  warm: 0xffc168,
  crate: 0xe0a352,
  tree: 0x3f9c86,
  trunk: 0x5a4a3c,
  white: 0xffffff,
  coral: 0xf0785a,
};

// Posición de cada edificio y altura a la que flota su etiqueta.
const SPOTS = [
  { x: 5.2, z: 4.6, h: 2.7 }, // tienda
  { x: 5.4, z: -4.6, h: 3.6 }, // almacén
  { x: 0, z: -6.4, h: 2.7 }, // proveedores
  { x: -5.5, z: -4.4, h: 4.3 }, // taller
  { x: -5.2, z: 4.5, h: 5.4 }, // oficina
];

// Áreas a las que llega el paquete que sale de cada edificio.
const ROUTES = [[1, 4], [0, 2], [1, 4], [1, 4], [0]];
// Altura a la que se corta cada edificio al abrirlo.
const CUT = [0.5, 0.42, 1.3, 0.5, 0.5];
const LEG = 0.95; // segundos por tramo
const HOME = new THREE.Vector3(20, 19, 20);

export function createEscena({ canvas, face, still, light, ratio: density, ...first }: Inicio, emit: (aviso: Aviso) => void) {
  // Sin tarjeta gráfica iría a tirones: mejor el dibujo alternativo.
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
  const sharpest = Math.min(density, 1.75);
  renderer.setPixelRatio(sharpest);
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // Las sombras no se recalculan en todos los fotogramas: apenas se nota y es lo más caro.
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-10, 10, 8, -8, 0.1, 100);
  camera.position.copy(HOME);
  camera.lookAt(0, 0.6, 0);

  const sky = new THREE.HemisphereLight(0xbfe0ff, 0x17345c, 1.7);
  scene.add(sky);
  const sun = new THREE.DirectionalLight(0xfff1dc, 3);
  sun.position.set(4, 17, 13);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(light ? 1024 : 1536);
  sun.shadow.camera.left = sun.shadow.camera.bottom = -13;
  sun.shadow.camera.right = sun.shadow.camera.top = 13;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  const coreLight = new THREE.PointLight(C.accent, 40, 11, 1.7);
  coreLight.position.set(0, 2.6, 0);
  scene.add(coreLight);

  const world = new THREE.Group();
  scene.add(world);

  /* ---------- Piezas básicas ---------- */
  // Plano horizontal que "corta" cada edificio al abrirlo: solo se dibuja lo que queda por debajo.
  const cuts = SPOTS.map(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 9));
  const cuttable = (index: number) => ({ clippingPlanes: [cuts[index]], clipShadows: true, side: THREE.DoubleSide, shadowSide: THREE.BackSide });
  /** Edificio cuya envolvente se está construyendo (sus piezas se pueden cortar). */
  let shell: number | null = null;
  const mats = new Map<string, THREE.MeshLambertMaterial>();
  // Color y edificio de cada material: al final el color pasa a los vértices y todo comparte material.
  const paints = new Map<THREE.Material, { color: THREE.Color; shell: number | null }>();
  const mat = (color: number) => {
    const key = `${shell}-${color}`;
    let m = mats.get(key);
    if (!m) {
      m = new THREE.MeshLambertMaterial({ color });
      mats.set(key, m);
      paints.set(m, { color: m.color, shell });
    }
    return m;
  };
  const add = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  /** Caja apoyada en `y` (base), centrada en x y z. */
  const box = (parent: THREE.Object3D, w: number, h: number, d: number, material: number | THREE.Material, x = 0, y = 0, z = 0, round = 0) =>
    add(
      parent,
      round ? new RoundedBoxGeometry(w, h, d, round > 0.06 ? 3 : 2, round) : new THREE.BoxGeometry(w, h, d),
      typeof material === "number" ? mat(material) : material,
      x,
      y + h / 2,
      z,
    );

  // Cada edificio tiene su propio material de ventanas: se encienden al elegirlo.
  const glass = SPOTS.map(
    (_, i) => new THREE.MeshLambertMaterial({ color: C.warm, emissive: C.warm, emissiveIntensity: 0.35, ...cuttable(i) }),
  );
  // Luces que no pertenecen a ningún edificio: faros, farolas y pantallas.
  const lampMat = new THREE.MeshLambertMaterial({ color: C.warm, emissive: C.warm, emissiveIntensity: 0.4 });
  const screenMat = new THREE.MeshLambertMaterial({ color: C.ice, emissive: C.accent, emissiveIntensity: 1.1 });
  /** Interiores: solo se dibujan con el edificio abierto. */
  const insides = SPOTS.map(() => new THREE.Group());
  const buildings = SPOTS.map((spot, i) => {
    const group = new THREE.Group();
    group.position.set(spot.x, 0, spot.z);
    group.userData.index = i;
    group.add(insides[i]);
    world.add(group);
    return group;
  });

  /** Persona de juguete. Con `parent`, forma parte de un interior. */
  const limbs: THREE.Mesh[] = [];
  const person = (parent: THREE.Object3D, color: number, x = 0, z = 0, { cap, hair = 0x3b2a20 }: { cap?: number; hair?: number } = {}): Figure => {
    const g = new THREE.Group();
    add(g, new THREE.CapsuleGeometry(0.14, 0.17, 4, 14), mat(color), 0, 0.38, 0);
    add(g, new THREE.SphereGeometry(0.16, 18, 14), mat(0xf2c9a4), 0, 0.76, 0);
    for (const side of [-0.055, 0.055]) add(g, new THREE.SphereGeometry(0.022, 8, 8), mat(0x0a1526), side, 0.78, 0.148);
    // Gorra con visera o pelo con coleta
    add(g, new THREE.SphereGeometry(0.17, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(cap ?? hair), 0, 0.775, -0.012);
    if (cap === undefined) add(g, new THREE.SphereGeometry(0.075, 10, 8), mat(hair), 0, 0.8, -0.18);
    else box(g, 0.2, 0.025, 0.14, cap, 0, 0.82, 0.19);
    // El origen de cada extremidad está en la cadera o el hombro: basta con girarla.
    const limb = (material: number, radius: number, length: number, lx: number, ly: number) => {
      const mesh = add(g, new THREE.CapsuleGeometry(radius, length, 3, 8).translate(0, -length / 2, 0), mat(material), lx, ly, 0);
      mesh.castShadow = false;
      limbs.push(mesh);
      return mesh;
    };
    const legs = [limb(C.roofDark, 0.055, 0.14, -0.07, 0.2), limb(C.roofDark, 0.055, 0.14, 0.07, 0.2)];
    const arms = [limb(color, 0.045, 0.19, -0.175, 0.51), limb(color, 0.045, 0.19, 0.175, 0.51)];
    g.position.set(x, 0, z);
    parent.add(g);
    return { group: g, legs, arms };
  };
  /** Gente de los interiores; durante la historia les sustituyen sus actores. */
  const staff: Figure[] = [];
  const office: Figure[] = [];

  /* ---------- Suelo ---------- */
  box(world, 18.4, 0.9, 18.4, C.side, 0, -1.25, 0, 0.4).castShadow = false;
  box(world, 18, 0.5, 18, C.top, 0, -0.5, 0, 0.24).castShadow = false;

  // Calle en anillo con esquinas redondeadas.
  const R = 3.15;
  const ringShape = (size: number, radius: number, target: THREE.Path) => {
    const s = size - radius;
    target.moveTo(-s, -size);
    target.lineTo(s, -size);
    target.absarc(s, -s, radius, -Math.PI / 2, 0, false);
    target.lineTo(size, s);
    target.absarc(s, s, radius, 0, Math.PI / 2, false);
    target.lineTo(-s, size);
    target.absarc(-s, s, radius, Math.PI / 2, Math.PI, false);
    target.lineTo(-size, -s);
    target.absarc(-s, -s, radius, Math.PI, Math.PI * 1.5, false);
    return target;
  };
  const flat = (size: number, width: number, radius: number, color: number, y: number) => {
    const shape = ringShape(size + width / 2, radius + width / 2, new THREE.Shape()) as THREE.Shape;
    shape.holes.push(ringShape(size - width / 2, radius - width / 2, new THREE.Path()));
    const mesh = add(world, new THREE.ShapeGeometry(shape, 10), mat(color), 0, y, 0);
    mesh.rotation.x = -Math.PI / 2;
    mesh.castShadow = false;
  };
  flat(R, 1.15, 1.1, C.road, 0.015);
  flat(R, 0.05, 1.1, C.mark, 0.025);
  // Salida de la calle hacia el muelle de proveedores y pasos de cebra.
  box(world, 1.15, 0.02, 5.4, C.road, 2.2, 0, -6.1).castShadow = false;
  box(world, 1.15, 0.02, 5.4, C.road, 2.2, 0, 6.1).castShadow = false;
  box(world, 4, 0.02, 1.05, C.road, 5.5, 0, -1.2).castShadow = false;
  for (let i = 0; i < 5; i++) box(world, 0.12, 0.01, 0.9, C.ice, -0.5 + i * 0.25, 0.03, R).castShadow = false;

  const forklift = new THREE.Group();
  const yard = new THREE.Group();
  const belt = new THREE.Group();
  const gears: THREE.Object3D[] = [];

  /* ---------- Tienda ---------- */
  {
    const g = buildings[0];
    shell = 0;
    box(g, 3.6, 1.9, 2.8, C.wall, 0, 0, 0, 0.08);
    box(g, 3.8, 0.22, 3, C.roof, 0, 1.9, 0, 0.08);
    box(g, 2, 1.05, 0.08, glass[0], -0.55, 0.35, 1.42);
    box(g, 0.75, 1.35, 0.08, C.roofDark, 1.15, 0, 1.42);
    box(g, 0.08, 1.05, 1.7, glass[0], 1.82, 0.35, -0.1);
    // Toldo a rayas
    for (let i = 0; i < 8; i++) {
      const strip = box(g, 0.45, 0.07, 0.85, i % 2 ? C.white : C.coral, -1.575 + i * 0.45, 1.5, 1.75);
      strip.rotation.x = 0.42;
    }
    box(g, 1.9, 0.62, 0.14, C.roofDark, -0.3, 2.15, 1.1, 0.05);
    box(g, 1.3, 0.14, 0.05, glass[0], -0.3, 2.39, 1.2);
    shell = null;
    // Interior: mostrador, estanterías con género y mesa central
    const n = insides[0];
    box(n, 3.4, 0.05, 2.6, 0xd9b58a, 0, 0.01, 0);
    box(n, 0.45, 0.5, 1.3, C.roof, 1.05, 0.05, 0.35, 0.04);
    box(n, 0.3, 0.26, 0.05, screenMat, 1.02, 0.55, 0.3).rotation.y = -Math.PI / 2;
    for (let level = 0; level < 2; level++) {
      box(n, 2.9, 0.05, 0.42, C.white, -0.15, 0.3 + level * 0.36, -1.02);
      for (let i = 0; i < 9; i++)
        box(n, 0.2, 0.2, 0.26, [C.coral, C.accent, C.warm, C.tree][(i + level) % 4], -1.45 + i * 0.32, 0.35 + level * 0.36, -1.02, 0.03);
    }
    box(n, 1, 0.34, 0.7, C.white, -0.65, 0.05, 0.25, 0.05);
    for (let i = 0; i < 6; i++) box(n, 0.2, 0.12, 0.26, [C.coral, C.warm, C.accent][i % 3], -0.95 + (i % 3) * 0.3, 0.39, 0.08 + Math.floor(i / 3) * 0.32, 0.03);
    staff.push(person(n, C.accent, 1.45, 0.35));
    // Terraza
    for (const x of [-1.2, 0.2]) {
      add(g, new THREE.CylinderGeometry(0.28, 0.28, 0.06, 18), mat(C.white), x, 0.5, 2.75);
      add(g, new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), mat(C.roofDark), x, 0.25, 2.75);
      box(g, 0.24, 0.28, 0.24, C.accent, x - 0.45, 0, 2.75, 0.04);
      box(g, 0.24, 0.28, 0.24, C.accent, x + 0.45, 0, 2.75, 0.04);
    }
  }

  /* ---------- Almacén ---------- */
  {
    const g = buildings[1];
    shell = 1;
    box(g, 4.4, 2, 3.6, C.wallBlue, 0, 0, 0, 0.06);
    const roof = new THREE.Shape();
    roof.moveTo(-2.4, 0);
    roof.lineTo(2.4, 0);
    roof.lineTo(0, 0.95);
    roof.closePath();
    const roofMesh = add(g, new THREE.ExtrudeGeometry(roof, { depth: 3.9, bevelEnabled: false }), mat(C.roof), 0, 2, -1.95);
    roofMesh.receiveShadow = true;
    for (const x of [-1.25, 1.25]) {
      box(g, 1.5, 1.45, 0.08, C.roofDark, x, 0, 1.8);
      for (let i = 0; i < 4; i++) box(g, 1.4, 0.04, 0.1, C.accent, x, 0.3 + i * 0.32, 1.82);
    }
    box(g, 0.9, 0.4, 0.08, glass[1], 0, 2.18, 1.96);
    for (let i = 0; i < 3; i++) box(g, 0.08, 0.5, 0.75, glass[1], 2.2, 1.1, -1.1 + i * 1.1);
    shell = null;
    // Interior: estanterías altas de cajas, mesa de preparación y carretilla
    const n = insides[1];
    box(n, 4.2, 0.05, 3.4, 0x8fa9c4, 0, 0.01, 0);
    for (const x of [-1.45, -0.35]) {
      for (const z of [-1.35, 0, 1.35]) box(n, 0.55, 1.05, 0.05, C.coral, x, 0.05, z);
      for (let level = 0; level < 2; level++) {
        box(n, 0.6, 0.04, 2.75, C.white, x, 0.1 + level * 0.5, 0);
        for (let i = 0; i < 6; i++) if ((i * 3 + level) % 7) box(n, 0.38, 0.34, 0.34, C.crate, x, 0.14 + level * 0.5, -1.1 + i * 0.44, 0.03);
      }
    }
    box(n, 0.6, 0.42, 1.2, C.roof, 1.65, 0.05, -0.9, 0.04);
    box(n, 0.34, 0.26, 0.34, C.crate, 1.65, 0.47, -0.75, 0.03);
    staff.push(person(n, C.warm, 1.15, -0.9, { cap: C.coral }));
    box(forklift, 0.42, 0.32, 0.62, C.warm, 0, 0.1, 0, 0.05);
    box(forklift, 0.06, 0.95, 0.4, C.roofDark, 0, 0.1, 0.36);
    box(forklift, 0.34, 0.03, 0.42, C.white, 0, 0.14, 0.58);
    box(forklift, 0.34, 0.32, 0.34, C.crate, 0, 0.17, 0.6, 0.03);
    add(forklift, new THREE.SphereGeometry(0.11, 12, 10), mat(0xf2c9a4), 0, 0.68, -0.08);
    box(forklift, 0.24, 0.24, 0.2, C.coral, 0, 0.4, -0.08, 0.05);
    n.add(forklift);
    // Cajas de la calle: se apartan en la historia para dejar paso a los vehículos.
    g.add(yard);
    const crates: [number, number, number][] = [
      [-1.6, 0, 2.6], [-1, 0, 2.7], [-1.3, 0.52, 2.65], [1.5, 0, 2.7], [2.05, 0, 2.5], [2.05, 0.52, 2.5],
    ];
    crates.forEach(([x, y, z], i) => {
      const crate = box(yard, 0.5, 0.5, 0.5, C.crate, x, y, z, 0.03);
      crate.rotation.y = (i % 3) * 0.12;
      box(yard, 0.12, 0.01, 0.52, C.white, x, y + 0.5, z).rotation.y = crate.rotation.y;
    });
  }

  /* ---------- Vehículos ---------- */
  let truck = new THREE.Group();
  const vehicle = (body: number, cab: number, long = 1.5) => {
    const g = new THREE.Group();
    box(g, 0.72, 0.78, long, body, 0, 0.22, -0.2, 0.05);
    box(g, 0.68, 0.56, 0.5, cab, 0, 0.22, long / 2 + 0.08, 0.08);
    box(g, 0.56, 0.24, 0.06, C.roofDark, 0, 0.48, long / 2 + 0.33);
    box(g, 0.12, 0.08, 0.04, lampMat, -0.22, 0.3, long / 2 + 0.34);
    box(g, 0.12, 0.08, 0.04, lampMat, 0.22, 0.3, long / 2 + 0.34);
    for (const x of [-0.34, 0.34])
      for (const z of [-long / 2 + 0.1, long / 2]) {
        const wheel = add(g, new THREE.CylinderGeometry(0.17, 0.17, 0.12, 14), mat(0x0a1526), x, 0.17, z);
        wheel.rotation.z = Math.PI / 2;
      }
    return g;
  };

  /* ---------- Proveedores: muelle con camión ---------- */
  {
    const g = buildings[2];
    shell = 2;
    box(g, 2.8, 0.42, 2.2, C.wallBlue, -0.4, 0, -0.5, 0.05);
    box(g, 2.8, 0.14, 2.4, C.roof, -0.4, 1.75, -0.6, 0.05);
    for (const x of [-1.65, 0.85]) for (const z of [-1.5, 0.4]) box(g, 0.12, 1.35, 0.12, C.wall, x, 0.42, z);
    box(g, 2.4, 0.1, 0.05, glass[2], -0.4, 1.62, 0.6);
    for (let i = 0; i < 5; i++) box(g, 0.44, 0.44, 0.44, C.crate, -1.35 + (i % 3) * 0.52, 0.42 + Math.floor(i / 3) * 0.44, -0.7, 0.03);
    shell = null;
    const n = insides[2];
    for (const [color, x, z] of [[C.coral, -1.2, 0.05], [C.accent, 0.35, -0.1]]) {
      const loader = person(n, color, x, z, { cap: C.roofDark });
      loader.group.position.y = 0.42;
      staff.push(loader);
    }
    for (let i = 0; i < 4; i++) box(n, 0.44, 0.44, 0.44, C.crate, 0.35 - (i % 2) * 0.5, 0.42 + Math.floor(i / 2) * 0.44, -1.15, 0.03);
    truck = vehicle(C.white, C.coral, 2);
    truck.position.set(2.2, 0.02, 0.1);
    truck.scale.setScalar(1.12);
    g.add(truck);
  }

  /* ---------- Taller ---------- */
  const arm = new THREE.Group();
  const forearm = new THREE.Group();
  const smoke = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.3, 2), new THREE.MeshLambertMaterial({ color: C.ice, transparent: true, opacity: 0.55 }), 4);
  smoke.frustumCulled = false;
  {
    const g = buildings[3];
    shell = 3;
    box(g, 4, 1.7, 3, C.wall, 0, 0, -0.3, 0.05);
    for (let i = 0; i < 3; i++) {
      const tooth = new THREE.Shape();
      tooth.moveTo(0, 0);
      tooth.lineTo(1.33, 0);
      tooth.lineTo(1.33, 0.85);
      tooth.closePath();
      add(g, new THREE.ExtrudeGeometry(tooth, { depth: 3, bevelEnabled: false }), mat(C.roof), -2 + i * 1.33, 1.7, -1.8);
      box(g, 0.05, 0.55, 2.6, glass[3], -0.66 + i * 1.33, 1.82, -0.3);
    }
    box(g, 1.5, 1.2, 0.08, glass[3], -0.9, 0, 1.22);
    box(g, 0.9, 0.5, 0.08, glass[3], 1.1, 0.7, 1.22);
    add(g, new THREE.CylinderGeometry(0.24, 0.3, 3.4, 18), mat(C.wallBlue), -1.5, 1.7, -1.3);
    add(g, new THREE.CylinderGeometry(0.27, 0.27, 0.26, 18), mat(C.coral), -1.5, 3.2, -1.3);
    g.add(smoke);
    shell = null;
    // Interior: dos máquinas con engranajes y una cinta que lleva cajas
    const n = insides[3];
    box(n, 3.8, 0.05, 2.8, 0x9fb4ca, 0, 0.01, -0.3);
    box(n, 3.4, 0.3, 0.55, C.roofDark, 0, 0.05, 0.45, 0.05);
    for (let i = 0; i < 5; i++) box(belt, 0.32, 0.3, 0.32, C.crate, -1.6 + i * 0.8, 0.35, 0.45, 0.03);
    n.add(belt);
    for (const x of [-1.1, 0.75]) {
      box(n, 1, 0.75, 0.8, C.roof, x, 0.05, -1, 0.06);
      box(n, 0.4, 0.22, 0.04, screenMat, x + 0.22, 0.45, -0.59);
      const gear = new THREE.Group();
      add(gear, new THREE.CylinderGeometry(0.24, 0.24, 0.1, 20), mat(C.warm), 0, 0, 0);
      for (let i = 0; i < 8; i++) {
        const tooth = box(gear, 0.1, 0.1, 0.12, C.warm, Math.cos((i * Math.PI) / 4) * 0.27, -0.05, Math.sin((i * Math.PI) / 4) * 0.27);
        tooth.rotation.y = (-i * Math.PI) / 4;
      }
      gear.position.set(x - 0.1, 0.88, -1);
      n.add(gear);
      gears.push(gear);
    }
    staff.push(person(n, C.accent, -0.15, -0.35, { cap: C.warm }));
    // Brazo robot con una caja
    add(g, new THREE.CylinderGeometry(0.32, 0.4, 0.3, 20), mat(C.roofDark), 0.9, 0.15, 2.2);
    arm.position.set(0.9, 0.3, 2.2);
    box(arm, 0.2, 0.95, 0.2, C.coral, 0, 0, 0, 0.06);
    forearm.position.y = 0.95;
    box(forearm, 0.17, 0.17, 1, C.coral, 0, -0.08, 0.42, 0.06);
    box(forearm, 0.36, 0.36, 0.36, C.crate, 0, -0.52, 0.85, 0.03);
    box(forearm, 0.08, 0.2, 0.08, C.roofDark, 0, -0.2, 0.85);
    arm.add(forearm);
    g.add(arm);
  }

  /* ---------- Oficina ---------- */
  {
    const g = buildings[4];
    shell = 4;
    box(g, 3.2, 0.9, 3, C.wallBlue, 0, 0, 0, 0.06);
    box(g, 2.5, 3.3, 2.3, C.wall, -0.2, 0.9, -0.2, 0.08);
    box(g, 2.7, 0.18, 2.5, C.roof, -0.2, 4.2, -0.2, 0.06);
    for (let floor = 0; floor < 4; floor++)
      for (let i = 0; i < 3; i++) {
        const lit = (floor * 2 + i) % 4 !== 0;
        box(g, 0.52, 0.48, 0.06, lit ? glass[4] : mat(C.roofDark), -0.95 + i * 0.75, 1.2 + floor * 0.75, 0.96);
        box(g, 0.06, 0.48, 0.46, lit ? glass[4] : mat(C.roofDark), 1.06, 1.2 + floor * 0.75, -0.9 + i * 0.7);
      }
    box(g, 1, 0.7, 0.08, glass[4], 0, 0, 1.5);
    box(g, 1.4, 0.08, 0.6, C.roof, 0, 0.76, 1.7);
    box(g, 0.7, 0.3, 0.7, C.roofDark, -0.7, 4.38, -0.6, 0.05);
    add(g, new THREE.CylinderGeometry(0.025, 0.025, 0.8, 6), mat(C.white), 0.5, 4.75, -0.7);
    shell = null;
    // Interior: mesas con pantallas y una sala de reunión
    const n = insides[4];
    box(n, 3, 0.05, 2.8, 0xc9d6e4, 0, 0.01, 0);
    for (const [x, z] of [[-0.95, -0.75], [0.15, -0.75], [-0.95, 0.45]]) {
      box(n, 0.8, 0.05, 0.45, C.white, x, 0.34, z, 0.02);
      for (const dx of [-0.34, 0.34]) box(n, 0.05, 0.3, 0.38, C.roofDark, x + dx, 0.05, z);
      box(n, 0.36, 0.24, 0.04, screenMat, x, 0.44, z - 0.1);
      const worker = person(n, [C.coral, C.accent, C.warm][Math.round(x + z + 2) % 3], x, z + 0.42);
      worker.group.rotation.y = Math.PI;
      (z > 0 ? staff : office).push(worker);
    }
    add(n, new THREE.CylinderGeometry(0.36, 0.36, 0.05, 24), mat(C.roof), 0.95, 0.36, 0.7);
    add(n, new THREE.CylinderGeometry(0.05, 0.05, 0.32, 8), mat(C.roofDark), 0.95, 0.2, 0.7);
    add(n, new THREE.IcosahedronGeometry(0.2, 1), mat(C.tree), 1.25, 0.42, -1.1);
  }

  /* ---------- Núcleo: Odoo ---------- */
  const coreMat = new THREE.MeshLambertMaterial({ color: C.accent, emissive: C.accent, emissiveIntensity: 0.9 });
  add(world, new THREE.CylinderGeometry(1.75, 1.85, 0.22, 48), mat(C.roofDark), 0, 0.11, 0);
  add(world, new THREE.CylinderGeometry(1.35, 1.45, 0.2, 48), mat(C.roof), 0, 0.32, 0);
  const rings = [1.95, 1.6].map((radius, i) => {
    const ring = add(world, new THREE.TorusGeometry(radius, 0.035, 10, 72), coreMat, 0, 2.2, 0);
    ring.castShadow = false;
    ring.rotation.x = Math.PI / 2 + (i ? 0.5 : -0.35);
    return ring;
  });
  const cube = add(world, new RoundedBoxGeometry(1.5, 1.5, 1.5, 5, 0.26), mat(C.white), 0, 2.2, 0);
  cube.scale.setScalar(1.35);
  // La palabra «Odoo» en las cuatro caras.
  const faceTexture = new THREE.Texture(face);
  faceTexture.flipY = false;
  faceTexture.needsUpdate = true;
  faceTexture.colorSpace = THREE.SRGBColorSpace;
  faceTexture.anisotropy = 4;
  const faces = Array.from({ length: 4 }, (_, i) => {
    const turn = (i * Math.PI) / 2;
    return new THREE.PlaneGeometry(1.1, 1.1).rotateY(turn).translate(Math.sin(turn) * 0.755, 0, Math.cos(turn) * 0.755);
  });
  cube.add(new THREE.Mesh(mergeGeometries(faces), new THREE.MeshLambertMaterial({ map: faceTexture })));

  /* ---------- Conexiones con pulsos ---------- */
  const links = SPOTS.map((spot) => {
    const end = new THREE.Vector3(spot.x * 0.86, 1.5, spot.z * 0.86);
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 2.2, 0), new THREE.Vector3(spot.x * 0.45, 4.6, spot.z * 0.45), end);
    const material = new THREE.MeshBasicMaterial({ color: C.accent, transparent: true, opacity: 0.35, depthWrite: false });
    world.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.035, 8), material));
    return { curve, material };
  });
  const pulses = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 12, 10), new THREE.MeshBasicMaterial({ color: C.ice }), links.length * 3);
  pulses.frustumCulled = false;
  world.add(pulses);

  // Paquetes que viajan al pulsar un edificio.
  const parcels = Array.from({ length: 2 }, () => {
    const parcel = new THREE.Mesh(
      new RoundedBoxGeometry(0.62, 0.62, 0.62, 3, 0.08),
      new THREE.MeshLambertMaterial({ color: C.warm, emissive: C.warm, emissiveIntensity: 0.55 }),
    );
    parcel.castShadow = true;
    parcel.visible = false;
    world.add(parcel);
    return parcel;
  });

  const halo = new THREE.Mesh(
    new THREE.RingGeometry(2.75, 2.9, 64),
    new THREE.MeshBasicMaterial({ color: C.ice, transparent: true, opacity: 0.9, depthWrite: false }),
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.04;
  world.add(halo);

  /* ---------- Vida: furgonetas, personas y árboles ---------- */
  const lane = new THREE.CurvePath<THREE.Vector3>();
  {
    const points = ringShape(R + 0.27, 1.35, new THREE.Path()).getSpacedPoints(120).map((p) => new THREE.Vector3(p.x, 0.02, -p.y));
    lane.add(new THREE.CatmullRomCurve3(points.slice(0, -1), true));
  }
  const vans = [
    { mesh: vehicle(C.accent, C.white, 1.1), at: 0 },
    { mesh: vehicle(C.white, C.roof, 1.1), at: 0.36 },
    { mesh: vehicle(C.coral, C.white, 1.1), at: 0.7 },
  ];
  vans.forEach((van) => {
    van.mesh.scale.setScalar(0.72);
    world.add(van.mesh);
  });

  for (const [x, z] of [[-2.1, 4.15], [1.3, 4.15], [-2.1, -4.15], [4.15, 1.9], [-4.15, 1.9], [-4.15, -1.9], [-7.6, 7.2], [7.7, 7.2]]) {
    add(world, new THREE.CylinderGeometry(0.035, 0.05, 1.5, 8), mat(C.roofDark), x, 0.75, z);
    add(world, new THREE.SphereGeometry(0.13, 14, 12), lampMat, x, 1.55, z);
  }

  const drone = new THREE.Group();
  const rotors: THREE.Mesh[] = [];
  box(drone, 0.42, 0.14, 0.42, C.white, 0, 0, 0, 0.05);
  box(drone, 0.95, 0.04, 0.07, C.roofDark, 0, 0.05, 0).rotation.y = Math.PI / 4;
  box(drone, 0.95, 0.04, 0.07, C.roofDark, 0, 0.05, 0).rotation.y = -Math.PI / 4;
  box(drone, 0.3, 0.26, 0.3, C.crate, 0, -0.32, 0, 0.03);
  for (const [x, z] of [[0.34, 0.34], [-0.34, 0.34], [0.34, -0.34], [-0.34, -0.34]]) rotors.push(box(drone, 0.44, 0.015, 0.05, C.ice, x, 0.12, z));
  world.add(drone);

  const cloudMat = new THREE.MeshLambertMaterial({ color: C.white });
  // Pasan por detrás de la isla, sin tapar los edificios.
  const clouds = [0, 1].map((i) => {
    const cloud = new THREE.Group();
    for (const [x, y, z, k] of [[0, 0, 0, 0.62], [0.7, -0.08, 0.1, 0.46], [-0.68, -0.1, 0, 0.42], [0.2, 0.22, -0.15, 0.44]])
      add(cloud, new THREE.IcosahedronGeometry(k, 2), cloudMat, x, y, z).receiveShadow = false;
    cloud.userData.speed = 0.35 + i * 0.12;
    cloud.userData.start = i * 12;
    cloud.position.set(0, 4.6 + i * 0.8, -10.5 - i * 1.5);
    world.add(cloud);
    return cloud;
  });

  const people = [
    { from: [-6.8, 7.9], to: [-1.4, 7.9], c: C.coral, s: 0.09 },
    { from: [2.4, 7.6], to: [7.6, 7.6], c: C.accent, s: 0.075 },
    { from: [-2.6, -1.2], to: [-7.8, -1.2], c: C.warm, s: 0.08 },
    { from: [7.9, -0.9], to: [4.4, 0.3], c: C.white, s: 0.1 },
    { from: [-7.9, 0.6], to: [-4.3, 0.9], c: C.accent, s: 0.11 },
  ].map((p, i) => {
    const figure = person(world, p.c, 0, 0, i % 2 ? { cap: C.roof } : {});
    return { ...p, figure, mesh: figure.group, offset: i * 1.7 };
  });

  // Al pulsarlos dan un salto.
  const toys = [...vans.map((van) => van.mesh), ...people.map((p) => p.mesh), drone, cube];
  const hops = toys.map(() => 0);

  for (const [x, z, k] of [
    [-8, 7.8, 1], [-8.1, 2, 0.8], [8, 1.4, 1], [8.1, 7.9, 0.85], [-2.7, -8, 0.8], [-8, -7.9, 1], [8.1, -7.9, 0.9],
    [0.2, 6.3, 0.75], [0.9, 7.1, 0.95], [-4.4, 0.1, 0.7], [4.6, 1, 0.75],
  ]) {
    add(world, new THREE.CylinderGeometry(0.07 * k, 0.09 * k, 0.5 * k, 8), mat(C.trunk), x, 0.25 * k, z);
    add(world, new THREE.IcosahedronGeometry(0.52 * k, 1), mat(C.tree), x, 0.88 * k, z);
  }

  const historia = createHistoria({ world, box, person, vehicle, truck, office });

  /* ---------- Rendimiento: une las piezas fijas de cada grupo ---------- */
  // El color va en los vértices: así todas las piezas de un grupo se dibujan de una vez.
  const shared = [null, ...SPOTS.keys()].map((index) => new THREE.MeshLambertMaterial({ vertexColors: true, ...(index === null ? {} : cuttable(index)) }));
  const pale = new THREE.Color();
  const groups: THREE.Object3D[] = [];
  world.traverse((object) => {
    if (object instanceof THREE.Group) groups.push(object);
    const paint = object instanceof THREE.Mesh ? paints.get(object.material) : undefined;
    if (!(object instanceof THREE.Mesh) || !paint) return;
    const geometry: THREE.BufferGeometry = object.geometry;
    const count = geometry.attributes.position.count;
    // Un punto de blanco: el brillo suave que tenía el material anterior, mucho más caro.
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) pale.copy(paint.color).addScalar(0.02).toArray(colors, i * 3);
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geometry.deleteAttribute("uv");
    object.material = shared[paint.shell === null ? 0 : paint.shell + 1];
  });
  paints.forEach((_, material) => material.dispose());
  const moving = new Set<THREE.Object3D>([cube, ...limbs, ...historia.moving, ...parcels, halo, ...rings, ...rotors, smoke, pulses]);
  for (const group of groups) {
    const batches = new Map<string, THREE.Mesh[]>();
    for (const child of group.children) {
      if (!(child instanceof THREE.Mesh) || moving.has(child) || child.children.length > 0 || Array.isArray(child.material)) continue;
      const key = `${child.material.uuid}-${child.castShadow}`;
      batches.set(key, [...(batches.get(key) ?? []), child]);
    }
    for (const meshes of batches.values()) {
      if (meshes.length < 2) continue;
      const parts = meshes.map((mesh) => {
        mesh.updateMatrix();
        const part: THREE.BufferGeometry = mesh.geometry;
        if (!part.index) part.setIndex([...Array(part.attributes.position.count).keys()]);
        part.clearGroups();
        return part.applyMatrix4(mesh.matrix);
      });
      const merged = new THREE.Mesh(mergeGeometries(parts), meshes[0].material);
      merged.castShadow = meshes[0].castShadow;
      merged.receiveShadow = meshes[0].receiveShadow;
      merged.matrixAutoUpdate = false;
      meshes.forEach((mesh) => group.remove(mesh));
      parts.forEach((part) => part.dispose());
      group.add(merged);
    }
  }
  // Volumen de cada edificio y juguete: con él se sabe qué hay bajo el cursor sin mirar cada triángulo.
  world.updateMatrixWorld(true);
  const volume = (object: THREE.Object3D, extra: number) => {
    const inverse = object.matrixWorld.clone().invert();
    const total = new THREE.Box3();
    object.traverseVisible((part) => {
      if (!(part instanceof THREE.Mesh) || part instanceof THREE.InstancedMesh) return;
      part.geometry.computeBoundingBox();
      total.union(part.geometry.boundingBox!.clone().applyMatrix4(part.matrixWorld).applyMatrix4(inverse));
    });
    return total.expandByScalar(extra);
  };
  const buildingBoxes = buildings.map((building) => volume(building, 0));
  const toyBoxes = toys.map((toy) => volume(toy, 0.12));
  // Con todo a la vista se preparan los materiales; después, lo que no se ve sale de la escena.
  renderer.compile(scene, camera);
  /** Añade o quita una pieza: fuera de la escena no cuesta nada. */
  const attach = (parent: THREE.Object3D, child: THREE.Object3D, on: boolean) => {
    if (on === (child.parent === parent)) return;
    if (on) parent.add(child);
    else parent.remove(child);
  };

  /* ---------- Tamaño y encuadre ---------- */
  let { width, height } = first;
  const resize = () => {
    renderer.setSize(width, height, false);
    // La isla girada necesita unas 27 unidades de ancho y 20 de alto.
    const unit = Math.max(26.5 / width, 20.5 / height);
    camera.left = (-width * unit) / 2;
    camera.right = (width * unit) / 2;
    // En escritorio la isla sube un poco para dejar sitio a la ficha de abajo.
    const shift = width > 520 ? 2.2 : 0;
    camera.top = (height * unit) / 2 - shift;
    camera.bottom = (-height * unit) / 2 - shift;
    camera.updateProjectionMatrix();
    if (still) render(0, 0);
  };

  /* ---------- Interacción ---------- */
  let selected = 0;
  let hovered = -1;
  let spin = 0;
  let velocity = 0;
  let parallax = 0;
  let parallaxTarget = 0;
  let drag: { x: number; startX: number; startY: number; moved: boolean } | null = null;
  let focused: number | null = null;
  let zoom = 0;
  let align = false;
  const open = SPOTS.map(() => 0);
  let trip: { from: number; to: number[]; at: number; stage: number } | null = null;
  // Escena en marcha de «Seguir un pedido» y segundos que lleva.
  let story: { scene: number; t: number; over: boolean } | null = null;
  let close = 0.95;
  let calm = 0;
  let corePop = 0;
  const pop = SPOTS.map(() => 0);
  const look = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();
  const lift = SPOTS.map(() => 0);
  // Última posición del ratón sin mirar todavía: se comprueba una vez por fotograma.
  let pointing: { x: number; y: number } | null = null;
  const ray = new THREE.Raycaster();
  const local = new THREE.Ray();
  const inverse = new THREE.Matrix4();
  const touch = new THREE.Vector3();
  const mouse = new THREE.Vector2();

  /** Primer objeto de la lista bajo ese punto del lienzo, o -1. */
  const hit = (x: number, y: number, objects: THREE.Object3D[], boxes: THREE.Box3[]) => {
    mouse.set((x / width) * 2 - 1, 1 - (y / height) * 2);
    ray.setFromCamera(mouse, camera);
    let best = -1;
    let nearest = Infinity;
    objects.forEach((object, i) => {
      if (!object.visible) return;
      local.copy(ray.ray).applyMatrix4(inverse.copy(object.matrixWorld).invert());
      if (!local.intersectBox(boxes[i], touch)) return;
      const distance = touch.applyMatrix4(object.matrixWorld).distanceToSquared(ray.ray.origin);
      if (distance < nearest) [best, nearest] = [i, distance];
    });
    return best;
  };
  let pointed = false;
  const hover = (index: number) => {
    hovered = index;
    if (pointed === index >= 0) return;
    pointed = index >= 0;
    emit({ type: "cursor", pointer: pointed });
  };
  const pointer = (kind: "down" | "move" | "up" | "cancel" | "leave", x: number, y: number) => {
    if (kind === "down") {
      drag = { x, startX: x, startY: y, moved: false };
      velocity = 0;
    } else if (kind === "move" && drag) {
      const dx = x - drag.x;
      drag.x = x;
      // Un pequeño temblor de la mano sigue siendo un clic, no un arrastre.
      if (!drag.moved && Math.hypot(x - drag.startX, y - drag.startY) < 12) return;
      drag.moved = true;
      align = false;
      velocity = dx * 0.006;
      spin += velocity;
      if (still) render(0, 0);
    } else if (kind === "move") {
      parallaxTarget = (x / width - 0.5) * 0.22;
      pointing = { x, y };
      if (still) hover(hit(x, y, buildings, buildingBoxes));
    } else if (kind === "leave") {
      pointing = null;
      hover(-1);
      parallaxTarget = 0;
    } else {
      if (drag && !drag.moved && kind === "up") {
        const toy = hit(x, y, toys, toyBoxes);
        const index = hit(x, y, buildings, buildingBoxes);
        if (toy >= 0) hops[toy] = 1;
        else if (index >= 0) emit({ type: "pick", index });
        else if (focused !== null && !story) emit({ type: "pick", index: null });
      }
      drag = null;
    }
  };

  /* ---------- Fotograma ---------- */
  // Precisión con la que se mueven las etiquetas: con pasos de medio píxel la página trabaja menos.
  const grain = light ? 2 : 10;
  const v = new THREE.Vector3();
  const ahead = new THREE.Vector3();
  const curvePoint = new THREE.Vector3();
  const upright = new THREE.Quaternion();
  const size3 = new THREE.Vector3();
  const matrix = new THREE.Matrix4();

  function render(time: number, dt: number) {
    if (pointing && !drag) {
      hover(hit(pointing.x, pointing.y, buildings, buildingBoxes));
      pointing = null;
    }
    let told: [number, number, number] | undefined;
    const ease = still ? 1 : 1 - Math.exp(-dt * 6);
    zoom += ((focused === null ? 0 : 1) - zoom) * (still ? 1 : 1 - Math.exp(-dt * 4.5));
    if (align && !drag) {
      // Gira por el camino corto hasta enseñar las fachadas.
      const turn = Math.PI * 2;
      spin += (Math.round(spin / turn) * turn - spin) * ease * 0.6;
    }
    if (!drag) {
      spin += velocity;
      velocity *= Math.exp(-dt * 4);
    }
    parallax += (parallaxTarget - parallax) * ease * 0.6;
    // La maqueta sube al cargar y luego se balancea muy despacio.
    const intro = still ? 1 : 1 - Math.pow(1 - Math.min(time / 1.6, 1), 4);
    world.rotation.y = spin + parallax + Math.sin(time * 0.18) * 0.1 * (1 - calm) - (1 - intro) * 1.3;
    world.scale.setScalar(0.7 + intro * 0.3);

    // Recorrido del paquete: edificio → Odoo → áreas afectadas.
    calm += ((story ? 1 : 0) - calm) * ease;
    if (story) {
      const { length, beats } = SCENES[story.scene];
      // Espera a que la cámara haya llegado antes de empezar.
      story.t = still ? length - 0.6 : Math.min(story.t + (zoom > 0.7 ? dt : 0), length);
      historia.play(story.scene, story.t, time);
      if (historia.stage.core >= 0) corePop = Math.max(0, 1 - historia.stage.core * 1.6);
      const { t } = story;
      // El final se avisa una sola vez.
      if (!story.over) told = [story.scene, beats.filter((beat) => beat <= t).length, still ? 1 : t / length];
      story.over = t >= length || still;
    }
    const acting = story !== null;
    attach(world, historia.cast, acting);
    staff.forEach((figure, i) => {
      figure.group.visible = !acting;
      pose(figure, time + i, { type: true });
    });
    if (!acting) office.forEach((figure, i) => pose(figure, time + i * 0.7, { type: true }));
    forklift.visible = !acting;
    yard.visible = !acting;
    halo.visible = !acting;

    if (trip) {
      const { from, to } = trip;
      const age = time - trip.at - 0.25;
      const k = Math.min(Math.max(age, 0) % LEG / LEG, 1);
      const eased = k * k * (3 - 2 * k);
      if (age >= LEG && trip.stage === 0) {
        trip.stage = 1;
        corePop = 1;
      }
      if (age >= LEG * 2) {
        to.forEach((i) => (pop[i] = 1));
        parcels.forEach((parcel) => (parcel.visible = false));
        trip = null;
      } else {
        const targets = trip.stage === 0 ? [from] : to;
        parcels.forEach((parcel, n) => {
          parcel.visible = age >= 0 && n < targets.length;
          if (!parcel.visible) return;
          links[targets[n]].curve.getPoint(trip?.stage === 0 ? 1 - eased : eased, parcel.position);
          parcel.rotation.set(time * 2.4, time * 3, 0);
          parcel.scale.setScalar(0.55 + Math.sin(k * Math.PI) * 0.6);
        });
      }
    }
    corePop = Math.max(0, corePop - dt * 1.6);
    cube.scale.setScalar(1.35 * (1 + Math.sin(corePop * Math.PI) * 0.3));

    buildings.forEach((group, i) => {
      pop[i] = Math.max(0, pop[i] - dt * 1.5);
      const bounce = Math.sin((1 - pop[i]) * Math.PI * 4) * pop[i] * pop[i] * 0.2;
      group.scale.set(1 - bounce * 0.5, 1 + bounce, 1 - bounce * 0.5);
      const target = acting ? 0 : i === selected ? 1 : i === hovered ? 0.3 : 0;
      lift[i] += (target - lift[i]) * ease;
      group.position.y = lift[i] * 0.45;
      glass[i].emissiveIntensity = 0.3 + lift[i] * 1.2 + pop[i] * 1.5;
      // Se abre un momento después de acercarse la cámara, cuando ya ha rebotado.
      const wide = (acting ? historia.stage.open.includes(i) : i === focused) && (still || zoom > 0.55) ? 1 : 0;
      open[i] += (wide - open[i]) * (still ? 1 : 1 - Math.exp(-dt * (wide ? 3.2 : 7)));
      cuts[i].constant = group.position.y + (SPOTS[i].h + 1.2) * (1 - open[i]) + (CUT[i] + ((i === 2 ? 0.6 : 0.13) - CUT[i]) * calm) * open[i];
      attach(group, insides[i], open[i] > 0.03);
      // En la historia se enciende el camino que sigue el aviso.
      links[i].material.opacity = acting && historia.stage.route === i ? 1 : (0.28 + lift[i] * 0.72) * (1 - calm * 0.75);
      for (let n = 0; n < 3; n++) {
        const offset = n / 3 + i * 0.13;
        const k = (time * (0.16 + (i === selected ? 0.22 : 0)) + offset) % 1;
        // Los datos van en los dos sentidos: un pulso de cada tres vuelve al núcleo.
        links[i].curve.getPoint(offset % 1 > 0.6 ? 1 - k : k, curvePoint);
        size3.setScalar(Math.max(0.0001, (0.75 + lift[i] * 0.7) * Math.min(k * 8, (1 - k) * 8, 1) * (1 - calm)));
        pulses.setMatrixAt(i * 3 + n, matrix.compose(curvePoint, upright, size3));
      }
    });
    pulses.instanceMatrix.needsUpdate = true;
    pulses.visible = calm < 0.99;
    halo.position.x += (SPOTS[selected].x - halo.position.x) * ease;
    halo.position.z += (SPOTS[selected].z - halo.position.z) * ease;

    cube.rotation.y = time * 0.45 + Math.PI / 4;
    cube.position.y = 2.2 + Math.sin(time * 1.3) * 0.1 + Math.sin(hops[hops.length - 1] * Math.PI) * 0.9;
    rings[0].rotation.z = time * 0.6;
    rings[1].rotation.y = time * 0.8;
    arm.rotation.y = Math.sin(time * 0.9) * 1.1;
    forearm.rotation.x = Math.sin(time * 1.8) * 0.18;
    smoke.visible = open[3] < 0.2;
    for (let i = 0; i < smoke.count; i++) {
      const k = (time * 0.22 + i / 4) % 1;
      curvePoint.set(-1.5 + k * 0.7, 3.5 + k * 1.9, -1.3);
      smoke.setMatrixAt(i, matrix.compose(curvePoint, upright, size3.setScalar(Math.sin(k * Math.PI) * 1.1 + 0.01)));
    }
    smoke.instanceMatrix.needsUpdate = true;
    belt.position.x = (time * 0.35) % 0.8;
    gears.forEach((gear, i) => (gear.rotation.y = time * (i ? -1.4 : 1.4)));
    const shuttle = Math.sin(time * 0.8);
    forklift.position.set(0.65, 0.05, shuttle * 0.9);
    forklift.rotation.y = Math.cos(time * 0.8) >= 0 ? 0 : Math.PI;
    rotors.forEach((rotor, i) => (rotor.rotation.y = time * 38 + i));
    clouds.forEach((cloud) => {
      const x = ((time * cloud.userData.speed + cloud.userData.start) % 24) - 12;
      cloud.position.x = x;
      cloud.visible = zoom < 0.98;
      // Aparecen y se deshacen en los bordes de la isla; de cerca estorban.
      cloud.scale.setScalar(Math.max(0.001, Math.min(1, (12 - Math.abs(x)) / 3) * (1 - zoom)));
    });
    hops.forEach((hop, i) => (hops[i] = Math.max(0, hop - dt * 1.5)));
    vans.forEach((van) => {
      // La calle queda libre para la furgoneta de la historia.
      van.mesh.visible = !acting;
      const k = (van.at + time * 0.035) % 1;
      lane.getPointAt(k, v);
      lane.getPointAt((k + 0.012) % 1, ahead);
      van.mesh.position.copy(v);
      van.mesh.rotation.y = Math.atan2(ahead.x - v.x, ahead.z - v.z);
      const hop = hops[vans.indexOf(van)];
      van.mesh.position.y += Math.sin(hop * Math.PI) * 0.9;
      van.mesh.rotation.x = Math.sin(hop * Math.PI * 2) * 0.35;
    });
    // El dron reparte entre el almacén y la tienda.
    const fly = (1 - Math.cos(time * 0.32)) / 2;
    const droneHop = hops[hops.length - 2];
    drone.position.set(6.6 + Math.sin(fly * Math.PI) * 1.2, 4.3 + Math.sin(time * 2) * 0.12 + Math.sin(droneHop * Math.PI) * 1.2, -4.4 + fly * 8.6);
    drone.rotation.set(Math.sin(time * 0.32) * 0.2, droneHop * Math.PI * 2, 0);
    drone.visible = zoom < 0.98;
    drone.scale.setScalar(Math.max(0.001, 1 - zoom));
    people.forEach((p, i) => {
      const hop = hops[vans.length + i];
      const swing = Math.sin(time * p.s * 4 + p.offset);
      const k = (swing + 1) / 2;
      p.mesh.visible = !acting;
      const way = Math.sign(Math.cos(time * p.s * 4 + p.offset)) || 1;
      p.mesh.rotation.y = Math.atan2((p.to[0] - p.from[0]) * way, (p.to[1] - p.from[1]) * way);
      pose(p.figure, time * 0.7 + p.offset, { walk: true });
      p.mesh.position.set(p.from[0] + (p.to[0] - p.from[0]) * k, Math.sin(hop * Math.PI) * 1.1, p.from[1] + (p.to[1] - p.from[1]) * k);
    });

    if (focused !== null) {
      if (story) v.set(historia.stage.x, historia.stage.y, historia.stage.z);
      else v.set(SPOTS[focused].x * 0.86, 0.9, SPOTS[focused].z * 0.86);
      // De un edificio a otro la cámara se desliza; desde la vista general apunta directamente.
      if (zoom < 0.05 || still) lookTarget.copy(v);
      else lookTarget.lerp(v, 1 - Math.exp(-dt * (story ? 5 : 3)));
    }
    look.copy(lookTarget).applyAxisAngle(THREE.Object3D.DEFAULT_UP, world.rotation.y).multiplyScalar(zoom);
    camera.position.copy(HOME).add(look);
    // En el móvil el pedido se ve más de cerca, salvo cuando va de un edificio a otro.
    const nearer = width < 560 ? 1.05 * (1 - historia.stage.wide) : 0;
    close += ((story ? 1.75 - historia.stage.wide * 0.6 + nearer : 0.95) - close) * (still ? 1 : 1 - Math.exp(-dt * 3));
    camera.zoom = 1 + zoom * close;
    camera.updateProjectionMatrix();

    if (still) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);

    const labels = SPOTS.map((spot, i): [number, number, number] => {
      v.set(spot.x, spot.h + lift[i] * 0.45 - open[i] * (spot.h - 1.7), spot.z);
      world.localToWorld(v).project(camera);
      // Con la cámara cerca solo queda la etiqueta del edificio elegido.
      const shown = Math.max(0, intro * 2 - 1) * (i === selected ? 1 : Math.max(0, 1 - zoom * 3)) * (acting ? 0 : 1);
      return [Math.round(((v.x + 1) / 2) * width * grain) / grain, Math.round(((1 - v.y) / 2) * height * grain) / grain, Math.round(shown * 100) / 100];
    });
    emit({ type: "frame", labels, story: told });
  }

  /* ---------- Bucle: solo mientras se ve ---------- */
  let frame = 0;
  let last = 0;
  let clock = 0;
  let count = 0;
  // Si el equipo va justo se recorta por pasos: primero las sombras, luego la nitidez y, en último
  // caso, la mitad de fotogramas, que se ve más suave que un ritmo irregular.
  const LEVELS = [
    { shadows: 2, ratio: 1.75, skip: 1 },
    { shadows: 4, ratio: 1.5, skip: 1 },
    { shadows: 6, ratio: 1.25, skip: 1 },
    { shadows: 8, ratio: 1, skip: 1 },
    { shadows: 6, ratio: 1, skip: 2 },
  ];
  let level = light ? 1 : 0;
  let slow = 0;
  let settling = 0;
  const applyLevel = () => {
    const ratio = Math.min(sharpest, LEVELS[level].ratio);
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
  };
  applyLevel();
  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    const { shadows, skip } = LEVELS[level];
    count += 1;
    if (count % skip) return;
    const elapsed = now - last;
    last = now;
    // Los primeros fotogramas tras aparecer o cambiar de nivel no cuentan.
    if (settling > 0) settling -= 1;
    else if (skip === 1 && elapsed < 250) slow = Math.max(0, slow + (elapsed > 21 ? 1 : -0.5));
    if (slow > 24 && level < LEVELS.length - 1) {
      level += 1;
      slow = 0;
      settling = 20;
      applyLevel();
    }
    const dt = Math.min(elapsed / 1000, 0.07);
    clock += dt;
    if ((count / skip) % shadows < 1) renderer.shadowMap.needsUpdate = true;
    render(clock, dt);
  };
  const visible = (on: boolean) => {
    cancelAnimationFrame(frame);
    if (still || !on) return;
    last = performance.now();
    settling = 30;
    renderer.shadowMap.needsUpdate = true;
    frame = requestAnimationFrame(loop);
  };

  const focus = (index: number | null) => {
    if (story) {
      story = null;
      historia.stop();
    }
    focused = index;
    if (index !== null) {
      selected = index;
      align = true;
      velocity = 0;
      pop[index] = 1;
      trip = still ? null : { from: index, to: ROUTES[index], at: clock, stage: 0 };
    }
    if (still) {
      pop.fill(0);
      render(0, 0);
    }
  };
  const tell = (scene: number) => {
    trip = null;
    parcels.forEach((parcel) => (parcel.visible = false));
    story = { scene, t: 0, over: false };
    focused = selected = SCENES[scene].place;
    align = true;
    velocity = 0;
    if (still) {
      // Dos pasadas: la cámara apunta con lo que la escena acaba de colocar.
      render(0, 0);
      story.over = false;
      render(0, 0);
    }
  };
  const dispose = () => {
    cancelAnimationFrame(frame);
    insides.forEach((inside, i) => attach(buildings[i], inside, true));
    attach(world, historia.cast, true);
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      (Array.isArray(object.material) ? object.material : [object.material]).forEach((m: THREE.Material) => m.dispose());
    });
    historia.dispose();
    faceTexture.dispose();
    renderer.dispose();
  };

  resize();

  return (orden: Orden) => {
    if (orden.type === "resize") {
      ({ width, height } = orden);
      resize();
    } else if (orden.type === "visible") visible(orden.on);
    else if (orden.type === "pointer") pointer(orden.kind, orden.x, orden.y);
    else if (orden.type === "select") {
      selected = orden.index;
      if (still) render(0, 0);
    } else if (orden.type === "focus") focus(orden.index);
    else if (orden.type === "story") tell(orden.scene);
    else if (orden.type === "dispose") dispose();
  };
}
