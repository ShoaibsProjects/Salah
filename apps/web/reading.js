import { words } from './guide-data.js';

const KEY = 'sirat.reading.v1';
const styles = new Set(['uthmani', 'indopak']);
const dialog = document.querySelector('#reading-settings');
const selector = document.querySelector('#arabic-style');
const status = document.querySelector('#reading-save-status');
let scrollPosition = 0;

function readStyle(raw) {
  try {
    const saved = JSON.parse(raw);
    return styles.has(saved?.arabicStyle) ? saved.arabicStyle : 'uthmani';
  } catch { return 'uthmani'; }
}
function applyStyle(style) {
  const selected = styles.has(style) ? style : 'uthmani';
  document.documentElement.dataset.arabicStyle = selected;
  selector.value = selected;
}
try { applyStyle(readStyle(localStorage.getItem(KEY))); }
catch {
  applyStyle('uthmani');
  status.textContent = 'Available for this visit. This browser cannot save the choice.';
}

// Use the existing verified recitation; a font preference never rewrites Arabic.
document.querySelector('#arabic-style-preview').textContent = words.find(word => word.id === 'ruku').arabic;
selector.addEventListener('change', () => {
  if (!styles.has(selector.value)) return;
  applyStyle(selector.value);
  try {
    localStorage.setItem(KEY, JSON.stringify({version: 1, arabicStyle: selector.value}));
    status.textContent = 'Saved in this browser for Salah.';
  } catch { status.textContent = 'Available for this visit. This browser cannot save the choice.'; }
});
window.addEventListener('storage', event => {
  if (event.key === KEY || event.key === null) applyStyle(readStyle(event.newValue));
});
document.querySelector('#open-reading-settings').addEventListener('click', () => {
  scrollPosition = window.scrollY;
  dialog.showModal();
  dialog.scrollTop = 0;
});
document.querySelector('#close-reading-settings').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  requestAnimationFrame(() => window.scrollTo({top: scrollPosition, behavior: 'instant'}));
});
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
