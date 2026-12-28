import { createFlight, createRoute, distanceAt, lengthOf, trailAt, type Point } from './flight.ts';
import { HEIGHT, createBuilding, type Vec3 } from './geometry.ts';

interface Pose {
  x: number;
  y: number;
  /** Altura do prédio na tela, em pixels. */
  size: number;
  yaw: number;
  pitch: number;
  alpha: number;
}

const INK = '#1a1a1a';
const VIOLET = '#7b2cbf';
const REST = { yaw: 0.62, pitch: 0.36 };
const DISTANCE = 46;
const FADE = 320;

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function startBuilding(canvas: HTMLCanvasElement, hero: HTMLElement, logo: SVGSVGElement) {
  const context = canvas.getContext('2d');
  const arcs = [...logo.querySelectorAll<SVGPathElement>('.verth-official-arc')];
  const dock = () => { hero.dataset.arcsReady = ''; };
  if (!context || arcs.length !== 2) {
    dock();
    return;
  }

  const small = window.matchMedia('(max-width: 900px)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sections = ['projetos', 'servicos', 'sobre', 'contato']
    .map((id) => document.getElementById(id))
    .filter((element): element is HTMLElement => element !== null);
  const routes = [createRoute(0), createRoute(1)];
  let building = createBuilding(!small.matches);

  let width = 0;
  let height = 0;
  let frame = 0;
  let previous = 0;
  let clock = 0;
  let sway = 0;
  let docked = false;
  let dockedAt = 0;
  let scroll = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, small.matches ? 1.5 : 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  /** 0 = hero, 1 = primeira seção, 2 = segunda… com transição contínua entre os centros. */
  const scrollTarget = () => {
    const middle = window.innerHeight / 2;
    const centers = [hero, ...sections].map((element) => {
      const rect = element.getBoundingClientRect();
      return rect.top + rect.height / 2;
    });
    let index = 0;
    while (index < centers.length - 1 && centers[index + 1] <= middle) index += 1;
    if (index === centers.length - 1) return index;
    return index + clamp((middle - centers[index]) / (centers[index + 1] - centers[index]));
  };

  const poses = (mark: DOMRect): Pose[] => {
    const compact = small.matches;
    const h = height;
    return [
      { x: mark.left + mark.width / 2, y: mark.top + mark.height / 2, size: compact ? Math.min(h * 0.31, 330) : h * 0.66, ...REST, alpha: 1 },
      // Fachada, planta, estrutura e fachada final.
      { x: width * (compact ? 0.5 : 0.74), y: h * 0.55, size: h * (compact ? 0.7 : 1.05), yaw: Math.PI / 2 + 0.2, pitch: 0.06, alpha: 0.6 },
      { x: width * (compact ? 0.5 : 0.76), y: h * 0.42, size: h * (compact ? 0.7 : 0.95), yaw: 2.5, pitch: 1.3, alpha: 0.6 },
      { x: width * (compact ? 0.5 : 0.72), y: h * 0.52, size: h * (compact ? 0.7 : 0.95), yaw: 3.85, pitch: 0.5, alpha: 0.65 },
      { x: width * (compact ? 0.5 : 0.7), y: h * 0.52, size: h * (compact ? 0.65 : 0.9), yaw: Math.PI * 2 + 0.35, pitch: 0.2, alpha: 0.65 },
    ];
  };

  const poseAt = (list: Pose[], position: number): Pose => {
    const index = Math.min(list.length - 1, Math.floor(position));
    const from = list[index];
    const to = list[Math.min(list.length - 1, index + 1)];
    const t = smooth(position - index);
    return {
      x: lerp(from.x, to.x, t),
      y: lerp(from.y, to.y, t),
      size: lerp(from.size, to.size, t),
      yaw: lerp(from.yaw, to.yaw, t),
      pitch: lerp(from.pitch, to.pitch, t),
      alpha: lerp(from.alpha, to.alpha, t),
    };
  };

  const projector = (pose: Pose) => {
    const scale = pose.size / HEIGHT;
    const [sinYaw, cosYaw] = [Math.sin(pose.yaw), Math.cos(pose.yaw)];
    const [sinPitch, cosPitch] = [Math.sin(pose.pitch), Math.cos(pose.pitch)];
    return ([x, y, z]: Vec3): Point => {
      const lifted = y - HEIGHT / 2;
      const side = x * cosYaw + z * sinYaw;
      const front = z * cosYaw - x * sinYaw;
      const near = DISTANCE / (DISTANCE - (front * cosPitch + lifted * sinPitch));
      return [pose.x + side * scale * near, pose.y - (lifted * cosPitch - front * sinPitch) * scale * near];
    };
  };

  const markPoints = (path: SVGPathElement): Point[] => {
    const matrix = path.getScreenCTM();
    const total = path.getTotalLength();
    if (!matrix) return [[0, 0], [1, 0]];
    return Array.from({ length: 32 }, (_, i) => {
      const point = path.getPointAtLength((total * i) / 31).matrixTransform(matrix);
      return [point.x, point.y];
    });
  };

  const drawBuilding = (pose: Pose, stage: number) => {
    const project = projector(pose);
    const base = project([0, 0, 0]);
    const top = project([0, HEIGHT, 0]);
    const reach = Math.max(Math.abs(base[1] - top[1]), pose.size * 0.35);
    const ink = context.createLinearGradient(0, base[1], 0, base[1] - reach);
    ink.addColorStop(0, INK);
    ink.addColorStop(1, VIOLET);

    const settled = { main: new Path2D(), fine: new Path2D() };
    const fresh: { from: Point; to: Point; heat: number }[] = [];
    for (const { a, b, born, tone } of building) {
      const age = stage - born;
      if (age <= 0) continue;
      const from = project(a);
      const full = project(b);
      const drawn = clamp(age / 0.07);
      const to: Point = [lerp(from[0], full[0], drawn), lerp(from[1], full[1], drawn)];
      settled[tone].moveTo(...from);
      settled[tone].lineTo(...to);
      if (age < 0.3) fresh.push({ from, to, heat: 1 - age / 0.3 });
    }

    context.strokeStyle = ink;
    context.lineWidth = 1.1;
    context.globalAlpha = 0.34 * pose.alpha;
    context.stroke(settled.main);
    context.lineWidth = 0.8;
    context.globalAlpha = 0.15 * pose.alpha;
    context.stroke(settled.fine);

    context.strokeStyle = VIOLET;
    context.lineWidth = 1.5;
    for (const { from, to, heat } of fresh) {
      context.globalAlpha = heat * 0.75;
      context.beginPath();
      context.moveTo(...from);
      context.lineTo(...to);
      context.stroke();
    }
    context.globalAlpha = 1;
  };

  /** Clareia o prédio atrás do nome para manter a marca legível. */
  const clearBehindMark = (mark: DOMRect, strength: number) => {
    if (strength <= 0 || mark.bottom < 0) return;
    context.save();
    context.globalCompositeOperation = 'destination-out';
    context.translate(mark.left + mark.width / 2, mark.top + mark.height / 2);
    context.scale(1, 0.42);
    const radius = mark.width * 0.68;
    const veil = context.createRadialGradient(0, 0, 0, 0, 0, radius);
    veil.addColorStop(0, `rgba(0, 0, 0, ${0.86 * strength})`);
    veil.addColorStop(0.65, `rgba(0, 0, 0, ${0.7 * strength})`);
    veil.addColorStop(1, 'rgba(0, 0, 0, 0)');
    context.fillStyle = veil;
    context.fillRect(-radius, -radius, radius * 2, radius * 2);
    context.restore();
  };

  const drawArcs = (pose: Pose, stage: number, alpha: number) => {
    const project = projector(pose);
    const thickness = (logo.getBoundingClientRect().width / 330) * 4.5 * 0.58;
    arcs.forEach((path, index) => {
      const mark = markPoints(path);
      const flight = createFlight(routes[index].map(project), mark);
      const landing = smooth(clamp(stage - 2));
      const size = lengthOf(mark) * lerp(1.5, 1, landing);
      const trail = trailAt(flight, distanceAt(flight, stage), size);
      const first = trail[0];
      const last = trail[trail.length - 1];
      const color = context.createLinearGradient(first[0], first[1], last[0] + 0.01, last[1]);
      // Degradês opostos, como na assinatura original.
      color.addColorStop(0, index === 0 ? INK : VIOLET);
      color.addColorStop(1, index === 0 ? VIOLET : INK);
      context.globalAlpha = alpha * clamp(stage / 0.12);
      context.strokeStyle = color;
      context.lineWidth = thickness * lerp(1.2, 1, landing);
      context.lineJoin = 'round';
      context.beginPath();
      trail.forEach((point, i) => (i ? context.lineTo(...point) : context.moveTo(...point)));
      context.stroke();
    });
    context.globalAlpha = 1;
  };

  /** Segundos → etapa: planta, subida e descida, com chegada desacelerada. */
  const stageAt = (seconds: number) => {
    const pace = small.matches ? 0.7 : 1;
    const [plan, rise, land] = [1.1 * pace, 1.7 * pace, 1.3 * pace];
    if (seconds < plan) return seconds / plan;
    if (seconds < plan + rise) return 1 + (seconds - plan) / rise;
    const t = clamp((seconds - plan - rise) / land);
    return 2 + (1 - (1 - t) ** 2);
  };

  const finish = (now: number) => {
    if (docked) return;
    docked = true;
    dockedAt = now;
    dock();
  };

  const render = (now: number) => {
    const mark = logo.getBoundingClientRect();
    const still = reduced.matches;
    const stage = docked ? 3 : stageAt(clock);
    const pose = poseAt(poses(mark), still ? 0 : scroll);
    const inHero = clamp(1 - scroll);
    if (!still) {
      pose.yaw += Math.sin(sway * 0.22) * 0.32 * inHero + pointer.x * 0.12;
      pose.pitch += pointer.y * 0.05;
    }
    if (!docked) {
      // A câmera começa sobre a planta e desce enquanto o prédio sobe.
      const rising = smooth(clamp((stage - 0.7) / 1.3));
      pose.pitch = lerp(1.12, pose.pitch, rising);
      pose.yaw = lerp(-0.15, pose.yaw, rising);
    }
    context.clearRect(0, 0, width, height);
    drawBuilding(pose, docked ? 9 : stage);
    clearBehindMark(mark, clamp(stage - 1) * clamp(1 - scroll * 2));
    if (!docked) drawArcs(pose, stage, 1);
    else if (now - dockedAt < FADE) drawArcs(pose, 3, 1 - (now - dockedAt) / FADE);
  };

  const tick = (now: number) => {
    frame = 0;
    const elapsed = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
    previous = now;
    if (!docked) clock += elapsed;
    else sway += elapsed;

    const target = scrollTarget();
    const ease = 1 - Math.exp(-elapsed * 9);
    scroll += (target - scroll) * ease;
    pointer.x += (pointer.tx - pointer.x) * ease * 0.5;
    pointer.y += (pointer.ty - pointer.y) * ease * 0.5;

    if (!docked && (stageAt(clock) >= 3 || target > 0.35)) finish(now);
    render(now);

    const moving = Math.abs(target - scroll) > 0.0005
      || Math.abs(pointer.tx - pointer.x) + Math.abs(pointer.ty - pointer.y) > 0.002;
    if (!docked || now - dockedAt < FADE || moving || scroll < 1) wake();
    else previous = 0;
  };

  function wake() {
    if (frame || document.hidden) return;
    frame = requestAnimationFrame(reduced.matches ? (now) => { frame = 0; render(now); } : tick);
  }

  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', () => { resize(); wake(); }, { passive: true });
  small.addEventListener('change', () => { building = createBuilding(!small.matches); wake(); });
  reduced.addEventListener('change', () => { finish(-FADE); previous = 0; wake(); });
  document.addEventListener('visibilitychange', () => { previous = 0; wake(); });
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('pointermove', (event) => {
      pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (event.clientY / window.innerHeight) * 2 - 1;
      wake();
    }, { passive: true });
  }

  resize();
  scroll = scrollTarget();
  if (reduced.matches || scroll > 0.35) finish(-FADE);
  // As fontes mudam a altura do texto e, com ela, a posição do logo.
  void document.fonts.ready.then(wake);
}
