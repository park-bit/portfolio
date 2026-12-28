/* Menu logic: which screen is open, what is selected, where the camera should look. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, canvas = $('#room'), tag = $('#tag'), tagText = $('#tag b');
  const views = Object.fromEntries($$('.view').map(v => [v.id, v]));
  const phone = matchMedia('(max-width: 820px)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
  const names = Object.fromEntries($$('article').map(a => [a.dataset.obj, $('h3', a).textContent]));
  // the hash is ours: without ids the browser cannot scroll a panel to an article on its own
  $$('article').forEach(a => { a.dataset.key = a.id; a.removeAttribute('id'); });
  const projects = $$('#projects article').map(a => a.dataset.obj);

  let room = null, view = 'menu', lit = null, cycle = 0, timer = 0, hovering = false;
  let motion = !(calm.matches || store.get('motion') === 'off'), sound = store.get('sound') === 'on', audio = null;

  /* ---------- sound: two short synthesized clicks, off until asked for ---------- */
  function blip(open) {
    if (!sound) return;
    audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume();
    (open ? [[520, 0], [780, .055]] : [[1150, 0]]).forEach(([f, at]) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at;
      o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.028, t); g.gain.exponentialRampToValueAtTime(.0001, t + (open ? .09 : .03));
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .1);
    });
  }

  /* ---------- the lit object and its name plate ---------- */
  function light(id, note) {
    lit = id; tagText.textContent = note || names[id] || ''; if (room) room.light(id); place();
  }
  function place() {
    const show = room && lit && view === 'menu' && tagText.textContent, r = show && room.rectOf(lit === 'tools' ? 'tool-4' : lit === 'open-source' ? 'patch-2' : lit);
    tag.classList.toggle('on', !!r); if (!r) return;
    const w = tagText.offsetWidth, x = Math.min(r.x + r.w / 2, innerWidth - w - 12), y = Math.max(r.y - 6, 60);
    tag.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
  }
  const box = v => { const r = $('.stage', views[v]).getBoundingClientRect(); return { x: r.left, y: r.top, w: Math.max(r.width, 80), h: Math.max(r.height, 80) }; };

  /* ---------- selected row ---------- */
  function select(v, a, quiet) {
    const rows = $('.rows', views[v]); if (!rows || !a) return;
    const was = $('a.cur', rows); if (was === a && !quiet) return;
    if (was) { was.classList.remove('cur'); was.removeAttribute('aria-current'); }
    a.classList.add('cur'); if (v !== 'menu') a.setAttribute('aria-current', 'true');
    rows.classList.toggle('moving', !quiet && motion);
    const s = $('.slab', rows), pad = parseFloat(getComputedStyle(root).getPropertyValue('font-size')) * 1.2, range = document.createRange(); range.selectNodeContents(a);
    s.style.transform = `translate3d(0,${a.offsetTop + a.parentNode.offsetTop * 0}px,0)`;
    const rawW = range.getBoundingClientRect().right - rows.getBoundingClientRect().left - s.offsetLeft + pad;
    s.style.width = Math.min(rawW, innerWidth - Math.max(0, rows.getBoundingClientRect().left + s.offsetLeft)) + 'px';
    if (phone.matches && v !== 'menu') { const n = rows.parentNode; n.scrollTo({ left: a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2, behavior: motion && !quiet ? 'smooth' : 'auto' }); }
    if (!quiet) blip();
  }

  /* ---------- main menu ---------- */
  const items = $$('#menu .rows a');
  function preview(a, quiet) {
    select('menu', a, quiet); clearInterval(timer);
    const k = a.dataset.light, home = { homePad: phone.matches ? .5 : 1 };
    if (k === 'cycle') {
      const next = () => { const id = projects[cycle++ % projects.length]; light(id); if (room) room.look(phone.matches ? id : null, box('menu'), phone.matches ? { near: .7, ...home } : home); };
      next(); if (motion) timer = setInterval(() => { if (!hovering && !document.hidden) next(); }, 2300);
    } else { light(k, a.dataset.note); if (room) room.look(k, box('menu'), { near: phone.matches ? .75 : .3, ...home }); }
  }

  /* ---------- screens ---------- */
  function parse() { const [v, s] = decodeURIComponent(location.hash.slice(1)).split('/'); return views[v] ? [v, s] : ['menu']; }
  function open(v, slug, how = {}) {
    const from = view, same = from === v; view = v; root.dataset.view = views[v].classList.contains('index') ? 'index' : v; clearInterval(timer); hovering = false; canvas.classList.remove('pick');
    if (!same || how.first) {
      for (const k in views) { const on = k === v; views[k].classList.toggle('on', on); views[k].classList.toggle('enter', on && motion && !how.first); views[k].inert = !on; }
      if (v === 'contact' && !same) $('.col', views[v]).scrollTop = 0;
    }
    if (v === 'menu') {
      const back = items.find(a => a.hash === '#' + from) || $('#menu a.cur') || items[0]; preview(back, true); if (!same && !how.first) back.focus({ preventScroll: true });
    } else if (views[v].classList.contains('index')) {
      const arts = $$('article', views[v]), art = arts.find(a => a.dataset.key === v + '/' + slug) || $('article.cur', views[v]) || arts[0], link = $$('.rows a', views[v])[arts.indexOf(art)];
      const changed = !art.classList.contains('cur'); arts.forEach(a => a.classList.toggle('cur', a === art));
      const inner = $('.in', views[v]); if (changed) inner.scrollTop = 0; inner.classList.toggle('swap', same && changed && motion);
      if (same && changed && motion) { art.style.animation = 'none'; void art.offsetWidth; art.style.animation = ''; }
      select(v, link, !same); light(art.dataset.obj); if (room) room.look(art.dataset.obj, box(v), { jump: how.first });
      if (!same && !how.first) link.focus({ preventScroll: true });
      if (location.hash !== '#' + art.dataset.key) history.replaceState(null, '', '#' + art.dataset.key);
    } else { light(v); if (room) room.look(v, box(v), { jump: how.first }); if (!same && !how.first) $('h2', views[v]).focus({ preventScroll: true }); }
    document.title = (v === 'menu' ? '' : v === 'resume' ? 'Résumé, ' : v === 'profile' || v === 'contact' ? v[0].toUpperCase() + v.slice(1) + ', ' : $('article.cur h3', views[v]).textContent + ', ') + 'Parth Bhuskade' + (v === 'menu' ? ', ML & systems engineer' : '');
    scrollTo(0, 0);
  }
  function go(hash) {
    const [v, s] = hash.slice(1).split('/'), same = v === view;
    if (location.hash !== hash) history[same ? 'replaceState' : 'pushState'](null, '', hash); if (!same) blip(true); open(v, s);
  }

  /* ---------- input ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); go(a.hash);
  });
  items.forEach(a => { a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !a.classList.contains('cur')) preview(a); }); a.addEventListener('focus', () => { if (!a.classList.contains('cur')) preview(a); }); });
  addEventListener('popstate', () => open(...parse())); addEventListener('hashchange', () => { const [v, s] = parse(); if (v !== view || (s && s !== ($('article.cur', views[v]) || { dataset: { key: '/' } }).dataset.key.split('/')[1])) open(v, s); });
  addEventListener('keydown', e => {
    if (e.target.closest?.('#contact-form')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return; const V = views[view], rows = $$('.rows a', V), at = rows.findIndex(a => a.classList.contains('cur')), inPanel = e.target.closest && e.target.closest('.panel');
    if (e.key === 'Escape' && view !== 'menu') { e.preventDefault(); if (inPanel) $('.rows a.cur', V).focus(); else go('#menu'); return; }
    if (!rows.length || e.target.closest('footer')) return;
    const step = { ArrowDown: 1, ArrowUp: -1, Home: -99, End: 99 }[e.key];
    if (step && !inPanel) {
      e.preventDefault(); const n = Math.abs(step) > 9 ? (step < 0 ? 0 : rows.length - 1) : (at + step + rows.length) % rows.length;
      rows[n].focus({ preventScroll: true }); if (view !== 'menu') go(rows[n].hash);
    } else if (view !== 'menu' && !inPanel && (e.key === 'ArrowRight' || (e.key === 'Enter' && e.target.closest('.rows')))) { const l = $('article.cur .links a', V); if (l) { e.preventDefault(); l.focus(); } }
    else if (inPanel && e.key === 'ArrowLeft') { e.preventDefault(); rows[at].focus(); }
  });

  /* pointing straight at the room */
  function hit(e) { return room && room.pick(e.clientX, e.clientY); }
  function target(h) {
    if (h.group === 'projects') return '#projects/' + h.id; const m = /^(tool|patch)-(\d+)$/.exec(h.id);
    return m ? '#' + $$('article', views[m[1] === 'tool' ? 'tools' : 'open-source'])[+m[2]].dataset.key : '#' + h.group;
  }
  canvas.addEventListener('pointermove', e => {
    if (!room || e.pointerType !== 'mouse') return; const h = hit(e); canvas.classList.toggle('pick', !!h);
    if (view === 'menu') { if (h) { hovering = true; if (h.id !== lit) light(h.id, h.id === 'resume' ? 'Résumé, PDF' : h.id === 'contact' ? 'Contact' : h.id === 'profile' ? 'Profile' : ''); } else hovering = false; }
  });
  canvas.addEventListener('pointerleave', () => { hovering = false; });
  canvas.addEventListener('click', e => { const h = hit(e); if (!h) return; go(target(h)); });
  addEventListener('pointermove', e => { if (room && e.pointerType === 'mouse') room.pointer(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); }, { passive: true });

  $('#copy').addEventListener('click', async () => {
    const at = $('#copied'), mail = 'parthbhuskade@proton.me';
    try { await navigator.clipboard.writeText(mail); at.textContent = 'Copied'; } catch { const r = document.createRange(); r.selectNodeContents($('.mail')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); at.textContent = 'Selected. Press Ctrl+C to copy.'; }
    setTimeout(() => { at.textContent = ''; }, 4000);
  });

  /* ---------- contact ---------- */
  const form = $('#contact-form'), send = $('button', form), status = $('#contact-status');
  const fields = $$('input, textarea', form);
  // Static copies need the final API URL because preflight requests cannot follow redirects.
  const endpoint = location.protocol === 'file:' || location.hostname === 'park-bit.github.io'
    ? form.action : '/api/contact';
  const fallback = 'Unable to send. Please email parthbhuskade@proton.me.';
  form.addEventListener('input', () => { status.textContent = ''; });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (send.disabled) return;
    send.disabled = true;
    fields.forEach(field => { field.readOnly = true; });
    status.textContent = 'Sending…';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      const result = await response.json();
      if (response.status === 200 && result.ok) {
        form.reset();
        status.textContent = 'Message sent. Thank you!';
      } else {
        status.textContent = result.error || fallback;
      }
    } catch {
      status.textContent = fallback;
    } finally {
      send.disabled = false;
      fields.forEach(field => { field.readOnly = false; });
      if (view === 'contact') status.scrollIntoView({ block: 'nearest' });
    }
  });

  /* ---------- switches ---------- */
  function setMotion(on, save) {
    motion = on; root.classList.toggle('still', !on); $('#motion').setAttribute('aria-pressed', on); $('#motion span').textContent = on ? 'on' : 'off'; if (save) store.set('motion', on ? 'on' : 'off');
    if (room) room.motion(on); if (view === 'menu' && save) preview($('#menu a.cur'), true);
  }
  $('#motion').addEventListener('click', () => setMotion(!motion, true)); calm.addEventListener('change', () => setMotion(!calm.matches));
  const showSound = () => { $('#sound').setAttribute('aria-pressed', sound); $('#sound span').textContent = sound ? 'on' : 'off'; }; showSound();
  $('#sound').addEventListener('click', () => { sound = !sound; store.set('sound', sound ? 'on' : 'off'); showSound(); blip(true); });

  let rz = 0; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => {
    if (room) room.resize(); const rows = $('.rows', views[view]); if (rows) select(view, $('a.cur', rows), true);
    if (view === 'menu') preview($('#menu a.cur'), true); else if (room) room.look(lit, box(view), { jump: true });
  }); });

  /* ---------- start ---------- */
  setMotion(motion); open(...parse(), { first: true });
  (async () => {
    root.classList.add('warm'); // paint every screen once, so the first visit to each is smooth
    await Promise.race([Promise.all([document.fonts.load('700 20px Rajdhani', 'A'), document.fonts.load('600 20px Rajdhani', 'A'), document.fonts.load('700 20px "Rajdhani Parth"', 'पार्थ')]), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
    room = window.Room && Room.create(canvas, { onFrame: place }); if (!room) root.classList.add('no-gl');
    else { room.resize(); room.motion(motion); room.warm(); room.strike(); }
    open(...parse(), { first: true });
    await Promise.race([Promise.all($$('article img').map(i => { i.loading = 'eager'; return i.decode ? i.decode().catch(() => {}) : 0; })), new Promise(r => setTimeout(r, 1500))]);
    setTimeout(() => requestAnimationFrame(() => { root.classList.remove('warm'); root.classList.add('ready'); }), 120);
  })();
})();
