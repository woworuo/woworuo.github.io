const root = document.documentElement;
const header = document.querySelector('header');
const navLinks = [...document.querySelectorAll('nav a')];
const sections = navLinks.map(link => document.querySelector(link.hash));
const toggle = document.querySelector('#toggle');
const theme = document.querySelector('#theme');
const language = document.querySelector('#language');
const education = document.querySelector('#education');
const translations = [...document.querySelectorAll('[data-en]')].map(node => ({
  node, zh: node.textContent, en: node.dataset.en
}));

function loadPreference(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function savePreference(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Preferences are optional. */ }
}

function updateLabels() {
  const en = root.lang === 'en';
  const dark = root.dataset.theme === 'dark';
  const themeLabel = en ? (dark ? 'Switch to light mode' : 'Switch to dark mode')
    : (dark ? '切换到浅色模式' : '切换到深色模式');
  theme.setAttribute('aria-label', themeLabel);
  theme.title = themeLabel;
  language.setAttribute('aria-label', en ? '切换到中文' : 'Switch to English');
  language.querySelector('span').textContent = en ? '中文' : 'EN';
  toggle.setAttribute('aria-label', en ? 'Navigation menu' : '导航菜单');
  document.querySelector('nav').setAttribute('aria-label', en ? 'Main navigation' : '主导航');
  education.querySelector('button').setAttribute('aria-label', en ? 'Close' : '关闭');
}
function setLanguage(en) {
  root.lang = en ? 'en' : 'zh-CN';
  document.title = en ? 'Woruo Liu · 刘沃若' : '刘沃若 · Woruo Liu';
  translations.forEach(item => { item.node.textContent = en ? item.en : item.zh; });
  updateLabels();
}
setLanguage(loadPreference('language') === 'en');
language.addEventListener('click', () => {
  const section = sections.find(s => s.getBoundingClientRect().bottom > header.offsetHeight + 12);
  const top = section?.getBoundingClientRect().top;
  setLanguage(root.lang !== 'en');
  savePreference('language', root.lang);
  if (section) window.scrollBy({ top: section.getBoundingClientRect().top - top, behavior: 'instant' });
  updateNavigation();
});
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  savePreference('theme', root.dataset.theme);
  updateLabels();
});

function menu(open) {
  header.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
}
toggle.addEventListener('click', () => menu(!header.classList.contains('open')));
document.addEventListener('click', event => {
  if (!header.contains(event.target) || event.target.closest('a')) menu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) menu(false);
});
matchMedia('(max-width: 820px)').addEventListener('change', () => menu(false));

function updateNavigation() {
  const marker = Math.max(innerHeight * .25, header.offsetHeight + 45);
  let index = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= marker) index = i;
  });
  if (Math.ceil(scrollY + innerHeight) >= root.scrollHeight - 1) {
    const target = sections.findIndex(s => '#' + s.id === location.hash);
    index = target >= index && target >= sections.length - 2 ? target : sections.length - 1;
  }
  navLinks.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
['scroll', 'resize', 'hashchange', 'load'].forEach(type => window.addEventListener(type, updateNavigation, {passive: true}));
document.querySelectorAll('details').forEach(details => details.addEventListener('toggle', updateNavigation));
updateNavigation();

document.querySelector('#education-button').addEventListener('click', () => education.showModal());
education.addEventListener('click', event => {
  const rect = education.getBoundingClientRect();
  if (event.target === education && (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom)) education.close();
});
document.querySelector('#year').textContent = new Date().getFullYear();
