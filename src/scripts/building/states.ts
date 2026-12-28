import type { Layer } from './geometry.ts';

/** Deslocamento vertical de cada nível (ver LEVELS) com a vista totalmente explodida. */
export const SPREAD = [-1.9, 0, 0, 0.9, 2, 2.7, 3.4, 4.1, 5.2, 5.9, 6.6];

/** Segundos da entrada: planta, subida em cascata e pouso dos arcos. */
export const PACE = { plan: 0.5, rise: 1.8, land: 0.8, mobile: 0.7, hurry: 4 };

export interface State {
  /** 0 = montado, 1 = explodido. */
  spread: number;
  /** Quanto a fachada sobe ao se soltar da estrutura. */
  lift: number;
  yaw: number;
  pitch: number;
  /** Opacidade geral das linhas. */
  ink: number;
  alpha: Record<Layer, number>;
  /** Quanto cada camada puxa para o violeta. */
  focus: Record<Layer, number>;
}

/** Valores na ordem de LAYERS: grid, fundação, núcleo, pódio, torre, cobertura, fachada. */
const by = (grid: number, foundation: number, core: number, podium: number, tower: number, roof: number, skin: number): Record<Layer, number> => ({
  layer_grid_cotas: grid,
  layer_fundacao: foundation,
  layer_nucleo_roxo: core,
  layer_terreo_podio: podium,
  layer_torre_tipo: tower,
  layer_cobertura: roof,
  layer_fachada: skin,
});

/** Ajuste aqui o comportamento de cada seção. */
const STATES: State[] = [
  // Hero: montado.
  { spread: 0, lift: 0, yaw: 0.72, pitch: 0.44, ink: 1, alpha: by(0.5, 0.7, 1, 1, 1, 1, 1), focus: by(0, 0, 1, 0, 0, 0, 0) },
  // Projetos: vista explodida.
  { spread: 1, lift: 0, yaw: 0.86, pitch: 0.4, ink: 0.95, alpha: by(0.35, 1, 1, 1, 1, 1, 1), focus: by(0, 0, 1, 0, 0.7, 0, 0) },
  // Serviços: estrutura exposta.
  { spread: 0.35, lift: 1.4, yaw: 0.62, pitch: 0.5, ink: 0.95, alpha: by(0.35, 1, 1, 1, 1, 1, 0.1), focus: by(0, 0, 1, 0, 0, 0, 0) },
  // Sobre nós: reencaixe.
  { spread: 0.1, lift: 0, yaw: 0.8, pitch: 0.42, ink: 0.85, alpha: by(0.5, 0.8, 1, 1, 1, 1, 0.9), focus: by(0, 0, 1, 0.35, 0.35, 0, 0) },
  // Contato: projeto executivo.
  { spread: 0, lift: 0, yaw: 0.7, pitch: 0.52, ink: 1, alpha: by(1, 0.8, 1, 1, 1, 1, 1), focus: by(0.35, 0, 1, 0, 0, 0, 0) },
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

/** Estado do prédio em uma posição: 0 = hero, 1 = projetos… 4 = contato. */
export function stateAt(position: number): State {
  const { from, to, t } = between(position, STATES.length);
  const [a, b] = [STATES[from], STATES[to]];
  const mix = (key: 'alpha' | 'focus') =>
    Object.fromEntries(Object.entries(a[key]).map(([layer, value]) => [layer, lerp(value, b[key][layer as Layer], t)])) as Record<Layer, number>;
  return {
    spread: lerp(a.spread, b.spread, t),
    lift: lerp(a.lift, b.lift, t),
    yaw: lerp(a.yaw, b.yaw, t),
    pitch: lerp(a.pitch, b.pitch, t),
    ink: lerp(a.ink, b.ink, t),
    alpha: mix('alpha'),
    focus: mix('focus'),
  };
}

export interface Anchor {
  from: number;
  to: number;
}

/**
 * Trecho de rolagem de cada transição: começa quando a seção aponta na tela
 * e termina quando ela chega ao topo. Entre um trecho e outro, o estado fica parado.
 */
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
