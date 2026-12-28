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

/** Níveis que se separam na vista explodida, de baixo para cima. */
export const LEVELS = [
  'subsolo', 'solo', 'terreo', 'andar_02', 'andar_03', 'andar_04', 'andar_05', 'andar_06', 'andar_07', 'andar_08', 'barrilete',
] as const;

export interface Segment {
  a: Vec3;
  b: Vec3;
  tone: 'main' | 'fine';
}

export interface Piece {
  layer: Layer;
  /** Índice em LEVELS. */
  floor: number;
  /** Proximidade da câmera dentro do pavimento: maior é pintado depois. */
  depth: number;
  faces: Vec3[][];
  segments: Segment[];
  /** Momento em que a peça nasce: 0–1 na planta baixa, 1–2 na subida. */
  born: number;
  /** O topo acompanha o nível seguinte: mantém o núcleo contínuo na vista explodida. */
  stretch?: boolean;
  label?: { at: Vec3; text: string };
}

/** Duração do crescimento de cada peça, na mesma escala de `born`. */
export const GROWTH = 0.12;
export const TURNS = 2;
/** Raios da elipse que os arcos percorrem em torno do prédio. */
export const ORBIT = { x: 7, z: 6.2 };

const AXES = [-3.9, -1.3, 1.3, 3.9];
const [MIN, , , MAX] = AXES;
/** Cotas do piso do térreo ao topo do 8º pavimento; térreo com pé-direito duplo. */
const HEIGHTS = [0, 1.9, 3.1, 4.25, 5.4, 6.55, 7.7, 8.8, 9.9];
export const HEIGHT = HEIGHTS[8];
const SLAB = 0.18;
const BEAM = 0.3;
const PARAPET = 0.38;
/** Torre de escada e elevador, encaixada no canto interno do L. */
const CORE = { x1: -0.2, x2: 1.3, z1: -1.3, z2: 0.2 };

type Cell = [number, number];
const ALL: Cell[] = [0, 1, 2].flatMap((x) => [0, 1, 2].map((z): Cell => [x, z]));
const L_SHAPE = ALL.filter(([x, z]) => z === 0 || x === 2);
const SETBACK: Cell[] = [[1, 0], [2, 0], [2, 1]];
const PENTHOUSE: Cell[] = [[1, 0], [2, 0]];
const PLANS = [ALL, ALL, L_SHAPE, L_SHAPE, L_SHAPE, L_SHAPE, SETBACK, PENTHOUSE];

/** A câmera olha da frente (+z) e da esquerda (−x). */
const depthOf = (x: number, z: number) => z - x;

type Side = 'front' | 'back' | 'left' | 'right';
interface Edge { from: [number, number]; to: [number, number]; side: Side }

/** Trechos do contorno: lados dos vãos que não têm vizinho. */
function outline(cells: Cell[]): Edge[] {
  const has = (x: number, z: number) => cells.some(([cx, cz]) => cx === x && cz === z);
  return cells.flatMap(([x, z]) => {
    const [x1, x2, z1, z2] = [AXES[x], AXES[x + 1], AXES[z], AXES[z + 1]];
    const edges: Edge[] = [];
    if (!has(x, z - 1)) edges.push({ from: [x1, z1], to: [x2, z1], side: 'back' });
    if (!has(x + 1, z)) edges.push({ from: [x2, z1], to: [x2, z2], side: 'right' });
    if (!has(x - 1, z)) edges.push({ from: [x1, z1], to: [x1, z2], side: 'left' });
    if (!has(x, z + 1)) edges.push({ from: [x1, z2], to: [x2, z2], side: 'front' });
    return edges;
  });
}

const seen = (side: Side) => side === 'front' || side === 'left';
const wall = ({ from, to }: Pick<Edge, 'from' | 'to'>, bottom: number, top: number): Vec3[] => [
  [from[0], bottom, from[1]], [to[0], bottom, to[1]], [to[0], top, to[1]], [from[0], top, from[1]],
];
const ring = (x1: number, z1: number, x2: number, z2: number, y: number): Vec3[] => [[x1, y, z1], [x2, y, z1], [x2, y, z2], [x1, y, z2]];
const loop = (points: Vec3[], tone: Segment['tone']): Segment[] =>
  points.map((a, i) => ({ a, b: points[(i + 1) % points.length], tone }));
const upright = (x: number, z: number, bottom: number, top: number, tone: Segment['tone']): Segment => ({ a: [x, bottom, z], b: [x, top, z], tone });

function box(x1: number, z1: number, x2: number, z2: number, bottom: number, top: number): Pick<Piece, 'faces' | 'segments'> {
  return {
    faces: [
      ring(x1, z1, x2, z2, top),
      wall({ from: [x1, z1], to: [x1, z2] }, bottom, top),
      wall({ from: [x1, z2], to: [x2, z2] }, bottom, top),
    ],
    segments: [
      { a: [x1, bottom, z1], b: [x1, bottom, z2], tone: 'main' },
      { a: [x1, bottom, z2], b: [x2, bottom, z2], tone: 'main' },
      upright(x1, z1, bottom, top, 'main'),
      upright(x1, z2, bottom, top, 'main'),
      upright(x2, z2, bottom, top, 'main'),
      ...loop(ring(x1, z1, x2, z2, top), 'main'),
    ],
  };
}

/** Na planta, um arco varre a frente da esquerda para a direita e o outro, o fundo no sentido oposto. */
function planBirth(x: number, z: number) {
  const sweep = Math.min(1, Math.max(0, (x + 8) / 16));
  return (z >= 0 ? sweep : 1 - sweep) * 0.85;
}

export function createBuilding(detailed: boolean): Piece[] {
  const pieces: Piece[] = [];
  const add = (piece: Piece) => pieces.push(piece);

  const layerOf = (index: number): Layer =>
    index < 2 ? 'layer_terreo_podio' : index < 6 ? 'layer_torre_tipo' : 'layer_cobertura';
  /** Início da estrutura de cada pavimento; o ritmo encurta conforme o prédio sobe. */
  const RISE = [1.1, 1.22, 1.34, 1.44, 1.53, 1.61, 1.69, 1.75];

  const slab = (cells: Cell[], y: number, common: Pick<Piece, 'layer' | 'floor' | 'born'>) => {
    const edges = outline(cells);
    add({
      ...common,
      depth: -Infinity,
      faces: [
        ...cells.map(([x, z]) => ring(AXES[x], AXES[z], AXES[x + 1], AXES[z + 1], y)),
        ...edges.filter(({ side }) => seen(side)).map((edge) => wall(edge, y - SLAB, y)),
      ],
      segments: edges.flatMap(({ from, to, side }): Segment[] => [
        { a: [from[0], y, from[1]], b: [to[0], y, to[1]], tone: 'main' },
        ...(seen(side) ? [{ a: [from[0], y - SLAB, from[1]], b: [to[0], y - SLAB, to[1]], tone: 'fine' } as Segment] : []),
      ]),
    });
  };

  const nodesOf = (cells: Cell[]) => {
    const nodes = new Map<string, [number, number]>();
    for (const [x, z] of cells) {
      for (const [i, j] of [[x, z], [x + 1, z], [x, z + 1], [x + 1, z + 1]]) nodes.set(`${i},${j}`, [AXES[i], AXES[j]]);
    }
    return [...nodes.values()];
  };

  // Subsolo: contenção, sapatas e vigas baldrame.
  const under = { layer: 'layer_fundacao', floor: 0 } as const;
  const deep = -1.5;
  for (const [x, z] of nodesOf(ALL)) {
    const edge = x === MIN || x === MAX || z === MIN || z === MAX;
    if (!detailed && !edge) continue;
    const size = 0.42;
    const footing = box(x - size, z - size, x + size, z + size, deep - 0.4, deep);
    add({ ...under, ...footing, depth: depthOf(x, z), born: 0.8 + (x - MIN) * 0.01 });
    add({ ...under, faces: [], segments: [upright(x, z, deep, -SLAB, 'main')], depth: depthOf(x, z) + 0.01, born: 0.9 });
  }
  for (const line of detailed ? AXES : [MIN, MAX]) {
    for (let i = 0; i < 3; i += 1) {
      const middle = (AXES[i] + AXES[i + 1]) / 2;
      const beams: [Vec3, Vec3, number][] = [
        [[AXES[i], deep + 0.12, line], [AXES[i + 1], deep + 0.12, line], depthOf(middle, line)],
        [[line, deep + 0.12, AXES[i]], [line, deep + 0.12, AXES[i + 1]], depthOf(line, middle)],
      ];
      for (const [a, b, depth] of beams) add({ ...under, faces: [], segments: [{ a, b, tone: 'fine' }], depth, born: 0.86 });
    }
  }

  // Pavimentos: laje, pilares, vigas e, em camada própria, a fachada.
  PLANS.forEach((cells, index) => {
    const [bottom, top] = [HEIGHTS[index], HEIGHTS[index + 1]];
    const floor = index + 2;
    const layer = layerOf(index);
    const born = RISE[index];
    // A laje de cobertura do pavimento de baixo é o piso, inclusive nos terraços.
    slab(PLANS[Math.max(0, index - 1)], bottom, { layer, floor, born });

    for (const [x, z] of nodesOf(cells)) {
      add({ layer, floor, born: born + 0.03, depth: depthOf(x, z), faces: [], segments: [upright(x, z, bottom, top - SLAB, 'main')] });
    }
    // Vigas nos eixos; vãos vizinhos compartilham a mesma viga.
    const beams = new Map<string, Segment>();
    for (const [x, z] of cells) {
      for (const beam of loop(ring(AXES[x], AXES[z], AXES[x + 1], AXES[z + 1], top - BEAM), 'fine')) {
        beams.set([beam.a, beam.b].map(String).sort().join('|'), beam);
      }
    }
    for (const beam of beams.values()) {
      const [x, z] = [(beam.a[0] + beam.b[0]) / 2, (beam.a[2] + beam.b[2]) / 2];
      add({ layer, floor, born: born + 0.06, depth: depthOf(x, z), faces: [], segments: [beam] });
    }

    const skin = 1.5 + index * 0.05;
    for (const edge of outline(cells)) {
      if (!seen(edge.side)) continue;
      const { from, to, side } = edge;
      const segments: Segment[] = loop(wall(edge, bottom, top - SLAB), 'fine');
      const mix = (t: number): [number, number] => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
      // Esquadrias na frente; brises verticais na lateral.
      const parts = side === 'front' ? (detailed ? 4 : 2) : detailed ? 7 : 2;
      for (let i = 1; i < parts; i += 1) segments.push(upright(...mix(i / parts), bottom, top - SLAB, 'fine'));
      if (side === 'front' && detailed) {
        const sill = bottom + (top - bottom) * 0.36;
        segments.push({ a: [from[0], sill, from[1]], b: [to[0], sill, to[1]], tone: 'fine' });
      }
      add({
        layer: 'layer_fachada', floor, born: skin, faces: [wall(edge, bottom, top - SLAB)], segments,
        depth: depthOf((from[0] + to[0]) / 2, (from[1] + to[1]) / 2) + 0.02,
      });
    }

    // Guarda-corpos onde o pavimento recua e sobra terraço.
    const below = PLANS[Math.max(0, index - 1)];
    if (below.length > cells.length) {
      const terrace = below.filter(([x, z]) => !cells.some(([cx, cz]) => cx === x && cz === z));
      const rim = outline(below).filter(({ from, to }) => terrace.some(([x, z]) =>
        from[0] >= AXES[x] && to[0] <= AXES[x + 1] && from[1] >= AXES[z] && to[1] <= AXES[z + 1]));
      for (const { from, to } of rim) {
        add({
          layer: 'layer_fachada', floor, born: skin, faces: [],
          depth: depthOf((from[0] + to[0]) / 2, (from[1] + to[1]) / 2) + 0.03,
          segments: [
            { a: [from[0], bottom + PARAPET, from[1]], b: [to[0], bottom + PARAPET, to[1]], tone: 'fine' },
            upright(from[0], from[1], bottom, bottom + PARAPET, 'fine'),
            upright(to[0], to[1], bottom, bottom + PARAPET, 'fine'),
          ],
        });
      }
    }
  });

  // Cobertura: laje, platibanda e barrilete.
  const roof = { layer: 'layer_cobertura', floor: LEVELS.length - 1 } as const;
  slab(PENTHOUSE, HEIGHT, { ...roof, born: 1.8 });
  for (const { from, to } of outline(PENTHOUSE)) {
    add({
      ...roof, born: 1.84, faces: [],
      depth: depthOf((from[0] + to[0]) / 2, (from[1] + to[1]) / 2),
      segments: [{ a: [from[0], HEIGHT + 0.25, from[1]], b: [to[0], HEIGHT + 0.25, to[1]], tone: 'main' }, upright(from[0], from[1], HEIGHT, HEIGHT + 0.25, 'fine')],
    });
  }
  add({ ...roof, ...box(1.7, -3.4, 3.4, -1.9, HEIGHT, HEIGHT + 0.95), depth: depthOf(2.5, -2.6), born: 1.86 });

  // Núcleo rígido: um trecho por nível, do subsolo ao topo.
  const levels = [deep, ...HEIGHTS, HEIGHT + 0.5];
  for (let i = 0; i < levels.length - 1; i += 1) {
    const [bottom, top] = [levels[i], levels[i + 1]];
    const { x1, x2, z1, z2 } = CORE;
    const shaft = box(x1, z1, x2, z2, bottom, top);
    // Lances de escada em zigue-zague na face da frente.
    if (detailed) {
      const middle = (bottom + top) / 2;
      shaft.segments.push(
        { a: [x1, bottom, z2], b: [x2, middle, z2], tone: 'fine' },
        { a: [x2, middle, z2], b: [x1, top, z2], tone: 'fine' },
      );
    }
    add({
      ...shaft, layer: 'layer_nucleo_roxo', floor: i === 0 ? 0 : i + 1, stretch: i < levels.length - 2,
      depth: depthOf((x1 + x2) / 2, (z1 + z2) / 2), born: 1 + i * 0.075,
    });
  }

  // Grid de referência, eixos com balões e cotas sem valores.
  const line = (a: Vec3, b: Vec3, tone: Segment['tone'] = 'fine') => add({
    layer: 'layer_grid_cotas', floor: 1, depth: 0, faces: [], segments: [{ a, b, tone }],
    born: planBirth((a[0] + b[0]) / 2, (a[2] + b[2]) / 2),
  });
  const balloon = (x: number, z: number, text: string) => {
    const steps = detailed ? 14 : 8;
    const points = Array.from({ length: steps }, (_, i): Vec3 => {
      const angle = (i / steps) * Math.PI * 2;
      return [x + 0.42 * Math.cos(angle), 0, z + 0.42 * Math.sin(angle)];
    });
    add({ layer: 'layer_grid_cotas', floor: 1, depth: 0, faces: [], segments: loop(points, 'main'), born: planBirth(x, z), label: { at: [x, 0, z], text } });
  };
  AXES.forEach((axis, i) => {
    for (const [from, to] of [[-5.4, 0], [0, 6.2]]) {
      line([axis, 0, from], [axis, 0, to]);
      line([-(to === 0 ? 6.2 : 0), 0, axis], [to === 0 ? 0 : 5.4, 0, axis]);
    }
    balloon(axis, 6.62, 'ABCD'[i]);
    balloon(-6.62, axis, String(4 - i));
    // Marcas das linhas de cota.
    line([axis - 0.12, 0, 5.32], [axis + 0.12, 0, 5.08], 'main');
    line([-5.32, 0, axis - 0.12], [-5.08, 0, axis + 0.12], 'main');
    if (i === 0) return;
    line([AXES[i - 1], 0, 5.2], [axis, 0, 5.2]);
    line([-5.2, 0, AXES[i - 1]], [-5.2, 0, axis]);
  });
  if (detailed) {
    for (let step = -5.2; step <= 5.3; step += 2.6) {
      if (AXES.some((axis) => Math.abs(axis - step) < 0.1)) continue;
      line([step, 0, -5.4], [step, 0, 5.2]);
      line([-5.2, 0, step], [5.4, 0, step]);
    }
  }

  return pieces.sort((a, b) => a.floor - b.floor || a.depth - b.depth);
}
