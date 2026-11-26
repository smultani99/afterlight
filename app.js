import { mountOrb } from './orb.js';

const $ = selector => document.querySelector(selector);
const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const ramp = (value, start, end) => clamp((value - start) / (end - start));
const ease = t => t * t * (3 - 2 * t);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const flight = $('.flight');
const screen = $('.screen');
const scrub = $('#scrub');
const cuts = [
  ['WIDE SHOT', 'Launch', 'A line of light breaks the horizon.'],
  ['STREET LEVEL', 'Street', 'The same light, caught on wet pavement.'],
  ['CLOSE-UP', 'Reflection', 'A point of light takes on a shape.']
];
const chapters = [...document.querySelectorAll('.masthead nav a')];
const cutButtons = [...document.querySelectorAll('[data-cut]')];
let currentCut = -1;
let activeChapter = '';
let frameRequest = 0;
let lastStill = 0.32;

function travel() {
  return Math.max(1, flight.offsetHeight - screen.offsetHeight);
}

function render() {
  frameRequest = 0;
  const progress = clamp(-flight.getBoundingClientRect().top / travel());
  const street = ease(ramp(progress, 0.42, 0.53));
  const puddle = ease(ramp(progress, 0.68, 0.82));
  const titles = 1 - ramp(progress, 0.12, 0.31);
  const still = ramp(progress, 0.22, 0.32) * (1 - ramp(progress, 0.9, 1));
  const final = ease(ramp(progress, 0.88, 1));
  const cut = progress < 0.48 ? 0 : progress < 0.75 ? 1 : 2;
  const values = {
    street: motion.matches ? Number(cut >= 1) : street,
    puddle: motion.matches ? Number(cut === 2) : puddle,
    titles, still, final,
    seed: motion.matches ? Number(final > 0.5) : final,
    push: motion.matches ? 1 : 1 + 0.075 * Math.sin(Math.PI * progress) + 0.16 * final
  };
  for (const [name, value] of Object.entries(values)) screen.style.setProperty('--' + name, value);
  $('.hero-title').toggleAttribute('data-dormant', titles <= 0.03);
  $('.still-title').toggleAttribute('data-dormant', still <= 0.03);
  $('#timecode').textContent = '00:00:' + String(Math.round(progress * 24)).padStart(2, '0');
  scrub.value = Math.round(progress * 1000);
  if (progress >= 0.22 && progress < 0.94) lastStill = progress;

  if (cut !== currentCut) {
    currentCut = cut;
    ['#shot-type', '#shot-name', '#shot-note'].forEach((id, i) => {
      $(id).textContent = cuts[cut][i];
    });
    $('#open-orb').hidden = cut !== 2;
    scrub.setAttribute('aria-valuetext', cuts[cut][1]);
    cutButtons.forEach((button, i) => button.setAttribute('aria-pressed', i === cut));
  }

  const chapter = $('#orb').getBoundingClientRect().top < innerHeight * 0.6
    ? '#orb' : progress >= 0.22 ? '#stills' : '#launch';
  if (chapter !== activeChapter) {
    activeChapter = chapter;
    for (const link of chapters) {
      if (link.hash === chapter) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
}

function requestRender() {
  if (!frameRequest) frameRequest = requestAnimationFrame(render);
}

function cutTo(progress, behavior = 'instant') {
  const top = window.scrollY + flight.getBoundingClientRect().top + travel() * progress;
  window.scrollTo({ top, behavior: motion.matches ? 'instant' : behavior });
  requestRender();
}

function navigate(hash, behavior = 'smooth') {
  if (hash === '#orb') {
    $('#orb').scrollIntoView({ behavior: motion.matches ? 'instant' : behavior });
  } else if (hash === '#stills') {
    cutTo(lastStill, behavior);
  } else if (hash === '#launch') {
    cutTo(0, behavior);
  }
}

for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    navigate(link.hash);
  });
}
window.addEventListener('popstate', () => navigate(location.hash || '#launch', 'instant'));
window.addEventListener('scroll', requestRender, { passive: true });
window.addEventListener('resize', requestRender);
motion.addEventListener('change', requestRender);
scrub.addEventListener('input', () => cutTo(Number(scrub.value) / 1000));
for (const button of cutButtons) button.addEventListener('click', () => cutTo(Number(button.dataset.cut), 'smooth'));

const panel = $('#details');
function openDestination(key) {
  if (key === 'stills') {
    if (location.hash !== '#stills') history.pushState(null, '', '#stills');
    navigate('#stills');
    return;
  }
  const builds = key === 'builds';
  $('#panel-label').textContent = builds ? 'BUILDS' : 'ABOUT';
  $('#panel-title').textContent = builds ? 'Appointment Helper' : 'Behind Afterlight';
  $('#panel-content').replaceChildren($('#' + key + '-content').content.cloneNode(true));
  panel.showModal();
}
for (const button of document.querySelectorAll('[data-destination]')) {
  button.addEventListener('click', () => openDestination(button.dataset.destination));
}
$('.close-panel').addEventListener('click', () => panel.close());
panel.addEventListener('click', event => {
  if (event.target === panel) panel.close();
});

mountOrb($('.orb-stage'), openDestination, motion);
if (location.hash) requestAnimationFrame(() => navigate(location.hash, 'instant'));
render();
