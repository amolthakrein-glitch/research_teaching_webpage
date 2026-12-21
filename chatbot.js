// Local coaching help. No transcript, tracking or automatic submission.
(() => {
  const host = document.getElementById('admissions-chat');
  if (!host || !window.HTMLDialogElement) return;

  const email = host.parentElement.querySelector('a[href^="mailto:"]')?.textContent.trim() || 'amolthakre.in@gmail.com';
  const answers = [
    ['Fees', /fee|cost|price|charge|rate|tuition/i, 'Short courses of around three months can start at ₹15,000. The quote depends on subjects, duration and group size. Please check the current fee with Dr. Thakre.'],
    ['Subjects', /class|subject|jee|neet|board|course|teach|foundation|exam|program/i, 'Classes 9–10 cover foundations. For Classes 11–12 and repeat candidates, JEE and board coaching covers physics, chemistry and maths. NEET coaching covers physics and chemistry.'],
    ['Timing', /time|timing|week|batch|seat|avail|join|schedule|when|enrol|admi/i, 'Groups usually have 10–15 students. Mid-term admission depends on space and topics covered. Mention weekdays or weekends in your enquiry for the current schedule.'],
    ['Location', /address|venue|where|locat|whitefield|online|offline/i, 'Classes are held in person at Mahaveer Promenade in Whitefield, Bengaluru.'],
    ['Mentor', /mentor|who|about|experience|qualification/i, 'Dr. Amol Thakre earned a PhD at Twente and an MS at IISc Bangalore. He worked at Equinor and GE before starting academic coaching in 2021.'],
    ['Contact', /call|phone|email|contact|whatsapp|register/i, `Call +91 95912 33320 or email ${email}. You can also prepare a WhatsApp enquiry below.`]
  ];
  host.innerHTML = `
    <button type="button" class="link" aria-haspopup="dialog" id="chatbot-button">Ask about coaching ↗</button>
    <dialog aria-labelledby="help-title">
      <button type="button" class="close" aria-label="Close">×</button>
      <p class="tag">Automated guide</p><h2 id="help-title">Coaching questions</h2>
      <p>Choose a topic or type a question. This guide works on your device.</p>
      <div class="topics"></div>
      <form><label>Question<input maxlength="180" required></label><button class="action">Ask</button></form>
      <p class="answer" role="status"></p>
      <a class="link" href="registration.html">Prepare an enquiry →</a>
    </dialog>`;
  const dialog = host.querySelector('dialog');
  const input = dialog.querySelector('input');
  const reply = dialog.querySelector('.answer');
  host.querySelector('#chatbot-button').addEventListener('click', () => dialog.showModal());
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  if (document.getElementById('registrationForm')) {
    dialog.querySelector('a').addEventListener('click', e => {
      e.preventDefault();
      dialog.close();
      document.querySelector('[name=programme]').focus();
    });
  }
  for (const [topic,, response] of answers) {
    const choice = document.createElement('button');
    choice.textContent = topic;
    choice.addEventListener('click', () => { reply.textContent = response; });
    dialog.querySelector('.topics').append(choice);
  }
  dialog.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    const matches = answers.filter(([, pattern]) => pattern.test(input.value));
    reply.textContent = matches.length ? matches.map(([, , text]) => text).join(' ') : 'I can answer the topics above. For other questions, send an enquiry to Dr. Thakre.';
  });
})();
