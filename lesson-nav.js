// Track the three sections without rewriting the URL or adding history entries.
(() => {
  const nav = document.querySelector('.teaching-nav');
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  let current = links[0];

  function markSection() {
    const threshold = nav.offsetHeight + Math.min(140, innerHeight / 4);
    let next = links[0];
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= threshold) next = links[i];
    });
    // On a tall screen the last section can never reach the top of the page.
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 1) {
      next = links.find((link, i) => link.hash === location.hash &&
        sections[i].getBoundingClientRect().top >= nav.offsetHeight - 1) || links[links.length - 1];
    }
    if (next === current) return;
    current.removeAttribute('aria-current');
    next.setAttribute('aria-current', 'location');
    current = next;
  }

  window.addEventListener('scroll', markSection, { passive: true });
  window.addEventListener('resize', markSection);
  window.addEventListener('hashchange', markSection);
  window.addEventListener('pageshow', markSection);
  markSection();
})();
