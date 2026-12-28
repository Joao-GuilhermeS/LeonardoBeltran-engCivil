import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GROWTH, LAYERS, LEVELS, createBuilding, type Layer, type Piece } from '../src/scripts/building/geometry.ts';
import { SPREAD, createAnchors, scrollPosition, stateAt } from '../src/scripts/building/states.ts';
import { createFlight, createRoute, distanceAt, lengthOf, trailAt, type Point } from '../src/scripts/building/flight.ts';

const mark: Point[] = Array.from({ length: 24 }, (_, i) => [700 + i * 15, 420 - Math.sin((i / 23) * Math.PI) * 20]);
const near = (a: Point, b: Point) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01, `${a} ≠ ${b}`);

const building = createBuilding(true);
const ofLayer = (layer: Layer) => building.filter((piece) => piece.layer === layer);
const pointsOf = (pieces: Piece[]) => pieces.flatMap(({ faces, segments }) => [...faces.flat(), ...segments.flatMap(({ a, b }) => [a, b])]);
const range = (pieces: Piece[], axis: 0 | 1 | 2) => {
  const values = pointsOf(pieces).map((point) => point[axis]);
  return [Math.min(...values), Math.max(...values)];
};
const hasColumnAt = (pieces: Piece[], x: number, z: number) =>
  pieces.some(({ segments }) => segments.some(({ a, b }) => a[1] !== b[1] && a[0] === x && b[0] === x && a[2] === z && b[2] === z));

test('o edifício tem as sete camadas, com coordenadas válidas', () => {
  for (const layer of LAYERS) assert.ok(ofLayer(layer).length > 0, layer);
  assert.ok(pointsOf(building).flat().every(Number.isFinite));
});

test('a torre é um L e o pódio ocupa todos os vãos', () => {
  const [left, right] = range(ofLayer('layer_terreo_podio'), 0);
  const [, front] = range(ofLayer('layer_terreo_podio'), 2);
  const tower = ofLayer('layer_torre_tipo');
  assert.ok(hasColumnAt(ofLayer('layer_terreo_podio'), left, front));
  assert.ok(!hasColumnAt(tower, left, front));
  assert.ok(hasColumnAt(tower, right, front));
  assert.deepEqual([...new Set(tower.map(({ floor }) => LEVELS[floor]))], ['andar_03', 'andar_04', 'andar_05', 'andar_06']);
});

test('o último pavimento é recuado e a fundação fica abaixo do solo', () => {
  const top = ofLayer('layer_cobertura').filter(({ floor }) => LEVELS[floor] === 'andar_08');
  const [towerStart, towerEnd] = range(ofLayer('layer_torre_tipo'), 2);
  const [topStart, topEnd] = range(top, 2);
  assert.ok(topEnd - topStart < towerEnd - towerStart);
  assert.ok(range(ofLayer('layer_fundacao'), 1)[1] <= 0);
});

test('a cascata sobe na ordem das camadas e termina antes do pouso', () => {
  const order: Layer[] = ['layer_grid_cotas', 'layer_fundacao', 'layer_nucleo_roxo', 'layer_terreo_podio', 'layer_torre_tipo', 'layer_cobertura'];
  const starts = order.map((layer) => Math.min(...ofLayer(layer).map(({ born }) => born)));
  assert.deepEqual(starts, [...starts].sort((a, b) => a - b));
  assert.ok(building.every(({ born }) => born >= 0 && born + GROWTH <= 2.0001));
});

test('as peças vêm na ordem de pintura, de baixo para cima', () => {
  building.slice(1).forEach(({ floor }, i) => assert.ok(floor >= building[i].floor));
});

test('a versão de celular tem menos traços', () => {
  const count = (pieces: Piece[]) => pieces.reduce((sum, { segments }) => sum + segments.length, 0);
  assert.ok(count(createBuilding(false)) < count(building) * 0.8);
});

test('hero e contato ficam montados, projetos se separa e serviços expõe a estrutura', () => {
  assert.equal(stateAt(0).spread, 0);
  assert.equal(stateAt(4).spread, 0);
  assert.equal(stateAt(4).alpha.layer_grid_cotas, 1);
  assert.equal(stateAt(1).spread, 1);
  assert.ok(stateAt(2).alpha.layer_fachada <= 0.15);
});

test('a separação cresce a cada pavimento', () => {
  SPREAD.slice(1).forEach((offset, i) => assert.ok(offset >= SPREAD[i]));
  assert.equal(SPREAD.length, LEVELS.length);
});

test('os estados mudam sem saltos e aceitam posições fora do intervalo', () => {
  for (let position = 0; position < 4; position += 0.01) {
    const [now, next] = [stateAt(position), stateAt(position + 0.01)];
    assert.ok(Math.abs(now.spread - next.spread) < 0.03);
    for (const layer of LAYERS) assert.ok(Math.abs(now.alpha[layer] - next.alpha[layer]) < 0.03);
  }
  assert.deepEqual(stateAt(-1), stateAt(0));
  assert.deepEqual(stateAt(9), stateAt(4));
});

test('a câmera nunca sai do quadrante que mantém a ordem das faces', () => {
  for (let position = 0; position <= 4; position += 0.05) {
    const { yaw, pitch } = stateAt(position);
    assert.ok(yaw > 0.3 && yaw < Math.PI / 2 - 0.3);
    assert.ok(pitch > 0.2 && pitch < 1.2);
  }
});

test('cada seção completa seu estado, inclusive contato no fim da página', () => {
  const viewport = 900;
  const tops = [900, 2500, 3900, 4900];
  const end = 4900 + 480 - viewport;
  const anchors = createAnchors(tops, viewport, end);
  assert.equal(scrollPosition(anchors, 0), 0);
  // Os links do menu param 84 px acima da seção.
  tops.slice(0, 3).forEach((top, i) => assert.equal(scrollPosition(anchors, top - 84), i + 1));
  assert.equal(scrollPosition(anchors, end), 4);
  assert.equal(scrollPosition(anchors, 1700), 1);
});

test('a posição sempre avança com a rolagem, mesmo com seções curtas', () => {
  for (const [tops, end] of [[[900, 2500, 3900, 4900], 4480], [[600, 800, 950, 1100], 700], [[900, 1000, 1100, 1200], 0]] as [number[], number][]) {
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
