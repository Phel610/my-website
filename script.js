// 1. Announce bar dismiss
const announceBar = document.getElementById('announceBar');
const announceClose = document.getElementById('announceClose');
if (announceClose && announceBar) {
  announceClose.addEventListener('click', () => {
    announceBar.style.height = announceBar.offsetHeight + 'px';
    announceBar.offsetHeight; // force reflow
    announceBar.style.transition = 'height 300ms ease, opacity 300ms ease, padding 300ms ease';
    announceBar.style.height = '0';
    announceBar.style.opacity = '0';
    announceBar.style.padding = '0';
    announceBar.style.overflow = 'hidden';
  });
}

// 2. Header scroll state
const header = document.querySelector('[data-header]');
function onScroll() {
  if (!header) return;
  header.dataset.scrolled = window.scrollY > 8 ? 'true' : 'false';
}
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// 3. Mobile nav
const navToggle = document.querySelector('[data-nav-toggle]');
const mobileNav = document.querySelector('[data-mobile-nav]');
function setMobileNav(open) {
  if (!navToggle || !mobileNav) return;
  mobileNav.dataset.open = open ? 'true' : 'false';
  navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
if (navToggle) {
  navToggle.addEventListener('click', () => {
    setMobileNav(mobileNav?.dataset?.open !== 'true');
  });
}
document.addEventListener('click', (e) => {
  if (!(e.target instanceof Element)) return;
  if (e.target.closest('a[href^="#"]') && mobileNav?.dataset?.open === 'true') {
    setMobileNav(false);
  }
});

// 4. Smooth scroll
document.addEventListener('click', (e) => {
  if (!(e.target instanceof Element)) return;
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;
  const href = link.getAttribute('href');
  if (!href || href === '#') return;
  const el = document.getElementById(href.slice(1));
  if (!el) return;
  e.preventDefault();
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  history.pushState(null, '', href);
});

// 5. Animated counters with IntersectionObserver
function animateCounter(el) {
  const target = parseFloat(el.dataset.count);
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  const isFloat = target % 1 !== 0;
  const duration = 2000;
  const startTime = performance.now();
  function update(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 4);
    const value = target * eased;
    el.textContent = prefix + (isFloat ? value.toFixed(1) : Math.floor(value).toLocaleString()) + suffix;
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = prefix + (isFloat ? target.toFixed(1) : target.toLocaleString()) + suffix;
  }
  requestAnimationFrame(update);
}

const counterEls = document.querySelectorAll('[data-count]');
if (counterEls.length) {
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counterEls.forEach(el => counterObserver.observe(el));
}

// 6. Pricing toggle
const toggleBtns = document.querySelectorAll('.toggle-btn');
const priceVals = document.querySelectorAll('.price-val[data-monthly]');

toggleBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    toggleBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    const period = btn.dataset.period;
    priceVals.forEach(el => {
      el.textContent = el.dataset[period] || el.dataset.monthly;
    });
  });
});

// 7. Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// 8. Theme toggle
const themeToggle = document.getElementById('themeToggle');
const htmlEl = document.documentElement;

// Restore saved preference
const savedTheme = localStorage.getItem('verdant-theme');
if (savedTheme) htmlEl.setAttribute('data-theme', savedTheme);

function applyTheme(theme) {
  htmlEl.classList.add('theme-transitioning');
  htmlEl.setAttribute('data-theme', theme);
  localStorage.setItem('verdant-theme', theme);
  if (themeToggle) {
    themeToggle.setAttribute('aria-label',
      theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
  setTimeout(() => htmlEl.classList.remove('theme-transitioning'), 300);
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const next = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });
}
