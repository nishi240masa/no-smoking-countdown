// Modal dialogs: <div class="modal" id="..."> containing a [data-close] button.
// Closes on the × button, a click on the backdrop, or Escape.

const onCloseHandlers = new Map();

function close(el) {
  if (!el.classList.contains('open')) return;
  el.classList.remove('open');
  onCloseHandlers.get(el)?.();
}

/**
 * @param {string} id  element id of the modal
 * @param {() => void} [onClose]  called after the modal closes (stop timers, games…)
 * @returns {{open: () => void, close: () => void}}
 */
export function createModal(id, onClose) {
  const el = document.getElementById(id);
  if (onClose) onCloseHandlers.set(el, onClose);
  el.addEventListener('click', e => {
    if (e.target === el || e.target.hasAttribute('data-close')) close(el);
  });
  return { open: () => el.classList.add('open'), close: () => close(el) };
}

addEventListener('keydown', e => {
  if (e.key === 'Escape') document.querySelectorAll('.modal.open').forEach(close);
});
