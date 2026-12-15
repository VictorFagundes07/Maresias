(() => {
const { business, services, team, gallery } = window.Maresias;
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
    card.querySelector('figcaption').textContent = item.name;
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

function setUpMap() {
  const link = document.querySelector('#load-map');
  link.addEventListener('click', event => {
    event.preventDefault();
    const mapUrl = new URL('https://www.google.com/maps');
    mapUrl.searchParams.set('q', business.address);
    mapUrl.searchParams.set('output', 'embed');
    const iframe = document.createElement('iframe');
    iframe.src = mapUrl.toString();
    iframe.title = 'Mapa da Maresias Barbearia em Fernandópolis';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups');
    const panel = document.querySelector('#map-panel');
    const route = panel.querySelector('[data-link="route"]');
    panel.replaceChildren(iframe);
    if (route) {
      route.classList.add('map-route');
      panel.append(route);
    }
  }, { once: true });
}

hydrateContent();
setUpMobileNavigation();
applyLinks(buildLinks());
observeNavigation();
setUpMap();
document.querySelector('#year').textContent = new Date().getFullYear();
})();
