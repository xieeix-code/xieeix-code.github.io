(() => {
  const root = document.documentElement;
  const languageButtons = document.querySelectorAll('.language-switch button');
  const translatedCopies = document.querySelectorAll('[data-copy-language]');
  const translatedNodes = document.querySelectorAll('[data-i18n-en][data-i18n-zh]');

  function setLanguage(language) {
    const isZh = language === 'zh';
    if (root) root.lang = isZh ? 'zh-CN' : 'en';
    translatedCopies.forEach(copy => { copy.hidden = copy.dataset.copyLanguage !== language; });
    translatedNodes.forEach(node => {
      const value = isZh ? node.dataset.i18nZh : node.dataset.i18nEn;
      const attr = node.dataset.i18nAttr;
      if (attr) node.setAttribute(attr, value);
      else node.textContent = value;
    });
    languageButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.language === language));
    });
    if (document.dispatchEvent) {
      const event = typeof CustomEvent === 'function'
        ? new CustomEvent('site:languagechange', { detail: { language } })
        : { type: 'site:languagechange', detail: { language } };
      document.dispatchEvent(event);
    }
  }

  languageButtons.forEach(button => {
    button.addEventListener('click', () => setLanguage(button.dataset.language));
  });
})();
