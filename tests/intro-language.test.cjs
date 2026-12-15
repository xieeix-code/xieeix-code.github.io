const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const root = { lang: 'en' };
const dispatched = [];
const buttons = ['en', 'zh'].map(language => ({
  dataset: { language },
  attributes: { 'aria-pressed': String(language === 'en') },
  listeners: {},
  setAttribute(name, value) { this.attributes[name] = value; },
  addEventListener(name, callback) { this.listeners[name] = callback; }
}));
const copies = ['zh', 'en', 'zh', 'en'].map(copyLanguage => ({
  dataset: { copyLanguage },
  hidden: copyLanguage !== 'en'
}));
const nodes = [
  { dataset: { i18nEn: 'Updated:\u00a0', i18nZh: '更新时间：' }, textContent: 'Updated:\u00a0' },
  { dataset: { i18nEn: 'Minimal', i18nZh: '极简主题' }, textContent: 'Minimal' },
  { dataset: { i18nEn: 'Liquid', i18nZh: '液态主题' }, textContent: 'Liquid' },
  { dataset: { i18nEn: 'Undergraduate in Computer Science & Technology', i18nZh: '计算机科学与技术本科生' }, textContent: 'Undergraduate in Computer Science & Technology' },
  { dataset: { i18nAttr: 'aria-label', i18nEn: 'Main navigation', i18nZh: '主导航' }, attributes: { 'aria-label': 'Main navigation' }, setAttribute(name, value) { this.attributes[name] = value; } }
];

vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/js/intro-language.js'), 'utf8'), {
  document: {
    documentElement: root,
    querySelectorAll: selector => {
      if (selector === '.language-switch button') return buttons;
      if (selector === '[data-copy-language]') return copies;
      if (selector === '[data-i18n-en][data-i18n-zh]') return nodes;
      return [];
    },
    dispatchEvent: event => { dispatched.push(event); }
  }
});

function check(language) {
  const isZh = language === 'zh';
  assert.equal(root.lang, isZh ? 'zh-CN' : 'en');
  assert(copies.every(copy => copy.hidden === (copy.dataset.copyLanguage !== language)));
  assert(buttons.every(button => button.attributes['aria-pressed'] === String(button.dataset.language === language)));
  nodes.forEach(node => {
    const expected = isZh ? node.dataset.i18nZh : node.dataset.i18nEn;
    if (node.dataset.i18nAttr) assert.equal(node.attributes[node.dataset.i18nAttr], expected);
    else assert.equal(node.textContent, expected);
  });
}

check('en');
buttons[1].listeners.pointerenter({ pointerType: 'touch' }); check('en');
buttons[1].listeners.pointerenter({ pointerType: 'mouse' }); check('zh');
assert.equal(dispatched.at(-1).type, 'site:languagechange');
assert.equal(dispatched.at(-1).detail.language, 'zh');
buttons[0].listeners.focus(); check('en');
buttons[1].listeners.click(); check('zh');
buttons[0].listeners.pointerenter({ pointerType: 'mouse' }); check('en');

const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
assert.match(html, /<html lang="en">/);
assert(!html.includes('I studied\n') && !html.includes('I studied\r\n'));
assert.match(html, /<button type="button" data-language="en" aria-pressed="true"/);
assert.match(html, /<p id="about-bio-zh"[^>]*hidden>/);
assert.doesNotMatch(html, /<p id="about-bio-en"[^>]*hidden>/);
console.log('PASS: default English, header/sidebar/bio bilingual sync, hover/touch/keyboard and HTML initial state.');
