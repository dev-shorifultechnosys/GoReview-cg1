const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const header = $('[data-header]');
const readingBar = $('[data-reading-bar]');
const progressCircle = $('[data-progress-circle]');
const backTop = $('[data-back-top]');
const menuToggle = $('[data-menu-toggle]');
const mainNav = $('[data-main-nav]');
const yearEl = $('[data-year]');

if (yearEl) yearEl.textContent = new Date().getFullYear();

function updateScrollUI() {
  const doc = document.documentElement;
  const scrollable = doc.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? Math.min(100, Math.round((window.scrollY / scrollable) * 100)) : 0;

  if (readingBar) readingBar.style.width = `${progress}%`;
  if (progressCircle) {
    progressCircle.style.setProperty('--progress', progress);
    const label = $('span', progressCircle);
    if (label) label.textContent = `${progress}%`;
  }
  if (header) header.classList.toggle('scrolled', window.scrollY > 10);
  if (backTop) backTop.classList.toggle('show', window.scrollY > 600);
}

window.addEventListener('scroll', updateScrollUI, { passive: true });
window.addEventListener('resize', updateScrollUI);
updateScrollUI();

if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  $$('a', mainNav).forEach((link) => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

$$('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const id = link.getAttribute('href');
    if (!id || id === '#') return;
    const target = $(id);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

if (backTop) {
  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

const disclosureToggle = $('[data-disclosure-toggle]');
const disclosureContent = $('[data-disclosure-content]');
if (disclosureToggle && disclosureContent) {
  disclosureToggle.addEventListener('click', () => {
    const collapsed = disclosureContent.classList.toggle('collapsed');
    disclosureToggle.setAttribute('aria-expanded', String(!collapsed));
    const symbol = disclosureToggle.querySelector('span:last-child');
    if (symbol) symbol.textContent = collapsed ? '+' : '−';
  });
}

$$('.faq-item button').forEach((button) => {
  button.addEventListener('click', () => {
    const item = button.closest('.faq-item');
    if (!item) return;
    const isOpen = item.classList.toggle('open');
    button.setAttribute('aria-expanded', String(isOpen));
  });
});

const revealEls = $$('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach((el) => observer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

const tocLinks = $$('[data-toc] a');
const tocTargets = tocLinks.map((link) => $(link.getAttribute('href'))).filter(Boolean);
if (tocLinks.length && 'IntersectionObserver' in window) {
  const tocObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      tocLinks.forEach((link) => link.classList.remove('active'));
      const active = tocLinks.find((link) => link.getAttribute('href') === `#${entry.target.id}`);
      if (active) active.classList.add('active');
    });
  }, { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 });
  tocTargets.forEach((target) => tocObserver.observe(target));
}
