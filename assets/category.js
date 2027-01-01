(() => {
  const search = document.querySelector('#find-show');
  const normalize = text => text.toLowerCase().replace(/[’']/g, '').trim();
  const shows = Array.from(document.querySelectorAll('.show-grid article'), card => ({
    card, text: normalize(card.textContent)
  }));
  function filter() {
    const terms = normalize(search.value).split(/\s+/);
    let matches = 0;
    for (const {card, text} of shows) {
      const visible = terms.every(term => text.includes(term));
      if (visible) matches++;
      else if (!card.hidden) card.querySelector('iframe')?.contentWindow.postMessage(
        JSON.stringify({event:'command', func:'pauseVideo', args:[]}),
        'https://www.youtube-nocookie.com'
      );
      card.hidden = !visible;
    }
    document.querySelector('#no-shows').hidden = matches > 0;
  }
  search.addEventListener('input', filter);
  window.addEventListener('pageshow', filter);
  filter();
})();
