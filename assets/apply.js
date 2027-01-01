(() => {
  const form = document.querySelector('#application');
  const steps = [...form.querySelectorAll('fieldset')];
  const fields = steps.map(step => step.querySelector('input, textarea'));
  const [back, next] = form.querySelectorAll('button');
  const review = form.querySelector('section');
  const progress = form.querySelector('output');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  function update() {
    progress.textContent = current === fields.length ? '' : (current + 1) + ' / ' + fields.length;
  }
  function show(index) {
    const direction = Math.sign(index - current);
    current = index;
    steps.forEach((step, i) => {
      step.hidden = step.disabled = i !== index;
    });
    const final = index === fields.length;
    review.hidden = !final;
    if (final) review.querySelectorAll('p').forEach((p,i) => p.textContent = fields[i].value);
    back.hidden = index === 0;
    next.textContent = final ? 'Open email draft' : index === fields.length-1 ? 'Review' : 'Next';
    update();
    if (direction && !motion.matches) {
      (steps[index] || review).animate([
        {opacity:0, transform:'translateY('+direction*24+'px)'},
        {opacity:1, transform:'none'}
      ], {duration:340,easing:'cubic-bezier(.22,1,.36,1)'});
    }
    if (!form.hidden) (fields[index] || review).focus();
  }
  form.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target.tagName === 'TEXTAREA' &&
        (event.metaKey || event.ctrlKey) && !event.isComposing) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
  back.onclick = () => show(Math.max(0,current - 1));
  form.onsubmit = event => {
    event.preventDefault();
    const field = fields[current];
    if (field) {
      field.value = field.value.trim();
      if (field.reportValidity()) show(current + 1);
      return;
    }
    const subject = document.querySelector('h1').textContent + ' application';
    const body = fields.map(field => field.value).join('\n\n');
    location.href = 'mailto:hello@epicpodcast.show?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  };
  show(0);
  form.hidden = false;
})();
