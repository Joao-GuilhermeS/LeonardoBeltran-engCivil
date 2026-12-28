import { createFlight, createRoute, distanceAt, lengthOf, trailAt, type Point } from './flight.ts';
import { BUILD_GROWTH, CALLOUTS, GROWTH, HEIGHT, STEPS, createBuilding, type Piece, type Vec3 } from './geometry.ts';
import { BUILD_END, PACE, between, buildAt, createAnchors, createCues, scrollPosition, smooth, stateAt, type Anchor, type Cue, type State } from './states.ts';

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
const FACE = 1;
/** Distância, em unidades do prédio, de onde as peças chegam. */
const DROP = 1.5;
const SLIDE = 2.4;
/** Quanto da obra cada grupo de cards constrói, de 0 a STEPS. */
const GROUPS = [
  { selector: '#projetos .interactive-card', until: 2 },
  { selector: '#servicos .interactive-card', until: 4 },
  { selector: '#sobre .about-pillar', until: STEPS },
  { selector: '#contato .interactive-card', until: BUILD_END },
];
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
  const groups = GROUPS.map(({ selector, until }) => ({ until, cards: [...document.querySelectorAll<HTMLElement>(selector)] }));
  const panel = document.querySelector<HTMLElement>('#contato .interactive-card');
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
  /** Rolagem suavizada, em pixels; dela saem o enquadramento e o avanço da obra. */
  let scroll = 0;
  let anchors: Anchor[] = [];
  let cues: Cue[] = [];
  /** Cards por linha, com o ponto em que cada linha conclui a sua parte. */
  let rows: { y: number; cards: HTMLElement[] }[] = [];
  let active: HTMLElement[] = [];
  /** Altura do painel de contato na tela com a página no fim. */
  let panelRest = 0;
  /** Faixas verticais da página ocupadas por conteúdo. */
  let blocks: { top: number; bottom: number }[] = [];
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, small.matches ? 1.5 : 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  /** Mede as seções e os cards só quando o layout muda, não a cada quadro. */
  const measure = () => {
    const viewport = window.innerHeight;
    const end = document.documentElement.scrollHeight - viewport;
    // offsetTop ignora o deslocamento da animação de entrada dos cards.
    const topOf = (element: HTMLElement) => {
      let top = 0;
      for (let node: HTMLElement | null = element; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop;
      return top;
    };
    const tops = sections.map(topOf);
    anchors = createAnchors(tops, viewport, end);
    blocks = sections.map((section) => {
      const content = section.querySelector<HTMLElement>('.container') ?? section;
      const top = topOf(content);
      return { top, bottom: top + content.offsetHeight };
    });
    const leave = { from: viewport * 0.08, to: Math.max(viewport * 0.2, (tops[0] ?? viewport) - viewport * 0.5) };

    panelRest = panel ? topOf(panel) - end : 0;
    rows = [];
    if (small.matches) {
      // Em telas estreitas o conteúdo cobre a largura: a obra avança no respiro acima de cada seção.
      cues = createCues(leave, groups.map(({ until }, i) => ({ until, spots: blocks[i] ? [blocks[i].top - viewport * 0.62] : [] })), end);
      return;
    }
    cues = createCues(leave, groups.map(({ until, cards }) => ({
      until,
      spots: cards.map((card) => {
        const y = topOf(card) + card.offsetHeight / 2 - viewport * 0.5;
        const row = rows[rows.length - 1];
        if (row && Math.abs(row.y - y) < 4) row.cards.push(card);
        else rows.push({ y, cards: [card] });
        return y;
      }),
    })), end);
  };

  /** Enquadramento em cada seção; o comportamento do prédio fica em states.ts. */
  const poses = (mark: DOMRect): Pose[] => {
    const compact = small.matches;
    const at = (x: number, y: number, size: number, fade: number): Pose => ({ x: width * x, y: height * y, size, fade });
    const start: Pose = {
      x: mark.left + mark.width / 2,
      y: mark.top + mark.height / 2 - (compact ? 0 : height * 0.02),
      size: compact ? Math.min(height * 0.19, width * 0.4) : Math.min(height * 0.42, width * 0.26),
      fade: 1,
    };
    // No fim, o painel de contato vira o terreno: o prédio pousa sobre ele e rola junto.
    const ground = panel?.getBoundingClientRect();
    const onPanel = (size: number, x: number, sink: number): Pose => ({ x: width * x, y: (ground?.top ?? height * 0.8) - size * sink, size, fade: 1 });
    // Cabe inteiro entre o cabeçalho e o painel quando a página termina.
    const room = Math.max(height * 0.2, (panelRest - 80) / 1.45);
    if (compact) {
      const size = Math.min(height * 0.27, width * 0.56);
      const last = Math.min(size, room);
      const rest = at(0.5, 0.36, size, 1);
      return [start, rest, rest, rest, onPanel(last, 0.5, 0.66)];
    }
    const size = Math.min(height * 0.47, width * 0.27);
    return [start, at(0.765, 0.5, size, 1), at(0.765, 0.5, size, 1), at(0.765, 0.5, size, 1), onPanel(Math.min(size, room), 0.5, 0.66)];
  };

  /** Em telas estreitas, clareia o prédio na proporção em que o conteúdo passa sobre ele. */
  const openness = (pose: Pose) => {
    if (!small.matches) return 1;
    const [top, bottom] = [pose.y - pose.size * 0.7, pose.y + pose.size * 0.7];
    const covered = blocks.reduce((sum, block) => sum + Math.max(0, Math.min(bottom, block.bottom - window.scrollY) - Math.max(top, block.top - window.scrollY)), 0);
    return lerp(1, 0.22, smooth(clamp((covered / (bottom - top)) * 1.6)));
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

  /**
   * `build` é o avanço da obra na rolagem; `stage`, o da entrada na hero.
   * Vale o menor dos dois, então rolar durante a entrada não causa salto.
   */
  const drawBuilding = (target: CanvasRenderingContext2D, pose: Pose, state: State, build: number, stage: number) => {
    const project = projector(pose, state);

    const drawPiece = (piece: Piece) => {
      const { layer, faces, segments, motion, from: side, base, label } = piece;
      const inScene = (build - piece.build) / BUILD_GROWTH;
      const inEntrance = (stage - piece.born) / GROWTH;
      const age = Math.min(inScene, inEntrance);
      if (age <= 0) return;
      const grown = 1 - (1 - clamp(age)) ** 3;
      const away = 1 - grown;
      const alpha = layer === 'layer_grid_cotas' ? state.grid : 1;
      const arriving = motion === 'drop' || motion === 'slide' ? clamp(age * 2.5) : 1;

      const place = ([x, y, z]: Vec3): Point => {
        if (motion === 'grow') return project([x, base + (y - base) * grown, z]);
        if (motion === 'drop') return project([x, y + DROP * away, z]);
        if (motion === 'slide') return project(side === 'left' ? [x - SLIDE * away, y, z] : [x, y, z + SLIDE * away]);
        return project([x, y, z]);
      };

      if (faces.length) {
        target.fillStyle = '#fff';
        target.globalAlpha = FACE * arriving;
        for (const face of faces) {
          target.beginPath();
          face.forEach((point, i) => (i ? target.lineTo(...place(point)) : target.moveTo(...place(point))));
          target.fill('evenodd');
        }
      }

      // Peça em movimento é violeta e esfria até o carvão depois de encaixar.
      const heat = clamp(1 - (age - 1) * 0.9);
      const accent = piece.accent ? 1 : heat;
      target.strokeStyle = tint(accent);
      if (piece.dashed) target.setLineDash([9, 3, 1.5, 3]);
      for (const tone of ['main', 'fine'] as const) {
        target.lineWidth = tone === 'main' ? 1 : 0.75;
        const strength = tone === 'main' ? lerp(0.56, 0.85, accent) : lerp(0.3, 0.5, accent);
        target.globalAlpha = strength * alpha * arriving * state.ink * pose.fade;
        target.beginPath();
        for (const { a, b, tone: own } of segments) {
          if (own !== tone) continue;
          const from = place(a);
          const to = place(b);
          target.moveTo(...from);
          if (motion === 'draw') target.lineTo(lerp(from[0], to[0], grown), lerp(from[1], to[1], grown));
          else target.lineTo(...to);
        }
        target.stroke();
      }
      if (piece.dashed) target.setLineDash([]);

      // Linhas de encaixe entre o painel que chega e o seu lugar.
      if (motion === 'slide' && grown < 0.98) {
        target.setLineDash([3, 3]);
        target.lineWidth = 0.7;
        target.globalAlpha = 0.4 * arriving * state.ink * pose.fade;
        target.beginPath();
        for (const corner of [faces[0][2], faces[0][3]]) {
          target.moveTo(...place(corner));
          target.lineTo(...project(corner));
        }
        target.stroke();
        target.setLineDash([]);
      }

      if (label && pose.size > 230) {
        target.fillStyle = tint(accent);
        target.globalAlpha = 0.75 * alpha * grown * pose.fade * state.ink;
        target.fillText(label.text, ...place(label.at));
      }
    };

    target.font = LABEL_FONT;
    target.textAlign = 'center';
    target.textBaseline = 'middle';
    building.forEach(drawPiece);
    target.globalAlpha = 1;
  };

  /** Linha de chamada: liga o card que está construindo ao ponto da obra em que ele atua. */
  const drawCallout = (pose: Pose, state: State, build: number) => {
    const row = small.matches ? undefined : rows.find(({ y }) => y >= scroll - height * 0.12);
    const box = row?.cards[row.cards.length - 1].getBoundingClientRect();
    const inPanel = row?.cards[0] === panel;
    // Aparece com o card e some antes de ele sair da tela.
    const middle = box ? box.top + box.height / 2 : 0;
    const strength = box && row?.cards[0].classList.contains('is-visible') && build > 0.02 && !inPanel ? smooth(clamp((height * 0.92 - middle) / (height * 0.14))) * smooth(clamp((middle - height * 0.2) / (height * 0.12))) : 0;
    const next = strength > 0.4 && row ? row.cards : [];
    if (next !== active && (next.length !== active.length || next[0] !== active[0])) {
      active.forEach((card) => card.classList.remove('is-building'));
      next.forEach((card) => card.classList.add('is-building'));
      active = next;
    }
    if (!box || strength <= 0) return;

    const step = Math.min(STEPS - 1, Math.floor(build));
    const t = clamp(build - step);
    const [a, b] = [CALLOUTS[step], CALLOUTS[step + 1]];
    const [x, y] = projector(pose, state)([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]);
    const bend = lerp(box.right, x, 0.45);
    context.strokeStyle = css(VIOLET);
    context.fillStyle = css(VIOLET);
    context.lineWidth = 1;
    context.globalAlpha = 0.6 * strength;
    context.beginPath();
    context.moveTo(box.right, middle);
    context.lineTo(bend, middle);
    context.lineTo(x, y);
    context.stroke();
    context.globalAlpha = strength;
    context.beginPath();
    context.arc(x, y, 3, 0, Math.PI * 2);
    context.fill();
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
    // Sem movimento, cada seção mostra a obra parada na sua etapa.
    const position = still ? Math.round(scrollPosition(anchors, window.scrollY)) : scrollPosition(anchors, scroll);
    const build = still ? [BUILD_END, 2, 4, BUILD_END, BUILD_END][position] : buildAt(cues, scroll);
    const pose = poseAt(poses(mark), position);
    if (position > 0) pose.fade *= openness(pose);
    const state = stateAt(position);
    const inHero = clamp(1 - position);
    if (!still) {
      state.yaw += Math.sin(sway * 0.3) * 0.07 * inHero + pointer.x * 0.05;
      state.pitch += pointer.y * 0.03;
    }
    if (!docked) {
      // A câmera começa sobre a planta e desce enquanto o prédio sobe.
      state.pitch = lerp(1.05, state.pitch, smooth(clamp((stage - 0.5) / 1.2)));
    }
    context.clearRect(0, 0, width, height);
    drawBuilding(context, pose, state, build, docked ? 9 : stage);
    if (!still && docked) drawCallout(pose, state, build);
    clearBehindMark(mark, clamp(stage - 1) * clamp(1 - position * 2));
    if (!docked) drawArcs(pose, state, stage, 1);
    else if (now - dockedAt < FADE) drawArcs(pose, state, 3, 1 - (now - dockedAt) / FADE);
  };

  const tick = (now: number) => {
    frame = 0;
    const elapsed = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
    previous = now;
    const target = window.scrollY;
    // Rolar antes do fim acelera a entrada em vez de cortá-la.
    if (!docked) clock += elapsed * (target > 40 ? PACE.hurry : 1);
    else sway += elapsed;

    const ease = 1 - Math.exp(-elapsed * 9);
    scroll += (target - scroll) * ease;
    // Encaixa no valor exato para que ida e volta terminem no mesmo desenho.
    if (Math.abs(target - scroll) < 0.3) scroll = target;
    pointer.x += (pointer.tx - pointer.x) * ease * 0.5;
    pointer.y += (pointer.ty - pointer.y) * ease * 0.5;

    if (!docked && stageAt(clock) >= 3) finish(now);
    render(now);

    const moving = scroll !== target
      || Math.abs(pointer.tx - pointer.x) + Math.abs(pointer.ty - pointer.y) > 0.002;
    if (!docked || now - dockedAt < FADE || moving || scroll < height) wake();
    else previous = 0;
  };

  function wake() {
    if (frame || document.hidden) return;
    frame = requestAnimationFrame(reduced.matches ? (now) => { frame = 0; render(now); } : tick);
  }

  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', () => { resize(); measure(); wake(); }, { passive: true });
  new ResizeObserver(() => { measure(); wake(); }).observe(document.body);
  small.addEventListener('change', () => { building = createBuilding(!small.matches); measure(); wake(); });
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

  scroll = window.scrollY;
  if (reduced.matches || scroll > height * 0.3) finish(-FADE);
  // As fontes mudam a altura do texto e, com ela, a posição do logo.
  void document.fonts.ready.then(wake);
}
