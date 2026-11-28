// Martin Legrand — portfolio interactions
(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Theme toggle (follows the system until the visitor picks) ---------- */
  const toggle = document.querySelector('.theme-toggle');
  const store = {
    get() { try { return localStorage.getItem('theme'); } catch { return null; } },
    set(v) { try { localStorage.setItem('theme', v); } catch { /* storage unavailable */ } },
  };
  const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;
  const applyTheme = (theme) => {
    if (theme) root.dataset.theme = theme;
    const dark = theme ? theme === 'dark' : systemDark();
    toggle.setAttribute('aria-pressed', String(dark));
  };
  applyTheme(store.get());
  toggle.addEventListener('click', () => {
    const current = root.dataset.theme || (systemDark() ? 'dark' : 'light');
    const next = current === 'dark' ? 'light' : 'dark';
    store.set(next);
    applyTheme(next);
  });

  /* ---------- About: the bio card expands over the left half ---------- */
  const bio = document.querySelector('.bio');
  const panel = document.getElementById('bio-panel');
  const scrim = document.querySelector('.bio-scrim');
  const moreBtn = document.querySelector('[data-open-about]');
  const closeBtn = panel.querySelector('.bio-panel__close');
  const mobile = window.matchMedia('(max-width: 699px)');
  let closing = 0;

  // Where the open panel sits: the bio + projects area on desktop/tablet, almost full screen on mobile
  const target = () => {
    if (mobile.matches) {
      const pill = document.querySelector('.pill--name').getBoundingClientRect();
      return { left: 10, top: Math.max(10, pill.bottom + 10), right: innerWidth - 10, bottom: innerHeight - 10 };
    }
    const a = bio.getBoundingClientRect();
    const b = document.querySelector('.projects').getBoundingClientRect();
    return { left: a.left, top: a.top, right: b.right, bottom: Math.min(b.bottom, innerHeight - 10) };
  };
  // The bio card's shape, expressed as a clip-path inside the panel
  const bioClip = (t) => {
    const r = bio.getBoundingClientRect();
    const radius = getComputedStyle(bio).borderTopLeftRadius;
    return `inset(${r.top - t.top}px ${t.right - r.right}px ${t.bottom - r.bottom}px ${r.left - t.left}px round ${radius})`;
  };

  const openAbout = () => {
    clearTimeout(closing);
    const t = target();
    Object.assign(panel.style, {
      left: `${t.left}px`, top: `${t.top}px`,
      width: `${t.right - t.left}px`, height: `${t.bottom - t.top}px`,
    });
    panel.style.setProperty('--clip-from', bioClip(t));
    panel.hidden = false;
    scrim.hidden = false;
    void panel.offsetWidth; // start from the bio card's shape
    root.classList.add('bio-open');
    moreBtn.setAttribute('aria-expanded', 'true');
    closeBtn.focus({ preventScroll: true });
  };

  const closeAbout = () => {
    if (!root.classList.contains('bio-open')) return;
    const t = panel.getBoundingClientRect();
    panel.style.setProperty('--clip-from', bioClip(t));
    root.classList.remove('bio-open');
    moreBtn.setAttribute('aria-expanded', 'false');
    moreBtn.focus({ preventScroll: true });
    // Hide once the close transition (--dur-fast / 2 delay + --dur-medium) is over
    const token = (name) => parseFloat(getComputedStyle(root).getPropertyValue(name));
    closing = setTimeout(() => { panel.hidden = true; scrim.hidden = true; }, token('--dur-fast') / 2 + token('--dur-medium') + 50);
  };

  moreBtn.addEventListener('click', openAbout);
  closeBtn.addEventListener('click', closeAbout);
  scrim.addEventListener('click', closeAbout);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAbout(); });
  window.addEventListener('resize', () => { if (root.classList.contains('bio-open')) openAbout(); });

  /* ---------- Showreel ---------- */
  const reel = document.querySelector('.showreel');
  const playBtn = reel.querySelector('.showreel__play');
  playBtn.addEventListener('click', () => {
    const playing = reel.classList.toggle('is-playing');
    playBtn.setAttribute('aria-pressed', String(playing));
    reel.querySelector('.showreel__label').textContent = playing ? 'Pause' : 'Play';
  });

  /* ---------- Selected projects: desktop tag follows the hovered thumbnail ---------- */
  const current = document.querySelector('.projects__current > span');
  const projects = [...document.querySelectorAll('.project')];
  const defaultTag = current.textContent;
  projects.forEach((p) => {
    const name = p.querySelector('.project__tag').textContent;
    p.addEventListener('mouseenter', () => { current.textContent = name; });
    p.addEventListener('mouseleave', () => { current.textContent = defaultTag; });
  });

  /* ---------- Project viewer (Creative Capital stories) ----------
     Geometry comes from the Figma story frames, expressed in cqw of the card width. */
  const SLIDE_MS = 6000;
  const slides = [
    {
      name: 'Ash Fure',
      bg: 'assets/img/ash-fure.png',
      photo: 'assets/img/ash-fure.png',
      alt: 'Ash Fure performing',
      vars: {
        '--tx': '4.14cqw', '--ky': '45.52cqw', '--ny': '54.46cqw', '--nf': '19.29cqw',
        '--px': '2.1cqw', '--py': '74.07cqw', '--pw': '95.38cqw', '--ph': '101.79cqw',
        '--il': '-37.5%', '--it': '-20.93%', '--iw': '180.56%', '--ih': '120.88%',
      },
    },
    {
      name: 'Jackie\nMilad',
      bg: 'assets/img/jackie-milad.png',
      photo: 'assets/img/jackie-milad.png',
      alt: 'Jackie Milad in the studio',
      color: '#ffd000',
      vars: {
        '--tx': '4.2cqw', '--ky': '47.55cqw', '--ny': '56.64cqw', '--nf': '17.3cqw',
        '--px': '2.1cqw', '--py': '93.36cqw', '--pw': '95.45cqw', '--ph': '82.52cqw',
        '--il': '-51.28%', '--it': '-29.24%', '--iw': '157.5%', '--ih': '145.8%',
        '--story-bg': '#ffd000', '--story-ink': '#1d1610',
      },
    },
  ];

  const viewer = document.querySelector('.viewer');
  const progress = viewer.querySelector('.viewer__progress');
  const bgs = viewer.querySelector('.viewer__bgs');
  const stories = viewer.querySelector('.viewer__stories');
  const tpl = document.getElementById('story-tpl');
  viewer.style.setProperty('--slide-ms', `${SLIDE_MS}ms`);

  slides.forEach((s, i) => {
    progress.appendChild(document.createElement('i'));

    const bg = new Image();
    bg.src = s.bg;
    bg.alt = '';
    bgs.appendChild(bg);

    const story = tpl.content.firstElementChild.cloneNode(true);
    Object.entries(s.vars).forEach(([k, v]) => story.style.setProperty(k, v));
    const img = story.querySelector('.story__photo img');
    img.src = s.photo;
    img.alt = s.alt;
    story.querySelector('.story__name').textContent = s.name;
    story.setAttribute('aria-roledescription', 'slide');
    story.setAttribute('aria-label', `${i + 1} of ${slides.length}: ${s.name.replace('\n', ' ')}`);
    stories.appendChild(story);
  });

  const bars = [...progress.children];
  const bgImgs = [...bgs.children];
  const storyEls = [...stories.children];
  let index = 0;

  const show = (i) => {
    index = (i + slides.length) % slides.length;
    bars.forEach((b, n) => {
      b.classList.remove('is-active');
      b.classList.toggle('is-done', n < index);
    });
    // Restart the fill animation on the active segment
    void bars[index].offsetWidth;
    bars[index].classList.add(reducedMotion ? 'is-done' : 'is-active');
    // Each slide can tint the viewer frame (falls back to the orange)
    if (slides[index].color) viewer.style.setProperty('--viewer-bg', slides[index].color);
    else viewer.style.removeProperty('--viewer-bg');
    bgImgs.forEach((b, n) => b.classList.toggle('is-active', n === index));
    storyEls.forEach((s, n) => {
      s.classList.toggle('is-active', n === index);
      s.setAttribute('aria-hidden', String(n !== index));
    });
  };

  const onEnd = (e) => { if (e.target === bars[index]) show(index + 1); };
  if (!reducedMotion) progress.addEventListener('animationend', onEnd);

  viewer.querySelector('[data-prev]').addEventListener('click', () => show(index - 1));
  viewer.querySelector('[data-next]').addEventListener('click', () => show(index + 1));

  // Pause while the visitor hovers or focuses inside the viewer
  const pause = () => viewer.classList.add('is-paused');
  const resume = () => viewer.classList.remove('is-paused');
  viewer.addEventListener('mouseenter', pause);
  viewer.addEventListener('mouseleave', resume);
  viewer.addEventListener('focusin', pause);
  viewer.addEventListener('focusout', resume);

  // Swipe on touch screens
  let x0 = null;
  stories.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  stories.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
    x0 = null;
  });

  show(0);
})();
