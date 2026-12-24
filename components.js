
'use strict';
const byId = id => document.getElementById(id);
const root = document.documentElement;
const text = {
  ru: {
    variant:'Вариант 3',title:'JavaScript-компоненты',intro:'Семь интерактивных примеров на чистом JavaScript.',
    calc:'Калькулятор',first:'Первое число',second:'Второе число',operation:'Операция',
    plus:'Сложение (+)',minus:'Вычитание (−)',multiply:'Умножение (×)',divide:'Деление (÷)',calculate:'Вычислить',
    zero:'Делить на ноль нельзя.',overflow:'Результат выходит за допустимый диапазон.',
    theme:'Тема',themeHint:'Измените оформление всей страницы.',dark:'Тёмная тема',
    language:'Язык',languageHint:'Выберите язык интерфейса.',
    modal:'Модальное окно',modalHint:'Перетащите окно за заголовок или потяните за правый нижний угол.',
    open:'Открыть окно',close:'Закрыть',reset:'Вернуть исходный размер и положение',
    toast:'Уведомление',toastHint:'Уведомление закроется через 4 секунды.',showToast:'Показать уведомление',
    message:'Уведомление показано.',rating:'Оценка',unrated:'Выберите от 1 до 5 звёзд.',
    starLabel: n => `Оценить на ${n} из 5`,rated: n => `Ваша оценка — ${n} из 5.`,
    font:'Размер шрифта',fontHint:'Настройка меняет размер текста всей страницы.'
  },
  en: {
    variant:'Variant 3',title:'JavaScript components',intro:'Seven interactive examples in vanilla JavaScript.',
    calc:'Calculator',first:'First number',second:'Second number',operation:'Operation',
    plus:'Addition (+)',minus:'Subtraction (−)',multiply:'Multiplication (×)',divide:'Division (÷)',calculate:'Calculate',
    zero:'Division by zero is undefined.',overflow:'The result is out of range.',
    theme:'Theme',themeHint:'Change the appearance of the whole page.',dark:'Dark theme',
    language:'Language',languageHint:'Choose the interface language.',
    modal:'Modal window',modalHint:'Drag the title bar to move the window or drag the bottom-right corner to resize it.',
    open:'Open window',close:'Close',reset:'Reset size and position',
    toast:'Notification',toastHint:'The notification closes after 4 seconds.',showToast:'Show notification',
    message:'The notification is visible.',rating:'Rating',unrated:'Choose between 1 and 5 stars.',
    starLabel: n => `Rate ${n} out of 5`,rated: n => `Your rating is ${n} out of 5.`,
    font:'Font size',fontHint:'This setting changes the text size across the page.'
  }
};
function load(key, fallback) {
  try { return localStorage.getItem('variant3.' + key) ?? fallback; }
  catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem('variant3.' + key, value); }
  catch { return; }
}
let language = load('language', 'ru') === 'en' ? 'en' : 'ru';
let calculation;
let rating = 0;

// 2. Theme
const theme = byId('theme');
function setTheme(value) {
  root.dataset.theme = value;
  theme.setAttribute('aria-pressed', String(value === 'dark'));
}
setTheme(load('theme', 'light') === 'dark' ? 'dark' : 'light');
theme.addEventListener('click', () => {
  const value = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(value);
  save('theme', value);
});

// 4. Calculator
const operations = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => a / b
};
function renderCalculation() {
  const output = byId('result');
  if (calculation === undefined) { output.textContent = ''; return; }
  output.textContent = typeof calculation === 'number'
    ? new Intl.NumberFormat(language, { maximumSignificantDigits: 15 }).format(calculation)
    : text[language][calculation];
}
byId('calc-form').addEventListener('submit', event => {
  event.preventDefault();
  const { first, second, operation } = event.currentTarget.elements;
  if (operation.value === '/' && second.valueAsNumber === 0) {
    calculation = 'zero';
  } else {
    const value = operations[operation.value](first.valueAsNumber, second.valueAsNumber);
    calculation = Number.isFinite(value) ? value : 'overflow';
  }
  renderCalculation();
});
byId('calc-form').addEventListener('input', () => {
  calculation = undefined;
  renderCalculation();
});

// 6. Modal window
const dialog = byId('dialog');
const opener = byId('open-modal');
const gap = 8;
const viewport = () => ({ width: root.clientWidth, height: root.clientHeight });
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
function setBounds({ left, top, width, height }) {
  const screen = viewport();
  const maxWidth = screen.width - 2 * gap;
  const maxHeight = screen.height - 2 * gap;
  width = clamp(width, Math.min(250, maxWidth), maxWidth);
  height = clamp(height, Math.min(170, maxHeight), maxHeight);
  Object.assign(dialog.style, {
    width: width + 'px',
    height: height + 'px',
    left: clamp(left, gap, screen.width - gap - width) + 'px',
    top: clamp(top, gap, screen.height - gap - height) + 'px'
  });
}
function centerDialog() {
  const screen = viewport();
  const width = Math.min(440, screen.width - 2 * gap);
  const height = Math.min(240, screen.height - 2 * gap);
  setBounds({ left: (screen.width - width) / 2, top: (screen.height - height) / 2, width, height });
}
opener.addEventListener('click', () => { centerDialog(); dialog.showModal(); });
byId('close-modal').addEventListener('click', () => dialog.close());
byId('reset-modal').addEventListener('click', centerDialog);
dialog.addEventListener('close', () => opener.focus());
window.addEventListener('resize', () => {
  if (dialog.open) setBounds(dialog.getBoundingClientRect());
});
function bindPointer(handle, mode) {
  let drag;
  handle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
    drag = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      bounds: dialog.getBoundingClientRect()
    };
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    const { left, top, width, height } = drag.bounds;
    if (mode === 'move') {
      setBounds({ left: left + dx, top: top + dy, width, height });
    } else {
      const screen = viewport();
      setBounds({
        left, top,
        width: Math.min(width + dx, screen.width - left - gap),
        height: Math.min(height + dy, screen.height - top - gap)
      });
    }
  });
  handle.addEventListener('lostpointercapture', () => { drag = undefined; });
}
bindPointer(byId('drag-handle'), 'move');
bindPointer(byId('resize-handle'), 'resize');

// 11. Language
const languageButtons = document.querySelectorAll('[data-lang]');
function renderLanguage() {
  root.lang = language;
  const words = text[language];
  document.title = `${words.variant} · ${words.title}`;
  for (const element of document.querySelectorAll('[data-text]')) {
    element.textContent = words[element.dataset.text];
  }
  for (const element of document.querySelectorAll('[data-label]')) {
    element.setAttribute('aria-label', words[element.dataset.label]);
  }
  for (const button of languageButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === language));
  }
  renderCalculation();
  renderRating();
  byId('toast-message').textContent = words.message;
}
for (const button of languageButtons) {
  button.addEventListener('click', () => {
    language = button.dataset.lang;
    save('language', language);
    renderLanguage();
  });
}

// 12. Toast
const toast = byId('toast-box');
const toastStatus = byId('toast-status');
const toastTrigger = byId('show-toast');
let toastTimer;
function closeToast() {
  clearTimeout(toastTimer);
  if (toast.contains(document.activeElement)) toastTrigger.focus();
  toast.hidden = true;
  toastStatus.textContent = '';
}
toastTrigger.addEventListener('click', () => {
  clearTimeout(toastTimer);
  toast.hidden = false;
  toastStatus.textContent = text[language].message;
  toastTimer = setTimeout(closeToast, 4000);
});
byId('close-toast').addEventListener('click', closeToast);

// 17. Rating
const stars = document.querySelectorAll('[data-rating]');
function renderRating() {
  for (const star of stars) {
    const value = Number(star.dataset.rating);
    star.classList.toggle('filled', value <= rating);
    star.setAttribute('aria-pressed', String(value === rating));
    star.setAttribute('aria-label', text[language].starLabel(value));
  }
  byId('rating-value').textContent = rating ? text[language].rated(rating) : text[language].unrated;
}
for (const star of stars) {
  star.addEventListener('click', () => { rating = Number(star.dataset.rating); renderRating(); });
}

// 18. Font size
const font = byId('font');
font.value = load('font', 16);
function applyFont() {
  root.style.fontSize = font.value + 'px';
  byId('font-value').textContent = font.value + ' px';
}
font.addEventListener('input', () => { applyFont(); save('font', font.value); });
applyFont();
renderLanguage();

