(() => {
  const trigger = document.querySelector('.filter-toggle');
  const panel = document.querySelector('#filter-options');
  const active = [...panel.querySelectorAll('a')].find(a => a.pathname === location.pathname);
  active?.setAttribute('aria-current','page');
  const groups = [...panel.querySelectorAll('button[aria-controls]')];
  const options = button => document.getElementById(button.getAttribute('aria-controls'));
  const current = groups.find(button => options(button).contains(active));
  function expand(selected) {
    for (const button of groups) {
      button.setAttribute('aria-expanded', String(button === selected));
      options(button).hidden = button !== selected;
    }
  }
  for (const button of groups) {
    button.addEventListener('click', () => expand(options(button).hidden ? button : null));
  }
  function toggle(open) {
    if (open) expand(current);
    trigger.setAttribute('aria-expanded', String(open));
    panel.inert = !open;
  }
  trigger.addEventListener('click', () => toggle(panel.inert));
  document.addEventListener('keydown', event => {
    if (!panel.inert && event.key === 'Escape') {
      const expanded = groups.find(button => !options(button).hidden);
      if (expanded) {
        expand(null);
        expanded.focus();
        return;
      }
      toggle(false);
      trigger.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!trigger.contains(event.target) && !panel.contains(event.target)) toggle(false);
  });
  window.addEventListener('pageshow', () => toggle(false));
})();
