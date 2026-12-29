const article = document.querySelector('article');
const viewport = document.querySelector('main');
const toggle = document.querySelector('button');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const words = [];
const opening = 8;
let positions = [];
let distance = 0;
let frame = 0;
let revealed = opening;
let progress = opening;
let target = opening;

function render() {
  frame = 0;
  progress += (target - progress) * .16;
  if (Math.abs(target - progress) < .01) progress = target;
  revealed = Math.max(revealed, progress);
  const index = Math.floor(progress);
  const fraction = progress - index;
  const y = positions[index - 1] + fraction * ((positions[index] ?? positions[index - 1]) - positions[index - 1]);
  article.style.transform = 'translateY(' + (viewport.clientHeight * .22 - y) + 'px)';
  words.forEach((word, i) => {
    const focus = Math.max(0, Math.min(1, revealed - i));
    if (word.focusLevel === focus) return;
    word.focusLevel = focus;
    word.classList.toggle('future', focus === 0);
    word.style.filter = focus && focus < 1 ? 'blur(' + (1-focus)*5 + 'px)' : '';
    word.style.opacity = focus && focus < 1 ? .24 + focus*.76 : '';
  });
  if (progress !== target) frame = requestAnimationFrame(render);
}

function scrollStory() {
  if (!distance) return;
  const ratio = Math.max(0, Math.min(1, scrollY / distance));
  target = opening + ratio * (words.length - opening);
  if (!frame) frame = requestAnimationFrame(render);
}

function measure() {
  if (!distance) return;
  positions = words.map(word => word.offsetTop);
  document.body.style.height = innerHeight + distance + 'px';
  scrollStory();
}

function setup() {
  cancelAnimationFrame(frame);
  frame = 0;
  const active = !reduced.matches && !toggle.hidden;
  document.body.classList.toggle('reading', active);
  distance = active ? (words.length - opening) * 19 : 0;
  if (active) measure();
  else {
    document.body.style.height = '';
    article.style.transform = '';
    words.forEach(word => word.removeAttribute('style'));
  }
}

for (const block of article.children) {
  const text = block.textContent;
  block.replaceChildren();
  for (const value of text.split(/\s+/)) {
    const span = document.createElement('span');
    span.textContent = value;
    block.append(span, ' ');
    words.push(span);
  }
}
toggle.hidden = reduced.matches;
toggle.onclick = () => {
  const current = words[Math.floor(progress)-1];
  toggle.hidden = true;
  setup();
  current.scrollIntoView({block:'center'});
};
reduced.onchange = () => {
  toggle.hidden = reduced.matches;
  progress = target = opening;
  words.forEach(word => delete word.focusLevel);
  setup();
};
addEventListener('resize', measure);
addEventListener('scroll', scrollStory, {passive:true});
setup();
document.fonts.ready.then(measure);
