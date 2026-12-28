export type Vec3 = [number, number, number];

export interface Segment {
  a: Vec3;
  b: Vec3;
  /** Momento em que o traço nasce: 0–1 na planta baixa, 1–2 na subida. */
  born: number;
  tone: 'main' | 'fine';
}

const FLOOR = 1.1;
const TOWER_FLOORS = 10;
const WING_FLOORS = 4;
export const HEIGHT = FLOOR * TOWER_FLOORS;
export const TURNS = 2;
/** Raios da elipse que os arcos percorrem em torno do prédio. */
export const ORBIT = { x: 7, z: 4.6 };

const TOWER = { x: [-5, -3, -1, 1], z: [-2.5, 0, 2.5] };
const WING = { x: [1, 3, 5], z: [-2.5, 0] };

/** Na planta, um arco varre a frente da esquerda para a direita e o outro, o fundo no sentido oposto. */
function planBirth(x: number, z: number) {
  const sweep = Math.min(1, Math.max(0, (x + 9) / 18));
  return (z >= 0 ? sweep : 1 - sweep) * 0.92;
}

/** Na subida, o traço nasce quando um dos dois arcos da hélice passa por ele. */
function riseBirth(x: number, y: number, z: number) {
  const angle = Math.atan2(z / ORBIT.z, x / ORBIT.x);
  const phase = (((-angle % Math.PI) + Math.PI) % Math.PI) / (2 * Math.PI * TURNS);
  const pass = 1 / (2 * TURNS);
  const turn = Math.max(0, Math.ceil((y / HEIGHT - phase) / pass));
  return 1 + Math.min(1, phase + turn * pass);
}

export function createBuilding(detailed: boolean): Segment[] {
  const segments: Segment[] = [];

  const add = (a: Vec3, b: Vec3, tone: Segment['tone']) => {
    const x = (a[0] + b[0]) / 2;
    const z = (a[2] + b[2]) / 2;
    const y = Math.min(a[1], b[1]);
    const onGround = a[1] === 0 && b[1] === 0;
    segments.push({ a, b, tone, born: onGround ? planBirth(x, z) : riseBirth(x, y, z) });
  };
  const flat = (y: number, x1: number, z1: number, x2: number, z2: number, tone: Segment['tone']) =>
    add([x1, y, z1], [x2, y, z2], tone);
  const curve = (cx: number, cz: number, radius: number, from: number, to: number, steps: number) => {
    for (let i = 0; i < steps; i += 1) {
      const p = from + ((to - from) * i) / steps;
      const q = from + ((to - from) * (i + 1)) / steps;
      flat(0, cx + radius * Math.cos(p), cz + radius * Math.sin(p), cx + radius * Math.cos(q), cz + radius * Math.sin(q), 'fine');
    }
  };

  const volume = (xs: number[], zs: number[], floors: number) => {
    for (let level = 0; level <= floors; level += 1) {
      const y = level * FLOOR;
      zs.forEach((z, row) => {
        const edge = row === 0 || row === zs.length - 1;
        if (!edge && !detailed) return;
        for (let i = 1; i < xs.length; i += 1) flat(y, xs[i - 1], z, xs[i], z, edge ? 'main' : 'fine');
      });
      xs.forEach((x, column) => {
        const edge = column === 0 || column === xs.length - 1;
        if (!edge && !detailed) return;
        for (let i = 1; i < zs.length; i += 1) flat(y, x, zs[i - 1], x, zs[i], edge ? 'main' : 'fine');
      });
      if (level === floors) break;
      xs.forEach((x, column) => zs.forEach((z, row) => {
        const edge = column === 0 || column === xs.length - 1 || row === 0 || row === zs.length - 1;
        if (edge || detailed) add([x, y, z], [x, y + FLOOR, z], edge ? 'main' : 'fine');
      }));
      if (!detailed) continue;
      // Montantes da fachada, entre os pilares.
      for (let i = 1; i < xs.length; i += 1) {
        for (const part of [1 / 3, 2 / 3]) {
          const x = xs[i - 1] + (xs[i] - xs[i - 1]) * part;
          add([x, y, zs[zs.length - 1]], [x, y + FLOOR, zs[zs.length - 1]], 'fine');
        }
      }
    }
  };

  volume(TOWER.x, TOWER.z, TOWER_FLOORS);
  volume(WING.x, WING.z, WING_FLOORS);

  // Contraventamento na lateral da torre.
  for (let level = 0; level < TOWER_FLOORS; level += 2) {
    const y = level * FLOOR;
    add([-5, y, -2.5], [-5, y + 2 * FLOOR, 2.5], 'fine');
    add([-5, y, 2.5], [-5, y + 2 * FLOOR, -2.5], 'fine');
  }

  // Casa de máquinas na cobertura.
  const top = HEIGHT + 0.9;
  const core: [number, number][] = [[-3, -1.2], [-1, -1.2], [-1, 1.2], [-3, 1.2]];
  core.forEach(([x, z], i) => {
    const [nx, nz] = core[(i + 1) % core.length];
    add([x, HEIGHT, z], [x, top, z], 'main');
    flat(top, x, z, nx, nz, 'main');
    flat(0, x, z, nx, nz, 'main');
  });

  // Planta baixa: eixos com balões, paredes, portas, escada e cotas.
  for (const x of [...TOWER.x, 3, 5]) {
    flat(0, x, -4.2, x, 0, 'fine');
    flat(0, x, 0, x, 4.2, 'fine');
    curve(x, 4.6, 0.4, 0, Math.PI * 2, 12);
  }
  for (const z of TOWER.z) {
    for (let x = -7; x < 7; x += 2) flat(0, x, z, x + 2, z, 'fine');
    curve(-7.4, z, 0.4, 0, Math.PI * 2, 12);
  }
  flat(0, -5, 1.2, -3, 1.2, 'fine');
  flat(0, -1, 1.2, 1, 1.2, 'fine');
  flat(0, 2.2, -2.5, 2.2, -1, 'fine');
  flat(0, 2.2, -1, 5, -1, 'fine');
  curve(-3, 2.5, 0.9, -Math.PI / 2, 0, 6);
  curve(1, 0, 0.9, 0, Math.PI / 2, 6);
  for (let i = 1; i < 7; i += 1) flat(0, -3 + i * 0.28, -1.2, -3 + i * 0.28, 0, 'fine');
  flat(0, -5, -3.6, 1, -3.6, 'fine');
  flat(0, 1, -3.6, 5, -3.6, 'fine');

  return segments;
}
