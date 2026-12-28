export type Vec3 = [number, number, number];

export const LAYERS = [
  'layer_grid_cotas',
  'layer_fundacao',
  'layer_nucleo_roxo',
  'layer_terreo_podio',
  'layer_torre_tipo',
  'layer_cobertura',
  'layer_fachada',
] as const;
export type Layer = (typeof LAYERS)[number];

/** Níveis de baixo para cima; definem a ordem de pintura. */
export const LEVELS = [
  'solo', 'subsolo', 'calcada', 'terreo', 'andar_02', 'transicao',
  'andar_03', 'andar_04', 'andar_05', 'andar_06', 'andar_07', 'andar_08', 'andar_09', 'topo',
] as const;
type Level = (typeof LEVELS)[number];

/** Etapas da obra: fundação, pódio, estrutura, fachada e obra pronta. */
export const STEPS = 5;

export interface Segment {
  a: Vec3;
  b: Vec3;
  tone: 'main' | 'fine';
}

/** draw: o traço corre; grow: cresce da base; drop: pousa de cima; slide: encaixa pela lateral. */
export type Motion = 'draw' | 'grow' | 'drop' | 'slide';

export interface Piece {
  layer: Layer;
  /** Índice em LEVELS. */
  floor: number;
  /** Proximidade da câmera dentro do nível: maior é pintado depois. */
  depth: number;
  faces: Vec3[][];
  segments: Segment[];
  motion: Motion;
  /** Direção de onde a peça chega, em `slide`. */
  from?: 'front' | 'left';
  /** Cota da base, de onde a peça cresce em `grow`. */
  base: number;
  /** Etapa da obra (1–5); 0 é a planta, sempre visível na cena. */
  step: number;
  /** Início da peça na cena de rolagem, de 0 a STEPS. */
  build: number;
  /** Início da peça na entrada: 0–1 na planta baixa, 1–2 na subida. */
  born: number;
  /** Peça sempre em violeta. */
  accent?: boolean;
  dashed?: boolean;
  label?: { at: Vec3; text: string };
}

/** Duração do movimento de cada peça na entrada, na escala de `born`. */
export const GROWTH = 0.18;
/** Duração do movimento de cada peça na rolagem, na escala de `build`. */
export const BUILD_GROWTH = 0.3;
/** Trecho de cada etapa em que as peças começam; no resto, a última termina de encaixar. */
const ACTIVE = 0.58;

export const TURNS = 2;
/** Raios da elipse que os arcos percorrem em torno do prédio. */
export const ORBIT = { x: 7.8, z: 7.4 };

/** Nível do terreno na escavação, onde ficam os eixos e as sapatas. */
const GROUND = -1.7;
const SLAB = 0.17;
const RAIL = 0.27;
const POST = 0.11;
const OVERHANG = 0.12;

/** Planta em L: vértice nos fundos em (back, −back), braços até `reach` e canto interno em (−notch, notch). */
interface Shape { reach: number; back: number; notch: number }
const BASE: Shape = { reach: 4, back: 4, notch: 0 };
const NECK: Shape = { reach: 3.6, back: 3.6, notch: -0.35 };
const terrace = (reach: number): Shape => ({ ...BASE, reach });

interface Floor { level: Level; shape: Shape; bottom: number; top: number; step: number; layer: Layer }
const floor = (level: Level, shape: Shape, bottom: number, top: number, step: number, layer: Layer): Floor => ({ level, shape, bottom, top, step, layer });
const FLOORS: Floor[] = [
  floor('terreo', BASE, 0, 1.45, 2, 'layer_terreo_podio'),
  floor('andar_02', BASE, 1.45, 2.5, 2, 'layer_terreo_podio'),
  floor('transicao', NECK, 2.5, 2.95, 3, 'layer_torre_tipo'),
  floor('andar_03', BASE, 2.95, 3.87, 3, 'layer_torre_tipo'),
  floor('andar_04', BASE, 3.87, 4.79, 3, 'layer_torre_tipo'),
  floor('andar_05', BASE, 4.79, 5.71, 3, 'layer_torre_tipo'),
  floor('andar_06', BASE, 5.71, 6.63, 3, 'layer_torre_tipo'),
  floor('andar_07', terrace(3.1), 6.63, 7.55, 5, 'layer_cobertura'),
  floor('andar_08', terrace(2.45), 7.55, 8.47, 5, 'layer_cobertura'),
  floor('andar_09', terrace(1.8), 8.47, 9.39, 5, 'layer_cobertura'),
];
export const HEIGHT = FLOORS[FLOORS.length - 1].top;

/** Onde a linha de chamada toca a obra ao fim de cada etapa, da planta à obra pronta. */
export const CALLOUTS: Vec3[] = [[-4, GROUND, 0], [-4, 0, 0], [-4, 2.5, 0], [-4, 6.63, 0], [-4, 4.8, 0], [-1.8, 9.39, 0]];

/** Torre de escada e elevador, encaixada no canto interno do L. */
const CORE = { x1: -1.1, x2: -0.12, z1: 0.12, z2: 1.1 };

/** A câmera olha da frente (+z) e da esquerda (−x). */
const depthOf = (x: number, z: number) => z - x;
const BEHIND = -1000;
/** Guarda-corpos contornam o nível por fora; o núcleo fica no canto aberto, à frente de todos. */
const RIM = 500;
const FRONT = 1000;

const split = (from: number, to: number, size: number) => {
  const count = Math.max(1, Math.round((to - from) / size));
  return Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
};

const grown = ({ reach, back, notch }: Shape, by: number): Shape => ({ reach: reach + by, back: back + by, notch: notch + by });

const plan = ({ reach, back, notch }: Shape, y: number): Vec3[] => [
  [-reach, y, -back], [back, y, -back], [back, y, reach], [-notch, y, reach], [-notch, y, notch], [-reach, y, notch],
];

interface Wall { a: [number, number]; b: [number, number]; side: 'front' | 'left' }

/** Vãos das quatro fachadas voltadas para a câmera. */
function walls({ reach, back, notch }: Shape, size: number): Wall[] {
  const bays = (from: number, to: number, at: (t: number) => [number, number], side: Wall['side']) =>
    split(from, to, size).slice(1).map((t, i, all): Wall => ({ a: at(i ? all[i - 1] : from), b: at(t), side }));
  return [
    ...bays(-reach, -notch, (x) => [x, notch], 'front'),
    ...bays(-notch, back, (x) => [x, reach], 'front'),
    ...bays(-back, notch, (z) => [-reach, z], 'left'),
    ...bays(notch, reach, (z) => [-notch, z], 'left'),
  ];
}

/** Posições dos pilares; `inner` inclui os que não estão no contorno. */
function nodes({ reach, back, notch }: Shape, size: number, inner: boolean): [number, number][] {
  const inset = POST;
  const xs = [...split(-reach + inset, -notch + inset, size), ...split(-notch + inset, back - inset, size).slice(1)];
  const zs = [...split(-back + inset, notch - inset, size), ...split(notch - inset, reach - inset, size).slice(1)];
  const inside = (x: number, z: number) => x > -notch || z < notch;
  return xs.flatMap((x, i) => zs.map((z, j): [number, number, boolean] => {
    const edge = i === 0 || j === 0 || i === xs.length - 1 || j === zs.length - 1
      || (Math.abs(x - (-notch + inset)) < 0.01 && z > notch - inset - 0.01)
      || (Math.abs(z - (notch - inset)) < 0.01 && x < -notch + inset + 0.01);
    return [x, z, edge];
  })).filter(([x, z, edge]) => inside(x, z) && (edge || inner)).map(([x, z]) => [x, z]);
}

const upright = (x: number, z: number, bottom: number, top: number, tone: Segment['tone']): Segment => ({ a: [x, bottom, z], b: [x, top, z], tone });
const loop = (points: Vec3[], tone: Segment['tone']): Segment[] => points.map((a, i) => ({ a, b: points[(i + 1) % points.length], tone }));
const raise = (points: Vec3[], by: number): Vec3[] => points.map(([x, y, z]) => [x, y + by, z]);

type Solid = Pick<Piece, 'faces' | 'segments'>;

function box(x1: number, z1: number, x2: number, z2: number, bottom: number, top: number, tone: Segment['tone'] = 'main', lid = true): Solid {
  const roof: Vec3[] = [[x1, top, z1], [x2, top, z1], [x2, top, z2], [x1, top, z2]];
  return {
    faces: [
      ...(lid ? [roof] : []),
      [[x1, bottom, z1], [x1, bottom, z2], [x1, top, z2], [x1, top, z1]],
      [[x1, bottom, z2], [x2, bottom, z2], [x2, top, z2], [x1, top, z2]],
    ],
    segments: [
      { a: [x1, bottom, z1], b: [x1, bottom, z2], tone },
      { a: [x1, bottom, z2], b: [x2, bottom, z2], tone },
      upright(x1, z1, bottom, top, tone),
      upright(x1, z2, bottom, top, tone),
      upright(x2, z2, bottom, top, tone),
      ...(lid ? loop(roof, tone) : []),
    ],
  };
}

/** Laje com espessura; `y` é a face superior. */
function slab(shape: Shape, y: number, thickness = SLAB): Solid {
  const top = plan(shape, y);
  const low = raise(top, -thickness);
  // Arestas 2 a 5 do contorno são as voltadas para a câmera.
  const front = [2, 3, 4, 5];
  return {
    faces: [top, ...front.map((i) => [top[i], top[(i + 1) % 6], low[(i + 1) % 6], low[i]])],
    segments: [
      ...loop(top, 'main'),
      ...front.map((i): Segment => ({ a: low[i], b: low[(i + 1) % 6], tone: 'main' })),
      ...[0, 2, 3, 5].map((i): Segment => ({ a: top[i], b: low[i], tone: 'main' })),
    ],
  };
}

export function createBuilding(detailed: boolean): Piece[] {
  const pieces: Piece[] = [];
  /** Vão entre pilares, igual ao espaçamento dos eixos da planta. */
  const bay = 2;

  /** `at` vai de 0 a 1 dentro da etapa. */
  const add = (level: Level, layer: Layer, step: number, at: number, motion: Motion, depth: number, solid: Solid, extra: Partial<Piece> = {}) => {
    const build = step - 1 + Math.min(1, Math.max(0, at)) * ACTIVE;
    const ys = [...solid.faces.flat(), ...solid.segments.flatMap(({ a, b }) => [a, b])].map((point) => point[1]);
    pieces.push({
      layer, floor: LEVELS.indexOf(level), depth, motion, step, build,
      base: Math.min(...ys), born: 0.9 + (build / STEPS) * 1, ...solid, ...extra,
    });
  };
  const middle = ({ a, b }: Wall) => depthOf((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);

  // Planta: eixos com balões e cotas sem valores.
  const mark = (solid: Solid, x: number, z: number, extra: Partial<Piece> = {}) => {
    // Um arco varre a frente e o outro, o fundo no sentido oposto.
    const sweep = Math.min(1, Math.max(0, (x + 8) / 16));
    add('solo', 'layer_grid_cotas', 0, 0, 'draw', BEHIND, solid, { build: -1, born: (z >= 0 ? sweep : 1 - sweep) * 0.8, ...extra });
  };
  const line = (a: [number, number], b: [number, number], tone: Segment['tone'], dashed = false) =>
    mark({ faces: [], segments: [{ a: [a[0], GROUND, a[1]], b: [b[0], GROUND, b[1]], tone }] }, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { dashed });
  const axes = split(-4, 4, 2);
  axes.forEach((axis, i) => {
    line([axis, -5.6], [axis, 6.3], 'fine', true);
    line([5.6, axis], [-6.3, axis], 'fine', true);
    for (const [x, z, text] of [[axis, 6.68, 'ABCDE'[i]], [-6.68, axis, String(i + 1)]] as [number, number, string][]) {
      const steps = detailed ? 16 : 10;
      const ring = Array.from({ length: steps }, (_, k): Vec3 => {
        const angle = (k / steps) * Math.PI * 2;
        return [x + 0.36 * Math.cos(angle), GROUND, z + 0.36 * Math.sin(angle)];
      });
      mark({ faces: [], segments: loop(ring, 'main') }, x, z, { label: { at: [x, GROUND, z], text } });
    }
    line([axis - 0.12, 5.72], [axis + 0.12, 5.48], 'main');
    line([-5.72, axis - 0.12], [-5.48, axis + 0.12], 'main');
    if (i === 0) return;
    line([axes[i - 1], 5.6], [axis, 5.6], 'fine');
    line([-5.6, axes[i - 1]], [-5.6, axis], 'fine');
  });

  // 1. Fundação: sapatas, pilares do subsolo, vigas baldrame, bloco do elevador e calçada.
  const footings = nodes(BASE, bay, detailed);
  footings.forEach(([x, z], i) => {
    const at = (i / footings.length) * 0.35;
    const depth = depthOf(x, z);
    add('subsolo', 'layer_fundacao', 1, at, 'grow', depth - 0.05, box(x - 0.3, z - 0.3, x + 0.3, z + 0.3, GROUND, GROUND + 0.24));
    add('subsolo', 'layer_fundacao', 1, at + 0.25, 'grow', depth, box(x - POST, z - POST, x + POST, z + POST, GROUND + 0.24, -0.45, 'main', false));
  });
  const nearest = (values: number[]) => [...new Set(values.map((value) => value.toFixed(3)))].map(Number).sort((a, b) => a - b);
  const [xs, zs] = [nearest(footings.map(([x]) => x)), nearest(footings.map(([, z]) => z))];
  const has = (x: number, z: number) => footings.some(([fx, fz]) => Math.abs(fx - x) < 0.01 && Math.abs(fz - z) < 0.01);
  const beam = (x1: number, z1: number, x2: number, z2: number) =>
    add('subsolo', 'layer_fundacao', 1, 0.62, 'drop', depthOf((x1 + x2) / 2, (z1 + z2) / 2) + 0.06, box(x1 - 0.08, z1 - 0.08, x2 + 0.08, z2 + 0.08, -0.45, -0.25));
  for (const x of xs) for (let j = 1; j < zs.length; j += 1) if (has(x, zs[j - 1]) && has(x, zs[j])) beam(x, zs[j - 1], x, zs[j]);
  for (const z of zs) for (let i = 1; i < xs.length; i += 1) if (has(xs[i - 1], z) && has(xs[i], z)) beam(xs[i - 1], z, xs[i], z);

  const outer = grown(BASE, 0.75);
  const pavement = slab(outer, 0, 0.12);
  const hole = plan(BASE, 0);
  pavement.faces[0] = [...pavement.faces[0], pavement.faces[0][0], hole[0], ...[...hole].reverse()];
  pavement.segments.push(...loop(hole, 'fine'));
  add('calcada', 'layer_fundacao', 1, 1, 'drop', BEHIND, pavement);

  // Contenção do subsolo, fechada só na obra pronta.
  for (const wall of walls(BASE, 4)) {
    const { a, b } = wall;
    const [bottom, top] = [GROUND + 0.24, -0.12];
    const face: Vec3[] = [[a[0], bottom, a[1]], [b[0], bottom, b[1]], [b[0], top, b[1]], [a[0], top, a[1]]];
    add('subsolo', 'layer_fundacao', 5, 0, 'grow', middle(wall) + 20, { faces: [face], segments: loop(face, 'main') });
  }

  const guard = (level: Level, shape: Shape, y: number, step: number, at: number, accent = false) => {
    const rim = grown(shape, OVERHANG);
    const top = plan(rim, y + RAIL);
    add(level, 'layer_fachada', step, at, 'grow', BEHIND + 1, {
      faces: [],
      segments: [{ a: top[0], b: top[1], tone: 'main' }, { a: top[1], b: top[2], tone: 'main' }, upright(rim.back, -rim.back, y, y + RAIL, 'fine')],
    }, { accent });
    for (const wall of walls(rim, detailed ? bay : 4)) {
      const { a, b } = wall;
      add(level, 'layer_fachada', step, at, 'grow', RIM + middle(wall), {
        faces: [[[a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + RAIL, b[1]], [a[0], y + RAIL, a[1]]]],
        segments: [{ a: [a[0], y + RAIL, a[1]], b: [b[0], y + RAIL, b[1]], tone: 'main' }, upright(a[0], a[1], y, y + RAIL, 'fine'), upright(b[0], b[1], y, y + RAIL, 'fine')],
      }, { accent });
    }
  };

  // 2, 3 e 5. Pavimentos: a laje de piso pousa e os pilares sobem.
  FLOORS.forEach(({ level, shape, bottom, top, step, layer }, index) => {
    const same = FLOORS.filter((other) => other.step === step);
    const order = same.findIndex((other) => other.level === level);
    // Reserva o fim da etapa para a laje que fecha o conjunto.
    const at = (order / (same.length + 0.4)) * 0.9;
    const pause = 0.35 / same.length;

    // O piso é a laje de cobertura do nível de baixo, então nasce junto com o fim dele.
    const under = index ? FLOORS[index - 1] : undefined;
    const base = under && under.shape !== NECK ? under.shape : shape;
    const closes = under && under.step !== step;
    add(level, layer, closes ? under.step : step, closes ? 0.95 : at, 'drop', BEHIND, slab(grown(base, OVERHANG), bottom));

    for (const [x, z] of nodes(shape, bay, detailed && step === 3)) {
      add(level, layer, step, at + pause, 'grow', depthOf(x, z), box(x - POST, z - POST, x + POST, z + POST, bottom, top - SLAB, 'main', false));
    }

    if (under && under.shape.reach > shape.reach) {
      const parapet = level === 'transicao';
      const band = level === 'andar_07';
      guard(level, under.shape, bottom, parapet ? 2 : band ? 4 : 5, parapet ? 1 : band ? 0.95 : at + 0.2, band);
    }

    // Vedação: vitrines no térreo, vidro nas alas e brises junto ao canto interno.
    const skin = step === 3 || level === 'andar_02' ? 4 : step;
    const rank = FLOORS.filter((other) => other.step === 3 || other.level === 'andar_02').findIndex((other) => other.level === level);
    for (const wall of walls(shape, bay)) {
      const { a, b, side } = wall;
      const [low, high] = [bottom, top - SLAB];
      const face: Vec3[] = [[a[0], low, a[1]], [b[0], low, b[1]], [b[0], high, b[1]], [a[0], high, a[1]]];
      const segments = loop(face, 'fine');
      const at3 = (t: number, y: number): Vec3 => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t];
      const inner = Math.abs(middle(wall)) < 1.6 && step === 3 && level !== 'transicao';
      const parts = inner ? (detailed ? 13 : 5) : detailed ? 6 : 3;
      for (let i = 1; i < parts; i += 1) segments.push({ a: at3(i / parts, low), b: at3(i / parts, high), tone: 'fine' });
      if (!inner && detailed) {
        const rail = low + (high - low) * (level === 'terreo' ? 0.72 : 0.3);
        segments.push({ a: at3(0, rail), b: at3(1, rail), tone: 'fine' });
      }
      const wave = skin === 4 ? (rank / 6) * 0.6 + (Math.abs(middle(wall)) / 8) * 0.3 : at + pause + 0.15;
      add(level, 'layer_fachada', skin, wave, 'slide', middle(wall) + 0.03, { faces: [face], segments }, { from: side });
    }
  });

  // Faixa violeta na base da torre.
  const band = plan(grown(BASE, OVERHANG), 2.95);
  add('andar_03', 'layer_fachada', 4, 0.95, 'draw', BEHIND + 1, {
    faces: [],
    segments: [2, 3, 4, 5].flatMap((i) => [0, -SLAB].map((dy): Segment => ({ a: raise(band, dy)[i], b: raise(band, dy)[(i + 1) % 6], tone: 'main' }))),
  }, { accent: true });

  // 5. Topo: laje, guarda-corpo, casa de máquinas e pergolado.
  const last = FLOORS[FLOORS.length - 1];
  add('topo', 'layer_cobertura', 5, 0.8, 'drop', BEHIND, slab(grown(last.shape, OVERHANG), HEIGHT));
  guard('topo', last.shape, HEIGHT, 5, 0.9);
  add('topo', 'layer_cobertura', 5, 0.9, 'grow', depthOf(2.4, -2.4), box(1.1, -3.7, 3.7, -1.1, HEIGHT, HEIGHT + 0.85));
  const roof = { x1: 1.1, x2: 3.5, z1: -0.7, z2: 1.3, y: HEIGHT + 0.7 };
  for (const [x, z] of [[roof.x1, roof.z1], [roof.x2, roof.z1], [roof.x2, roof.z2], [roof.x1, roof.z2]]) {
    add('topo', 'layer_cobertura', 5, 0.95, 'grow', depthOf(x, z) + 0.1, { faces: [], segments: [upright(x, z, HEIGHT, roof.y, 'main')] });
  }
  const slats = split(roof.z1, roof.z2, detailed ? 0.25 : 0.5).map((z): Segment => ({ a: [roof.x1, roof.y, z], b: [roof.x2, roof.y, z], tone: 'fine' }));
  add('topo', 'layer_cobertura', 5, 1, 'drop', 400, {
    faces: [], segments: [...loop([[roof.x1, roof.y, roof.z1], [roof.x2, roof.y, roof.z1], [roof.x2, roof.y, roof.z2], [roof.x1, roof.y, roof.z2]], 'main'), ...slats],
  });

  // Núcleo rígido: um trecho por nível, sempre um passo à frente da estrutura.
  const { x1, x2, z1, z2 } = CORE;
  const shaft = (level: Level, bottom: number, top: number, step: number, at: number, lid = false) => {
    const solid = box(x1, z1, x2, z2, bottom, top, 'main', lid);
    // Porta em cada pavimento.
    if (detailed && !lid && bottom >= 0) {
      const [d1, d2, high] = [x1 + 0.32, x2 - 0.32, bottom + (top - bottom) * 0.62];
      solid.segments.push(upright(d1, z2, bottom, high, 'fine'), upright(d2, z2, bottom, high, 'fine'), { a: [d1, high, z2], b: [d2, high, z2], tone: 'fine' });
    }
    add(level, 'layer_nucleo_roxo', step, at, 'grow', FRONT, solid, { accent: true });
  };
  add('subsolo', 'layer_nucleo_roxo', 1, 0.3, 'grow', FRONT - 1, box(x1 - 0.25, z1, x2, z2 + 0.25, GROUND, GROUND + 0.4), { accent: true });
  shaft('subsolo', GROUND + 0.4, 0, 1, 0.5);
  FLOORS.forEach(({ level, bottom, top, step }) => {
    const same = FLOORS.filter((other) => other.step === step);
    const order = same.findIndex((other) => other.level === level);
    shaft(level, bottom, top, step, (order / (same.length + 0.4)) * 0.9);
  });
  shaft('topo', HEIGHT, HEIGHT + 0.6, 5, 0.85, true);

  return pieces.sort((a, b) => a.floor - b.floor || a.depth - b.depth);
}
