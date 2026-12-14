'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const {htmlLessons,cssLessons,inspectWebSource} = require('./web-lessons.js');
const {generate} = require('./build-web-runner.cjs');
const {empty,validateState} = require('./app.js');
test('HTML and CSS paths contain complete, unique missions and safe sample versions', () => {
  assert.equal(htmlLessons.length,32); assert.equal(cssLessons.length,32);
  const ids = new Set();
  for (const lesson of htmlLessons.concat(cssLessons)) {
    assert(!ids.has(lesson.id)); ids.add(lesson.id);
    assert(lesson.checks.length > 0 && lesson.checks.length <= 10);
    assert(lesson.prediction[2] < lesson.prediction[1].length);
    assert(lesson.lines.length && lesson.hints.length && lesson.takeaway);
    for (const version of lesson.remix.options) assert.equal(inspectWebSource(version[2],lesson.language),'',lesson.id + ': ' + version[0]);
    if (lesson.context) assert.equal(inspectWebSource(lesson.context,'html'),'');
  }
});
test('HTML rejects active content, event handlers, encoded and relative resource URLs', () => {
  for (const input of ['<script>alert(1)</script>','<img onerror="alert(1)">','<iframe srcdoc="x"></iframe>','<style>@import "https://example.com"</style>','<p style="background:url(x)">x</p>','<img src="/private">','<img src="&#x68;ttps://example.com/pixel">','<a href="javascript:alert(1)">click</a>','<form action="/submit">','<img srcset="one.png 1x">']) assert(inspectWebSource(input,'html'),input);
  assert.equal(inspectWebSource('<a href="#tickets">Tickets</a><section id="tickets">Hello</section>','html'),'');
  assert.equal(inspectWebSource('<p>&lt;script&gt; is text here.</p>','html'),'');
});
test('CSS rejects external requests even through CSS escapes and comments', () => {
  for (const input of ['@import "https://example.com";', '.card{background:url(https://example.com)}',String.raw`.card{background:u\72l(https://example.com)}`,String.raw`@im\70ort "https://example.com";`,'.card{background:u/**/rl(https://example.com)}','.card{behavior:url(x)}','</style><script>alert(1)</script>']) assert(inspectWebSource(input,'css'),input);
  assert.equal(inspectWebSource('@media(max-width:400px){.tiles{display:grid;gap:12px}}','css'),'');
});
test('preview authorizes only the exact bridge script and blocks networking', () => {
  const html = generate();
  const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
  const hash = crypto.createHash('sha256').update(script).digest('base64');
  assert(html.includes("script-src 'sha256-" + hash + "'"));
  assert(!html.includes("script-src 'unsafe-inline'"));
  assert(!html.includes('unsafe-eval'));
  assert(html.includes("connect-src 'none'"));
  assert(html.includes("form-action 'none'"));
  assert(html.includes('event.source !== parent'));
});
test('existing JavaScript progress and new HTML/CSS drafts can round-trip together', () => {
  const state = empty(); state.completed = ['strings','remix-hello','html-headline','css-color','html-festival-page','css-dashboard']; state.active = 'css-dashboard'; state.drafts['html-headline'] = '<h1>Hello</h1>'; state.drafts['css-color'] = '.card{color:purple}';
  assert.deepEqual(validateState(JSON.parse(JSON.stringify(state))),state);
});
