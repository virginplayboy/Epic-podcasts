const backButton = document.querySelector('.reader-back');
backButton.addEventListener('pointerdown', event => {
  const bounds = backButton.getBoundingClientRect();
  backButton.style.setProperty('--touch-x', (event.clientX - bounds.left) + 'px');
  backButton.style.setProperty('--touch-y', (event.clientY - bounds.top) + 'px');
});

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

let anchor = 0;
let lastTime = 0;

function render(now = performance.now()) {
  frame = 0;
  const elapsed = lastTime ? now - lastTime : 16;
  lastTime = now;
  progress += (target - progress) * (1 - Math.exp(-elapsed / 42));
  if (Math.abs(target - progress) < .01) progress = target;
  const index = Math.floor(progress);
  const fraction = progress - index;
  const y = positions[index] + fraction * ((positions[index + 1] ?? positions[index]) - positions[index]);
  article.style.transform = `translate3d(0, ${anchor - y}px, 0)`;

  // Only touch words crossed since the furthest point read.
  if (progress > revealed) {
    for (let i = Math.floor(revealed); i < index; i++) {
      words[i].classList.remove('future');
      words[i].removeAttribute('style');
    }
    if (fraction) {
      const word = words[index];
      word.style.filter = `blur(${(1 - fraction) * 5}px)`;
      word.style.opacity = .24 + fraction * .76;
    }
    revealed = progress;
  }
  if (progress !== target) frame = requestAnimationFrame(render);
  else lastTime = 0;
}

const footer = document.querySelector('footer');

function updateFooter() {
  const end = distance || document.documentElement.scrollHeight - innerHeight;
  footer.classList.toggle('at-end', end > 0 && scrollY >= end - 1);
}

function scrollStory() {
  updateFooter();
  if (!distance) return;
  const ratio = Math.max(0, Math.min(1, scrollY / distance));
  target = opening + ratio * (words.length - opening);
  if (!frame) frame = requestAnimationFrame(render);
}

function measure() {
  updateFooter();
  if (!distance) return;
  anchor = viewport.clientHeight * .22;
  // Spread each line break across several words to avoid a vertical jump.
  const tops = words.map(word => word.offsetTop);
  positions = [0];
  for (let i = 0; i < tops.length; i++) {
    let sum = 0;
    for (let j = -4; j <= 4; j++) {
      const at = Math.max(0, Math.min(tops.length - 1, i + j));
      sum += tops[at] * (5 - Math.abs(j));
    }
    positions.push(sum / 25);
  }
  document.body.style.height = innerHeight + distance + 'px';
  scrollStory();
}

function setup() {
  cancelAnimationFrame(frame);
  frame = 0;
  const active = !reduced.matches && !toggle.hidden;
  document.body.classList.toggle('reading', active);
  distance = active ? (words.length - opening) * 19 : 0;
  if (active) {
    lastTime = 0;
    revealed = Math.floor(revealed);
    measure();
  }
  else {
    document.body.style.height = '';
    updateFooter();
    article.style.transform = '';
    words.forEach(word => word.removeAttribute('style'));
  }
}

for (const block of article.children) {
  const text = block.textContent;
  block.replaceChildren();
  for (const value of text.split(/\s+/)) {
    const span = document.createElement('span');
    if (words.length >= opening) span.className = 'future';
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

  setup();
};
addEventListener('resize', measure);
addEventListener('scroll', scrollStory, {passive:true});
setup();
document.fonts.ready.then(measure);
