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

// Scrollspy: highlight the menu link for the section in the middle of the screen
(function scrollspy() {
  const sections = document.querySelectorAll('main section[id]');
  const links = document.querySelectorAll('.nav-links a[href^="#"]');
  if (sections.length === 0 || links.length === 0) return;

  const update = () => {
    let current = sections[0];
    sections.forEach(s => { if (s.getBoundingClientRect().top <= window.innerHeight * 0.45) current = s; });
    // The last section can be too short to reach the middle: at the end of the page, it is the one.
    const atEnd = window.scrollY > 0
      && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atEnd) current = sections[sections.length - 1];
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${current.id}`));
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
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
        link_type: clean((link.querySelector('strong') || link).textContent),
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
