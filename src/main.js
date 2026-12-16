(() => {
const { services, team, gallery } = window.Maresias;
const { applyLinks, buildLinks } = window.MaresiasLinks;

function hydrateContent() {
  document.querySelectorAll('.service-card').forEach((card, index) => {
    const item = services[index];
    if (!item) return;
    card.querySelector('h3').textContent = item.name;
    card.querySelector('p').textContent = item.detail;
  });
  document.querySelectorAll('.team-card').forEach((card, index) => {
    const item = team[index];
    if (!item) return;
    const image = card.querySelector('img');
    image.src = item.image;
    image.alt = `Retrato de ${item.name}, profissional da Maresias Barbearia`;
    card.querySelector('h3').textContent = item.name;
  });
  document.querySelectorAll('.gallery-card').forEach((card, index) => {
    const item = gallery[index];
    if (!item) return;
    const image = card.querySelector('img');
    image.src = item.image;
    image.alt = item.alt;
  });
}

function setUpGallery() {
  const viewport = document.getElementById('space-photos');
  const section = viewport.closest('section');
  const originals = [...viewport.children];
  const previous = section.querySelector('.gallery-prev');
  const next = section.querySelector('.gallery-next');
  const pagination = section.querySelector('.gallery-pagination');
  const buttons = [...pagination.querySelectorAll('button')];
  const status = section.querySelector('.gallery-status');
  const count = originals.length;
  const previewCount = 2;

  function clonePreview(card) {
    const clone = card.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    return clone;
  }

  // Keep a side preview visible when a slide crosses either end of the loop.
  viewport.prepend(...originals.slice(-previewCount).map(clonePreview));
  viewport.append(...originals.slice(0, previewCount).map(clonePreview));
  const slides = [...viewport.children];
  const indexOf = position => (position - previewCount + count) % count;
  let activeIndex = -1;
  let announcedIndex = 0;
  let settleTimer;
  let viewportWidth = viewport.clientWidth;

  function leftFor(position) {
    const slide = slides[position];
    return slide.offsetLeft - (viewport.clientWidth - slide.offsetWidth) / 2;
  }

  function nearestPosition() {
    const gap = slides[1].offsetLeft - slides[0].offsetLeft;
    const position = Math.round((viewport.scrollLeft - leftFor(0)) / gap);
    return Math.max(0, Math.min(position, slides.length - 1));
  }

  function showActive(index) {
    if (index === activeIndex) return;
    activeIndex = index;
    slides.forEach((slide, position) => slide.classList.toggle('is-active', indexOf(position) === index));
    buttons.forEach((button, position) => {
      if (position === index) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }

  function scrollToSlide(position, behavior = 'auto') {
    viewport.scrollTo({ left: leftFor(position), behavior });
  }

  function keepSlideOnResize() {
    const width = viewport.clientWidth;
    if (width === viewportWidth) return false;
    viewportWidth = width;
    scrollToSlide(activeIndex + previewCount, 'instant');
    return true;
  }

  function settle() {
    clearTimeout(settleTimer);
    if (keepSlideOnResize()) return;
    const position = nearestPosition();
    if (Math.abs(viewport.scrollLeft - leftFor(position)) > 2) return;
    const index = indexOf(position);
    const originalPosition = index + previewCount;
    if (position !== originalPosition) scrollToSlide(originalPosition, 'instant');
    showActive(index);
    if (index === announcedIndex) return;
    announcedIndex = index;
    status.textContent = `Foto ${index + 1} de ${count}: ${originals[index].querySelector('img').alt}`;
  }

  function move(distance, position = nearestPosition()) {
    if (!distance) return;
    if (!slides[position + distance]) {
      position = indexOf(position) + previewCount;
      scrollToSlide(position, 'instant');
    }
    scrollToSlide(position + distance);
  }

  showActive(0);
  scrollToSlide(previewCount, 'instant');
  viewport.classList.add('is-enhanced');
  previous.hidden = false;
  next.hidden = false;
  pagination.hidden = false;

  const resizeObserver = new ResizeObserver(keepSlideOnResize);
  resizeObserver.observe(viewport);
  viewport.addEventListener('scroll', () => {
    if (keepSlideOnResize()) return;
    showActive(indexOf(nearestPosition()));
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settle, 150);
  }, { passive: true });
  viewport.addEventListener('scrollend', settle);

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      const position = nearestPosition();
      const forward = (index - indexOf(position) + count) % count;
      move(forward > count / 2 ? forward - count : forward, position);
    });
  });
  section.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1);
  });
}

function setUpMobileNavigation() {
  const header = document.querySelector('.site-header');
  const toggle = header.querySelector('.nav-toggle');
  const label = toggle.querySelector('.nav-toggle-label');
  const nav = document.getElementById('primary-nav');
  const mobile = window.matchMedia('(max-width: 700px)');
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    label.textContent = open ? 'Fechar' : 'Menu';
    header.classList.toggle('is-menu-open', open);
  }

  toggle.hidden = false;
  document.documentElement.classList.add('nav-ready');
  toggle.addEventListener('click', () => setOpen(!isOpen()));

  header.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !isOpen()) return;
    setOpen(false);
    toggle.focus();
  });

  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
  });

  document.addEventListener('click', event => {
    if (isOpen() && !header.contains(event.target)) setOpen(false);
  });

  nav.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || !isOpen() || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setOpen(false);
    document.getElementById(link.hash.slice(1))?.focus({ preventScroll: true });
  });

  mobile.addEventListener('change', event => {
    const focusWasInNav = nav.contains(document.activeElement);
    const toggleWasFocused = document.activeElement === toggle;
    setOpen(false);
    if (event.matches && focusWasInNav) toggle.focus();
    if (!event.matches && toggleWasFocused) nav.querySelector('a')?.focus();
  });
}

function observeNavigation() {
  if (!('IntersectionObserver' in window)) return;
  const sections = ['inicio', 'servicos', 'equipe', 'espaco', 'agendar', 'contato'];
  const visible = new Map();
  const nav = document.querySelectorAll('[data-nav]');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.set(entry.target.id, entry.intersectionRatio);
      else visible.delete(entry.target.id);
    }
    const current = [...visible.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    const active = current;
    nav.forEach(link => {
      if (link.dataset.nav === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-20% 0px -50% 0px', threshold: [0, 0.2, 0.5, 1] });
  sections.forEach(id => observer.observe(document.getElementById(id)));
}

function setUpScrollReveal() {
  if (!('IntersectionObserver' in window) || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

  const observer = new IntersectionObserver(entries => {
    const groupCounts = new Map();

    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      const group = target.parentElement;
      const position = groupCounts.get(group) ?? 0;
      groupCounts.set(group, position + 1);
      target.style.setProperty('--reveal-delay', `${Math.min(position, 3) * 65}ms`);
      target.classList.replace('reveal-pending', 'reveal-visible');
      observer.unobserve(target);
    }
  }, { rootMargin: '0px 0px -32px 0px' });

  const viewportHeight = document.documentElement.clientHeight;
  const targets = [...document.querySelectorAll('[data-reveal]')].filter(
    target => target.getBoundingClientRect().top >= viewportHeight
  );

  for (const target of targets) {
    observer.observe(target);
    target.classList.add('reveal-pending');
  }
}

hydrateContent();
setUpGallery();
setUpMobileNavigation();
applyLinks(buildLinks());
observeNavigation();
setUpScrollReveal();
document.querySelector('#year').textContent = new Date().getFullYear();
})();
