(() => {
  const form = document.querySelector('#application');
  const steps = [...form.querySelectorAll('fieldset')];
  const fields = steps.map(step => step.querySelector('input, textarea'));
  const [back, next] = form.querySelectorAll('button');
  const last = steps.length - 1;
  let current = 0;
  function show(index) {
    current = index;
    steps.forEach((step, i) => {
      step.hidden = step.disabled = i !== index;
    });
    back.hidden = !index;
    next.textContent = index === last ? 'Open email draft' : 'Next';
    form.querySelector('p').hidden = index !== last;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      steps[index].animate([{opacity:0, transform:'translateY(12px)'},{opacity:1, transform:'none'}], {duration:280,easing:'ease-out'});
    }
    if (!form.hidden) fields[index].focus();
  }
  back.onclick = () => show(current - 1);
  form.onsubmit = event => {
    event.preventDefault();
    const field = fields[current];
    field.value = field.value.trim();
    if (!field.reportValidity()) return;
    if (current < last) return show(current + 1);
    const subject = document.querySelector('h1').textContent + ' application';
    const body = fields.map(field => field.value).join('\n\n');
    location.href = 'mailto:hello@epicpodcast.show?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  };
  show(0);
  form.hidden = false;
})();
