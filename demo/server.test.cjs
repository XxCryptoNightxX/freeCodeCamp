'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createDemoServer } = require('./server.cjs');

test('demo serves only local assets and blocks network access from the page', async () => {
  const server = createDemoServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  try {
    for (const file of ['/', '/app.js', '/style.css', '/curriculum.js', '/runner.html', '/web-lessons.js', '/web-runner.html']) {
      const response = await fetch(origin + file);
      assert.equal(response.status, 200);
      assert.match(response.headers.get('content-security-policy'), /connect-src 'none'/);
      assert((await response.text()).length > 100);
    }
    assert.equal((await fetch(origin + '/package.json')).status, 404);
    const parentPolicy = (await fetch(origin)).headers.get('content-security-policy');
    assert(!parentPolicy.includes('unsafe-eval'));
    const runnerPolicy = (await fetch(origin + '/runner.html')).headers.get('content-security-policy');
    assert.match(runnerPolicy, /worker-src blob:/);
    assert.match(runnerPolicy, /frame-ancestors 'self'/);
    const webPolicy = (await fetch(origin + '/web-runner.html')).headers.get('content-security-policy');
    assert.match(webPolicy, /script-src 'sha256-/);
    assert(!webPolicy.includes('unsafe-eval'));
    assert.match(webPolicy, /connect-src 'none'/);
    assert.equal((await fetch(origin + '/api/login', { method: 'POST' })).status, 405);
    const status = await new Promise((resolve, reject) => {
      http.get(origin, { headers: { Host: 'outside.example' } }, response => { response.resume(); resolve(response.statusCode); }).on('error', reject);
    });
    assert.equal(status, 403);
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
});
