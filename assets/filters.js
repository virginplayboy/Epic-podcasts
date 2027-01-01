(() => {
  const menu = document.querySelector('.filters');
  const trigger = menu.querySelector('summary');
  const active = [...menu.querySelectorAll('a')].find(a => a.pathname === location.pathname);
  active?.setAttribute('aria-current','page');
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) menu.open = false;
  });
  document.addEventListener('keydown', e => {
    if (menu.open && e.key === 'Escape') {
      menu.open = false;
      trigger.focus();
    }
  });
  menu.addEventListener('focusout', e => {
    if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false;
  });
  window.addEventListener('pageshow', () => menu.open = false);
})();
