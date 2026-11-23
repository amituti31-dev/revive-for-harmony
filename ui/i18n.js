// שפת הממשק: עברית או אנגלית. כל טקסט נכתב כזוג L('עברית', 'English') במקום שבו הוא מוצג, וב-index.html כתוכן
// בעברית + data-en (ו-data-en-placeholder / data-en-title / data-en-aria). השרת מקבל את השפה בכותרת X-Lang.
const APP_NAME = 'Revive for Harmony';
const LANGS = ['he', 'en'];

let LANG = (() => {
  try {
    const saved = localStorage.getItem('lang');
    if (LANGS.includes(saved)) return saved;
  } catch { /* דפדפן בלי localStorage: לפי שפת הדפדפן */ }
  return (navigator.language || '').toLowerCase().startsWith('he') ? 'he' : 'en';
})();

const L = (he, en) => (LANG === 'he' ? he : en);

// מספרים ברבים: L('פקודה אחת', ...) לא מספיק באנגלית ("1 commands")
const plural = (n, he, enOne, enMany) => (LANG === 'he' ? `${n} ${he}` : `${n} ${n === 1 ? enOne : enMany}`);

function applyLang() {
  document.documentElement.lang = LANG;
  document.documentElement.dir = LANG === 'he' ? 'rtl' : 'ltr';
  document.title = APP_NAME;
  const swap = (attr, set) => document.querySelectorAll(`[${attr}]`).forEach((el) => {
    const key = `he${attr.replace(/^data-en/, '').replace(/-./g, (m) => m[1].toUpperCase())}`;
    if (el.dataset[key] === undefined) el.dataset[key] = set(el);
    set(el, LANG === 'he' ? el.dataset[key] : el.getAttribute(attr));
  });
  swap('data-en', (el, v) => (v === undefined ? el.innerHTML : (el.innerHTML = v)));
  swap('data-en-placeholder', (el, v) => (v === undefined ? el.placeholder : (el.placeholder = v)));
  swap('data-en-title', (el, v) => (v === undefined ? el.title : (el.title = v)));
  swap('data-en-aria', (el, v) => (v === undefined ? el.getAttribute('aria-label') : el.setAttribute('aria-label', v)));
  const btn = document.getElementById('btn-lang');
  if (btn) btn.textContent = LANG === 'he' ? 'English' : 'עברית';
}

function setLang(lang) {
  LANG = lang;
  try { localStorage.setItem('lang', lang); } catch { /* נשאר רק לביקור הזה */ }
  applyLang();
}
