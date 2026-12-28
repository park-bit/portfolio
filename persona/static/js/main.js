const root = document.documentElement;
const settings = document.getElementById('settings');
const motionMedia = matchMedia('(prefers-reduced-motion: reduce)');
const readPref = key => {
  try { return localStorage.getItem('pb.' + key); } catch { return null; }
};
function remember(key, value) {
  try { localStorage.setItem('pb.' + key, value); } catch { /* Session only. */ }
}

let audio;
let sounds = readPref('audio') === '1';
function tick(confirm = false) {
  if (!sounds || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    if (audio.state !== 'running') audio.resume().catch(() => {});
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    const t = audio.currentTime;
    tone.type = 'triangle';
    tone.frequency.setValueAtTime(confirm ? 960 : 620, t);
    tone.frequency.exponentialRampToValueAtTime(confirm ? 340 : 210, t+.055);
    gain.gain.setValueAtTime(.055, t);
    gain.gain.exponentialRampToValueAtTime(.0001, t+.072);
    tone.connect(gain).connect(audio.destination);
    tone.start(t);
    tone.stop(t+.075);
  } catch { /* Navigation stays usable if the browser disables audio. */ }
}

const screenButton = settings.querySelector('[data-option=screen]');
screenButton.hidden = !document.fullscreenEnabled;
function syncSettings() {
  const negative = root.dataset.scene === 'negative';
  const scene = negative ? 'Negative' : 'Scarlet';
  for (const label of document.querySelectorAll('[data-location]')) label.textContent = scene;
  document.querySelector('.sound')?.setAttribute('aria-pressed', sounds);
  const state = {
    audio: sounds,
    motion: root.hasAttribute('data-motion') || motionMedia.matches,
    contrast: root.hasAttribute('data-contrast'),
    screen: Boolean(document.fullscreenElement)
  };
  for (const control of settings.querySelectorAll('[data-option]')) {
    control.setAttribute('aria-checked', state[control.dataset.option]);
  }
  settings.querySelector('[data-option=motion]').disabled = motionMedia.matches;
  settings.querySelector('.system-note').hidden = !motionMedia.matches;
}
function changeScene() {
  const scene = root.dataset.scene === 'negative' ? 'scarlet' : 'negative';
  root.dataset.scene = scene;
  remember('scene',scene);
  syncSettings();
  tick(true);
}
async function toggle(key) {
  if (key === 'audio') {
    sounds = !sounds;
    remember(key, sounds ? '1' : '0');
  } else if (key === 'screen') {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await root.requestFullscreen();
    } catch { screenButton.hidden = true; }
  } else {
    remember(key, root.toggleAttribute('data-' + key) ? '1' : '0');
  }
  syncSettings();
  tick(true);
}
for (const button of document.querySelectorAll('[data-settings]')) {
  button.addEventListener('click', () => { settings.showModal(); settings.scrollTop = 0; tick(true); });
}
for (const button of document.querySelectorAll('[data-scene-toggle]')) button.onclick = changeScene;
for (const button of settings.querySelectorAll('[data-option]')) button.onclick = () => toggle(button.dataset.option);
// Keep the choice under keyboard control until the pointer actually moves.
const mixRows = [...settings.querySelectorAll('.mix-row')];
function cue(row) {
  if (row.classList.contains('cued')) return;
  for (const other of mixRows) other.classList.toggle('cued', other === row);
  tick();
}
mixRows.forEach(row => {
  row.addEventListener('focus', () => cue(row));
  row.addEventListener('pointermove', e => {
    if (!row.disabled && e.pointerType !== 'touch') cue(row);
  });
  row.addEventListener('click', () => cue(row));
});
settings.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const choices = [...settings.querySelectorAll('.mix-board button:not([hidden]):enabled')];
  const current = choices.indexOf(e.target);
  const next = {
    ArrowUp: current <= 0 ? choices.length - 1 : current - 1,
    ArrowDown: (current + 1) % choices.length,
    Home: 0, End: choices.length - 1
  }[e.key];
  if (next !== undefined) {
    e.preventDefault();
    choices[next].focus();
  } else if (['ArrowLeft','ArrowRight'].includes(e.key) && mixRows.includes(e.target)) {
    e.preventDefault();
    if (!e.repeat) e.target.click();
  } else if (e.key === 'Enter' && mixRows.includes(e.target)) {
    const row = settings.querySelector('.cued');
    if (row && row !== e.target && !row.disabled && !row.hidden) {
      e.preventDefault();
      row.focus();
      row.click();
    }
  }
});
for (const button of settings.querySelectorAll('.dismiss')) button.onclick = () => settings.close();
settings.addEventListener('click', e => {
  if (e.target !== settings) return;
  const box = settings.getBoundingClientRect();
  if (e.clientX < box.left || e.clientY < box.top || e.clientX > box.right || e.clientY > box.bottom) settings.close();
});
settings.querySelector('.reset').onclick = () => {
  sounds = false;
  for (const key of ['audio','contrast','motion']) {
    root.removeAttribute('data-' + key);
    remember(key,'0');
  }
  root.dataset.scene = 'scarlet';
  remember('scene','scarlet');
  syncSettings();
};
document.querySelector('.sound')?.addEventListener('click', () => toggle('audio'));
document.addEventListener('fullscreenchange',syncSettings);
motionMedia.addEventListener('change',syncSettings);
syncSettings();

const avatar = document.querySelector('#about-profile-img');
if (avatar) {
  avatar.onerror = () => { avatar.hidden = true; };
  if (avatar.complete && !avatar.naturalWidth) avatar.hidden = true;
}
const contactForm = document.querySelector('#contact-form');
if (contactForm) {
  // The static preview has no mail service. Open a draft for review.
  contactForm.onsubmit = event => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const subject = encodeURIComponent(data.get('subject') || 'Portfolio enquiry');
    const body = encodeURIComponent(data.get('message') + '\n\n' + data.get('name') + ' <' + data.get('email') + '>');
    location.href = 'mailto:parthbhuskade@proton.me?subject=' + subject + '&body=' + body;
  };
}

const menu = document.querySelector('.menu');
if (menu) {
  const options = [...menu.querySelectorAll('.option')];
  let active = 0;
  function highlight(index) {
    if (index === active) return;
    options[active].classList.remove('active');
    active = index;
    options[active].classList.add('active');
    tick();
  }
  options.forEach((item,i) => {
    // Closing a dialog can fire pointerenter while the mouse is stationary.
    item.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      root.classList.remove('keys');
      if (menu.contains(document.activeElement) && item !== document.activeElement) document.activeElement.blur();
      highlight(i);
    });
    item.addEventListener('focus', () => highlight(i));
    item.addEventListener('click', () => {
      highlight(i);
      if (!item.hasAttribute('data-settings')) tick(true);
    });
  });
  document.addEventListener('keydown', e => {
    if (settings.open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.repeat && (e.key === '3' || e.key.toLowerCase() === 'r')) return;
    if (e.key === '3') return changeScene();
    if (e.key.toLowerCase() === 'r') return document.querySelector('.resume-link').click();
    if (e.key === 'Tab') root.classList.add('keys');
    if (e.key === 'Enter' && e.target === document.body) {
      e.preventDefault();
      options[active].click();
    }
    const next = {
      ArrowUp: (active + options.length - 1) % options.length,
      ArrowDown: (active + 1) % options.length,
      Home: 0, End: options.length - 1
    }[e.key];
    if (next === undefined) return;
    root.classList.add('keys');
    e.preventDefault();
    options[next].focus();
  });
  // Bookmarks from the original scrolling home page.
  function openBookmark() {
    if (location.hash === '#projects' || location.hash.startsWith('#proj-')) {
      location.replace('/portfolio/persona/projects/' + location.hash);
    }
  }
  addEventListener('hashchange',openBookmark);
  openBookmark();
} else {
  document.addEventListener('keydown',e => {
    if (e.key === 'Escape' && !e.defaultPrevented && !settings.open && !e.target.matches('input, textarea, select') && !document.fullscreenElement) {
      document.querySelector('.return').click();
    }
  });
}
