(() => {
  const form = document.getElementById('registrationForm');
  const { programme, firstName, goal, timing, notes } = form.elements;
  const preview = document.getElementById('preview');
  const link = document.getElementById('continue');
  const requested = new URLSearchParams(location.search).get('programme');
  if (requested) programme.value = requested;
  if (programme.value === 'foundation') goal.value = 'School foundations';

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
    preview.querySelector('h2').focus();
  });
  form.hidden = false;
})();
