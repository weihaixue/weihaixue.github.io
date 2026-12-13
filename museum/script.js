(function () {
  const chips = document.querySelectorAll('#filters .chip');
  const works = [...document.querySelectorAll('.work')];
  const grid = document.getElementById('grid');
  const toTop = document.getElementById('toTop');
  let current = 'all';

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => {
        c.classList.remove('on');
        c.setAttribute('aria-pressed', 'false');
      });
      chip.classList.add('on');
      chip.setAttribute('aria-pressed', 'true');
      current = chip.dataset.f;
      works.forEach((w) => w.classList.toggle('hide', current !== 'all' && w.dataset.cat !== current));
    });
  });

  document.getElementById('randomBtn').addEventListener('click', () => {
    const visible = works.filter((w) => !w.classList.contains('hide'));
    if (!visible.length) return;
    const pick = visible[Math.floor(Math.random() * visible.length)];
    pick.scrollIntoView({ behavior: 'smooth', block: 'center' });
    pick.classList.remove('flash');
    void pick.offsetWidth;
    pick.classList.add('flash');
    setTimeout(() => pick.classList.remove('flash'), 1600);
  });

  const onScroll = () => toTop.classList.toggle('show', window.scrollY > 480);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();
