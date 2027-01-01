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
  const slide = {duration: 380, easing: 'cubic-bezier(.25,.75,.25,1)'};

  function render(direction = 0) {
    const viewport = grid.parentElement;
    viewport.querySelector('.outgoing')?.remove();
    grid.getAnimations().forEach(animation => animation.cancel());
    if (direction && !reduce.matches) {
      const outgoing = grid.cloneNode(false);
      outgoing.removeAttribute('id');
      outgoing.classList.add('outgoing');
      outgoing.inert = true;
      for (const show of shows.filter(item => !item.hidden)) {
        const copy = show.cloneNode(true);
        copy.querySelector('iframe')?.replaceWith(document.createElement('div'));
        outgoing.append(copy);
      }
      viewport.append(outgoing);
      outgoing.animate([{transform:'translateX(0)'}, {transform:'translateX(' + (-104 * direction) + '%)'}], slide).onfinish = () => outgoing.remove();
    }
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
        {transform: 'translateX(' + (104 * direction) + '%)'},
        {transform: 'translateX(0)'}
      ], slide);
    }
  }

  function move(direction) {
    if (page + direction < 0 || (page + direction) * pageSize >= matches.length) return;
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
