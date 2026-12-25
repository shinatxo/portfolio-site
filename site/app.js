// Update footer year automatically
(function setYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
})();

// Reveal-on-scroll for cards and section heads
(function revealOnScroll() {
  const targets = document.querySelectorAll('.section-head, .card, .hero h1, .lede, .hero-actions');
  if (!('IntersectionObserver' in window) || targets.length === 0) {
    targets.forEach(t => t.classList.add('is-visible'));
    return;
  }
  targets.forEach(t => t.classList.add('reveal'));
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  targets.forEach(t => io.observe(t));
})();

// Scrollspy: highlight the nav link for the currently-visible section
(function scrollspy() {
  const sections = document.querySelectorAll('main section[id]');
  const links = document.querySelectorAll('.nav-links a[href^="#"]');
  if (!('IntersectionObserver' in window) || sections.length === 0 || links.length === 0) return;

  const linkFor = (id) => Array.from(links).find(a => a.getAttribute('href') === `#${id}`);

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const link = linkFor(entry.target.id);
      if (!link) return;
      if (entry.isIntersecting) {
        links.forEach(a => a.classList.remove('active'));
        link.classList.add('active');
      }
    });
  }, { rootMargin: '-45% 0px -54% 0px' }); // the section crossing the middle of the screen, however tall it is

  sections.forEach(s => io.observe(s));
})();

// GA4: track project link + contact clicks
(function trackClicks() {
  if (typeof gtag !== 'function') return;
  const clean = (s) => (s || '').replace(/\s*→\s*$/, '').trim();

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;
    const href = link.getAttribute('href') || '';

    // Any link inside a project card
    const card = link.closest('.card');
    if (card) {
      const project = card.querySelector('h3') ? card.querySelector('h3').textContent.trim() : 'Unknown';
      gtag('event', 'project_link_click', {
        project_name: project,
        link_type: clean(link.textContent),
        link_url: href
      });
      return;
    }

    // Contact / social links
    let method = null;
    if (href.startsWith('mailto:')) method = 'email';
    else if (href.includes('linkedin.com')) method = 'linkedin';
    else if (/github\.com\/shinatxo\/?$/.test(href)) method = 'github'; // the profile, not a file in a repo
    if (method) {
      gtag('event', 'contact_click', { method: method, link_url: href });
    }
  });
})();
