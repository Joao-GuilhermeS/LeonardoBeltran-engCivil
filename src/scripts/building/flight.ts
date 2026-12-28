import { HEIGHT, ORBIT, TURNS, type Vec3 } from './geometry.ts';

export type Point = [number, number];

const PLAN_STEPS = 40;
const RISE_STEPS = 160;
const DESCENT_STEPS = 40;

function spline(points: Vec3[], steps: number): Vec3[] {
  const at = (i: number) => points[Math.min(points.length - 1, Math.max(0, i))];
  return Array.from({ length: steps }, (_, step) => {
    const position = (step / steps) * (points.length - 1);
    const i = Math.floor(position);
    const t = position - i;
    return [0, 1, 2].map((axis) => {
      const [p, q, r, s] = [at(i - 1)[axis], at(i)[axis], at(i + 1)[axis], at(i + 2)[axis]];
      return 0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3);
    }) as Vec3;
  });
}

/** Trecho 3D de cada arco: percorre a planta e sobe em hélice. O último ponto é o topo. */
export function createRoute(index: number): Vec3[] {
  const start = index * Math.PI;
  // Um arco entra pela frente e o outro, espelhado, pelo fundo; ambos já chegam tangentes à hélice.
  const side = index === 0 ? 1 : -1;
  const plan = [[-20, 8], [-11, 7.6], [-4, 7.1], [1.5, 6.3], [ORBIT.x * Math.cos(0.6), ORBIT.z * Math.sin(0.6)], [ORBIT.x, 0]]
    .map(([x, z]): Vec3 => [x * side, 0, z * side]);
  const rise = Array.from({ length: RISE_STEPS + 1 }, (_, step): Vec3 => {
    const u = step / RISE_STEPS;
    const angle = start - 2 * Math.PI * TURNS * u;
    return [ORBIT.x * Math.cos(angle), HEIGHT * 1.1 * u, ORBIT.z * Math.sin(angle)];
  });
  return [...spline(plan, PLAN_STEPS), ...rise];
}

export interface Flight {
  points: Point[];
  lengths: number[];
}

const unit = ([x, y]: Point): Point => {
  const size = Math.hypot(x, y) || 1;
  return [x / size, y / size];
};

/** Une o percurso projetado na tela ao arco do logo, em uma única curva contínua. */
export function createFlight(route: Point[], mark: Point[]): Flight {
  const from = route[route.length - 1];
  const before = route[route.length - 4];
  const to = mark[0];
  const reach = Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.6;
  const leave = unit([from[0] - before[0], from[1] - before[1]]);
  const arrive = unit([mark[1][0] - to[0], mark[1][1] - to[1]]);
  const c1: Point = [from[0] + leave[0] * reach, from[1] + leave[1] * reach];
  const c2: Point = [to[0] - arrive[0] * reach, to[1] - arrive[1] * reach];
  const descent = Array.from({ length: DESCENT_STEPS - 1 }, (_, step): Point => {
    const t = (step + 1) / DESCENT_STEPS;
    const m = 1 - t;
    const mix = (axis: 0 | 1) =>
      m ** 3 * from[axis] + 3 * m * m * t * c1[axis] + 3 * m * t * t * c2[axis] + t ** 3 * to[axis];
    return [mix(0), mix(1)];
  });
  const points = [...route, ...descent, ...mark];
  const lengths = [0];
  for (let i = 1; i < points.length; i += 1) {
    lengths.push(lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }
  return { points, lengths };
}

/** Converte a etapa (0–1 planta, 1–2 subida, 2–3 descida) em distância percorrida. */
export function distanceAt({ lengths }: Flight, stage: number): number {
  const top = PLAN_STEPS + RISE_STEPS;
  const total = lengths[lengths.length - 1];
  if (stage >= 3) return total;
  if (stage >= 2) return lengths[top] + (total - lengths[top]) * (stage - 2);
  const index = stage <= 1 ? Math.max(0, stage) * PLAN_STEPS : PLAN_STEPS + (stage - 1) * RISE_STEPS;
  const i = Math.floor(index);
  return lengths[i] + (lengths[i + 1] - lengths[i]) * (index - i);
}

/** Recorta o rastro visível: `size` pixels atrás da ponta. */
export function trailAt({ points, lengths }: Flight, head: number, size: number): Point[] {
  const tail = Math.max(0, head - size);
  const at = (distance: number): Point => {
    let i = 1;
    while (i < lengths.length - 1 && lengths[i] < distance) i += 1;
    const span = lengths[i] - lengths[i - 1] || 1;
    const t = Math.min(1, Math.max(0, (distance - lengths[i - 1]) / span));
    return [
      points[i - 1][0] + (points[i][0] - points[i - 1][0]) * t,
      points[i - 1][1] + (points[i][1] - points[i - 1][1]) * t,
    ];
  };
  return [at(tail), ...points.filter((_, i) => lengths[i] > tail && lengths[i] < head), at(head)];
}

export const lengthOf = (points: Point[]) =>
  points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);
