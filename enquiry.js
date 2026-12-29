(() => {
  const form = document.getElementById('registrationForm');
  const { programme, firstName, goal, timing, notes } = form.elements;
  const preview = document.getElementById('preview');
  const link = document.getElementById('continue');
  const requested = new URLSearchParams(location.search).get('programme');
  if (requested && [...programme.options].some(option => option.value === requested)) {
    programme.value = requested;
  }

  // Suggest a goal until the visitor makes their own choice.
  function suggestGoal() {
    goal.value = programme.value === 'foundation' ? 'School foundations' : 'To be decided';
  }
  suggestGoal();
  const goals = new Map([['jee', 'JEE Main & Advanced'], ['neet', 'NEET UG'], ['boards', 'Board exams']]);
  const target = new URLSearchParams(location.search).get('goal');
  if (goals.has(target)) goal.value = goals.get(target);
  programme.addEventListener('change', suggestGoal);
  goal.addEventListener('change', () => programme.removeEventListener('change', suggestGoal), { once: true });

  form.addEventListener('input', () => {
    preview.hidden = true;
    link.removeAttribute('href');
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const name = firstName.value.trim();
    const draft = [
      'Hello Dr. Thakre,' + (name ? ' my name is ' + name + '.' : ''),
      'Could you confirm availability and fees?',
      'Programme: ' + programme.selectedOptions[0].textContent,
      'Goal: ' + goal.value,
      'Timing: ' + timing.value,
      notes.value.trim()
    ].filter(Boolean).join('\n');
    document.getElementById('draft').textContent = draft;
    link.href = 'https://wa.me/919591233320?text=' + encodeURIComponent(draft);
    preview.hidden = false;
    preview.querySelector('h2').focus({ preventScroll: true });
    preview.scrollIntoView({ block: 'start' });
  });
  form.hidden = false;
})();
