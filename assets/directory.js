(() => {
  const field = document.querySelector('#find-show');
  const grid = document.querySelector('#shows');
  const shows = [...grid.children];
  const [previous, next] = document.querySelectorAll('.library-nav button');
  const status = document.querySelector('.page-status');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const normalize = value => value.toLowerCase().replace(/[’']/g, '').trim();
  const pageSize = 6;
  let matches = shows;
  let page = 0;

  function render(direction = 0) {
    grid.getAnimations().forEach(animation => animation.cancel());
    const visible = matches.slice(page * pageSize, (page + 1) * pageSize);
    for (const show of shows) {
      const hide = !visible.includes(show);
      if (hide && !show.hidden) {
        show.querySelector('iframe')?.contentWindow.postMessage(
          JSON.stringify({event:'command', func:'pauseVideo', args:[]}),
          'https://www.youtube-nocookie.com'
        );
      }
      show.hidden = hide;
    }
    previous.disabled = page === 0;
    next.disabled = (page + 1) * pageSize >= matches.length;
    document.querySelector('#no-shows').hidden = matches.length !== 0;
    status.textContent = matches.length ? 'Page ' + (page + 1) + ' of ' + Math.ceil(matches.length / pageSize) : 'No matching shows';
    if (direction && !reduce.matches) {
      grid.animate([
        {transform: 'translateX(' + (-100 * direction) + '%)', opacity: 0.35},
        {transform: 'translateX(0)', opacity: 1}
      ], {duration: 420, easing: 'cubic-bezier(.22,.75,.22,1)'});
    }
  }

  function move(direction) {
    page += direction;
    render(direction);
    if (direction > 0 && next.disabled) previous.focus({preventScroll:true});
    if (direction < 0 && previous.disabled) next.focus({preventScroll:true});
  }
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  field.addEventListener('input', () => {
    const terms = normalize(field.value).split(/\s+/);
    matches = shows.filter(show => terms.every(term => normalize(show.textContent).includes(term)));
    page = 0;
    render();
  });
  render();
})();
