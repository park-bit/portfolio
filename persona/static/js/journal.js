(() => {
  const journal = document.querySelector('.journal');
  const index = journal.querySelector('.index');
  const entries = [...index.querySelectorAll('.index-entry')];
  const records = entries.map(link => document.getElementById(link.hash.slice(1)));
  if (!entries.length || records.some(record => !record)) return;

  const compact = matchMedia('(max-width: 820px)');
  const position = journal.querySelector('.position');
  const state = journal.querySelector('.reader-state');
  const back = journal.querySelector('.to-list');
  let selected = -1;
  let shown = -1;
  let listY = 0;
  let pending;
  const number = n => String(n).padStart(2, '0');
  const chapter = i => entries[i].closest('details');

  // Hover is temporary. Only a deliberate selection changes the address.
  function show(i, sound = false) {
    clearTimeout(pending);
    const changed = shown !== i;
    if (changed && shown !== -1) {
      entries[shown].classList.remove('highlight');
      records[shown].hidden = true;
    }
    shown = i;
    entries[i].classList.add('highlight');
    records[i].hidden = false;
    journal.classList.toggle('inspecting', selected === i);
    state.textContent = selected === i ? 'Selected' : 'Preview';
    if (changed) {
      position.textContent = number(i+1) + ' / ' + number(entries.length);
      if (sound) tick();
    }
  }

  function reveal(i) {
    chapter(i).open = true;
    if (compact.matches) return;
    const row = entries[i].getBoundingClientRect();
    const frame = index.getBoundingClientRect();
    const start = frame.top + chapter(i).querySelector('summary').offsetHeight;
    if (row.top < start) index.scrollTop += row.top - start;
    else if (row.bottom > frame.bottom) index.scrollTop += row.bottom - frame.bottom;
  }

  function select(i, {write = true, focus = false} = {}) {
    if (selected < 0 && compact.matches) listY = window.scrollY;
    entries[selected]?.removeAttribute('aria-current');
    selected = i;
    entries[i].setAttribute('aria-current','location');
    journal.classList.add('has-selection');
    show(i);
    if (write && !motionMedia.matches && !root.hasAttribute('data-motion')) {
      state.animate([{transform:'scale(1.3) rotate(-7deg)'},{transform:'none'}],{duration:190,easing:'ease-out'});
    }
    reveal(i);
    if (write) {
      if (location.hash !== entries[i].hash) {
        const method = history.state?.project ? 'replaceState' : 'pushState';
        history[method]({project:true}, '', entries[i].hash);
      }
      tick(true);
    }
    if (focus || compact.matches) {
      records[i].focus({preventScroll:true});
    }
    if (compact.matches) window.scrollTo(0,0);
  }

  function list(restoreFocus) {
    const previous = selected;
    entries[previous]?.removeAttribute('aria-current');
    selected = -1;
    journal.classList.remove('has-selection');
    show(Math.max(0,previous));
    if (restoreFocus && previous >= 0) {
      if (compact.matches) window.scrollTo(0,listY);
      reveal(previous);
      entries[previous].focus({preventScroll:true});
      if (compact.matches) entries[previous].scrollIntoView({block:'nearest'});
    }
  }

  function followLocation() {
    const i = entries.findIndex(link => link.hash === location.hash);
    if (i !== -1) {
      select(i, {write:false});
    } else {
      const section = records.findIndex(record => '#' + record.parentElement.id === location.hash);
      list(selected >= 0);
      if (section >= 0) {
        show(section);
        reveal(section);
        if (compact.matches) chapter(section).scrollIntoView({block:'start'});
      }
    }
  }

  function returnToList() {
    if (history.state?.project) history.back();
    else {
      history.replaceState(null,'',location.pathname + location.search);
      list(true);
    }
  }

  entries.forEach((link,i) => {
    link.addEventListener('pointerenter', event => {
      if (compact.matches || event.pointerType === 'touch' || settings.open) return;
      clearTimeout(pending);
      // A short dwell prevents flickering through crossed rows on the way to the panel.
      pending = setTimeout(() => show(i,true), 45);
    });
    link.addEventListener('pointerleave', () => clearTimeout(pending));
    link.addEventListener('focus', () => {
      if (!compact.matches && link.matches(':focus-visible')) show(i,true);
    });
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(i, {focus:event.detail === 0});
    });
    const copy = records[i].querySelector('.permalink');
    const label = copy.querySelector('span');
    const field = records[i].querySelector('.link-value');
    let restoreLabel;
    copy.onclick = async () => {
      clearTimeout(restoreLabel);
      try {
        await navigator.clipboard.writeText(link.href);
        label.textContent = 'Copied';
        field.hidden = true;
        restoreLabel = setTimeout(() => { label.textContent = 'Copy link'; },1800);
      } catch {
        field.value = link.href;
        field.hidden = false;
        field.focus();
        field.select();
      }
    };
    records[i].hidden = true;
  });

  index.addEventListener('pointerleave', () => {
    clearTimeout(pending);
    if (selected >= 0 && !compact.matches) show(selected);
  });
  index.addEventListener('focusout', event => {
    if (selected >= 0 && !index.contains(event.relatedTarget) && !compact.matches) show(selected);
  });

  function step(direction) {
    const i = (shown + direction + entries.length) % entries.length;
    select(i);
  }
  journal.querySelector('.previous').onclick = () => step(-1);
  journal.querySelector('.next').onclick = () => step(1);
  back.onclick = returnToList;

  window.addEventListener('keydown', event => {
    if (settings.open || event.altKey || event.metaKey || event.ctrlKey || event.target.closest('input,textarea,select')) return;
    if (event.key === 'Escape' && selected !== -1 && !document.fullscreenElement) {
      event.preventDefault();
      returnToList();
      return;
    }
    const focused = entries.indexOf(event.target);
    if (event.key === 'Enter' && event.target === document.body && !compact.matches) {
      event.preventDefault();
      select(shown,{focus:true});
      return;
    }
    if (event.key === ' ' && focused !== -1) {
      event.preventDefault();
      select(focused,{focus:true});
      return;
    }
    if (['ArrowLeft','ArrowRight'].includes(event.key) && (!compact.matches || selected >= 0)) {
      event.preventDefault();
      step(event.key === 'ArrowRight' ? 1 : -1);
      return;
    }
    if (compact.matches && selected >= 0) return;
    if (!['ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const base = focused === -1 ? shown : focused;
    let i = base;
    if (event.key === 'Home') i = 0;
    else if (event.key === 'End') i = entries.length - 1;
    else {
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      do { i = (i + direction + entries.length) % entries.length; }
      while (i !== base && !chapter(i).open);
    }
    reveal(i);
    entries[i].focus({preventScroll:!compact.matches});
    show(i,true);
  });

  window.addEventListener('hashchange',followLocation);
  compact.addEventListener('change', () => {
    if (selected >= 0) {
      show(selected);
      reveal(selected);
    }
    window.scrollTo(0,0);
  });

  journal.classList.add('interactive');
  followLocation();
})();
