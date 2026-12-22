import * as THREE from "three";

/**
 * «Seguir un pedido»: cinco escenas que representan los muñecos de la maqueta. Cada escena es una
 * función del tiempo (no guarda estado), así que se puede saltar, repetir o congelar en su final.
 *
 * 0. Tienda: Marta entra, pide unas zapatillas y el dependiente lo registra.
 * 1. Almacén: el mozo recibe el aviso, coge la caja y la mete en la furgoneta.
 * 2. Entrega: la furgoneta llega hasta Marta.
 * 3. Oficina: la factura se crea y se cobra sola.
 * 4. Proveedores: se cargan cajas nuevas y el almacén vuelve a llenarse.
 */

export type Figure = { group: THREE.Group; legs: THREE.Mesh[]; arms: THREE.Mesh[] };

/** Duración de cada escena y momento en que empieza cada una de sus tres frases, en segundos. */
export const SCENES = [
  { place: 0, length: 10, beats: [0.2, 3.9, 6.1] },
  { place: 1, length: 11.7, beats: [0.3, 3.9, 6.1] },
  { place: 0, length: 10.5, beats: [0.2, 4.4, 6.6] },
  { place: 4, length: 10.2, beats: [0.3, 4.9, 7.3] },
  { place: 2, length: 14.7, beats: [0.3, 3.6, 8.3] },
];

/** Escenas que empiezan en Odoo: segundos que la cámara se queda en él antes de ir al área. */
const RELAY = [0, 1.7, 0, 1.7, 1.7];

type Kit = {
  world: THREE.Group;
  box: (parent: THREE.Object3D, w: number, h: number, d: number, material: number | THREE.Material, x?: number, y?: number, z?: number, round?: number) => THREE.Mesh;
  person: (parent: THREE.Object3D, color: number, x?: number, z?: number, look?: { cap?: number; hair?: number }) => Figure;
  vehicle: (body: number, cab: number, long?: number) => THREE.Group;
  truck: THREE.Group;
  /** Compañeros de la oficina que también lo celebran. */
  office: Figure[];
};

type Point = [number, number];
const clamp = (n: number) => Math.min(Math.max(n, 0), 1);
/** Avance de 0 a 1 entre dos momentos. */
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const smooth = (k: number) => k * k * (3 - 2 * k);
/** Entra con un pequeño rebote en `from` y se va en `to`. */
const popIn = (t: number, from: number, to = Infinity) => {
  if (t < from || t > to) return 0;
  const k = clamp((t - from) / 0.35);
  return (1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2)) * clamp((to - t) / 0.18);
};
const jump = (t: number, from: number, times = 1, height = 0.35) =>
  t < from || t > from + times * 0.5 ? 0 : Math.abs(Math.sin(((t - from) / 0.5) * Math.PI)) * height;

/** Coloca los brazos y las piernas. `carry` y `up` van de 0 a 1. */
export function pose(figure: Figure, time: number, { walk = false, carry = 0, up = 0, type = false } = {}) {
  const stride = walk ? Math.sin(time * 13) : 0;
  figure.legs.forEach((leg, i) => (leg.rotation.x = stride * (i ? -0.85 : 0.85)));
  figure.arms.forEach((arm, i) => {
    const swing = stride * (i ? 0.7 : -0.7);
    const tap = type ? -1.15 + Math.sin(time * 16 + i * Math.PI) * 0.22 : 0;
    arm.rotation.x = up ? -2.9 * up : carry ? -1.45 * carry : type ? tap : swing;
    arm.rotation.z = (i ? 1 : -1) * (up ? 0.35 * up : 0.12);
  });
}

function sprite(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = typeof OffscreenCanvas === "undefined" ? document.createElement("canvas") : new OffscreenCanvas(width, height);
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext("2d") as CanvasRenderingContext2D | null;
  if (c) draw(c);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  // Siempre por delante: son los globos y papeles que explican la escena.
  const object = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, depthWrite: false, toneMapped: false }));
  object.renderOrder = 10;
  object.visible = false;
  return object;
}

const shoe = (c: CanvasRenderingContext2D) => {
  c.fillStyle = "#f0785a";
  c.fill(new Path2D("M12 66V34q10 10 22 3l12-11q10 18 28 23 16 4 16 17z"));
  c.fillStyle = "#12305a";
  c.fill(new Path2D("M12 66h78v7q0 6-6 6H18q-6 0-6-6z"));
  c.strokeStyle = "#ffffff";
  c.lineWidth = 4;
  c.lineCap = "round";
  c.stroke(new Path2D("M44 41l8-6M52 49l8-7M61 55l6-7"));
};
const heart = (c: CanvasRenderingContext2D) => {
  c.fillStyle = "#e8553a";
  c.fill(new Path2D("M50 84C18 62 12 46 12 35c0-12 9-20 19-20 8 0 15 4 19 12 4-8 11-12 19-12 10 0 19 8 19 20 0 11-6 27-38 49z"));
};
const check = (c: CanvasRenderingContext2D) => {
  c.fillStyle = "#1b7a4b";
  c.beginPath();
  c.arc(50, 50, 40, 0, 7);
  c.fill();
  c.strokeStyle = "#ffffff";
  c.lineWidth = 10;
  c.lineCap = c.lineJoin = "round";
  c.stroke(new Path2D("M31 51l14 14 25-28"));
};
const alert = (c: CanvasRenderingContext2D) => {
  c.fillStyle = "#e08a1a";
  c.fill(new Path2D("M50 10q5 0 8 5l34 60q5 11-8 12H16Q3 86 8 75l34-60q3-5 8-5z"));
  c.fillStyle = "#ffffff";
  c.fill(new Path2D("M45 34h10l-2 27h-6zM45 67h10v10H45z"));
};
const bubble = (draw: (c: CanvasRenderingContext2D) => void) => {
  const object = sprite(256, 288, (c) => {
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.roundRect(8, 8, 240, 224, 56);
    c.fill();
    c.fill(new Path2D("M98 226h60l-30 52z"));
    c.translate(38, 30);
    c.scale(1.8, 1.8);
    draw(c);
  });
  object.center.set(0.5, 0);
  return object;
};
const paper = (c: CanvasRenderingContext2D) => {
  c.fillStyle = "#ffffff";
  c.beginPath();
  c.roundRect(4, 4, 248, 312, 18);
  c.fill();
};

export function createHistoria({ world, box, person, vehicle, truck, office }: Kit) {
  const cast = new THREE.Group();
  cast.visible = false;
  world.add(cast);

  /* ---------- Reparto ---------- */
  const marta = person(cast, 0xf0785a, 0, 0, { hair: 0x4a2c1d });
  const clerk = person(cast, 0x5aa9e6, 0, 0, { hair: 0x22324a });
  const worker = person(cast, 0xffc168, 0, 0, { cap: 0xf0785a });
  const accountant = person(cast, 0x3f9c86, 0, 0, { hair: 0x2b1c14 });
  const loaders = [person(cast, 0xf0785a, 0, 0, { cap: 0x1b4a7a }), person(cast, 0x5aa9e6, 0, 0, { cap: 0x1b4a7a })];
  const actors = [marta, clerk, worker, accountant, ...loaders];
  const van = vehicle(0x5aa9e6, 0xffffff, 1.1);
  van.scale.setScalar(0.95);
  cast.add(van);

  /* ---------- Atrezo ---------- */
  // La caja de Marta: más viva que las demás para no perderla de vista.
  const parcelMat = new THREE.MeshLambertMaterial({ color: 0xff8a3c, emissive: 0xff6a1a, emissiveIntensity: 0.45 });
  const crate = (material: number | THREE.Material) => {
    const g = new THREE.Group();
    box(g, 0.38, 0.34, 0.38, material, 0, 0, 0, 0.03);
    box(g, 0.09, 0.012, 0.385, 0xffffff, 0, 0.338, 0);
    box(g, 0.09, 0.345, 0.012, 0xffffff, 0, 0, 0.19);
    cast.add(g);
    return g;
  };
  const parcel = crate(parcelMat);
  const supplies = [0, 1, 2].map(() => crate(0xe0a352));
  const coin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.07, 28),
    new THREE.MeshLambertMaterial({ color: 0xffc94d, emissive: 0xffa51f, emissiveIntensity: 0.5 }),
  );
  cast.add(coin);
  const confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.11, 0.075), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 44);
  confetti.frustumCulled = false;
  const tint = new THREE.Color();
  for (let i = 0; i < confetti.count; i++) confetti.setColorAt(i, tint.set([0xf0785a, 0xffc168, 0x5aa9e6, 0xffffff][i % 4]));
  cast.add(confetti);

  const says = { shoe: bubble(shoe), heart: bubble(heart), check: bubble(check), alert: bubble(alert) };
  // El pedido: un papel con las zapatillas que viaja hasta Odoo y de ahí a cada área.
  const ticket = sprite(256, 320, (c) => {
    paper(c);
    c.fillStyle = "#5aa9e6";
    c.fillRect(4, 26, 248, 22);
    c.save();
    c.translate(48, 60);
    c.scale(1.6, 1.6);
    shoe(c);
    c.restore();
    c.fillStyle = "#b9c8da";
    [226, 254, 282].forEach((y, i) => c.fillRect(34, y, i === 2 ? 110 : 188, 12));
  });
  const invoice = sprite(256, 320, (c) => {
    paper(c);
    c.fillStyle = "#12305a";
    c.beginPath();
    c.roundRect(28, 30, 96, 20, 6);
    c.fill();
    c.fillStyle = "#b9c8da";
    [80, 108, 136].forEach((y) => {
      c.fillRect(28, y, 128, 10);
      c.fillRect(192, y, 36, 10);
    });
    c.fillRect(28, 170, 200, 4);
    c.fillStyle = "#12305a";
    c.font = "700 64px sans-serif";
    c.textAlign = "right";
    c.fillText("65 €", 230, 240);
  });
  const stamp = sprite(200, 200, (c) => {
    c.scale(2, 2);
    check(c);
  });
  stamp.renderOrder = 11;
  const sprites = [...Object.values(says), ticket, invoice, stamp];
  cast.add(...sprites);

  /* ---------- Dirección ---------- */
  const show = (figure: Figure, x: number, z: number, heading: number, y = 0.05) => {
    figure.group.visible = true;
    figure.group.position.set(x, y, z);
    figure.group.rotation.y = heading;
  };
  /** Recorre los puntos entre dos momentos. Devuelve si está andando. */
  const walk = (figure: Figure, t: number, from: number, to: number, points: Point[], y = 0.05) => {
    const k = span(t, from, to);
    const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
    let left = lengths.reduce((a, b) => a + b, 0) * k;
    let i = 0;
    while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++];
    const [a, b] = [points[i], points[i + 1]];
    const part = clamp(left / lengths[i]);
    show(figure, a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part, Math.atan2(b[0] - a[0], b[1] - a[1]), y);
    return k > 0 && k < 1;
  };
  const say = (what: THREE.Sprite, figure: Figure, t: number, from: number, to: number) => {
    const k = popIn(t, from, to);
    what.visible = k > 0.01;
    what.position.copy(figure.group.position).y += 1.08;
    what.scale.set(0.95 * k, 1.07 * k, 1);
  };
  const A = new THREE.Vector3();
  const B = new THREE.Vector3();
  /** Vuelo en arco entre dos puntos. */
  const toss = (object: THREE.Object3D, k: number, from: THREE.Vector3Like, to: THREE.Vector3Like, arch: number) => {
    object.visible = true;
    object.position.lerpVectors(A.copy(from), B.copy(to), k);
    object.position.y += Math.sin(k * Math.PI) * arch;
  };
  const CORE = { x: 0, y: 2.4, z: 0 };
  // Encima del cubo: donde se ve el aviso antes de salir hacia su área.
  const ABOVE = { x: 0, y: 4.1, z: 0 };
  const flyTicket = (t: number, from: number, to: number, a: THREE.Vector3Like, b: THREE.Vector3Like) => {
    if (t < from || t > to) return;
    const k = span(t, from, to);
    toss(ticket, smooth(k), a, b, 1.1);
    const size = Math.min(1, k * 6, (1 - k) * 6 + 0.25);
    ticket.scale.set(0.88 * size, 1.1 * size, 1);
  };
  /** Punto entre las manos de quien lleva una caja. */
  const hands = (figure: Figure) => {
    const { position: p, rotation: r } = figure.group;
    return { x: p.x + Math.sin(r.y) * 0.36, y: p.y + 0.36, z: p.z + Math.cos(r.y) * 0.36 };
  };
  const hold = (object: THREE.Object3D, figure: Figure) => {
    object.visible = true;
    object.position.copy(hands(figure));
    object.rotation.y = figure.group.rotation.y;
  };
  const drive = (vehicleGroup: THREE.Group, curve: THREE.CatmullRomCurve3, k: number, time: number) => {
    const eased = smooth(k);
    curve.getPointAt(eased, A);
    curve.getTangentAt(eased, B);
    vehicleGroup.position.set(A.x, 0.02 + (k > 0 && k < 1 ? Math.abs(Math.sin(time * 16)) * 0.025 : 0), A.z);
    vehicleGroup.rotation.y = Math.atan2(B.x, B.z);
  };
  const road = (points: Point[]) => new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0.02, z)), false, "centripetal");
  const toMarta = road([[5.7, -1.2], [4.4, -1.2], [3.6, -0.75], [3.42, 0.2], [3.42, 2.1], [3.1, 3.1], [2.5, 3.9], [2.4, 5], [2.4, 6.3]]);
  const toWarehouse = road([[2.2, -6.3], [2.2, -5], [2.35, -4], [3, -3.3], [3.42, -2.4], [3.8, -1.5], [4.6, -1.2], [5.7, -1.2]]);
  const truckHome = truck.position.clone();
  const matrix = new THREE.Matrix4();
  const spinner = new THREE.Euler();
  const quat = new THREE.Quaternion();
  const burst = (t: number, from: number, x: number, y: number, z: number) => {
    const age = t - from;
    confetti.visible = age > 0 && age < 2.4;
    if (!confetti.visible) return;
    for (let i = 0; i < confetti.count; i++) {
      const angle = i * 2.4;
      const speed = 0.5 + ((i * 7) % 11) / 9;
      A.set(x + Math.cos(angle) * speed * Math.min(age, 1.4), Math.max(0.08, y + (2.6 + (i % 5) * 0.35) * age - 2.6 * age * age), z + Math.sin(angle) * speed * Math.min(age, 1.4));
      quat.setFromEuler(spinner.set(age * 6 + i, age * 5 + i * 2, i));
      B.setScalar(Math.min(1, (2.4 - age) * 2));
      confetti.setMatrixAt(i, matrix.compose(A, quat, B));
    }
    confetti.instanceMatrix.needsUpdate = true;
  };

  /** Lo que la escena necesita del resto de la maqueta en este instante. */
  const stage = { x: 0, z: 0, open: [] as number[], core: -1, y: 0.5, wide: 0, route: -1 };
  const aim = (x: number, z: number, ...open: number[]) => {
    stage.x = x;
    stage.z = z;
    stage.open = open;
    stage.y = 0.5;
    stage.wide = 0;
  };
  /** Lleva el encuadre hacia Odoo: 0 deja el que hay, 1 lo centra en el cubo y abre un poco el plano. */
  const center = (k: number) => {
    stage.x *= 1 - k;
    stage.z *= 1 - k;
    stage.y += (2.3 - stage.y) * k;
    stage.wide = k;
  };
  /** Odoo recibe el aviso, lo enseña encima del cubo y lo manda al área. En `t` 0.2 sale. */
  const relay = (t: number, place: number, to: THREE.Vector3Like) => {
    if (t < 1.8) stage.route = place;
    if (t < 0.2) {
      stage.core = t + 1.3;
      const k = popIn(t, -1.2);
      ticket.visible = k > 0;
      ticket.position.lerpVectors(A.copy(CORE), B.copy(ABOVE), smooth(span(t, -1.2, -0.7)));
      ticket.scale.set(1.05 * k, 1.31 * k, 1);
    }
    flyTicket(t, 0.2, 1.5, ABOVE, to);
    center(1 - smooth(span(t, 0.2, 1.4)));
  };
  // Sitio de la caja en la estantería y hueco de carga de la furgoneta.
  const SHELF = { x: 5.05, y: 0.64, z: -4.82 };
  const BOOT = { x: 6.0, y: 0.42, z: -1.2 };

  const scenes: ((t: number, time: number) => void)[] = [
    // Tienda
    (t, time) => {
      const walking = walk(marta, t, 0, 2.9, [[6.35, 9], [6.35, 5.8], [5.72, 5.7], [5.72, 5]]);
      if (!walking && t >= 2.9) marta.group.rotation.y = Math.PI / 2;
      marta.group.position.y += jump(t, 7.6, 2, 0.2);
      pose(marta, time, { walk: walking, up: t > 3 && t < 4.6 ? 0.55 : 0 });
      show(clerk, 6.65, 4.95, -Math.PI / 2);
      clerk.group.position.y += jump(t, 2.9, 1, 0.15);
      pose(clerk, time, { type: t > 4 && t < 6, up: t > 7.6 ? 0.5 : 0 });
      say(says.shoe, marta, t, 3, 5.2);
      // El papel se escribe sobre el mostrador y la cámara lo acompaña hasta Odoo.
      const desk = { x: 6.2, y: 1.5, z: 4.9 };
      if (t > 5.2 && t <= 6.2) {
        const k = popIn(t, 5.2);
        ticket.visible = true;
        ticket.position.copy(desk);
        ticket.scale.set(0.88 * k, 1.1 * k, 1);
      }
      flyTicket(t, 6.2, 8.3, desk, CORE);
      if (t > 8.2) stage.core = t - 8.2;
      if (t > 6.2) stage.route = 0;
      aim(5.8, 5.3, 0);
      center(smooth(span(t, 6.1, 7.6)));
    },
    // Almacén
    (t, time) => {
      const start: Point = [6.2, -3.9];
      const rack: Point = [5.62, -4.82];
      const boot: Point = [7, -1.2];
      van.visible = true;
      drive(van, toMarta, 0, time);
      van.scale.y = 0.95 * (1 + jump(t, 7, 1, 0.09));
      let walking = false;
      if (t < 2.9) walking = walk(worker, t, 2.1, 2.9, [start, rack]);
      else if (t < 7.6) walking = walk(worker, t, 3.8, 6.7, [rack, [6.35, -3.6], [6.35, -1.95], boot]);
      else walking = walk(worker, t, 7.6, 9, [boot, [6.7, -0.45], [5.2, -0.45]]);
      if (t < 2.1) worker.group.rotation.y = -2.4;
      if (t >= 2.9 && t < 3.8) worker.group.rotation.y = -Math.PI / 2;
      if (t >= 6.7 && t < 7.6) worker.group.rotation.y = -Math.PI / 2;
      worker.group.position.y += jump(t, 1.4, 1, 0.25);
      worker.group.visible = t < 9;
      const carrying = t > 3 && t < 7;
      pose(worker, time, { walk: walking, carry: carrying ? 1 : 0, up: t > 1.4 && t < 1.95 ? 0.8 : 0 });
      say(says.shoe, worker, t, 1.5, 2.7);
      parcel.rotation.y = 0;
      if (t < 3) toss(parcel, 0, SHELF, SHELF, 0);
      else if (t < 3.5) toss(parcel, smooth(span(t, 3, 3.5)), SHELF, hands(worker), 0.1);
      else if (t < 6.75) hold(parcel, worker);
      else if (t < 7.15) toss(parcel, span(t, 6.75, 7.15), hands(worker), BOOT, 0.25);
      const pan = smooth(span(t, 3.8, 6.4));
      aim(5.8 + pan * 0.3, -4.2 + pan * 2.1, 1);
      relay(t, 1, { x: 6.2, y: 1.4, z: -3.9 });
    },
    // Entrega
    (t, time) => {
      van.visible = true;
      drive(van, toMarta, span(t, 0, 4.2), time);
      const home: Point = [3.95, 6.5];
      show(marta, home[0], home[1], -Math.PI / 2);
      marta.group.position.y += jump(t, 3.4, 2, 0.16) + jump(t, 6.7, 6, 0.42);
      let walking = false;
      if (t > 4.4) {
        walking = walk(worker, t, 4.4, 5.6, [[2.95, 5.5], [2.98, 6.5], [3.12, 6.5]]);
        worker.group.position.y += jump(t, 7, 4, 0.2);
      }
      const given = t > 6.4;
      pose(worker, time, { walk: walking, carry: t < 6.2 ? 1 : 0, up: t > 7 && t < 9 ? 0.8 : 0 });
      pose(marta, time, { carry: t > 5.7 ? 1 : 0, up: t > 3.2 && t < 4.6 ? 0.7 : 0 });
      if (t > 4.4 && t < 5.8) hold(parcel, worker);
      else if (t >= 5.8 && !given) toss(parcel, smooth(span(t, 5.8, 6.4)), hands(worker), hands(marta), 0.25);
      else if (given) hold(parcel, marta);
      say(says.heart, marta, t, 6.7, 10.2);
      burst(t, 6.6, home[0], 1, home[1]);
      const pan = smooth(span(t, 3.2, 4.6));
      aim(van.position.x + (3.4 - van.position.x) * pan, van.position.z + (6.3 - van.position.z) * pan, 0);
    },
    // Oficina
    (t, time) => {
      const party = t > 5.7;
      show(accountant, -6.15, 5.4, party ? Math.PI / 4 : Math.PI);
      accountant.group.position.y += jump(t, 1.5, 1, 0.15) + jump(t, 5.7, 4, 0.3);
      pose(accountant, time, { up: party && t < 7.8 ? 0.9 : 0 });
      office.forEach((mate, i) => {
        mate.group.position.y = 0.05 + jump(t, 6 + i * 0.15, 3, 0.22);
        pose(mate, time + i, { type: t < 6, up: t > 6 && t < 7.7 ? 0.9 : 0 });
      });
      // A un lado de la oficina, para no tapar a nadie.
      const sheet = { x: -3.1, y: 1.25, z: 3.5 };
      const size = popIn(t, 1.45);
      invoice.visible = size > 0;
      invoice.position.copy(sheet);
      invoice.position.y += Math.sin(time * 2) * 0.04;
      invoice.scale.set(1.4 * size, 1.75 * size, 1);
      if (t > 3 && t < 4) {
        toss(coin, smooth(span(t, 3, 4)), { x: -5, y: 1.2, z: 6.4 }, sheet, 1.4);
        coin.rotation.set(Math.PI / 2, 0, time * 7);
      }
      const mark = popIn(t, 4);
      stamp.visible = mark > 0;
      stamp.position.set(sheet.x - 0.32, invoice.position.y - 0.38, sheet.z + 0.32);
      stamp.scale.setScalar(0.8 * mark);
      aim(-4.6, 4.5, 4);
      relay(t, 4, sheet);
    },
    // Proveedores
    (t, time) => {
      const dock = 0.47;
      const spots: Point[] = [[-0.55, -6.75], [0.75, -6.5]];
      const pile = { x: -1.1, y: 0.45, z: -7.1 };
      const bed = { x: 2.2, y: 0.95, z: -6.5 };
      loaders.forEach((loader, i) => {
        show(loader, spots[i][0], spots[i][1], i ? -Math.PI / 2 : Math.PI / 2, dock);
        loader.group.position.y += i === 0 ? jump(t, 1.4, 1, 0.25) : 0;
      });
      const beat = 1.25;
      const reach = [0, 0];
      supplies.forEach((supply, i) => {
        // De la pila al primero, de él al segundo y al camión.
        const at = t - 2 - i * beat;
        const [a, b] = loaders.map((loader) => {
          const { x, y, z } = loader.group.position;
          return { x, y: y + 0.42, z };
        });
        const first = { ...a, x: a.x + 0.3 };
        const second = { ...b, x: b.x - 0.3 };
        supply.rotation.y = 0;
        if (at < 0) return;
        if (at < 0.35) toss(supply, at / 0.35, pile, first, 0.3);
        else if (at < 0.55) toss(supply, 0, first, first, 0);
        else if (at < 1) toss(supply, (at - 0.55) / 0.45, first, second, 0.45);
        else if (at < 1.25) toss(supply, 0, second, second, 0);
        else if (at < 1.65) toss(supply, (at - 1.25) / 0.4, second, bed, 0.6);
        if (at < 0.75) reach[0] = 1;
        if (at > 0.8 && at < 1.4) reach[1] = 1;
        if (at > 1.2 && at < 1.75) loaders[1].group.rotation.y = Math.PI / 2;
      });
      loaders.forEach((loader, i) => pose(loader, time, { carry: reach[i], up: t > 6.6 && t < 8 ? 0.8 : 0 }));
      say(says.alert, loaders[0], t, 1.5, 2.9);
      const go = span(t, 6.6, 10.2);
      // El camión pertenece al edificio de proveedores: se resta su posición.
      drive(truck, toWarehouse, go, time);
      truck.position.z += 6.4;
      truck.scale.setScalar(1.12);
      truck.scale.y = 1.12 * (1 + jump(t, 3.55, 1, 0.07) + jump(t, 4.8, 1, 0.07) + jump(t, 6.05, 1, 0.07));
      // Las cajas nuevas ocupan los huecos de la estantería.
      const slots = [SHELF, { x: 5.05, y: 0.14, z: -5.7 }, { x: 6.9, y: 0.47, z: -5.2 }];
      if (t > 10.2)
        supplies.forEach((supply, i) => {
          const k = span(t, 10.2 + i * 0.35, 10.75 + i * 0.35);
          if (k > 0) toss(supply, smooth(k), { x: 6.2, y: 0.7, z: -1.6 }, slots[i], 1.1);
        });
      if (t > 7.5) {
        show(worker, 6.25, -3.6, t > 10.2 ? Math.PI / 4 : 0);
        worker.group.position.y += jump(t, 11.2, 3, 0.3);
        pose(worker, time, { up: t > 10.2 ? 0.9 : 0 });
        say(says.check, worker, t, 11.3, 13);
      }
      const pan = smooth(span(t, 6.6, 7.4));
      const end = smooth(span(t, 9.2, 10.3));
      const x = 0.6 + (truck.position.x - 0.6) * pan;
      const z = -7.1 + (truck.position.z + 0.7) * pan;
      aim(x + (5.9 - x) * end, z + (-3.4 - z) * end, 2, 1);
      relay(t, 2, { x: -0.5, y: 1.9, z: -6.7 });
    },
  ];

  return {
    stage,
    /** Actores y atrezo: la maqueta los saca de la escena cuando no hay historia. */
    cast,
    /** Piezas sueltas que no se pueden unir a otras al optimizar. */
    moving: [coin, confetti] as THREE.Object3D[],
    /** Pinta la escena `index` en el segundo `t`. */
    play(index: number, t: number, time: number) {
      cast.visible = true;
      [...actors.map((actor) => actor.group), van, parcel, ...supplies, coin, confetti, ...sprites].forEach((object) => (object.visible = false));
      stage.core = -1;
      stage.route = -1;
      truck.position.copy(truckHome);
      truck.rotation.y = 0;
      scenes[index](t - RELAY[index], time);
    },
    stop() {
      cast.visible = false;
      truck.position.copy(truckHome);
      truck.rotation.y = 0;
      truck.scale.setScalar(1.12);
      office.forEach((mate) => (mate.group.position.y = 0));
    },
    dispose() {
      sprites.forEach((item) => {
        item.material.map?.dispose();
        item.material.dispose();
      });
    },
  };
}
