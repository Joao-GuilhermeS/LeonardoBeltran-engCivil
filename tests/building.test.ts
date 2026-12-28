import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BUILD_GROWTH, GROWTH, LAYERS, LEVELS, STEPS, createBuilding, type Layer, type Piece } from '../src/scripts/building/geometry.ts';
import { BUILD_END, buildAt, createAnchors, createCues, scrollPosition, stateAt } from '../src/scripts/building/states.ts';
import { createFlight, createRoute, distanceAt, lengthOf, trailAt, type Point } from '../src/scripts/building/flight.ts';

const mark: Point[] = Array.from({ length: 24 }, (_, i) => [700 + i * 15, 420 - Math.sin((i / 23) * Math.PI) * 20]);
const near = (a: Point, b: Point) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01, `${a} ≠ ${b}`);

const building = createBuilding(true);
const ofLayer = (layer: Layer) => building.filter((piece) => piece.layer === layer);
const ofLevel = (level: (typeof LEVELS)[number]) => building.filter(({ floor }) => LEVELS[floor] === level);
const pointsOf = (pieces: Piece[]) => pieces.flatMap(({ faces, segments }) => [...faces.flat(), ...segments.flatMap(({ a, b }) => [a, b])]);
const range = (pieces: Piece[], axis: 0 | 1 | 2) => {
  const values = pointsOf(pieces).map((point) => point[axis]);
  return [Math.min(...values), Math.max(...values)];
};
const columnNear = (pieces: Piece[], x: number, z: number) =>
  pieces.some((piece) => piece.motion === 'grow' && pointsOf([piece]).every((p) => Math.abs(p[0] - x) < 0.4 && Math.abs(p[2] - z) < 0.4));

test('o edifício tem as sete camadas, com coordenadas válidas', () => {
  for (const layer of LAYERS) assert.ok(ofLayer(layer).length > 0, layer);
  assert.ok(pointsOf(building).flat().every(Number.isFinite));
});

test('pódio e torre são um L aberto para a câmera', () => {
  for (const level of ['terreo', 'andar_03'] as const) {
    assert.ok(columnNear(ofLevel(level), -4, 0) && columnNear(ofLevel(level), 0, 4), level);
    assert.ok(!columnNear(ofLevel(level), -4, 4), level);
  }
});

test('os terraços recuam a cada pavimento e a fundação fica abaixo do solo', () => {
  const reach = (['andar_06', 'andar_07', 'andar_08', 'andar_09'] as const).map((level) =>
    Math.max(...ofLevel(level).filter(({ motion, layer }) => motion === 'grow' && layer !== 'layer_fachada').flatMap((piece) => pointsOf([piece]).map((p) => p[2]))));
  reach.slice(1).forEach((value, i) => assert.ok(value < reach[i]));
  assert.ok(range(ofLayer('layer_fundacao'), 1)[1] <= 0);
});

test('cada etapa acrescenta peças e termina antes da seguinte', () => {
  for (let step = 1; step <= STEPS; step += 1) {
    const pieces = building.filter((piece) => piece.step === step);
    assert.ok(pieces.length > 0, `etapa ${step}`);
    for (const { build } of pieces) assert.ok(build >= step - 1 && build + BUILD_GROWTH <= step, `etapa ${step}`);
  }
});

test('nada flutua: a estrutura de um nível nasce depois da do nível de baixo', () => {
  const start = (floor: number) => Math.min(...building.filter((p) => p.floor === floor && p.motion === 'grow' && p.layer !== 'layer_nucleo_roxo' && p.step !== 4).map((p) => p.build));
  for (let floor = LEVELS.indexOf('andar_02'); floor <= LEVELS.indexOf('andar_09'); floor += 1) assert.ok(start(floor) > start(floor - 1), LEVELS[floor]);
});

test('na entrada, a planta vem primeiro e tudo termina antes do pouso', () => {
  const grid = ofLayer('layer_grid_cotas').map(({ born }) => born);
  assert.ok(Math.max(...grid) < 1);
  assert.ok(building.every(({ born }) => born >= 0 && born + GROWTH <= 2.0001));
});

test('as peças vêm na ordem de pintura, de baixo para cima', () => {
  building.slice(1).forEach(({ floor }, i) => assert.ok(floor >= building[i].floor));
});

test('nada do mesmo nível é pintado sobre o núcleo, que fica no canto aberto do L', () => {
  for (const core of ofLayer('layer_nucleo_roxo')) {
    const rest = building.filter(({ floor, layer }) => floor === core.floor && layer !== 'layer_nucleo_roxo');
    assert.ok(rest.every(({ depth }) => depth < core.depth), LEVELS[core.floor]);
  }
});

test('a versão de celular tem menos traços', () => {
  const count = (pieces: Piece[]) => pieces.reduce((sum, { segments }) => sum + segments.length, 0);
  assert.ok(count(createBuilding(false)) < count(building) * 0.8);
});

const cues = createCues({ from: 90, to: 400 }, [
  { until: 2, spots: [900, 1400, 1900] },
  { until: 4, spots: [2600, 2600, 2900, 2900] },
  { until: BUILD_END, spots: [3600] },
], 4000);

test('ao sair da hero o prédio se recolhe à planta', () => {
  assert.equal(buildAt(cues, 0), BUILD_END);
  assert.equal(buildAt(cues, 90), BUILD_END);
  assert.equal(buildAt(cues, 400), 0);
});

test('cada card conclui a sua parte da obra ao chegar ao centro da tela', () => {
  assert.ok(Math.abs(buildAt(cues, 900) - 2 / 3) < 1e-9);
  assert.equal(buildAt(cues, 1900), 2);
  assert.equal(buildAt(cues, 2900), 4);
  assert.equal(buildAt(cues, 3600), BUILD_END);
  assert.equal(buildAt(cues, 9000), BUILD_END);
});

test('a obra só avança ao descer e termina mesmo se a página acabar antes', () => {
  for (const end of [4000, 2700, 1000]) {
    const list = createCues({ from: 90, to: 400 }, [{ until: 2, spots: [900, 1900] }, { until: BUILD_END, spots: [2600, 3600] }], end);
    let last = -1;
    for (let y = 400; y <= end; y += 5) {
      const build = buildAt(list, y);
      assert.ok(build >= last);
      last = build;
    }
    assert.equal(last, BUILD_END);
  }
});

test('a câmera muda sem saltos e nunca sai do quadrante da ordem das faces', () => {
  for (let position = -0.5; position <= 5; position += 0.01) {
    const [now, next] = [stateAt(position), stateAt(position + 0.01)];
    assert.ok(Math.abs(now.yaw - next.yaw) < 0.02 && Math.abs(now.ink - next.ink) < 0.03);
    assert.ok(now.yaw > 0.5 && now.yaw < 1.1);
    assert.ok(now.pitch > 0.3 && now.pitch < 1);
  }
});

test('o enquadramento percorre a hero e as seções, inclusive contato no fim da página', () => {
  const tops = [900, 2900, 3900, 4900];
  const end = 4900 + 480 - 900;
  const anchors = createAnchors(tops, 900, end);
  assert.equal(scrollPosition(anchors, 0), 0);
  // Os links do menu param 84 px acima da seção.
  tops.slice(0, 3).forEach((top, i) => assert.equal(scrollPosition(anchors, top - 84), i + 1));
  assert.equal(scrollPosition(anchors, end), 4);
});

test('a posição sempre avança com a rolagem, mesmo com seções curtas', () => {
  const cases: [number[], number][] = [[[900, 2900, 3900, 4900], 4480], [[600, 700, 800, 900], 1000], [[900, 1000, 1100, 1200], 0]];
  for (const [tops, end] of cases) {
    const anchors = createAnchors(tops, 900, end);
    let last = 0;
    for (let y = 0; y <= end; y += 5) {
      const position = scrollPosition(anchors, y);
      assert.ok(Number.isFinite(position) && position >= last);
      last = position;
    }
  }
});

for (const index of [0, 1]) {
  test(`arco ${index} passa da planta à hélice sem quinas`, () => {
    const route = createRoute(index);
    for (let i = 1; i < route.length - 1; i += 1) {
      const [u, v] = [[0, 1, 2].map((k) => route[i][k] - route[i - 1][k]), [0, 1, 2].map((k) => route[i + 1][k] - route[i][k])];
      const cosine = u.reduce((sum, value, k) => sum + value * v[k], 0) / (Math.hypot(...u) * Math.hypot(...v));
      assert.ok(cosine > Math.cos(0.4), `quina no ponto ${i}`);
    }
  });

  const flight = createFlight(createRoute(index).map(([x, y, z]): Point => [800 + x * 30 + z * 9, 600 - y * 40 + z * 12]), mark);

  test(`arco ${index} estaciona exatamente sobre o logo`, () => {
    const trail = trailAt(flight, distanceAt(flight, 3), lengthOf(mark));
    near(trail[0], mark[0]);
    near(trail[trail.length - 1], mark[mark.length - 1]);
    assert.ok(Math.abs(lengthOf(trail) - lengthOf(mark)) < 0.01);
  });

  test(`arco ${index} avança sem saltos nem recuos`, () => {
    let last = -1;
    for (let stage = 0; stage <= 3; stage += 0.01) {
      const distance = distanceAt(flight, stage);
      assert.ok(distance >= last && distance - last < 120);
      last = distance;
    }
  });
}
