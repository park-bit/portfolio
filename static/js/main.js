/* park-bit — main.js
   Scroll-reveal · Quote rotator · Stat counters · Mobile nav · Active nav
*/

/* ── Burger / mobile nav ─────────────────────────────────────────────── */
const burger = document.getElementById('nav-burger');
const links  = document.getElementById('nav-links');
if (burger && links) {
  burger.addEventListener('click', () => {
    links.classList.toggle('open');
  });
  // Close on any link click
  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => links.classList.remove('open'));
  });
}

/* ── Scroll-reveal ───────────────────────────────────────────────────── */
const revealItems = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      // stagger siblings by index
      const siblings = [...e.target.parentElement.querySelectorAll('.reveal')];
      const idx = siblings.indexOf(e.target);
      setTimeout(() => e.target.classList.add('visible'), idx * 80);
      revealObs.unobserve(e.target);
    }
  });
}, { threshold: 0.08 });
revealItems.forEach(el => revealObs.observe(el));

/* ── Stat counters ───────────────────────────────────────────────────── */
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  if (!target) return;
  let start = 0;
  const step = Math.ceil(target / 40);
  const timer = setInterval(() => {
    start = Math.min(start + step, target);
    el.textContent = start;
    if (start >= target) clearInterval(timer);
  }, 30);
}
const counterObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      animateCounter(e.target);
      counterObs.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('.counter').forEach(el => counterObs.observe(el));

/* ── Quote rotator ───────────────────────────────────────────────────── */
const qText   = document.getElementById('quote-text');
const qAuthor = document.getElementById('quote-author');
if (qText && qAuthor) {
  setInterval(async () => {
    try {
      const res = await fetch('https://api.kanye.rest/');
      const data = await res.json();
      qText.style.opacity = qAuthor.style.opacity = '0';
      setTimeout(() => {
        qText.textContent   = data.quote;
        qAuthor.textContent = '— Kanye West';
        qText.style.opacity = qAuthor.style.opacity = '1';
      }, 350);
    } catch (e) {
      console.error('Error fetching quote', e);
    }
  }, 6500);
}

/* ── Status pill rotator ─────────────────────────────────────────────── */
const statuses = [
  'Exploring LLM tooling',
  'Building with RAG',
  'DSP audio experiments',
  'Open to freelance',
];
let sIdx = 0;
const statusEl = document.getElementById('status-text');
if (statusEl) {
  setInterval(() => {
    sIdx = (sIdx + 1) % statuses.length;
    statusEl.style.opacity = '0';
    setTimeout(() => {
      statusEl.textContent = statuses[sIdx];
      statusEl.style.opacity = '1';
    }, 300);
  }, 4000);
}
