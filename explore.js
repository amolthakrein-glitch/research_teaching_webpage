(() => {
  const get = id => document.getElementById(id);
  const lesson = get('lesson');
  const controls = lesson.querySelector('.loop-controls');
  const choices = controls.querySelector('.predict');
  const lab = controls.querySelector('.explore');
  const text = lab.querySelector('.explain');
  const prediction = lab.querySelector('.prediction');
  const slider = lab.querySelector('input');
  const presets = [...lab.querySelectorAll('[data-value]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame;
  function tween(duration, draw) {
    cancelAnimationFrame(frame);
    if (reduced.matches) return draw(1);
    const start = performance.now();
    function tick(now) {
      const u = Math.min(1, Math.max(0, (now - start) / duration));
      draw(u);
      if (u < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }

  function mark(value) {
    presets.forEach(button => button.setAttribute('aria-pressed', String(+button.dataset.value === value)));
  }

  function cubic() {
    const f = x => x ** 3 - 3 * x;
    const X = x => 280 + 104 * x;
    const Y = y => 153 - 38 * y;
    // A cubic Bezier with uniformly spaced x controls represents the cubic exactly.
    const arc = (a, b) => {
      const step = (b - a) / 3;
      return 'M' + X(a) + ' ' + Y(f(a)) +
        'C' + X(a + step) + ' ' + Y(f(a) + step * (3 * a * a - 3)) +
        ' ' + X(b - step) + ' ' + Y(f(b) - step * (3 * b * b - 3)) +
        ' ' + X(b) + ' ' + Y(f(b));
    };
    const number = n => Number(n.toFixed(5)).toString().replace('-', '−');
    get('curve').setAttribute('d', arc(-2.5, 2.5));
    const ticks = [...lesson.querySelectorAll('.ticks text')];
    function draw(t, reveal = true) {
      const b = -2 * t;
      const line = x => (3 * t * t - 3) * x - 2 * t ** 3;
      const area = 6.75 * t ** 4;
      get('tangent').setAttribute('d', reveal ? 'M0 ' + Y(line(-280 / 104)) + 'L560 ' + Y(line(280 / 104)) : '');
      get('region').setAttribute('d', reveal ? arc(t, b) + 'Z' : '');
      for (const [id, x] of [['point-a', t], ['point-b', b]]) {
        const point = get(id);
        point.setAttribute('transform', 'translate(' + X(x) + ' ' + Y(f(x)) + ')');
        const label = point.querySelector('text');
        label.setAttribute('y', f(x) > 0 ? -14 : 31);
        label.setAttribute('x', Math.abs(t) < 0.18 ? (id === 'point-a' ? 19 : -19) : 0);
      }
      // Keep the graph legible when a line or marker passes directly over a tick.
      for (const tick of ticks.slice(2)) {
        const x = (+tick.getAttribute('x') - 280) / 104;
        const y = +tick.getAttribute('y') - 7;
        const covered = Math.abs(Y(line(x)) - y) < 15 ||
          [t, b].some(k => Math.abs(X(k) - X(x)) < 30 && Math.abs(Y(f(k)) - y) < 46);
        tick.setAttribute('visibility', reveal && covered ? 'hidden' : 'visible');
      }
      get('point-b').setAttribute('visibility', reveal && t !== 0 ? 'visible' : 'hidden');
      slider.value = t;
      get('touch-value').value = number(t);
      get('other').textContent = t ? number(b) : 'None';
      get('area').textContent = area && area < .00001 ? '< 0.00001' : number(area);
      get('cubic-desc').textContent = 'Cubic with A at x = ' + number(t) +
        (!reveal ? '. Predict where the tangent meets the curve.' : t ?
          '. Tangent also crosses at x = ' + number(b) + '. Shaded area ' + get('area').textContent + '.' :
          '. The tangent crosses at the origin. It meets the cubic nowhere else.');
      text.textContent = !t ? 'A and B merge at the origin. The tangent crosses here. What happened to the three roots?' :
        'A touches at ' + number(t) + '. B crosses at ' + number(b) + '. Compare the two x-coordinates. How does the shaded area change?';
      mark(t);
    }
    function set(value) {
      const from = +slider.value;
      tween(650, u => draw(u === 1 ? value : Math.round(100 * (from + u * (value - from))) / 100));
    }
    return {
      reset: () => draw(1, false),
      predict(answer) {
        prediction.textContent = answer === '2' ? 'Right. At t = 1 there are two distinct points.' :
          answer === '1' ? 'Look left of the valley. The line comes back through the curve.' :
          'Three roots, but two coincide at A. Only two distinct points appear.';
        draw(1);
      },
      go: set,
      adjust: () => draw(+slider.value)
    };
  }

  function piston() {
    const gas = get('gas');
    const tint = x => 'rgb(' + [0.78, 0.49, 0.25].map(k => Math.round(255 * k ** x)).join(',') + ')';
    get('before-swatch').setAttribute('fill', tint(1));
    const ratio = () => +slider.value;
    const fixed = value => value.toFixed(2) + ' ×';
    let stage = 0;
    // Two independent quantities: the volume compression and the fraction of initial NO2.
    function draw(r, amount) {
      const x = r * amount;
      const width = 460 / r;
      gas.setAttribute('width', width - 3);
      gas.setAttribute('fill', tint(x));
      get('now-swatch').setAttribute('fill', tint(x));
      get('plunger').setAttribute('transform', 'translate(' + (32 + width) + ' 0)');
      get('volume').textContent = 'V = ' + (1 / r).toFixed(3) + ' V₀';
      get('absorbance').textContent = fixed(x);
      get('amount').textContent = fixed(amount);
      get('conc').textContent = fixed(x);
      get('ratio').value = fixed(ratio());
      get('gas-desc').textContent = 'Volume fraction ' + (1/r).toFixed(3) + '. NO₂ amount ' +
        fixed(amount) + ' original. Concentration and side-view absorbance ' + fixed(x) + ' original.';
    }
    function show(value, animate = false) {
      stage = value;
      const r = ratio();
      const end = (Math.sqrt(1 + 24 * r) - 1) / 4;
      mark(value);
      text.textContent = r === 1 ? 'No compression. The original mixture is already at equilibrium.' :
        value === 0 ? 'Start with equal concentrations. Move the slider to choose the compression for your next run.' :
        value === 1 ? 'The volume shrank before any reaction. The same amount of brown gas now occupies less space.' :
        'Less NO₂ remains, yet its concentration is higher than at the start. Compare the two colour strips.';
      if (!animate || r === 1) {
        draw(value === 0 ? 1 : r, value === 2 ? end / r : 1);
        return;
      }
      tween(2500, u => {
        const squeeze = Math.min(1, u / .32);
        const relax = Math.max(0, (u - .49) / .51);
        const progress = (1 - Math.exp(-4 * relax)) / (1 - Math.exp(-4));
        draw(1 + (r - 1) * squeeze, 1 + (end / r - 1) * progress);
      });
    }
    get('replay-gas').addEventListener('click', () => {
      prediction.textContent = '';
      show(2, true);
    });
    return {
      reset() { slider.value = 2; show(0); },
      predict(answer) {
        prediction.textContent = answer === 'darker' ? 'Right. The final gas is darker than the original.' :
          'It fades from its peak, but finishes darker than it began.';
        show(2, true);
      },
      go: (value, fromQuestion) => {
        if (fromQuestion) slider.value = 2;
        show(value);
      },
      adjust: () => show(stage || 2)
    };
  }

  const model = lesson.dataset.lab === 'maths' ? cubic() : piston();
  function openLab() {
    cancelAnimationFrame(frame);
    choices.hidden = true;
    lab.hidden = false;
    prediction.textContent = '';
  }
  choices.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
    openLab();
    model.predict(button.dataset.answer);
    slider.focus({ preventScroll: true });
    if (lab.getBoundingClientRect().bottom > innerHeight) lesson.scrollIntoView({ block: "start" });
  }));
  slider.addEventListener('input', () => {
    cancelAnimationFrame(frame);
    prediction.textContent = '';
    model.adjust();
  });
  document.querySelectorAll('[data-value]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      openLab();
      model.go(+button.dataset.value, button.classList.contains('run-case'));
    });
  });
  lab.querySelector('.reset-lab').addEventListener('click', () => {
    cancelAnimationFrame(frame);
    lab.hidden = true;
    choices.hidden = false;
    model.reset();
    choices.querySelector('button').focus();
  });
  model.reset();
  controls.hidden = false;
})();
