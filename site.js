(() => {
  const button = document.getElementById('menu');
  const nav = document.getElementById('navigation');

  function toggle(open) {
    button.textContent = open ? 'Close' : 'Menu';
    button.setAttribute('aria-expanded', String(open));
  }

  // The same CSS breakpoint controls both elements, including with scrollbars.
  // Without JS the complete navigation stays visible.
  button.hidden = false;
  button.addEventListener('click', () => toggle(button.getAttribute('aria-expanded') === 'false'));
  nav.addEventListener('click', e => {
    if (e.target.closest('a')) toggle(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && button.offsetWidth && button.getAttribute('aria-expanded') === 'true') {
      toggle(false);
      button.focus();
    }
  });
})();
