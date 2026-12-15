'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { lessons, missions, remixCode } = require('./curriculum.js');
const { empty, validateState, suspiciousText } = require('./app.js');
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
async function playVariant(lesson, source) {
  const expressions = lesson.checks.map(check => check.expression).concat(lesson.previewExpression).map(expression => 'await (' + expression + ')').join(',');
  const values = lesson.mode === 'module'
    ? await new AsyncFunction('module', 'return [' + expressions + '];')(await import('data:text/javascript,' + encodeURIComponent(source)))
    : await new AsyncFunction('console', '"use strict";\n' + source + '\n;return [' + expressions + '];')({log() {}});
  return { checks: values.slice(0, -1), preview: values.at(-1) };
}
for (const lesson of lessons) {
  test('playable remix has a working preview and meaningful alternatives: ' + lesson.id, async () => {
    assert.equal(lesson.remix.kind, 'snippet');
    assert(lesson.prediction[1].length >= 2);
    assert(lesson.takeaway.includes('ask AI'));
    for (const choice of ['original', 'remix', 'twist']) {
      const result = await playVariant(lesson, remixCode(lesson, choice));
      assert.equal(typeof result.preview.title, 'string');
      assert(['string', 'number', 'boolean'].includes(typeof result.preview.metric));
      assert(Array.isArray(result.preview.items));
      assert(JSON.stringify(result.preview).length < 800, 'Preview must fit the bounded runner channel');
      if (choice === 'remix') assert.deepEqual(result.checks, lesson.checks.map(check => check.expected));
      else assert.notDeepEqual(result.checks, lesson.checks.map(check => check.expected), 'The draft and alternate should invite a meaningful change');
    }
  });
}
for (const lesson of lessons.concat(missions)) {
  test('worked solution passes every check: ' + lesson.id, async () => {
    let values;
    const expressions = lesson.checks.map(check => 'await (' + check.expression + ')').join(',');
    if (lesson.mode === 'module') {
      const module = await import('data:text/javascript,' + encodeURIComponent(lesson.solution));
      values = await new AsyncFunction('module', 'return [' + expressions + '];')(module);
    } else {
      values = await new AsyncFunction('console', '"use strict";\n' + lesson.solution + '\n;return [' + expressions + '];')({log() {}});
    }
    assert.deepEqual(values, lesson.checks.map(check => check.expected));
  });
}
test('quick remixes produce the intended mission solutions', async () => {
  const values = ['Alex', '3', '5', 'work', 'Number(price) + 3', 'await loadIdea()'];
  for (let i = 0; i < missions.length; i++) {
    const mission = missions[i];
    const expressions = mission.checks.map(check => 'await (' + check.expression + ')').join(',');
    const results = await new AsyncFunction('console', remixCode(mission, values[i]) + '\n;return [' + expressions + '];')({log() {}});
    assert.deepEqual(results, mission.checks.map(check => check.expected));
  }
});
test('remix fields cannot turn input into executable code', async () => {
  const payload = '\"; throw new Error("injected"); //';
  // The UI also warns on script-like names. Quoting is the enforcement boundary.
  const source = remixCode(missions[0], payload.slice(0, 24));
  assert.equal(await new AsyncFunction('console', source + '\nreturn name;')({log() {}}), payload.slice(0, 24));
  assert.throws(() => remixCode(missions[1], '3; throw Error()'));
  assert.throws(() => remixCode(missions[4], 'fetch("https://example.com")'));
  assert.throws(() => remixCode(missions[5], 'await fetch("https://example.com")'));
});
test('mission wins and older lesson progress coexist in exports', () => {
  const state = empty(); state.completed = ['strings', 'remix-hello']; state.active = 'remix-cart'; state.drafts['remix-hello'] = missions[0].solution;
  assert.deepEqual(validateState(JSON.parse(JSON.stringify(state))), state);
});
test('progress export round trips and drafts remain inert strings', () => {
  const state = empty(); state.completed = ['strings']; state.drafts.strings = '<script>throw Error("must stay text")</script>';
  assert.deepEqual(validateState(JSON.parse(JSON.stringify(state))), state);
});
test('reject unknown keys, prototype keys, oversized drafts, and invalid progress', () => {
  assert.throws(() => validateState({...empty(), script: '<script>alert(1)</script>'}));
  assert.throws(() => validateState({...empty(), completed: ['<img src=x onerror=alert(1)>']}));
  assert.throws(() => validateState({...empty(), drafts: JSON.parse('{"__proto__":{"polluted":true}}')}));
  assert.throws(() => validateState({...empty(), drafts: {strings: 'x'.repeat(20001)}}));
  assert.throws(() => validateState({...empty(), attempts: {strings: -1}}));
  assert.throws(() => validateState({...empty(), active: '__proto__'}));
  assert.equal({}.polluted, undefined);
});
test('search warns about script patterns and permits ordinary topic text', () => {
  for (const value of ['<script>alert(1)</script>', '<img src=x onerror=alert(1)>', 'javascript:alert(1)', 'document.cookie']) assert.equal(suspiciousText(value), true);
  for (const value of ['arrays', 'async/await', 'objects & classes', 'if (condition)', 'JSON.parse']) assert.equal(suspiciousText(value), false);
});
test('parent has no eval permission; isolated runner prohibits network access', () => {
  const parent = fs.readFileSync(__dirname + '/index.html', 'utf8');
  const app = fs.readFileSync(__dirname + '/app.js', 'utf8');
  const runner = fs.readFileSync(__dirname + '/runner.html', 'utf8');
  assert(!parent.includes('unsafe-eval'));
  assert(parent.includes('sandbox="allow-scripts"'));
  assert(!parent.includes('allow-same-origin'));
  assert(!app.includes('innerHTML'));
  assert(!app.includes('new Function'));
  assert(runner.includes("connect-src 'none'"));
  assert(runner.includes('worker.terminate()'));
});
