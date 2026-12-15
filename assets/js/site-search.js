(() => {
  const search = document.querySelector('.site-search');
  const toggle = document.querySelector('#search-toggle');
  const panel = document.querySelector('#search-panel');
  const input = document.querySelector('#site-query');
  const list = document.querySelector('#search-results');
  const status = search.querySelector('.search-status');
  const blocks = document.querySelectorAll(
    '.profile :is(h1, p, .profile-resource-links a), .section :is(h2, h3, p, li, .entry-year, .publication-year, .entry-links a)'
  );
  let results = [];
  let selected = -1;
  let fadeTimer;

  function select(index) {
    list.children[selected]?.setAttribute('aria-selected', 'false');
    selected = index;
    const option = list.children[index];
    if (!option) return input.removeAttribute('aria-activedescendant');
    option.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', option.id);
    // Scroll only the results. Scrolling a sticky ancestor would move the page.
    const top = option.offsetTop;
    const bottom = top + option.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  }

  function find() {
    const query = input.value.trim();
    list.replaceChildren();
    results = [];
    if (query) {
      const pattern = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'), 'i');
      for (const block of blocks) {
        if (block.closest('[data-copy-language][hidden]')) continue;
        const text = block.textContent;
        const match = pattern.exec(text);
        if (!match) continue;
        const item = document.createElement('li');
        item.setAttribute('role', 'option');
        item.id = 'search-option-' + results.length;
        const label = document.createElement('strong');
        const title = block.closest('.entry')?.querySelector('h3:not([hidden] *)');
        const section = block.closest('section')?.querySelector('h2');
        label.textContent = (title && title !== block ? title : section || document.querySelector('.profile h1')).textContent;
        const hit = document.createElement('mark');
        hit.textContent = match[0];
        const end = match.index + match[0].length;
        item.append(label, (match.index > 42 ? '…' : '') + text.slice(Math.max(0, match.index - 42), match.index),
          hit, text.slice(end, end + 64) + (text.length > end + 64 ? '…' : ''));
        results.push({ block, start: match.index, end });
        list.append(item);
      }
    }
    const count = results.length;
    const zh = document.documentElement.lang === 'zh-CN';
    status.textContent = !query ? '' : zh ? (count ? count + ' 条结果' : '未找到匹配内容')
      : (count ? count + (count === 1 ? ' result' : ' results') : 'No results');
    input.setAttribute('aria-expanded', String(count > 0));
    select(count ? 0 : -1);
  }

  function close() {
    toggle.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-expanded', 'false');
    if (typeof window !== 'undefined' && typeof window.__liquidCloseSearch === 'function') {
      window.__liquidCloseSearch(() => { panel.hidden = true; });
      return;
    }
    panel.hidden = true;
  }

  function clearHits() {
    clearTimeout(fadeTimer);
    document.querySelectorAll('.search-hit').forEach(hit => {
      const parent = hit.parentNode;
      hit.replaceWith(...hit.childNodes);
      parent.normalize();
    });
  }

  async function jump(index) {
    const result = results[index];
    if (!result) return;
    close();
    clearHits();
    const { block, start, end } = result;
    const detail = block.closest('.detail-panel');
    if (detail) {
      detail.dispatchEvent(new Event('site:reveal'));
      const animations = detail.getAnimations?.();
      if (animations?.length) await Promise.allSettled(animations.map(animation => animation.finished));
      if (results[index] !== result || detail.hidden || detail.classList.contains('is-folded')) return;
    }

    // Wrap only matching text nodes so a phrase can span links or emphasis.
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    const ranges = [];
    let offset = 0;
    while (walker.nextNode() && offset < end) {
      const node = walker.currentNode;
      if (offset + node.length > start) {
        const range = new Range();
        range.setStart(node, Math.max(0, start - offset));
        range.setEnd(node, Math.min(node.length, end - offset));
        ranges.push(range);
      }
      offset += node.length;
    }
    const hits = ranges.map(range => {
      const hit = document.createElement('mark');
      hit.className = 'search-hit';
      range.surroundContents(hit);
      return hit;
    });
    const target = hits[0] || block;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'center', behavior: 'instant' });
    fadeTimer = setTimeout(() => {
      hits.forEach(hit => hit.classList.add('is-fading'));
      fadeTimer = setTimeout(clearHits, 900);
    }, 1000);
  }

  search.hidden = false;
  toggle.addEventListener('click', () => {
    const isOpen = toggle.attributes?.['aria-expanded'] === 'true' || toggle.getAttribute?.('aria-expanded') === 'true';
    if (!panel.hidden && isOpen) return close();
    if (typeof window !== 'undefined' && typeof window.__liquidCancelSearchClose === 'function') {
      window.__liquidCancelSearchClose();
    }
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    input.focus({ preventScroll: true });
    input.select();
    find();
  });
  input.addEventListener('input', find);
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      toggle.focus();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      jump(selected);
    } else if (results.length && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      select((selected + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length);
    }
  });
  list.addEventListener('click', event => {
    const item = event.target.closest('li');
    if (item) jump([...list.children].indexOf(item));
  });
  function closeOutside(event) {
    const isOpen = toggle.attributes?.['aria-expanded'] === 'true' || toggle.getAttribute?.('aria-expanded') === 'true';
    if (!panel.hidden && isOpen && !search.contains(event.target)) close();
  }
  document.addEventListener('pointerdown', closeOutside);
  document.addEventListener('focusin', closeOutside);
  document.addEventListener('site:languagechange', () => {
    clearHits();
    results = [];
    if (!panel.hidden) find();
  });
})();
