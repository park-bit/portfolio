// Leave every section visible when scripting is unavailable.
(() => {
  const nav = document.querySelector('.profile-switch');
  const links = [...nav.querySelectorAll('a')];
  const panels = links.map(link => document.querySelector(link.hash));
  function display(hash) {
    const selected = Math.max(0, panels.findIndex(panel => panel.contains(document.getElementById(hash.slice(1)))));
    links.forEach((link, i) => {
      panels[i].hidden = i !== selected;
      if (i === selected) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  nav.hidden = false;
  display(location.hash);
  links.forEach((link,i) => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.replaceState(null,'',link.hash);
      display(link.hash);
      tick(true);
    });
    link.addEventListener('keydown', event => {
      const direction = {ArrowLeft:-1,ArrowRight:1}[event.key];
      if (!direction) return;
      event.preventDefault();
      const next = links[(i + direction + links.length) % links.length];
      next.focus();
      next.click();
    });
  });
  addEventListener('hashchange', () => display(location.hash));
})();
