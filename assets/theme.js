(() => {
  const root = document.documentElement;
  const key = 'epic-theme';
  function restore() {
    try { root.dataset.theme = localStorage.getItem(key) === 'light' ? 'light' : 'dark'; }
    catch { root.dataset.theme = 'dark'; }
  }
  restore();
  document.addEventListener('DOMContentLoaded', () => {
    const control = document.querySelector('.theme-switch');
    function sync() {
      const light = root.dataset.theme === 'light';
      const media = light ? 'all' : 'not all';
      document.querySelectorAll('.theme-art source').forEach(source => {
        if (source.media !== media) source.media = media;
      });
      control?.setAttribute('aria-checked', String(light));
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#f5f5f7' : '#000000');
    }
    sync();
    window.addEventListener('pageshow', () => { restore(); sync(); });
    window.addEventListener('storage', event => {
      if (event.key === key) { restore(); sync(); }
    });
    control?.addEventListener('click', () => {
      const change = () => {
        root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
        sync();
        try { localStorage.setItem(key, root.dataset.theme); } catch {}
      };
      if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        change();
        return;
      }
      const rect = control.getBoundingClientRect();
      root.style.setProperty('--switch-x', rect.left + rect.width/2 + 'px');
      root.style.setProperty('--switch-y', rect.top + rect.height/2 + 'px');
      document.startViewTransition(change);
    });
  });
})();
