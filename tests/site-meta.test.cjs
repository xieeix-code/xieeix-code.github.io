const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../assets/js/site-meta.js'), 'utf8');
function run(lastModified) {
  const header = {}, footer = {};
  vm.runInNewContext(source, {
    document: { lastModified, querySelector: selector => selector === '#last-modified' ? header : footer }
  });
  return { header, footer };
}

// 17:30 UTC is already the next day in Shanghai (UTC+8); 15:59 UTC is not.
let page = run('12/25/2026 17:30:00 GMT+0000');
assert.equal(page.header.textContent, '2026-12-26');
assert.equal(page.footer.dateTime, '2026-12-26');
assert.equal(page.footer.textContent, 'December 26, 2026');
page = run('12/25/2026 15:59:00 GMT+0000');
assert.equal(page.header.dateTime, '2026-12-25');
assert.equal(run('not a date').header.textContent, undefined);
console.log('PASS: last-modified date in Asia/Shanghai, including the midnight rollover.');
