(() => {
  const trigger = document.querySelector('.filter-toggle');
  const panel = document.querySelector('#filter-options');
  const active = [...panel.querySelectorAll('a')].find(a => a.pathname === location.pathname);
  active?.setAttribute('aria-current','page');
  function toggle(open) {
    trigger.setAttribute('aria-expanded', String(open));
    panel.inert = !open;
  }
  trigger.addEventListener('click', () => toggle(panel.inert));
  document.addEventListener('keydown', event => {
    if (!panel.inert && event.key === 'Escape') {
      toggle(false);
      trigger.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!trigger.contains(event.target) && !panel.contains(event.target)) toggle(false);
  });
  window.addEventListener('pageshow', () => toggle(false));
})();
