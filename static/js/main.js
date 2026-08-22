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
const quotes = [
  { text: 'With great power comes great electricity bill', author: '— Dr. Who' },
  { text: 'Any sufficiently advanced technology is indistinguishable from magic', author: '— Arthur C. Clarke' },
  { text: 'First, solve the problem. Then, write the code', author: '— John Johnson' },
  { text: 'The best way to predict the future is to invent it', author: '— Alan Kay' },
  { text: 'Talk is cheap. Show me the code', author: '— Linus Torvalds' },
];
let qIdx = 0;
const qText   = document.getElementById('quote-text');
const qAuthor = document.getElementById('quote-author');
if (qText && qAuthor) {
  setInterval(() => {
    qText.style.opacity = qAuthor.style.opacity = '0';
    setTimeout(() => {
      qIdx = (qIdx + 1) % quotes.length;
      qText.textContent   = quotes[qIdx].text;
      qAuthor.textContent = quotes[qIdx].author;
      qText.style.opacity = qAuthor.style.opacity = '1';
    }, 350);
  }, 5500);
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
