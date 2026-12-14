const el = document.getElementById('toast');
let timer;

/** Show a short message at the bottom of the screen. */
export function toast(message, ms = 2800) {
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove('show'), ms);
}
