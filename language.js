'use strict';
// Keep the DOM (and the playing audio element) intact when changing language.
(() => {
  const catalog = window.siteTranslations || {};
  // Only pages shipping a Japanese catalog opt into the third language.
  const japanese = window.siteJapanese;
  const choices = japanese ? ['zh-CN', 'en', 'ja'] : ['zh-CN', 'en'];
  const labels = { 'zh-CN': '中文', en: 'English', ja: '日本語' };
  const prompts = { 'zh-CN': '切换为中文', en: 'Switch to English', ja: '日本語に切り替える' };
  const locales = { 'zh-CN': 'zh_CN', en: 'en_US', ja: 'ja_JP' };
  const texts = [];
  const attributes = [];
  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.parentElement.closest('script, style')) continue;
    const key = node.textContent.trim();
    if (Object.hasOwn(catalog, key)) texts.push({ node, key, original: node.textContent });
  }
  document.querySelectorAll('[alt], [aria-label], meta[content]').forEach(node => {
    for (const name of ['alt', 'aria-label', 'content']) {
      const key = node.getAttribute(name);
      if (Object.hasOwn(catalog, key)) attributes.push({ node, name, key });
    }
  });
  let language = 'zh-CN';
  try {
    const saved = localStorage.getItem('vita-language');
    if (choices.includes(saved)) language = saved;
    if (japanese && localStorage.getItem('vita-classic-ja') === '1') language = 'ja';
  } catch {}
  const next = () => choices[(choices.indexOf(language) + 1) % choices.length];
  window.siteI18n = {
    t: key => language === 'ja' ? (japanese[key] || key) : language === 'en' ? (catalog[key] || key) : key,
    get language() { return language; },
  };
  function apply() {
    document.documentElement.lang = language;
    for (const { node, key, original } of texts) {
      node.textContent = original.replace(key, () => window.siteI18n.t(key));
    }
    for (const { node, name, key } of attributes) node.setAttribute(name, window.siteI18n.t(key));
    const locale = document.querySelector('meta[property="og:locale"]');
    if (locale) locale.content = locales[language];
    document.querySelectorAll('.language-toggle').forEach(button => {
      const target = next();
      button.textContent = labels[target];
      button.lang = target;
      button.setAttribute('aria-label', prompts[target]);
    });
    document.dispatchEvent(new Event('languagechange'));
  }
  document.querySelectorAll('.language-toggle').forEach(button => button.addEventListener('click', () => {
    language = next();
    try {
      if (japanese) localStorage.setItem('vita-classic-ja', language === 'ja' ? '1' : '0');
      if (language !== 'ja') localStorage.setItem('vita-language', language);
    } catch {}
    apply();
  }));
  apply();
})();
