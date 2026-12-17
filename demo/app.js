'use strict';
(function () {
  const curriculum = typeof window === 'undefined' ? require('./curriculum.js') : window.StudioCurriculum;
  const { units, lessons, missions, remixCode } = curriculum;
  const web = typeof window === 'undefined' ? require('./web-lessons.js') : window.StudioWeb;
  const {htmlLessons, cssLessons, inspectWebSource} = web;
  const challenges = lessons.concat(missions, htmlLessons, cssLessons);
  const pathFor = id => htmlLessons.some(item => item.id === id) ? htmlLessons : cssLessons.some(item => item.id === id) ? cssLessons : missions.some(mission => mission.id === id) ? missions : lessons;
  const ids = new Set(challenges.map(lesson => lesson.id).concat('playground'));
  const storageKey = 'fcc-javascript-studio-v2';
  const empty = () => ({ version: 2, completed: [], drafts: {}, attempts: {}, active: 'strings' });
  function validateState(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.version !== 2) throw new Error('Choose a JavaScript Studio progress export (version 2).');
    if (Object.keys(raw).some(key => !['version', 'completed', 'drafts', 'attempts', 'active'].includes(key))) throw new Error('Unexpected fields in this progress file. Import cancelled.');
    if (!Array.isArray(raw.completed) || raw.completed.length > challenges.length || raw.completed.some(id => !ids.has(id) || id === 'playground')) throw new Error('The lesson progress in this file is invalid.');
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
  let state = empty(), current = null, view = 'dashboard', hintIndex = 0, run = null, watchdog = null, runnerReady = false, webReady = false, lastWebRun = null, selectedTrack = 'javascript';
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
  selectedTrack = challenges.find(item => item.id === state.active)?.language || 'javascript';
  const isWeb = () => current?.language === 'html' || current?.language === 'css';
  const trackMissions = () => selectedTrack === 'html' ? htmlLessons : selectedTrack === 'css' ? cssLessons : missions;
  function notify(message) { byId('storage-status').textContent = message; }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { notify('Your browser could not save progress. Export it before closing this page.'); }
  }
  function keepDraft() { if (current) state.drafts[current.id] = byId('editor').value; }
  function stopRun() {
    if (run) (run.engine === 'web' ? byId('web-runner') : byId('runner'))?.contentWindow.postMessage({ type: 'stop' }, '*');
    clearTimeout(watchdog); run = null;
    byId('run').disabled = false;
    byId('mission-run').disabled = false;
  }
  const groupedLessons = units.map((_, index) => lessons.filter(lesson => lesson.unit === index));
  const searchText = new Map(challenges.map(lesson => {
    const title = lessons.includes(lesson) ? units[lesson.unit][0] + ' ' : '';
    return [lesson, (title
      ? title + lesson.id + ' ' + lesson.title + ' ' + lesson.concept
      : lesson.title + ' ' + lesson.concept + ' ' + lesson.id).toLowerCase()];
  }));
  function moduleLessons(index) { return groupedLessons[index]; }
  function sidebar() {
    const activePath = view === 'lesson' ? pathFor(current?.id) : trackMissions();
    const completed = new Set(state.completed);
    const wins = activePath.filter(mission => completed.has(mission.id)).length;
    byId('progress').max = activePath.length;
    byId('progress').value = wins;
    byId('progress-label').textContent = wins + ' / ' + activePath.length;
    for (const language of ['javascript','html','css']) byId('track-' + language).setAttribute('aria-pressed', String(selectedTrack === language));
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
    const trackItems = trackMissions();
    const quickMatches = trackItems.filter(mission => searchText.get(mission).includes(query));
    if (quickMatches.length) navigation.append(create('h2', 'unit-heading', selectedTrack === 'javascript' ? 'YOUR FIRST SIX TINY WINS' : selectedTrack.toUpperCase() + ' · YOUR NEXT TINY WINS'));
    function linkFor(lesson, number) {
      const button = create('button', 'lesson-link'); button.type = 'button';
      if (view === 'lesson' && current?.id === lesson.id) button.setAttribute('aria-current', 'step');
      const done = completed.has(lesson.id);
      const marker = create('span', 'lesson-marker' + (done ? ' done' : ''), done ? '✓' : lesson.icon || String(number));
      marker.setAttribute('aria-label', done ? 'Completed' : lesson.language ? lesson.language.toUpperCase() + ' remix ' + number : missions.includes(lesson) ? 'Mission ' + number : 'Remix ' + number);
      button.append(marker, create('span', 'lesson-text', lesson.title));
      button.addEventListener('click', () => openLesson(lesson.id));
      return button;
    }
    for (const mission of quickMatches) { navigation.append(linkFor(mission, trackItems.indexOf(mission) + 1)); count++; }
    const deeper = create('details', 'sidebar-deeper'); deeper.open = Boolean(query) || (view === 'lesson' && lessons.includes(current));
    deeper.append(create('summary', '', '32 more playful remixes ↗'));
    if (selectedTrack === 'javascript') units.forEach((unit, index) => {
      const matches = moduleLessons(index).filter(lesson => searchText.get(lesson).includes(query));
      if (!matches.length) return;
      deeper.append(create('h2', 'unit-heading', unit[0]));
      for (const lesson of matches) {
        count++;
        deeper.append(linkFor(lesson, lessons.indexOf(lesson) + 1));
      }
    });
    if (deeper.childElementCount > 1) navigation.append(deeper);
    if (!count) navigation.append(create('p', 'demo-note', 'No matching topics. Try “bugs” or “arrays”.'));
  }
  function closeMenu() { document.querySelector('.shell').classList.remove('menu-open'); byId('menu').setAttribute('aria-expanded', 'false'); }
  function focusWorkspace() { byId('workspace').focus(); }
  function dashboard(focus = true) {
    keepDraft(); stopRun(); view = 'dashboard';
    byId('dashboard').hidden = false; byId('lesson-view').hidden = true;
    const attempts = Object.values(state.attempts).reduce((sum, n) => sum + n, 0);
    const stats = byId('stats'); stats.replaceChildren();
    const displayed = trackMissions();
    const won = displayed.filter(mission => state.completed.includes(mission.id));
    const deepCompleted = lessons.filter(lesson => state.completed.includes(lesson.id)).length;
    for (const [value, label] of [[won.length + ' / ' + displayed.length, selectedTrack === 'javascript' ? 'first tiny wins unlocked' : selectedTrack.toUpperCase() + ' wins unlocked'], [attempts, 'experiments. zero bad grades.'], selectedTrack === 'javascript' ? [deepCompleted + ' / 32', 'more remixes explored'] : [selectedTrack.toUpperCase(), selectedTrack === 'html' ? 'give the page meaning' : 'give the page personality']]) {
      const stat = create('div', 'stat'); stat.append(create('strong', '', String(value)), create('span', '', label)); stats.append(stat);
    }
    const resume = won.length === displayed.length ? 'Play another remix' : won.length ? 'Give me my next tiny win' : 'Give me a tiny win';
    byId('continue').textContent = resume + ' →';
    byId('lesson-count').textContent = lessons.length + ' playable remixes';
    const missionGrid = byId('missions'); missionGrid.replaceChildren();
    byId('deep-path').hidden = selectedTrack !== 'javascript';
    byId('track-intro').textContent = selectedTrack === 'html' ? 'Build the bones: meaningful headings, useful forms, tiny cards, and a proper place for everything.' : selectedTrack === 'css' ? 'Dress it your way: color, breathing room, flexible layouts, and little details that make a page feel good.' : 'Give it a brain: small rules, useful data, and those “oh, that’s how” moments.';
    displayed.forEach((mission, index) => {
      const done = state.completed.includes(mission.id);
      const card = create('button', 'mission-card' + (done ? ' won' : '')); card.type = 'button';
      const top = create('span', 'mission-card-top'); top.append(create('span', 'mission-emoji', mission.icon), create('span', 'mission-time', mission.minutes));
      card.append(top, create('strong', '', mission.title), create('span', 'mission-prompt', mission.prompt), create('span', 'mission-cta', done ? '✓ ' + mission.badge + ' · Remix again' : (index === 0 ? 'Start here →' : 'Let’s play →')));
      card.addEventListener('click', () => openLesson(mission.id)); missionGrid.append(card);
    });
    const badges = byId('earned-badges'); badges.replaceChildren();
    const recentWins = challenges.filter(lesson => state.completed.includes(lesson.id)).slice(-8);
    if (recentWins.length) { badges.append(create('span', 'eyebrow', 'LITTLE PROOF THAT THINGS ARE CLICKING')); for (const mission of recentWins) badges.append(create('span', 'earned-badge', mission.icon + ' ' + mission.badge)); }
    const grid = byId('modules'); grid.replaceChildren();
    units.forEach((unit, index) => {
      const items = moduleLessons(index), completed = items.filter(lesson => state.completed.includes(lesson.id)).length;
      const card = create('button', 'module-card'); card.type = 'button';
      card.append(create('span', 'module-number', 'CHAPTER ' + String(index + 1).padStart(2, '0')), create('strong', '', unit[0]), create('p', '', unit[1]));
      card.append(create('span', 'chapter-icons', items.map(lesson => lesson.icon).join(' ')));
      const progress = create('span', 'module-progress'); progress.append(create('span', '', completed + ' / ' + items.length + ' complete'), create('span', '', 'Explore →')); card.append(progress);
      card.addEventListener('click', () => openLesson((items.find(lesson => !state.completed.includes(lesson.id)) || items[0]).id)); grid.append(card);
    });
    byId('review-copy').textContent = state.completed.length ? 'Revisit a completed challenge, or give a tricky one another go. Understanding grows with practice.' : 'A wrong answer is useful information. Your hints and worked solutions are always nearby.';
    sidebar(); closeMenu(); if (focus) focusWorkspace();
  }
  const playground = { id: 'playground', title: 'Your idea. Your playground.', concept: 'Try JavaScript freely. Use console.log() to inspect values. This sandbox runs language features in a worker; DOM APIs and network requests are unavailable. Each run starts fresh and stops after two seconds.', task: 'Experiment, break something, try again. Nothing here changes your lesson completion.', starter: 'const idea = \"What could I make?\";\nconsole.log(idea);\n\nconst squares = [1, 2, 3, 4].map(n => n * n);\nconsole.log(squares);', checks: [], hints: ['Start with console.log(\"Hello, world!\").', 'Try an array transformation, a class, or an async function.'], solution: '', unit: 0 };
  function setupMission() {
    byId('ai-prompt').textContent = current.prompt;
    const [question, options, correct, why] = current.prediction;
    byId('guess-question').textContent = question;
    byId('guess-feedback').textContent = 'No grades here. A guess gives you something to test.';
    const guesses = byId('guess-options'); guesses.replaceChildren();
    options.forEach((text, index) => {
      const button = create('button', '', text); button.type = 'button'; button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => {
        for (const item of guesses.children) item.setAttribute('aria-pressed', String(item === button));
        byId('guess-feedback').textContent = (index === correct ? 'You’ve got the idea. ' : 'Worth a guess! Here’s the twist: ') + why + ' Press play to see it.';
      }); guesses.append(button);
    });
    const controls = byId('remix-controls'); controls.replaceChildren();
    const remix = current.remix;
    const heading = create('h3', '', remix.label); controls.append(heading);
    byId('remix-warning').hidden = true;
    function apply(value) {
      const unsafe = typeof value === 'string' && remix.kind === 'text' && (suspiciousText(value) || /[<>]|["'`]\s*;|(?:alert|eval)\s*\(/i.test(value));
      byId('remix-warning').hidden = !unsafe;
      byId('remix-warning').textContent = unsafe ? 'Just a name here, please. Script or markup was not applied. Use the isolated code editor for JavaScript.' : '';
      const input = controls.querySelector('input');
      if (input) { input.setAttribute('aria-invalid', String(unsafe)); input.setCustomValidity(unsafe ? 'Use a plain-text name.' : ''); }
      if (unsafe) return;
      stopRun(); byId('editor').value = current.language ? current.remix.options.find(option => option[0] === value)[2] : remixCode(current, value); keepDraft(); save();
      byId('run-state').textContent = 'REMIX READY'; byId('feedback').textContent = 'Remix ready. Press play to see what your change does.';
      byId('completion').hidden = true;
      byId('mini-preview').classList.add('stale');
    }
    if (remix.kind === 'text' || remix.kind === 'range') {
      const label = create('label', 'remix-input-label', remix.kind === 'text' ? 'Name on the welcome card' : remix.label);
      const input = create('input'); input.type = remix.kind === 'text' ? 'text' : 'range';
      input.id = 'remix-value'; label.htmlFor = input.id;
      input.setAttribute('aria-describedby', 'remix-warning');
      let value = remix.initial;
      const match = byId('editor').value.match(new RegExp('^const ' + remix.variable + ' = (.*);$', 'm'));
      if (match) { try { const saved = JSON.parse(match[1]); if (typeof saved === typeof remix.initial) value = saved; } catch { /* Keep the friendly starting value for hand-edited code. */ } }
      input.value = String(value);
      const output = create('output', 'remix-value', String(value)); output.htmlFor = input.id;
      if (remix.kind === 'text') input.maxLength = 24;
      else { input.min = String(remix.min); input.max = String(remix.max); input.step = '1'; }
      input.addEventListener('input', () => { output.textContent = input.value; apply(input.value); });
      controls.append(label, input);
      if (remix.kind === 'range') controls.append(output);
      if (remix.target) controls.append(create('p', 'remix-tip', 'Try ' + remix.target + ' for your first tiny win. Then try your own name.'));
    } else {
      const choices = create('div', 'remix-options');
      for (const [value, text] of remix.options) {
        const button = create('button', '', text); button.type = 'button'; button.setAttribute('aria-pressed', String(remix.kind === 'snippet' && byId('editor').value.trim() === (current.language ? remix.options.find(option => option[0] === value)[2] : remixCode(current, value)).trim()));
        button.addEventListener('click', () => { for (const item of choices.children) item.setAttribute('aria-pressed', String(item === button)); apply(value); }); choices.append(button);
      }
      controls.append(choices);
    }
    const tour = byId('tour-lines'); tour.replaceChildren();
    byId('translation').textContent = 'Pick a line from the original snippet. No jargon quiz, promise.';
    current.starter.split('\n').forEach((line, index) => {
      const button = create('button', 'tour-line'); button.type = 'button'; button.setAttribute('aria-pressed', 'false');
      button.append(create('span', 'line-number', String(index + 1)), create('code', '', line || ' '));
      button.addEventListener('click', () => { for (const item of tour.children) item.setAttribute('aria-pressed', String(item === button)); byId('translation').textContent = current.lines[index] || 'This line helps structure the snippet.'; }); tour.append(button);
    });
  }
  function renderPreview(raw) {
    const preview = byId('mini-preview'); preview.replaceChildren(); preview.classList.remove('stale');
    const text = String(raw ?? 'No value yet').slice(0, 800);
    preview.append(create('span', 'preview-caption', 'YOUR MINI APP · JUST PLAYED'));
    if (current.preview === 'widget') {
      let data; try { data = JSON.parse(text); } catch { data = null; }
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        preview.append(create('span', 'preview-emoji', current.icon), create('p', 'widget-title', typeof data.title === 'string' ? data.title.slice(0, 100) : 'Your tiny feature'));
        if (['string', 'number', 'boolean'].includes(typeof data.metric)) preview.append(create('h3', 'widget-metric', String(data.metric).slice(0, 160)));
        if (Array.isArray(data.items)) for (const item of data.items.slice(0, 8)) if (['string', 'number', 'boolean'].includes(typeof item)) preview.append(create('div', 'preview-idea', String(item).slice(0, 180)));
      } else preview.append(create('p', '', 'This version did not produce display data. Try the AI draft or a remix, then play again.'));
    } else if (current.preview === 'receipt') {
      preview.append(create('span', 'preview-emoji', '🎟️'), create('p', '', current.id === 'remix-bug' ? 'A suspiciously simple checkout' : 'Tiny ticket club'), create('strong', 'preview-total', '$' + text), create('span', 'preview-footnote', 'Pretend checkout. Real JavaScript.'));
    } else if (current.preview === 'gate') {
      const unlocked = text === 'true'; preview.classList.toggle('unlocked', unlocked);
      preview.append(create('span', 'preview-emoji', unlocked ? '🚪✨' : '🔒'), create('h3', '', unlocked ? 'You’re in. Secret room unlocked.' : 'Not quite enough points…'), create('p', '', unlocked ? 'The rule said yes. That is what true means here.' : 'The rule said no. Try adding a point or two.'));
    } else if (current.preview === 'feed') {
      let items; try { items = JSON.parse(text); } catch { items = null; }
      preview.append(create('h3', '', 'Your little idea feed'));
      if (Array.isArray(items) && items.every(item => typeof item === 'string')) {
        for (const item of items.slice(0, 10)) preview.append(create('div', 'preview-idea', '✦ ' + item));
      } else preview.append(create('p', '', 'This version did not return a list of titles. Try the original code again.'));
    } else preview.append(create('span', 'preview-emoji', current.icon), create('h3', 'preview-greeting', text), create('p', '', current.id === 'remix-async' ? 'What your app has to work with right now.' : 'One small change. A screen that feels more like yours.'));
  }
  function mountWebPreview() {
    webReady = false; lastWebRun = null;
    const preview = byId('mini-preview'); preview.replaceChildren(create('span', 'preview-caption', 'YOUR MINI PAGE · PROTECTED PREVIEW'));
    const widths = create('div', 'preview-widths');
    const frame = create('iframe', 'web-preview-frame'); frame.id = 'web-runner'; frame.title = current.title + ' · ' + current.language.toUpperCase() + ' preview'; frame.setAttribute('sandbox','allow-scripts'); frame.src = 'web-runner.html?v=web-32';
    for (const [compact, label] of [[false,'Roomy'],[true,'Compact']]) {
      const button = create('button', '', label); button.type = 'button'; button.setAttribute('aria-pressed', String(!compact));
      button.addEventListener('click', () => { frame.classList.toggle('compact', compact); for (const item of widths.children) item.setAttribute('aria-pressed', String(item === button)); }); widths.append(button);
    }
    frame.addEventListener('load', () => frame.contentWindow.postMessage({type:'ping'}, '*'));
    preview.append(widths, frame, create('p', 'preview-footnote', 'Only this little page changes. Links and form submissions stay inside the demo.'));
  }
  function openLesson(id, focus = true) {
    keepDraft(); stopRun();
    current = id === 'playground' ? playground : challenges.find(lesson => lesson.id === id);
    if (!current) return;
    selectedTrack = current.language || 'javascript'; lastWebRun = null;
    state.active = id; view = 'lesson'; hintIndex = 0; save();
    byId('dashboard').hidden = true; byId('lesson-view').hidden = false;
    byId('title').textContent = current.title;
    byId('description').textContent = current.concept;
    byId('task').textContent = current.task;
    byId('unit-label').textContent = current.remix ? current.minutes + ' · ' + (current.language ? current.language.toUpperCase() : lessons.includes(current) ? units[current.unit][0] : 'TINY REMIX') : 'FREE PLAY';
    byId('lesson-number').textContent = current.language ? current.language.toUpperCase() + ' REMIX ' + (pathFor(id).indexOf(current) + 1) + ' / ' + pathFor(id).length : missions.includes(current) ? 'TINY WIN ' + (missions.indexOf(current) + 1) + ' / ' + missions.length : id === 'playground' ? 'NO RULES. JUST CURIOSITY.' : 'REMIX ' + (lessons.indexOf(current) + 1) + ' / ' + lessons.length;
    byId('filename').textContent = current.language === 'html' ? 'index.html' : current.language === 'css' ? 'style.css' : current.mode === 'module' ? 'practice.mjs' : 'practice.js';
    byId('editor-label').textContent = (current.language ? current.language.toUpperCase() : 'JavaScript') + ' code';
    byId('editor-note').textContent = isWeb() ? 'Protected page preview · Ctrl / ⌘ + Enter to play' : 'Isolated practice · Ctrl / ⌘ + Enter to run';
    byId('console-title').textContent = isWeb() ? 'WHAT THE BROWSER SEES' : 'CONSOLE OUTPUT';
    byId('editor').value = state.drafts[id] ?? current.starter;
    byId('lesson-eyebrow').textContent = current.remix ? 'THE AI WROTE IT. NOW MAKE IT CLICK.' : 'LEARN IT. TRY IT. MAKE IT YOURS.';
    byId('mission-guide').hidden = !current.remix;
    byId('editor-card').hidden = Boolean(current.remix);
    document.querySelector('.workbench').classList.toggle('mission-bench', Boolean(current.remix));
    byId('edit-toggle').setAttribute('aria-expanded', 'false');
    byId('mini-preview').hidden = !current.remix;
    byId('mini-preview').className = 'mini-preview';
    byId('mini-preview').replaceChildren(create('span', 'preview-emoji', current.icon || '✳'), create('p', '', 'Your mini app is ready. Play this version to see it.'));
    if (isWeb()) mountWebPreview();
    if (current.remix) setupMission();
    byId('run').textContent = id === 'playground' ? 'Run code ▶' : 'Run & check ▶';
    byId('feedback').className = '';
    byId('feedback').textContent = current.remix ? current.remix.kind === 'snippet' && byId('editor').value !== current.starter ? 'Your saved code is loaded. Choose AI draft to replay the original, or play your saved version.' : 'Make a guess. Press play. Then change one thing and see what happens.' : state.completed.includes(id) ? 'Completed before. Run your code again whenever you want to review.' : 'Your results will appear here. Give it a try.';
    byId('console').textContent = 'console.log() has a home here.';
    byId('checks').replaceChildren();
    byId('run-state').textContent = 'READY';
    for (const panel of ['hint-text', 'solution-panel', 'completion']) byId(panel).hidden = true;
    byId('solution').hidden = id === 'playground';
    byId('hint').textContent = 'A little nudge ↗';
    const path = pathFor(current.id);
    byId('previous').disabled = id === 'playground' || path.indexOf(current) === 0;
    byId('previous').textContent = current.remix ? '← Previous remix' : '← Previous lesson';
    byId('next').textContent = id === 'playground' || path.indexOf(current) === path.length - 1 ? 'See my tiny wins →' : missions.includes(current) ? 'Next tiny win →' : 'Next remix →';
    sidebar(); closeMenu(); if (focus) focusWorkspace();
  }
  function runCode() {
    if (!(isWeb() ? webReady : runnerReady)) { byId('feedback').textContent = 'The protected preview is loading. Try again in a moment.'; return; }
    if (isWeb()) {
      const warning = inspectWebSource(byId('editor').value, current.language);
      byId('remix-warning').hidden = !warning; byId('remix-warning').textContent = warning ? 'Preview blocked: ' + warning + ' Your previous version is unchanged.' : '';
      if (warning) { byId('feedback').textContent = 'That version was not applied. Read the warning above and try a safe remix.'; byId('run-state').textContent = 'BLOCKED'; return; }
    }
    keepDraft(); stopRun();
    if (current.id !== 'playground') state.attempts[current.id] = Math.min(100000, (state.attempts[current.id] || 0) + 1);
    save();
    run = { id: crypto.randomUUID(), lesson: current.id, code: byId('editor').value, engine: isWeb() ? 'web' : 'javascript' };
    byId('checks').replaceChildren(); byId('console').textContent = 'Running…';
    byId('feedback').className = ''; byId('feedback').textContent = 'Trying your code in a fresh, isolated worker…';
    byId('run-state').textContent = 'RUNNING'; byId('run').disabled = true; byId('completion').hidden = true;
    byId('mission-run').disabled = true;
    if (isWeb()) byId('web-runner').contentWindow.postMessage({type:'render',id:run.id,language:current.language,code:run.code,context:current.context,checks:current.checks,focusSelector:current.focusSelector}, '*');
    else byId('runner').contentWindow.postMessage({ type: 'run', id: run.id, code: run.code, checks: current.checks, preview: current.remix ? current.previewExpression || current.checks[0].expression : null, mode: current.mode || 'script' }, '*');
    watchdog = setTimeout(() => {
      if (!run) return;
      stopRun();
      if (isWeb()) { webReady = false; byId('web-runner').src = 'web-runner.html?v=web-32'; }
      else { runnerReady = false; byId('runner').src = 'runner.html?v=remix-32-v1'; }
      byId('feedback').className = 'error';
      byId('feedback').textContent = 'The runner took too long and was restarted. Check for an infinite loop, then try again.';
      byId('run-state').textContent = 'STOPPED'; byId('console').textContent = 'No output.';
    }, 3500);
  }
  addEventListener('message', event => {
    const fromWeb = Boolean(byId('web-runner') && event.source === byId('web-runner').contentWindow);
    if ((!fromWeb && event.source !== byId('runner').contentWindow) || !event.data || typeof event.data !== 'object') return;
    const data = event.data;
    if (fromWeb && data.type === 'web-ready') { webReady = true; return; }
    if (data.type === 'ready') { runnerReady = true; return; }
    const pending = run || (fromWeb && lastWebRun?.lesson === current?.id && lastWebRun.code === byId('editor').value ? lastWebRun : null);
    if (data.type !== 'result' || !pending || data.id !== pending.id) return;
    const snapshot = pending; clearTimeout(watchdog); run = null; byId('run').disabled = false; byId('mission-run').disabled = false;
    if (fromWeb) lastWebRun = snapshot;
    const logs = Array.isArray(data.logs) ? data.logs.slice(0, 30).map(line => String(line).slice(0, 1000)) : [];
    byId('console').textContent = logs.length ? logs.join('\n') : 'No console output. Add console.log() to inspect a value.';
    if (data.error) {
      byId('feedback').className = 'error'; byId('feedback').textContent = String(data.error).slice(0, 600);
      if (fromWeb) { byId('remix-warning').hidden = false; byId('remix-warning').textContent = String(data.error).slice(0, 600); }
      byId('run-state').textContent = 'TRY AGAIN'; return;
    }
    const results = Array.isArray(data.results) ? data.results.slice(0, 10) : [];
    if (current.remix && !fromWeb) renderPreview(typeof data.preview === 'string' ? data.preview : results[0]?.actual);
    let passed = results.length === current.checks.length && results.every(item => item.passed === true);
    const stale = snapshot.code !== byId('editor').value;
    byId('checks').replaceChildren();
    for (let i = 0; i < current.checks.length; i++) {
      const item = results[i], check = current.checks[i];
      const row = create('li', item?.passed ? '' : 'fail', (item?.passed ? '✓ ' : '○ ') + (check.label || item?.label || 'Browser check'));
      if (!item?.passed) row.append(create('div', '', (current.remix ? 'Your remix goal: ' : 'Expected: ') + String(item?.expected ?? JSON.stringify(check.expected)).slice(0, 800) + (current.remix ? '' : ' · Got: ' + String(item?.actual ?? 'no result').slice(0, 800))));
      byId('checks').append(row);
    }
    byId('feedback').className = passed || current.remix ? '' : 'error';
    byId('feedback').textContent = stale ? 'These results belong to your previous code. Run again to check your latest edits.' : current.remix ? passed ? 'That’s it. You changed the code, and the app changed with it. ✨' : 'That’s this version. Now try the remix and see what changes. Nothing to lose.' : current.id === 'playground' ? 'Your code ran. What will you try next?' : passed ? 'You did it. Every check passed.' : 'Not quite yet. The checks below show what to look at next.';
    byId('run-state').textContent = stale ? 'CODE CHANGED' : passed ? 'LOOKING GOOD' : 'KEEP GOING';
    if (passed && !stale && current.id !== 'playground') {
      if (!state.completed.includes(current.id)) state.completed.push(current.id);
      save(); sidebar();
      byId('completion').hidden = false;
      const deepCompleted = lessons.filter(lesson => state.completed.includes(lesson.id)).length;
      byId('completion').textContent = current.remix ? current.icon + ' ' + current.badge + '. ' + current.takeaway : deepCompleted === lessons.length ? '✳ You completed all ' + lessons.length + ' deeper challenges. Take a moment to enjoy that. Your next idea is waiting in the playground.' : '✳ One more thing clicked. ' + deepCompleted + ' of ' + lessons.length + ' deeper lessons complete. Keep going when you’re ready.';
      if (current.remix) { for (const item of byId('mini-preview').querySelectorAll('.preview-win,.preview-takeaway')) item.remove(); byId('mini-preview').append(create('p', 'preview-win', '✨ Tiny win: ' + current.badge), create('p', 'preview-takeaway', current.takeaway)); }
    }
  });
  byId('runner').addEventListener('load', () => byId('runner').contentWindow.postMessage({ type: 'ping' }, '*'));
  byId('runner').contentWindow.postMessage({ type: 'ping' }, '*');
  byId('run').addEventListener('click', runCode);
  byId('mission-run').addEventListener('click', runCode);
  byId('edit-toggle').addEventListener('click', () => { const editor = byId('editor-card'); editor.hidden = !editor.hidden; byId('edit-toggle').setAttribute('aria-expanded', String(!editor.hidden)); if (!editor.hidden) byId('editor').focus(); });
  byId('editor').addEventListener('input', () => { keepDraft(); save(); });
  byId('editor').addEventListener('keydown', event => { if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); runCode(); } });
  byId('search').addEventListener('input', sidebar);
  byId('menu').addEventListener('click', () => { const open = document.querySelector('.shell').classList.toggle('menu-open'); byId('menu').setAttribute('aria-expanded', String(open)); });
  byId('dashboard-button').addEventListener('click', () => dashboard());
  byId('back').addEventListener('click', () => dashboard());
  byId('playground-button').addEventListener('click', () => openLesson('playground'));
  byId('continue').addEventListener('click', () => { const items = trackMissions(); openLesson((items.find(mission => !state.completed.includes(mission.id)) || items[0]).id); });
  for (const language of ['javascript','html','css']) byId('track-' + language).addEventListener('click', () => { selectedTrack = language; dashboard(); });
  byId('review').addEventListener('click', () => {
    const tricky = lessons.filter(lesson => !state.completed.includes(lesson.id) && state.attempts[lesson.id]).sort((a, b) => state.attempts[b.id] - state.attempts[a.id])[0];
    openLesson(tricky?.id || state.completed[0] || lessons[0].id);
  });
  byId('previous').addEventListener('click', () => { const path = pathFor(current.id); openLesson(path[Math.max(0, path.indexOf(current) - 1)].id); });
  byId('next').addEventListener('click', () => { const path = pathFor(current.id); const index = path.indexOf(current); if (index < 0 || index === path.length - 1) dashboard(); else openLesson(path[index + 1].id); });
  byId('hint').addEventListener('click', () => { const index = Math.min(hintIndex++, current.hints.length - 1); byId('hint-text').hidden = false; byId('hint-text').textContent = 'Hint ' + (index + 1) + ': ' + current.hints[index]; byId('hint').textContent = index < current.hints.length - 1 ? 'Another nudge ↗' : 'Hints are here when you need them'; });
  byId('solution').addEventListener('click', () => { byId('solution-panel').hidden = !byId('solution-panel').hidden; byId('solution-code').textContent = current.solution; byId('explanation').textContent = current.deepConcept || current.concept; });
  byId('try-solution').addEventListener('click', () => { stopRun(); byId('editor').value = current.solution; keepDraft(); save(); byId('editor-card').hidden = false; byId('edit-toggle').setAttribute('aria-expanded', 'true'); byId('editor').focus(); byId('feedback').textContent = 'Worked solution loaded. Run it, then change a value and see what happens.'; });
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
