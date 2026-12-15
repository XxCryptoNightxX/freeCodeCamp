'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const bridge = require('./web-bridge.cjs');
const {inspectWebSource} = require('./web-lessons.js');
const baseCss = 'html{font-family:system-ui,sans-serif;color:#354b38;background:#f5f1e9}body{margin:0;padding:18px}#surface{min-width:0}h1{font-size:22px;line-height:1.2;margin:12px 0}h2{font-size:19px}p{line-height:1.6}button,input,select,textarea{font:inherit}button,.cta{background:#42694d;color:white;border:0;border-radius:9px;padding:11px 15px;cursor:pointer}input{display:block;max-width:90%;padding:10px;margin:8px 0;border:1px solid #b9c6af;border-radius:7px}label{font-size:13px}a{color:#7254a0;text-decoration:underline}.card{background:white;border:1px solid #dce3d3;padding:16px;border-radius:8px}.tag{font-size:9px;letter-spacing:1.5px;color:#62765a}.tile{background:#eee7fa;border:1px solid #ded2ec;padding:16px;border-radius:10px;min-width:0;overflow-wrap:anywhere}.tiles{width:100%}.poster{display:block;width:100%;height:90px;object-fit:contain;border-radius:12px;background:linear-gradient(140deg,#f5c7ad,#a7b4d4)}li{margin:8px 0}details{background:#eee7fa;padding:16px;border-radius:10px}summary{cursor:pointer;font-weight:600}table{border-collapse:collapse;width:100%;background:white}caption{padding:12px;font-weight:bold}td,th{border:1px solid #dce3d3;padding:10px;text-align:left}.badge{padding:5px 8px;background:#f6dca2;border-radius:20px;font-size:10px}';
function generate() {
  const script = '(' + bridge.toString() + ')(' + inspectWebSource.toString() + ');';
  const hash = crypto.createHash('sha256').update(script).digest('base64');
  const policy = "default-src 'none'; script-src 'sha256-" + hash + "'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'";
  const html = '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="' + policy + '"><title>Protected HTML and CSS preview</title><style>' + baseCss + '</style><style id="learner-style"></style></head><body><div id="surface"><p>Your mini page is ready. Press Play to render a version.</p></div><script>' + script + '</script></body></html>\n';
  fs.writeFileSync(path.join(__dirname, 'web-runner.html'), html);
  return html;
}
if (require.main === module) generate();
module.exports = {generate};
