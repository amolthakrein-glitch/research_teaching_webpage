(() => {
  const get = id => document.getElementById(id);
  const panel = get('finder-panel');
  const title = get('prompt');
  const responses = get('responses');
  const answers = [];
  const year = {
    prompt: 'Which stage are you in?',
    options: ['Class 9 or 10', 'Starting or studying Class 11', 'Studying Class 12', 'Repeating an entrance exam', 'Another stage']
  };
  const goal = {
    prompt: 'What are you preparing for?',
    options: ['JEE Main or Advanced', 'NEET UG', 'Board exams', 'Still exploring']
  };
  const motion = {
    prompt: 'A cyclist covers half a route at 10 km/h and the rest at 20 km/h. What is the average speed?',
    options: ['15 km/h', '13⅓ km/h', '16⅔ km/h', 'I’m unsure'], key: 1,
    solution: 'Imagine two 20 km legs. They take 2 hours and 1 hour. Divide the full 40 km by 3 hours. The slower half takes longer, so its speed has more influence.',
    practice: 'Draw a distance or speed graph before choosing an average. Label what stays equal in each part.',
    link: ['Read a speed–time graph', 'phil_detail.html#braking']
  };
  const algebra = {
    prompt: 'A square’s length grows by 20% while its width shrinks by 20%. What happens to its area?',
    options: ['It stays the same', 'It increases by 4%', 'It decreases by 4%', 'I’m unsure'], key: 2,
    solution: 'Start with a 10 by 10 square. The new rectangle is 12 by 8. Its area is 96 instead of 100, a fall of 4%. Multiplying the two scale factors gives 1.2 × 0.8 = 0.96.',
    practice: 'Sketch the old and new rectangles. Track how a product changes when both factors change.',
    link: ['Try a geometry problem and algebra samples', 'portal.html#materials']
  };
  const concentration = {
    prompt: 'A well-mixed solution contains 12 g of salt in 300 mL. Remove 100 mL, then add water back to 300 mL. What fraction of the original concentration remains?',
    options: ['Two thirds', 'One third', 'All of it', 'I’m unsure'], key: 0,
    solution: 'The removed third contains 4 g. The remaining 8 g is now in the original 300 mL, so the concentration ratio is 8/12. Replacing the water does not replace the salt.',
    practice: 'Track amount and volume in separate columns. First account for what leaves, then calculate the new concentration.',
    link: ['Explore amount and concentration', 'chemistry.html#lesson']
  };
  const tangent = {
    prompt: 'A nonvertical line is tangent to the graph of a real cubic polynomial. How many distinct points can they share?',
    options: ['Always one', 'Always two', 'One or two', 'I’m unsure'], key: 2,
    solution: 'Subtract the line from the cubic. At contact, both the difference and its derivative vanish. That uses at least two roots. The remaining root can be separate or coincide with the first two, as for y = x³ and y = 0.',
    practice: 'Start with the difference between the curve and a line. Connect equal slopes to a repeated root.',
    link: ['Move the tangent', 'maths.html#lesson']
  };
  const questions = () => [year, goal, motion, answers[0] === 0 ? algebra : answers[1] === 0 ? tangent : concentration];
  const route = () => {
    const [stage, exam] = answers;
    if (stage === 0) return ['foundation', 'Foundation · Classes 9–10', 'Start with school algebra, diagrams and science experiments. Build the habits you’ll need for longer problems.'];
    if (stage === 1) return ['two-year', 'Two-year programme', 'You have both school years to learn the concepts and revisit them in mixed papers.'];
    if (stage === 2) return ['two-year', 'Discuss joining in Class 12', 'Ask which parts of the two-year programme are still open and how to check any gaps from Class 11 before joining.'];
    if (stage === 3 && exam !== 2) return ['one-year', 'One-year repeat programme', 'Use a recent mock paper to identify topics that need rebuilding and the marks lost under time pressure.'];
    return ['unsure', 'Discuss a suitable class', 'The listed groups may not match your stage or goal. Include your current year and exam date when you enquire.'];
  };
  function report() {
    const [programme, name, reason] = route();
    const subjects = ['JEE lessons cover physics, chemistry and maths.', 'NEET coaching covers physics and chemistry. Plan biology separately.', 'For boards, practise complete written solutions and label every diagram.', 'You can discuss subject choices before enrolling.'];
    title.textContent = name;
    get('fit').textContent = reason + ' ' + subjects[answers[1]];
    const tasks = questions().slice(2);
    const needsWork = tasks.find((q, i) => q.key !== answers[i + 2]);
    const next = needsWork || (answers[0] === 0 ? algebra : answers[1] === 1 ? concentration : answers[1] === 0 ? tangent : null);
    get('first').textContent = needsWork ? needsWork.practice : 'You solved both. Try a variation and explain which step changes before doing the calculation.';
    const [label, path] = next ? next.link : ['Test the loop problem', 'portal.html#lesson'];
    get('start-lesson').href = path;
    get('start-lesson').textContent = label + ' →';
    const review = get('review-answers');
    review.replaceChildren();
    review.parentElement.open = false;
    tasks.forEach((task, i) => {
      const question = document.createElement('h4');
      question.textContent = task.prompt;
      const p = document.createElement('p');
      p.textContent = 'Your choice was “' + task.options[answers[i + 2]] + '”. ' + task.solution;
      review.append(question, p);
    });
    const target = ['jee', 'neet', 'boards'][answers[1]];
    get('choose-class').href = 'registration.html?programme=' + programme + (target ? '&goal=' + target : '');
    get('choose-class').textContent = programme === 'unsure' ? 'Ask for guidance →' : 'Enquire about this class →';
  }
  function render(focus = true) {
    const step = answers.length;
    const question = questions()[step];
    get('step-meter').value = Math.min(step + 1, 4);
    get('number').textContent = question ? 'Question ' + (step + 1) + ' of 4' : 'Your starting point';
    get('recommendation').hidden = !!question;
    get('previous-step').hidden = get('clear-answers').hidden = !step;
    responses.replaceChildren();
    if (!question) report();
    else {
      title.textContent = question.prompt;
      question.options.forEach((option, i) => {
        const button = document.createElement('button');
        button.textContent = option;
        button.addEventListener('click', () => {
          answers.push(i);
          render();
        });
        responses.append(button);
      });
    }
    if (focus) {
      title.focus({ preventScroll: true });
      const pos = panel.getBoundingClientRect();
      if (pos.top < 64 || pos.bottom > innerHeight) panel.scrollIntoView({ block: 'start' });
    }
  }
  get('previous-step').addEventListener('click', () => { answers.pop(); render(); });
  get('clear-answers').addEventListener('click', () => { answers.length = 0; render(); });
  render(false);
  get('finder').hidden = get('find-link').hidden = false;
})();
