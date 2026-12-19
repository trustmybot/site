const find = selector => document.querySelector(selector);
const findAll = selector => [...document.querySelectorAll(selector)];
const root = document.documentElement;

const osButtons = findAll('.os-switch button');
osButtons.forEach(button => button.addEventListener('click', () => {
  osButtons.forEach(other => other.setAttribute('aria-pressed', other === button));
  findAll('.command').forEach(command => command.classList.toggle('chosen', command.dataset.os === button.dataset.os));
}));

const copyButton = find('#copy');
copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(find('.command.chosen pre').textContent);
    copyButton.textContent = 'Copied';
  } catch {
    copyButton.textContent = 'Select the text to copy';
  }
  setTimeout(() => { copyButton.textContent = 'Copy command'; }, 1800);
});

const story = find('#story');
const stage = find('.stage');
const nav = find('nav');
const items = findAll('.beats > li');
let scene = null;
let running = null;

const hasScene = () => root.classList.contains('scene');

// The scene the reader is at, in either layout, so a rotation that switches layouts keeps their place.
function sceneInView() {
  if (running) return running.index;
  return Math.max(0, items.map(item => item.getBoundingClientRect().top <= innerHeight / 2).lastIndexOf(true));
}

function goToScene(index) {
  if (running) {
    scrollTo(0, 0);
    running.go(index, true);
  } else {
    scrollTo(0, items[index].getBoundingClientRect().top + scrollY - nav.offsetHeight);
  }
}

function markNav() {
  root.classList.toggle('on-story', hasScene() && story.getBoundingClientRect().bottom > nav.offsetHeight);
}

function applyLayout() {
  const wanted = sceneFits() && Boolean(scene);
  if (wanted === Boolean(running)) return;
  const inStory = story.getBoundingClientRect().bottom > innerHeight / 2;
  const at = sceneInView();
  running?.stop();
  running = null;
  root.classList.toggle('scene', wanted);
  if (wanted) {
    try {
      running = scene.startStory(stage);
      window.storyScene = running;
    } catch {
      root.classList.remove('scene');
    }
  }
  if (inStory && at) goToScene(at);
  markNav();
}

if (sceneCapable) {
  try {
    scene = await import('./story/story.js');
  } catch {
    root.classList.remove('scene');
  }
}
if (scene) {
  root.classList.remove('scene');
  applyLayout();
  new ResizeObserver(applyLayout).observe(viewportProbe);
  addEventListener('scroll', markNav, { passive: true });
}
