const root = document.documentElement;
const theme = document.querySelector('#theme');
const language = document.querySelector('#language');
const versions = [...document.querySelectorAll('.bio-bar button')];
const translations = [...document.querySelectorAll('[data-en]')].map(node => ({
  node, zh: node.textContent, en: node.dataset.en
}));

function getPreference(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function savePreference(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Preferences are optional. */ }
}

function label(button, text) {
  button.title = text;
  button.setAttribute('aria-label', text);
}

function labelTheme() {
  const dark = root.dataset.theme === 'dark';
  label(theme, root.lang === 'en'
    ? (dark ? 'Switch to light mode' : 'Switch to dark mode')
    : (dark ? '切换到浅色模式' : '切换到深色模式'));
}

function setLanguage(en) {
  root.lang = en ? 'en' : 'zh-CN';
  document.title = en ? 'Woruo Liu · 刘沃若' : '刘沃若 · Woruo Liu';
  translations.forEach(item => { item.node.textContent = en ? item.en : item.zh; });
  language.textContent = en ? '中文' : 'EN';
  label(language, en ? '切换到中文' : 'Switch to English');
  labelTheme();
}

setLanguage(getPreference('language') === 'en');
language.addEventListener('click', () => {
  setLanguage(root.lang !== 'en');
  savePreference('language', root.lang);
});

theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  savePreference('theme', root.dataset.theme);
  labelTheme();
});

versions.forEach((button, index) => {
  button.addEventListener('click', () => {
    versions.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.querySelector('#bio').classList.toggle('long', index === 1);
  });
});

function showLinkedProject() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches('details.project')) target.open = true;
}

window.addEventListener('hashchange', showLinkedProject);
document.querySelectorAll('.extended a').forEach(link => {
  link.addEventListener('click', () => {
    document.getElementById(link.hash.slice(1)).open = true;
  });
});
showLinkedProject();
