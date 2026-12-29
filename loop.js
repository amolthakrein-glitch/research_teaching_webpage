(() => {
  'use strict';
  const stage = document.querySelector('.loop-stage');
  if (!stage) return;

  // SI coordinates. The bottom of the loop is (0, 0). The 60 degree ramp
  // meets a 7.5 m circular fillet, then a horizontal run into the 5 m loop.
  const g = 10, R = 5, bend = 7.5, slope = Math.PI / 3;
  const limit = 2.5 * R;
  const heights = { original: 11, limit, centre: R * (1 + Math.sqrt(3) / 2) };
  const px = 22.4, flat = (484 - 366) / px;
  const xJoin = -flat - bend * Math.sin(slope);
  const yJoin = bend * (1 - Math.cos(slope));
  const point = (x, y) => [484 + px * x, 360 - px * y];
  const at = p => point(p.x, p.y).map(v => v.toFixed(2)).join(' ');

  function motion(h) {
    const path = [];
    const speed = y => Math.sqrt(2 * g * Math.max(0, h - y));
    // Energy gives the local speed. Integrate dt = ds/v by short arcs,
    // using the mean endpoint speed (exact on the straight incline).
    function add(x, y, push, ds) {
      const last = path[path.length - 1], v = speed(y);
      const t = last ? last.t + 2 * ds / (last.v + v) : 0;
      path.push({ x, y, v, push, t });
    }
    const run = (h - yJoin) / Math.sin(slope);
    const start = xJoin - run * Math.cos(slope);
    for (let i = 0; i <= 90; i++) {
      add(start + (xJoin - start) * i / 90, h - (h - yJoin) * i / 90,
        Math.cos(slope), run / 90);
    }
    for (let i = 1; i <= 90; i++) {
      const a = slope * (1 - i / 90), y = bend * (1 - Math.cos(a));
      add(-flat - bend * Math.sin(a), y, Math.cos(a) + 2 * (h - y) / bend, bend * slope / 90);
    }
    add(-flat, 0, 1, 0);
    add(0, 0, 1, flat);
    const leaves = h < limit;
    const c = 2 * (h - R) / (3 * R);
    const turn = leaves ? Math.acos(-c) : 2 * Math.PI;
    // Angle measured from the downward radius. N/mg = v²/(gR) + cos(a).
    const bottom = path.length;
    for (let i = 0; i <= 540; i++) {
      const a = turn * i / 540, y = R * (1 - Math.cos(a));
      add(R * Math.sin(a), y, Math.max(0, 2 * (h - y) / R + Math.cos(a)), i ? R * turn / 540 : 0);
    }
    const event = leaves ? path[path.length - 1] : path[bottom + 270];
    let key = event.t;
    if (leaves) {
      // At release the bead is at (R s, R + R c), with v² = g R c.
      // Substituting the free flight into the circle gives the nonzero
      // re-entry time 4 vy / g. Stop there, before any collision response.
      const s = Math.sqrt(1 - c * c);
      const vx = -event.v * c, vy = event.v * s;
      if (h === heights.centre) key += -event.x / vx;
      for (let i = 1; i <= 240; i++) {
        const dt = 4 * vy * i / (g * 240);
        path.push({ x: event.x + vx * dt, y: event.y + vy * dt - g * dt * dt / 2,
          v: Math.hypot(vx, vy - g * dt), push: 0, t: event.t + dt });
      }
    }
    return { path, h, leaves, event, key, bottom: path[bottom].t, end: path[path.length - 1].t };
  }

  function sample(path, time) {
    let lo = 0, hi = path.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (path[mid].t <= time) lo = mid;
      else hi = mid;
    }
    const a = path[lo], b = path[hi], f = (time - a.t) / (b.t - a.t);
    const mix = k => a[k] + f * (b[k] - a[k]);
    return { x: mix('x'), y: mix('y'), v: mix('v'), push: mix('push') };
  }

  const ns = 'http://www.w3.org/2000/svg';
  function make(tag, attrs, parent = stage) {
    const el = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    parent.append(el);
    return el;
  }
  const svg = make('svg', { viewBox: '0 0 720 406', 'aria-hidden': 'true' });
  const entry = make('path', { fill: 'none', stroke: '#ffda89', 'stroke-dasharray': '5 5', 'stroke-width': 2 }, svg);
  const heightText = make('text', { fill: '#ffdf9c', 'text-anchor': 'middle' }, svg);
  const caption = make('text', { x: 688, y: 48, 'text-anchor': 'end', fill: 'white' }, svg);
  const flight = make('path', { fill: 'none', stroke: '#ffe6b2', 'stroke-dasharray': '5 7', 'stroke-width': 3 }, svg);
  const marker = make('circle', { r: 8, stroke: 'white', 'stroke-width': 3, fill: '#102c3a' }, svg);
  const trail = Array.from({ length: 28 }, (_, i) => make('circle',
    { r: 1 + i / 3.8, fill: '#ffb656', opacity: (i + 1) / 38 }, svg));
  const bead = make('g', {}, svg);
  make('circle', { r: 25, fill: '#ffaa33', opacity: .18 }, bead);
  make('circle', { r: 17, fill: '#ffb23e', opacity: .45 }, bead);
  make('circle', { r: 11, fill: '#ffcb62', stroke: '#fff4be', 'stroke-width': 2.5 }, bead);
  make('circle', { cx: -3, cy: -4, r: 4, fill: '#fffce0' }, bead);

  const byId = id => document.getElementById(id);
  const home = !byId('lab');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const play = byId('play'), clock = byId('time'), height = byId('height');
  const fmt = n => Number(n.toFixed(2)).toString();
  let model, frame = null, time = 0;

  function draw(t) {
    time = Math.min(model.end, Math.max(0, t));
    const { path, leaves, event, end, key, h } = model;
    const p = sample(path, time);
    bead.setAttribute('transform', 'translate(' + at(p) + ')');
    trail.forEach((dot, i) => {
      const past = Math.max(0, time - (trail.length - i) * .012);
      dot.setAttribute('transform', 'translate(' + at(sample(path, past)) + ')');
    });
    const free = leaves && time >= event.t;
    marker.style.display = free ? '' : 'none';
    flight.style.display = free ? '' : 'none';
    caption.textContent = '';
    if (home) return;
    if (time === end) caption.textContent = leaves ? 'Back at the rail' : 'Loop complete';
    else if (time === model.bottom) caption.textContent = 'Loop entry';
    else if (h === heights.centre && Math.abs(time - key) < .035) caption.textContent = 'Centre crossing';
    else if (free) caption.textContent = time - event.t < .08 ? 'Lift-off · ' + fmt(event.y) + ' m' : 'Free flight';
    else if (!leaves && Math.abs(time - key) < .08) caption.textContent = 'At the top';
    else if (time > 0) caption.textContent = 'On the rail';
    clock.value = time;
    clock.setAttribute('aria-valuetext', time.toFixed(2) + ' seconds');
    byId('time-reading').textContent = time.toFixed(2) + ' s';
    byId('speed-reading').textContent = p.v.toFixed(2) + ' m/s';
    byId('force-reading').textContent = p.push.toFixed(2);
    play.textContent = frame !== null ? 'Pause' : time === end ? 'Replay' : 'Play';
  }

  function describeFrame() {
    const p = sample(model.path, time);
    byId('snapshot').textContent = (caption.textContent || 'Ready') + '. Height ' + fmt(p.y) +
      ' metres. Speed ' + fmt(p.v) + ' metres per second. Push is ' + fmt(p.push) + ' times the weight.';
  }

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  }
  function prepare(h) {
    stop();
    model = motion(h);
    const { path, event, leaves } = model;
    const [x, y] = point(path[0].x, h);
    entry.setAttribute('d', 'M' + x + ' ' + y + 'H44V360H75');
    heightText.setAttribute('x', x + 65);
    heightText.setAttribute('y', y - 8);
    heightText.textContent = fmt(h) + ' m';
    marker.setAttribute('transform', 'translate(' + at(event) + ')');
    // Exact parabola. Its Bézier control point is the intersection of
    // the two endpoint tangents, not the apex.
    if (leaves) {
      const last = path[path.length - 1];
      const mid = { x: (event.x + last.x) / 2, y: event.y + g * (last.t - event.t) ** 2 / 8 };
      flight.setAttribute('d', 'M' + at(event) + 'Q' + at(mid) + ' ' + at(last));
    }
    if (!home) {
      height.value = h;
      height.setAttribute('aria-valuetext', fmt(h) + ' metres');
      byId('launch-value').textContent = fmt(h) + ' m';
      byId('height-reading').textContent = fmt(h) + ' m';
      clock.max = model.end;
      document.querySelectorAll('button[data-case]').forEach(el =>
        el.setAttribute('aria-pressed', String(heights[el.dataset.case] === h)));
    }
    draw(0);
  }

  function run() {
    stop();
    const from = time === model.end ? 0 : time;
    const until = home ? model.event.t * .96 : model.end;
    const start = performance.now();
    // Briefly hold the decisive frame while the simulation clock is stopped.
    const hold = !home && from < model.key ? 1.3 : 0;
    function tick(now) {
      const playhead = from + (now - start) / 1000;
      const next = playhead <= model.key ? playhead : Math.max(model.key, playhead - hold);
      if (next < until) frame = requestAnimationFrame(tick);
      else frame = null;
      draw(Math.min(next, until));
      if (!home && frame === null) describeFrame();
    }
    frame = requestAnimationFrame(tick);
    draw(from);
  }
  prepare(heights.original);
  if (home) {
    if (!reduced.matches && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        if (entries[0].intersectionRatio >= .5 && !reduced.matches) {
          observer.disconnect();
          run();
        }
      }, { threshold: .5 });
      observer.observe(stage);
    }
    return;
  }

  const controls = document.querySelector('.loop-controls');
  const lab = byId('lab'), choices = byId('choices');
  const back = byId('return-question');
  function experiment(h, guess, animate) {
    prepare(h);
    choices.hidden = true;
    lab.hidden = false;
    const explanation = {
      around: 'It has enough energy, but the rail would have to pull. ',
      detach: 'Correct. The rail runs out of push. ',
      stop: 'It still has speed when it leaves. '
    };
    let result;
    if (h === heights.centre) result = 'The bead flies through the centre. Key moment freezes the crossing.';
    else if (h === limit) result = 'At the top the push briefly reaches zero. Gravity alone bends the path just enough.';
    else if (model.leaves) result = 'Lift-off at ' + fmt(model.event.y) + ' m. The dotted path shows free flight up to the next contact.';
    else result = 'Full loop. Even at the top the track still pushes inwards.';
    byId('verdict').textContent = (explanation[guess] || '') + result;
    if (animate && !reduced.matches) run();
    else { draw(model.key); describeFrame(); }
  }

  choices.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
    experiment(heights.original, button.dataset.guess, true);
    play.focus({ preventScroll: true });
  }));
  document.querySelectorAll('[data-case]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      const question = button.closest('details');
      if (back && question) {
        back.href = '#' + question.id;
        back.textContent = 'Back to ' + question.querySelector('summary span').textContent.split(' · ')[0] + ' ↓';
      }
      if (button.dataset.case === 'bottom') {
        experiment(heights.original, null, false);
        draw(model.bottom);
        byId('verdict').textContent = 'At loop entry the upward push is 5.4 times the weight. On the flat just before it, the push only balances the weight.';
        describeFrame();
      } else experiment(heights[button.dataset.case], null, true);
    });
  });
  height.addEventListener('input', () => experiment(Math.round(height.valueAsNumber * 10) / 10, null, false));
  clock.addEventListener('input', () => { stop(); draw(clock.valueAsNumber); });
  clock.addEventListener('change', describeFrame);
  play.addEventListener('click', () => {
    if (frame === null) run();
    else { stop(); draw(time); describeFrame(); }
  });
  byId('inspect').addEventListener('click', () => { stop(); draw(model.key); describeFrame(); });
  byId('restart').addEventListener('click', () => {
    prepare(heights.original);
    if (back) {
      back.href = '#practice';
      back.textContent = 'Exam questions ↓';
    }
    byId('snapshot').textContent = '';
    lab.hidden = true;
    choices.hidden = false;
    choices.querySelector('button').focus({ preventScroll: true });
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { stop(); draw(time); }
  });
  controls.hidden = false;
})();
