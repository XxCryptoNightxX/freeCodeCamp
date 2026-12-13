'use strict';
(function () {
  const curriculum = typeof window === 'undefined' ? require('./curriculum.js') : window.StudioCurriculum;
  const { units, lessons } = curriculum;
  const ids = new Set(lessons.map(lesson => lesson.id).concat('playground'));
  const storageKey = 'fcc-javascript-studio-v2';
  const empty = () => ({ version: 2, completed: [], drafts: {}, attempts: {}, active: 'strings' });
  function validateState(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.version !== 2) throw new Error('Choose a JavaScript Studio progress export (version 2).');
    if (Object.keys(raw).some(key => !['version', 'completed', 'drafts', 'attempts', 'active'].includes(key))) throw new Error('Unexpected fields in this progress file. Import cancelled.');
    if (!Array.isArray(raw.completed) || raw.completed.length > lessons.length || raw.completed.some(id => !ids.has(id) || id === 'playground')) throw new Error('The lesson progress in this file is invalid.');
    if (!ids.has(raw.active)) throw new Error('The active lesson in this file is invalid.');
    const result = empty();
    result.completed = [...new Set(raw.completed)];
    result.active = raw.active;
    for (const field of ['drafts', 'attempts']) {
      if (!raw[field] || typeof raw[field] !== 'object' || Array.isArray(raw[field])) throw new Error('The ' + field + ' data is invalid.');
      for (const [id, value] of Object.entries(raw[field])) {
        if (!ids.has(id)) throw new Error('This file contains an unknown lesson.');
        if (field === 'drafts' ? typeof value !== 'string' || value.length > 20000 : !Number.isInteger(value) || value < 0 || value > 100000) throw new Error('The ' + field + ' value is invalid.');
        result[field][id] = value;
      }
    }
    if (JSON.stringify(result).length > 800000) throw new Error('This progress file is too large.');
    return result;
  }
  function suspiciousText(value) {
    return /<\s*\/?\s*[a-z][^>]*>|javascript\s*:|on(?:error|load|click|focus)\s*=|(?:document|window)\s*[.[]/i.test(value);
  }
  if (typeof window === 'undefined') { module.exports = { validateState, suspiciousText, empty }; return; }
  const byId = id => document.getElementById(id);
  const create = (tag, className, text) => { const element = document.createElement(tag); if (className) element.className = className; if (text !== undefined) element.textContent = text; return element; };
  let state = empty(), current = null, view = 'dashboard', hintIndex = 0, run = null, watchdog = null, runnerReady = false;
  let storageNotice = '';
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) state = validateState(JSON.parse(saved));
    else {
      const old = JSON.parse(localStorage.getItem('fcc-local-learning-demo-v1'));
      if (old && Array.isArray(old.completed)) {
        state.completed = [...new Set(old.completed.filter(id => lessons.some(lesson => lesson.id === id)))];
        const oldIds = ['strings', 'functions', 'arrays'];
        if (Number.isInteger(old.active) && oldIds[old.active]) state.active = oldIds[old.active];
      }
    }
  } catch { storageNotice = 'Saved progress could not be read. Your stored data has not been changed; a fresh session is ready.'; }
  function notify(message) { byId('storage-status').textContent = message; }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { notify('Your browser could not save progress. Export it before closing this page.'); }
  }
  function keepDraft() { if (current) state.drafts[current.id] = byId('editor').value; }
  function stopRun() {
    if (run) byId('runner').contentWindow.postMessage({ type: 'stop' }, '*');
    clearTimeout(watchdog); run = null;
    byId('run').disabled = false;
  }
  function moduleLessons(index) { return lessons.filter(lesson => lesson.unit === index); }
  function nextLesson() { return lessons.find(lesson => !state.completed.includes(lesson.id)) || lessons[0]; }
  function sidebar() {
    byId('progress').max = lessons.length;
    byId('progress').value = state.completed.length;
    byId('progress-label').textContent = state.completed.length + ' / ' + lessons.length;
    byId('dashboard-button').setAttribute('aria-pressed', String(view === 'dashboard'));
    byId('playground-button').setAttribute('aria-pressed', String(current?.id === 'playground' && view === 'lesson'));
    const navigation = byId('lessons'); navigation.replaceChildren();
    const search = byId('search');
    const unsafe = suspiciousText(search.value);
    search.setAttribute('aria-invalid', String(unsafe));
    search.setCustomValidity(unsafe ? 'Use plain text to find a lesson.' : '');
    byId('input-warning').hidden = !unsafe;
    byId('input-warning').textContent = unsafe ? 'This search accepts plain text. Script or markup was not applied. Use the practice editor to try JavaScript.' : '';
    const query = unsafe ? '' : search.value.trim().toLowerCase();
    let count = 0;
    units.forEach((unit, index) => {
      const matches = moduleLessons(index).filter(lesson => (unit[0] + ' ' + lesson.id + ' ' + lesson.title + ' ' + lesson.concept).toLowerCase().includes(query));
      if (!matches.length) return;
      navigation.append(create('h2', 'unit-heading', unit[0]));
      for (const lesson of matches) {
        count++;
        const button = create('button', 'lesson-link'); button.type = 'button';
        if (view === 'lesson' && current?.id === lesson.id) button.setAttribute('aria-current', 'step');
        const done = state.completed.includes(lesson.id);
        const marker = create('span', 'lesson-marker' + (done ? ' done' : ''), done ? '✓' : String(lessons.indexOf(lesson) + 1));
        marker.setAttribute('aria-label', done ? 'Completed' : 'Lesson ' + (lessons.indexOf(lesson) + 1));
        button.append(marker, create('span', 'lesson-text', lesson.title));
        button.addEventListener('click', () => openLesson(lesson.id));
        navigation.append(button);
      }
    });
    if (!count) navigation.append(create('p', 'demo-note', 'No matching topics. Try “functions” or “data”.'));
  }
  function closeMenu() { document.querySelector('.shell').classList.remove('menu-open'); byId('menu').setAttribute('aria-expanded', 'false'); }
  function focusWorkspace() { byId('workspace').focus(); }
  function dashboard(focus = true) {
    keepDraft(); stopRun(); view = 'dashboard';
    byId('dashboard').hidden = false; byId('lesson-view').hidden = true;
    const attempts = Object.values(state.attempts).reduce((sum, n) => sum + n, 0);
    const stats = byId('stats'); stats.replaceChildren();
    for (const [value, label] of [[state.completed.length, 'lessons completed'], [Math.round(state.completed.length / lessons.length * 100) + '%', 'of your path explored'], [attempts, 'times you gave it a try']]) {
      const stat = create('div', 'stat'); stat.append(create('strong', '', String(value)), create('span', '', label)); stats.append(stat);
    }
    const resume = state.completed.length === lessons.length ? 'Revisit your learning path' : state.completed.length ? 'Continue learning' : 'Start learning';
    byId('continue').textContent = resume + ' →';
    byId('lesson-count').textContent = lessons.length + ' hands-on lessons';
    const grid = byId('modules'); grid.replaceChildren();
    units.forEach((unit, index) => {
      const items = moduleLessons(index), completed = items.filter(lesson => state.completed.includes(lesson.id)).length;
      const card = create('button', 'module-card'); card.type = 'button';
      card.append(create('span', 'module-number', 'CHAPTER ' + String(index + 1).padStart(2, '0')), create('strong', '', unit[0]), create('p', '', unit[1]));
      const progress = create('span', 'module-progress'); progress.append(create('span', '', completed + ' / ' + items.length + ' complete'), create('span', '', 'Explore →')); card.append(progress);
      card.addEventListener('click', () => openLesson((items.find(lesson => !state.completed.includes(lesson.id)) || items[0]).id)); grid.append(card);
    });
    byId('review-copy').textContent = state.completed.length ? 'Revisit a completed challenge, or give a tricky one another go. Understanding grows with practice.' : 'A wrong answer is useful information. Your hints and worked solutions are always nearby.';
    sidebar(); closeMenu(); if (focus) focusWorkspace();
  }
  const playground = { id: 'playground', title: 'Your idea. Your playground.', concept: 'Try JavaScript freely. Use console.log() to inspect values. This sandbox runs language features in a worker; DOM APIs and network requests are unavailable. Each run starts fresh and stops after two seconds.', task: 'Experiment, break something, try again. Nothing here changes your lesson completion.', starter: 'const idea = \"What could I make?\";\nconsole.log(idea);\n\nconst squares = [1, 2, 3, 4].map(n => n * n);\nconsole.log(squares);', checks: [], hints: ['Start with console.log(\"Hello, world!\").', 'Try an array transformation, a class, or an async function.'], solution: '', unit: 0 };
  function openLesson(id, focus = true) {
    keepDraft(); stopRun();
    current = id === 'playground' ? playground : lessons.find(lesson => lesson.id === id);
    if (!current) return;
    state.active = id; view = 'lesson'; hintIndex = 0; save();
    byId('dashboard').hidden = true; byId('lesson-view').hidden = false;
    byId('title').textContent = current.title;
    byId('description').textContent = current.concept;
    byId('task').textContent = current.task;
    byId('unit-label').textContent = id === 'playground' ? 'FREE PLAY' : units[current.unit][0];
    byId('lesson-number').textContent = id === 'playground' ? 'NO RULES. JUST CURIOSITY.' : 'LESSON ' + (lessons.indexOf(current) + 1) + ' / ' + lessons.length;
    byId('filename').textContent = current.mode === 'module' ? 'practice.mjs' : 'practice.js';
    byId('editor').value = state.drafts[id] ?? current.starter;
    byId('run').textContent = id === 'playground' ? 'Run code ▶' : 'Run & check ▶';
    byId('feedback').className = '';
    byId('feedback').textContent = state.completed.includes(id) ? 'Completed before. Run your code again whenever you want to review.' : 'Your results will appear here. Give it a try.';
    byId('console').textContent = 'console.log() has a home here.';
    byId('checks').replaceChildren();
    byId('run-state').textContent = 'READY';
    for (const panel of ['hint-text', 'solution-panel', 'completion']) byId(panel).hidden = true;
    byId('solution').hidden = id === 'playground';
    byId('hint').textContent = 'A little nudge ↗';
    byId('previous').disabled = id === 'playground' || lessons.indexOf(current) === 0;
    byId('next').textContent = id === 'playground' || lessons.indexOf(current) === lessons.length - 1 ? 'Back to overview →' : 'Next lesson →';
    sidebar(); closeMenu(); if (focus) focusWorkspace();
  }
  function runCode() {
    if (!runnerReady) { byId('feedback').textContent = 'The isolated runner is loading. Try again in a moment.'; return; }
    keepDraft(); stopRun();
    if (current.id !== 'playground') state.attempts[current.id] = Math.min(100000, (state.attempts[current.id] || 0) + 1);
    save();
    run = { id: crypto.randomUUID(), lesson: current.id, code: byId('editor').value };
    byId('checks').replaceChildren(); byId('console').textContent = 'Running…';
    byId('feedback').className = ''; byId('feedback').textContent = 'Trying your code in a fresh, isolated worker…';
    byId('run-state').textContent = 'RUNNING'; byId('run').disabled = true; byId('completion').hidden = true;
    byId('runner').contentWindow.postMessage({ type: 'run', id: run.id, code: run.code, checks: current.checks, mode: current.mode || 'script' }, '*');
    watchdog = setTimeout(() => {
      if (!run) return;
      stopRun(); runnerReady = false;
      byId('runner').src = 'runner.html?v=studio-1';
      byId('feedback').className = 'error';
      byId('feedback').textContent = 'The runner took too long and was restarted. Check for an infinite loop, then try again.';
      byId('run-state').textContent = 'STOPPED'; byId('console').textContent = 'No output.';
    }, 3500);
  }
  addEventListener('message', event => {
    if (event.source !== byId('runner').contentWindow || !event.data || typeof event.data !== 'object') return;
    const data = event.data;
    if (data.type === 'ready') { runnerReady = true; return; }
    if (data.type !== 'result' || !run || data.id !== run.id) return;
    const snapshot = run; clearTimeout(watchdog); run = null; byId('run').disabled = false;
    const logs = Array.isArray(data.logs) ? data.logs.slice(0, 30).map(line => String(line).slice(0, 1000)) : [];
    byId('console').textContent = logs.length ? logs.join('\n') : 'No console output. Add console.log() to inspect a value.';
    if (data.error) {
      byId('feedback').className = 'error'; byId('feedback').textContent = String(data.error).slice(0, 600);
      byId('run-state').textContent = 'TRY AGAIN'; return;
    }
    const results = Array.isArray(data.results) ? data.results.slice(0, 10) : [];
    let passed = results.length === current.checks.length && results.every(item => item.passed === true);
    const stale = snapshot.code !== byId('editor').value;
    for (let i = 0; i < current.checks.length; i++) {
      const item = results[i], check = current.checks[i];
      const row = create('li', item?.passed ? '' : 'fail', (item?.passed ? '✓ ' : '○ ') + check.label);
      if (!item?.passed) row.append(create('div', '', 'Expected: ' + String(item?.expected ?? JSON.stringify(check.expected)).slice(0, 800) + ' · Got: ' + String(item?.actual ?? 'no result').slice(0, 800)));
      byId('checks').append(row);
    }
    byId('feedback').className = passed ? '' : 'error';
    byId('feedback').textContent = stale ? 'These results belong to your previous code. Run again to check your latest edits.' : current.id === 'playground' ? 'Your code ran. What will you try next?' : passed ? 'You did it. Every check passed.' : 'Not quite yet. The checks below show what to look at next.';
    byId('run-state').textContent = stale ? 'CODE CHANGED' : passed ? 'LOOKING GOOD' : 'KEEP GOING';
    if (passed && !stale && current.id !== 'playground') {
      if (!state.completed.includes(current.id)) state.completed.push(current.id);
      save(); sidebar();
      byId('completion').hidden = false;
      byId('completion').textContent = state.completed.length === lessons.length ? '✳ You completed all ' + lessons.length + ' challenges. Take a moment to enjoy that. Your next idea is waiting in the playground.' : '✳ One more thing clicked. ' + state.completed.length + ' of ' + lessons.length + ' lessons complete. Keep going when you’re ready.';
    }
  });
  byId('runner').addEventListener('load', () => byId('runner').contentWindow.postMessage({ type: 'ping' }, '*'));
  byId('runner').contentWindow.postMessage({ type: 'ping' }, '*');
  byId('run').addEventListener('click', runCode);
  byId('editor').addEventListener('input', () => { keepDraft(); save(); });
  byId('editor').addEventListener('keydown', event => { if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); runCode(); } });
  byId('search').addEventListener('input', sidebar);
  byId('menu').addEventListener('click', () => { const open = document.querySelector('.shell').classList.toggle('menu-open'); byId('menu').setAttribute('aria-expanded', String(open)); });
  byId('dashboard-button').addEventListener('click', () => dashboard());
  byId('back').addEventListener('click', () => dashboard());
  byId('playground-button').addEventListener('click', () => openLesson('playground'));
  byId('continue').addEventListener('click', () => openLesson(state.completed.includes(state.active) || state.active === 'playground' ? nextLesson().id : state.active));
  byId('review').addEventListener('click', () => {
    const tricky = lessons.filter(lesson => !state.completed.includes(lesson.id) && state.attempts[lesson.id]).sort((a, b) => state.attempts[b.id] - state.attempts[a.id])[0];
    openLesson(tricky?.id || state.completed[0] || lessons[0].id);
  });
  byId('previous').addEventListener('click', () => openLesson(lessons[Math.max(0, lessons.indexOf(current) - 1)].id));
  byId('next').addEventListener('click', () => { const index = lessons.indexOf(current); if (index < 0 || index === lessons.length - 1) dashboard(); else openLesson(lessons[index + 1].id); });
  byId('hint').addEventListener('click', () => { const index = Math.min(hintIndex++, current.hints.length - 1); byId('hint-text').hidden = false; byId('hint-text').textContent = 'Hint ' + (index + 1) + ': ' + current.hints[index]; byId('hint').textContent = index < current.hints.length - 1 ? 'Another nudge ↗' : 'Hints are here when you need them'; });
  byId('solution').addEventListener('click', () => { byId('solution-panel').hidden = !byId('solution-panel').hidden; byId('solution-code').textContent = current.solution; byId('explanation').textContent = current.concept; });
  byId('try-solution').addEventListener('click', () => { stopRun(); byId('editor').value = current.solution; keepDraft(); save(); byId('editor').focus(); byId('feedback').textContent = 'Worked solution loaded. Run it, then change a value and see what happens.'; });
  byId('reset-code').addEventListener('click', () => { if (!confirm('Replace this lesson’s draft with its starter code?')) return; stopRun(); byId('editor').value = current.starter; keepDraft(); save(); byId('feedback').textContent = 'Starter code restored. Your completed lessons are unchanged.'; });
  byId('reset').addEventListener('click', () => { if (!confirm('Reset all local lesson progress and saved code drafts? Export first if you want to keep them.')) return; stopRun(); current = null; state = empty(); save(); dashboard(); notify('Progress and drafts reset for this browser.'); });
  byId('export').addEventListener('click', () => {
    keepDraft();
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
    const link = create('a'); link.href = url; link.download = 'javascript-studio-progress.json'; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('Progress export prepared. It includes your code drafts; imported drafts only run when you press Run.');
  });
  byId('import').addEventListener('change', async event => {
    const input = event.target, file = input.files[0]; if (!file) return;
    try {
      if (file.size > 800000) throw new Error('Choose a JSON progress file smaller than 800 KB.');
      const imported = validateState(JSON.parse(await file.text()));
      if (!confirm('Replace local progress and drafts with this file? Imported code only runs when you press Run.')) return;
      stopRun(); current = null; state = imported; save(); dashboard();
      notify('Progress imported. Code drafts are plain text until you choose to run them in the isolated editor.');
    } catch (error) { notify('Import blocked: ' + (error instanceof SyntaxError ? 'This is not a valid JSON progress export.' : String(error.message).slice(0, 200)) + ' Nothing was imported.'); byId('storage-status').setAttribute('role', 'alert'); }
    finally { input.value = ''; }
  });
  dashboard(false);
  if (storageNotice) notify(storageNotice);
})();
