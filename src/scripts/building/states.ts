import { STEPS } from './geometry.ts';

/** Segundos da entrada: planta, subida em cascata e pouso dos arcos. */
export const PACE = { plan: 0.5, rise: 1.8, land: 0.8, mobile: 0.7, hurry: 4 };

/** A obra passa um pouco de STEPS para o violeta das últimas peças esfriar. */
export const BUILD_END = STEPS + 0.35;

export interface State {
  yaw: number;
  pitch: number;
  /** Opacidade geral do traço. */
  ink: number;
  /** Opacidade da planta: eixos e cotas. */
  grid: number;
}

/** Ajuste aqui a câmera e a presença do prédio em cada momento. */
const STATES: State[] = [
  { yaw: 0.76, pitch: 0.48, ink: 1, grid: 0.5 }, // Hero
  { yaw: 0.7, pitch: 0.54, ink: 1, grid: 1 }, // Projetos
  { yaw: 0.84, pitch: 0.5, ink: 1, grid: 0.8 }, // Serviços
  { yaw: 0.92, pitch: 0.46, ink: 1, grid: 0.6 }, // Sobre nós
  { yaw: 0.78, pitch: 0.42, ink: 1, grid: 1 }, // Contato
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
export const smooth = (t: number) => t * t * (3 - 2 * t);

/** Trecho atual entre dois estados, com a transição já suavizada. */
export function between(position: number, count: number) {
  const place = clamp(position, 0, count - 1);
  const from = Math.min(count - 2, Math.floor(place));
  return { from, to: from + 1, t: smooth(place - from) };
}

/** Câmera em uma posição: 0 = hero, 1 = projetos, 2 = serviços, 3 = sobre, 4 = contato. */
export function stateAt(position: number): State {
  const { from, to, t } = between(position, STATES.length);
  const [a, b] = [STATES[from], STATES[to]];
  return { yaw: lerp(a.yaw, b.yaw, t), pitch: lerp(a.pitch, b.pitch, t), ink: lerp(a.ink, b.ink, t), grid: lerp(a.grid, b.grid, t) };
}

/** Ponto da rolagem em que a obra chega a um certo avanço. */
export interface Cue {
  y: number;
  build: number;
}

/**
 * Liga a obra ao conteúdo: o prédio se recolhe em `leave` e cada grupo o leva até `until`,
 * dividindo o avanço por igual entre os seus elementos (`spots`, em pixels de rolagem).
 */
export function createCues(leave: { from: number; to: number }, groups: { until: number; spots: number[] }[], end: number): Cue[] {
  const cues: Cue[] = [{ y: leave.from, build: BUILD_END }, { y: leave.to, build: 0 }];
  let built = 0;
  for (const { until, spots } of groups) {
    spots.forEach((spot, i) => {
      const y = Math.max(cues[cues.length - 1].y, Math.min(end, spot));
      cues.push({ y, build: built + ((until - built) * (i + 1)) / spots.length });
    });
    built = until;
  }
  return cues;
}

/** Avanço da obra, de 0 a BUILD_END, na rolagem `y`. */
export function buildAt(cues: Cue[], y: number): number {
  let last = cues[0];
  for (const cue of cues) {
    if (cue.y > y) return cue === last ? cue.build : lerp(last.build, cue.build, (y - last.y) / (cue.y - last.y));
    last = cue;
  }
  return last.build;
}

export interface Anchor {
  from: number;
  to: number;
}

/** Trecho de rolagem de cada transição: começa quando a seção aponta e termina quando chega ao topo. */
export function createAnchors(tops: number[], viewport: number, end: number): Anchor[] {
  let previous = 0;
  return tops.map((top) => {
    // 100 px cobre o recuo do cabeçalho fixo, onde os links do menu param.
    const to = Math.max(previous, Math.min(end, top - Math.max(100, viewport * 0.14)));
    const from = clamp(top - viewport * 0.85, previous, Math.max(previous, to - viewport * 0.25));
    previous = to;
    return { from, to };
  });
}

export function scrollPosition(anchors: Anchor[], y: number): number {
  return anchors.reduce((sum, { from, to }) => sum + (to > from ? clamp((y - from) / (to - from), 0, 1) : 0), 0);
}
