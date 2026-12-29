(() => {
  const story = document.querySelector('.euvc-story');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  if (!story || !window.IntersectionObserver || !window.ResizeObserver) return;

  const article = story.querySelector('article');
  const paragraphs = [...article.querySelectorAll('p')];
  const originals = paragraphs.map(p => p.textContent);
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
        entry.target.classList.remove('waiting');
        observer.unobserve(entry.target);
      }
    }
  }, {rootMargin:'0px 0px -64px 0px'});

  // Measure the actual wrapped lines using the reader's current font and width.
  function splitLines(p) {
    const range = document.createRange();
    const lines = [];
    let top;
    for (const word of p.textContent.matchAll(/\S+\s*/g)) {
      range.setStart(p.firstChild, word.index);
      range.setEnd(p.firstChild, word.index + 1);
      const y = range.getBoundingClientRect().top;
      if (top === undefined || Math.abs(y - top) > 2) {
        lines.push('');
        top = y;
      }
      lines[lines.length - 1] += word[0];
    }
    return lines;
  }

  let width;
  function refresh() {
    observer.disconnect();
    paragraphs.forEach((p, i) => { p.textContent = originals[i]; });
    width = article.clientWidth;
    if (!story.open || !motion.matches || !width) return;
    const groups = paragraphs.map(splitLines);
    paragraphs.forEach((p, i) => {
      p.replaceChildren(...groups[i].map(text => {
        const line = document.createElement('span');
        line.className = 'story-line waiting';
        line.textContent = text;
        observer.observe(line);
        return line;
      }));
    });
  }
  story.addEventListener('toggle', refresh);
  motion.addEventListener('change', refresh);
  new ResizeObserver(() => {
    if (article.clientWidth !== width) refresh();
  }).observe(article);
  document.fonts.ready.then(refresh);
})();
