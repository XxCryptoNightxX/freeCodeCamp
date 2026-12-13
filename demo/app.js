'use strict';
const lessons = [
  { id: 'strings', title: 'Build your first greeting', description: 'A variable gives a value a name. Join strings with the + operator to put a greeting together.', code: 'const learner = "Camper";\nconst message = "Hello, " + learner;', question: 'What is the value of message?', options: ['Hello, Camper', 'Hello, learner', 'CamperHello, '], correct: 0, explanation: 'learner holds "Camper", so joining it to "Hello, " produces "Hello, Camper".' },
  { id: 'functions', title: 'Make a reusable function', description: 'Functions package up work you can use again. Parameters hold the inputs; return sends a result back to the caller.', code: 'function add(a, b) {\n  return a + b;\n}\n\nconst total = add(3, 4);', question: 'What value does add(3, 4) return?', options: ['34', '7', 'undefined'], correct: 1, explanation: 'Both inputs are numbers, so a + b adds 3 and 4 and returns 7.' },
  { id: 'arrays', title: 'Transform a collection', description: 'An array holds a list of values. map creates a new array by applying a function to every item in the original.', code: 'const numbers = [1, 2, 3];\nconst doubled = numbers.map(number => number * 2);', question: 'Which array is stored in doubled?', options: ['[1, 2, 3]', '[3, 4, 5]', '[2, 4, 6]'], correct: 2, explanation: 'map multiplies each original item by 2, creating [2, 4, 6]. All three sample lessons are complete!' }
];
const storageKey = 'fcc-local-learning-demo-v1';
let state = { completed: [], answers: {}, active: 0 };
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved && Array.isArray(saved.completed)) {
    state.completed = saved.completed.filter(id => lessons.some(lesson => lesson.id === id));
    state.completed = [...new Set(state.completed)];
    state.active = Number.isInteger(saved.active) && saved.active >= 0 && saved.active < lessons.length ? saved.active : 0;
    for (const lesson of lessons) {
      const answer = saved.answers?.[lesson.id];
      if (Number.isInteger(answer) && answer >= 0 && answer < lesson.options.length) state.answers[lesson.id] = answer;
    }
  }
} catch { /* The bundled lessons also work without browser storage. */ }
const byId = id => document.getElementById(id);
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); }
  catch { byId('storage-status').textContent = 'Storage is unavailable. Progress lasts until this page closes.'; }
}
function render() {
  const lesson = lessons[state.active];
  byId('lesson-number').textContent = `LESSON ${state.active + 1} OF ${lessons.length}`;
  byId('title').textContent = lesson.title;
  byId('description').textContent = lesson.description;
  byId('code').textContent = lesson.code;
  byId('question').textContent = lesson.question;
  byId('progress').value = state.completed.length;
  byId('progress-label').textContent = `${state.completed.length} of ${lessons.length}`;
  const navigation = byId('lessons'); navigation.replaceChildren();
  lessons.forEach((item, index) => {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'lesson-link';
    if (index === state.active) button.setAttribute('aria-current', 'step');
    const done = state.completed.includes(item.id);
    const marker = document.createElement('span'); marker.className = 'lesson-marker' + (done ? ' done' : ''); marker.textContent = done ? '✓' : String(index + 1);
    marker.setAttribute('aria-label', done ? 'Completed' : `Lesson ${index + 1}`);
    const title = document.createElement('span'); title.textContent = item.title;
    button.append(marker, title); button.addEventListener('click', () => openLesson(index)); navigation.append(button);
  });
  const answers = byId('answers'); answers.replaceChildren();
  lesson.options.forEach((option, index) => {
    const label = document.createElement('label'); label.className = 'answer';
    const input = document.createElement('input'); input.type = 'radio'; input.name = 'answer'; input.value = String(index); input.required = true; input.checked = state.answers[lesson.id] === index;
    const text = document.createElement('span'); text.textContent = option;
    label.append(input, text); answers.append(label);
  });
  byId('previous').disabled = state.active === 0;
  byId('next').disabled = state.active === lessons.length - 1;
  byId('feedback').className = '';
  byId('feedback').textContent = state.completed.includes(lesson.id) ? 'You have completed this lesson. You can review it any time.' : '';
}
function openLesson(index) { state.active = index; save(); render(); byId('title').setAttribute('tabindex', '-1'); byId('title').focus(); }
byId('exercise').addEventListener('submit', event => {
  event.preventDefault();
  const selected = document.querySelector('input[name="answer"]:checked');
  if (!selected) { byId('feedback').textContent = 'Choose an answer first.'; return; }
  const lesson = lessons[state.active];
  const answer = Number(selected.value); state.answers[lesson.id] = answer;
  const passed = answer === lesson.correct;
  if (passed && !state.completed.includes(lesson.id)) state.completed.push(lesson.id);
  save(); render();
  byId('feedback').className = passed ? '' : 'incorrect';
  byId('feedback').textContent = passed ? 'Correct! ' + lesson.explanation : 'Not quite. Review the example and try another answer.';
});
byId('previous').addEventListener('click', () => openLesson(Math.max(0, state.active - 1)));
byId('next').addEventListener('click', () => openLesson(Math.min(lessons.length - 1, state.active + 1)));
byId('reset').addEventListener('click', () => {
  if (!confirm('Reset your local sample-course progress?')) return;
  state = { completed: [], answers: {}, active: 0 }; save(); render();
});
render();
