import { createFlight, createRoute, distanceAt, lengthOf, trailAt, type Point } from './flight.ts';
import { GROWTH, HEIGHT, createBuilding, type Piece, type Vec3 } from './geometry.ts';
import { PACE, SPREAD, between, createAnchors, scrollPosition, smooth, stateAt, type Anchor, type State } from './states.ts';

interface Pose {
  x: number;
  y: number;
  /** Altura do prédio montado na tela, em pixels. */
  size: number;
  /** Reduz o traço onde o texto passa por cima. */
  fade: number;
}

type Rgb = [number, number, number];
const INK: Rgb = [26, 26, 26];
const VIOLET: Rgb = [123, 44, 191];
const DISTANCE = 46;
const FADE = 320;
/** Opacidade das faces brancas que escondem as linhas de trás. */
const FACE = 0.8;
const LABEL_FONT = '500 10px "JetBrains Mono", Consolas, monospace';

const css = ([r, g, b]: Rgb) => `rgb(${r}, ${g}, ${b})`;
const tint = (amount: number) => css(INK.map((value, i) => Math.round(value + (VIOLET[i] - value) * amount)) as Rgb);
const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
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
  let anchors: Anchor[] = [];
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, small.matches ? 1.5 : 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  /** Mede as seções só quando o layout muda, não a cada quadro. */
  const measure = () => {
    const tops = sections.map((element) => element.getBoundingClientRect().top + window.scrollY);
    anchors = createAnchors(tops, window.innerHeight, document.documentElement.scrollHeight - window.innerHeight);
  };

  /** 0 = hero, 1 = primeira seção, 2 = segunda… */
  const scrollTarget = () => scrollPosition(anchors, window.scrollY);

  /** Enquadramento em cada seção; o comportamento do prédio fica em states.ts. */
  const poses = (mark: DOMRect): Pose[] => {
    const compact = small.matches;
    const at = (x: number, y: number, size: number, mobileY: number, mobileSize: number, mobileFade = 1): Pose =>
      ({ x: width * (compact ? 0.5 : x), y: height * (compact ? mobileY : y), size: height * (compact ? mobileSize : size), fade: compact ? mobileFade : 1 });
    return [
      { x: mark.left + mark.width / 2, y: mark.top + mark.height / 2, size: compact ? Math.min(height * 0.2, width * 0.44) : Math.min(height * 0.5, width * 0.32), fade: 1 },
      at(0.77, 0.61, 0.335, 0.72, 0.2),
      at(0.77, 0.56, 0.43, 0.7, 0.26),
      at(0.76, 0.52, 0.5, 0.66, 0.26, 0.4),
      at(0.75, 0.5, 0.5, 0.42, 0.3, 0.7),
    ];
  };

  const poseAt = (list: Pose[], position: number): Pose => {
    const { from, to, t } = between(position, list.length);
    const [a, b] = [list[from], list[to]];
    return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), size: lerp(a.size, b.size, t), fade: lerp(a.fade, b.fade, t) };
  };

  const projector = (pose: Pose, { yaw, pitch }: State) => {
    const scale = pose.size / HEIGHT;
    const [sinYaw, cosYaw] = [Math.sin(yaw), Math.cos(yaw)];
    const [sinPitch, cosPitch] = [Math.sin(pitch), Math.cos(pitch)];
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

  const drawBuilding = (pose: Pose, state: State, stage: number) => {
    const project = projector(pose, state);
    const spread = state.spread * (small.matches ? 0.75 : 1);

    const drawPiece = ({ layer, floor, faces, segments, born, stretch, label }: Piece) => {
      const age = stage - born;
      const alpha = state.alpha[layer];
      if (age <= 0 || alpha < 0.01) return;
      const grown = 1 - (1 - clamp(age / GROWTH)) ** 3;
      const lift = layer === 'layer_fachada' ? state.lift : 0;
      const low = SPREAD[floor] * spread + lift;
      const high = stretch ? SPREAD[floor + 1] * spread : low;
      let middle = -Infinity;
      if (stretch) {
        let [min, max] = [Infinity, -Infinity];
        for (const { a, b } of segments) {
          min = Math.min(min, a[1], b[1]);
          max = Math.max(max, a[1], b[1]);
        }
        middle = (min + max) / 2;
      }
      const place = ([x, y, z]: Vec3) =>
        project([x, y + (stretch ? (y > middle + 0.01 ? high : y < middle - 0.01 ? low : (low + high) / 2) : low), z]);

      if (faces.length) {
        context.fillStyle = '#fff';
        context.globalAlpha = FACE * alpha * grown;
        context.beginPath();
        for (const face of faces) {
          face.forEach((point, i) => (i ? context.lineTo(...place(point)) : context.moveTo(...place(point))));
          context.closePath();
        }
        context.fill();
      }

      // Traço recém-desenhado nasce violeta e esfria até o carvão.
      const heat = clamp(1 - age / 0.35);
      const focus = state.focus[layer];
      const accent = Math.max(focus, heat);
      context.strokeStyle = tint(accent);
      for (const tone of ['main', 'fine'] as const) {
        context.lineWidth = tone === 'main' ? 1.1 : 0.8;
        const strength = tone === 'main' ? lerp(0.5, 0.85, accent) : lerp(0.2, 0.38, accent);
        context.globalAlpha = strength * alpha * state.ink * pose.fade;
        context.beginPath();
        for (const { a, b, tone: own } of segments) {
          if (own !== tone) continue;
          const from = place(a);
          const to = place(b);
          context.moveTo(...from);
          context.lineTo(lerp(from[0], to[0], grown), lerp(from[1], to[1], grown));
        }
        context.stroke();
      }

      if (label && pose.size > 260) {
        context.fillStyle = tint(accent);
        context.globalAlpha = 0.75 * alpha * grown * pose.fade;
        context.fillText(label.text, ...place(label.at));
      }
    };

    context.font = LABEL_FONT;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    building.forEach(drawPiece);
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

  const drawArcs = (pose: Pose, state: State, stage: number, alpha: number) => {
    const project = projector(pose, state);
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
      color.addColorStop(0, css(index === 0 ? INK : VIOLET));
      color.addColorStop(1, css(index === 0 ? VIOLET : INK));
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
    const pace = small.matches ? PACE.mobile : 1;
    const [plan, rise, land] = [PACE.plan * pace, PACE.rise * pace, PACE.land * pace];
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
    const position = still ? 0 : scroll;
    const pose = poseAt(poses(mark), position);
    const state = stateAt(position);
    const inHero = clamp(1 - scroll);
    if (!still) {
      state.yaw += Math.sin(sway * 0.3) * 0.07 * inHero + pointer.x * 0.05;
      state.pitch += pointer.y * 0.03;
    }
    if (!docked) {
      // A câmera começa sobre a planta e desce enquanto o prédio sobe.
      state.pitch = lerp(1.05, state.pitch, smooth(clamp((stage - 0.5) / 1.2)));
    }
    context.clearRect(0, 0, width, height);
    drawBuilding(pose, state, docked ? 9 : stage);
    clearBehindMark(mark, clamp(stage - 1) * clamp(1 - scroll * 2));
    if (!docked) drawArcs(pose, state, stage, 1);
    else if (now - dockedAt < FADE) drawArcs(pose, state, 3, 1 - (now - dockedAt) / FADE);
  };

  const tick = (now: number) => {
    frame = 0;
    const elapsed = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
    previous = now;
    const target = scrollTarget();
    // Rolar antes do fim acelera a entrada em vez de cortá-la.
    if (!docked) clock += elapsed * (target > 0.05 ? PACE.hurry : 1);
    else sway += elapsed;

    const ease = 1 - Math.exp(-elapsed * 9);
    scroll += (target - scroll) * ease;
    // Encaixa no valor exato para que ida e volta terminem no mesmo desenho.
    if (Math.abs(target - scroll) < 0.0005) scroll = target;
    pointer.x += (pointer.tx - pointer.x) * ease * 0.5;
    pointer.y += (pointer.ty - pointer.y) * ease * 0.5;

    if (!docked && stageAt(clock) >= 3) finish(now);
    render(now);

    const moving = scroll !== target
      || Math.abs(pointer.tx - pointer.x) + Math.abs(pointer.ty - pointer.y) > 0.002;
    if (!docked || now - dockedAt < FADE || moving || scroll < 1) wake();
    else previous = 0;
  };

  function wake() {
    if (frame || document.hidden) return;
    frame = requestAnimationFrame(reduced.matches ? (now) => { frame = 0; render(now); } : tick);
  }

  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', () => { resize(); measure(); wake(); }, { passive: true });
  new ResizeObserver(() => { measure(); wake(); }).observe(document.body);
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
  measure();
  scroll = scrollTarget();
  if (reduced.matches || scroll > 0.35) finish(-FADE);
  // As fontes mudam a altura do texto e, com ela, a posição do logo.
  void document.fonts.ready.then(wake);
}
