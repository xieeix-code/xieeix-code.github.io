const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

class Element {
  children = [];
  attributes = {};
  listeners = {};
  classList = new Set();
  addEventListener(name, callback) { this.listeners[name] = callback; }
  setAttribute(name, value) { this.attributes[name] = value; }
  removeAttribute(name) { delete this.attributes[name]; }
  append(...children) { this.children.push(...children); }
  replaceChildren() { this.children = []; }
  focus() { document.activeElement = this; }
  select() {}
  scrollIntoView() { this.scrolled = true; }
}

const search = new Element(), toggle = new Element(), panel = new Element();
const input = new Element(), list = new Element(), status = new Element();
const elements = { '.site-search': search, '#search-toggle': toggle, '#search-panel': panel,
  '#site-query': input, '#search-results': list, '.profile h1': { textContent: 'Yuhang Xie' } };
search.querySelector = () => status;
input.value = '';
panel.hidden = true;
const detail = { hidden: true, classList: { contains: () => false },
  dispatchEvent(event) { assert.equal(event.type, 'site:reveal'); this.hidden = false; } };
const blocks = [
  { textContent: 'B.Sc. in Computer Science', lang: 'en' },
  { textContent: '计算机科学与技术本科生', lang: 'zh-CN' },
  { textContent: 'Algorithm (FOSCA)', detail },
  { textContent: 'I designed the FOSCA algorithm.' }
];
const hits = new Set();
const document = new Element();
document.documentElement = { lang: 'en' };
document.querySelector = selector => elements[selector];
document.querySelectorAll = selector => selector === '.search-hit' ? hits : blocks;
document.createElement = () => new Element();
document.createTreeWalker = block => ({
  currentNode: block.textContent,
  nextNode() { if (this.visited) return false; return this.visited = true; }
});
for (const block of blocks) {
  block.closest = selector => {
    if (selector === '.detail-panel') return block.detail;
    if (selector === '[data-copy-language][hidden]') return block.lang && block.lang !== document.documentElement.lang;
  };
}
let timer;
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/js/site-search.js'), 'utf8'), {
  document, Event, NodeFilter: { SHOW_TEXT: 4 },
  setTimeout(callback, delay) { timer = { callback, delay }; }, clearTimeout() { timer = null; },
  Range: class {
    setStart(text, start) { this.text = text; this.start = start; }
    setEnd(text, end) { this.end = end; }
    surroundContents(hit) {
      hit.childNodes = [this.text.slice(this.start, this.end)];
      hit.parentNode = { normalize() {} };
      hit.replaceWith = () => hits.delete(hit);
      hits.add(hit);
    }
  }
});

function type(value) { input.value = value; input.listeners.input(); }
function press(key, isComposing = false) { input.listeners.keydown({ key, isComposing, preventDefault() {} }); }
toggle.listeners.click();
assert.equal(document.activeElement, input);
type('计算机'); assert.equal(list.children.length, 0);
type('B.Sc.'); assert.equal(list.children.length, 1);
type('.*['); assert.equal(status.textContent, 'No results');
type('fosca'); assert.equal(list.children.length, 2);
press('ArrowUp'); assert.equal(input.attributes['aria-activedescendant'], 'search-option-1');
press('ArrowDown'); assert.equal(input.attributes['aria-activedescendant'], 'search-option-0');
press('Enter', true); assert(detail.hidden);
press('Enter');
assert(panel.hidden && !detail.hidden);
const [hit] = hits;
assert(hit.scrolled && document.activeElement === hit);
assert.equal(hit.childNodes.join(''), 'FOSCA');
assert.equal(timer.delay, 1000);
timer.callback();
assert(hit.classList.has('is-fading'));
timer.callback();
assert.equal(hits.size, 0);
document.documentElement.lang = 'zh-CN';
document.listeners['site:languagechange']();
toggle.listeners.click();
type('B.Sc.'); assert.equal(status.textContent, '未找到匹配内容');
type('计算机'); assert.equal(list.children.length, 1);
press('Escape');
assert(panel.hidden && document.activeElement === toggle);
console.log('PASS: current language, literal search, keyboard, IME, reveal, highlight and cleanup.');
