(() => {
  const slider = document.getElementById('speed');
  const result = document.getElementById('result');
  const presets = document.querySelectorAll('[data-speed]');
  const format = n => Number(n.toFixed(1));

  function draw() {
    const speed = slider.valueAsNumber;
    const time = speed / 2.5;
    const distance = speed * time / 2;
    // The plot origin is (52,244), at 36 units per second and 8 per m/s.
    document.getElementById('area').setAttribute('points',
      `52,244 52,${244 - speed * 8} ${52 + time * 36},244`);
    document.getElementById('speed-label').textContent = speed + ' m/s';
    slider.setAttribute('aria-valuetext', speed + ' metres per second');
    result.value = `½ × ${speed} m/s × ${format(time)} s = ${format(distance)} m`;
    for (const button of presets) {
      button.setAttribute('aria-pressed', button.dataset.speed === slider.value);
    }
  }

  slider.addEventListener('input', draw);
  for (const button of presets) {
    button.addEventListener('click', () => {
      slider.value = button.dataset.speed;
      draw();
    });
  }
  draw();
  document.getElementById('controls').hidden = false;
})();
