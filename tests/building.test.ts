import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBuilding } from '../src/scripts/building/geometry.ts';
import { createFlight, createRoute, distanceAt, lengthOf, trailAt, type Point } from '../src/scripts/building/flight.ts';

const mark: Point[] = Array.from({ length: 24 }, (_, i) => [700 + i * 15, 420 - Math.sin((i / 23) * Math.PI) * 20]);
const near = (a: Point, b: Point) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01, `${a} ≠ ${b}`);

test('a planta nasce antes da subida e tudo termina antes da descida', () => {
  for (const { a, b, born } of createBuilding(true)) {
    assert.ok([...a, ...b, born].every(Number.isFinite));
    if (a[1] === 0 && b[1] === 0) assert.ok(born >= 0 && born < 1);
    else assert.ok(born >= 1 && born <= 2);
  }
});

test('a versão de celular tem menos traços', () => {
  assert.ok(createBuilding(false).length < createBuilding(true).length * 0.8);
});

for (const index of [0, 1]) {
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
