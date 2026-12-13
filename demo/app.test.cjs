'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { lessons } = require('./curriculum.js');
const { empty, validateState, suspiciousText } = require('./app.js');
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
for (const lesson of lessons) {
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
