const menu = document.getElementById('menu');
const nav = document.getElementById('nav');

menu?.addEventListener('click', () => {
  const open = nav?.classList.toggle('open') ?? false;
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
});

document.querySelectorAll('#nav a').forEach(link => link.addEventListener('click', () => {
  nav?.classList.remove('open');
  menu?.setAttribute('aria-expanded', 'false');
  if (menu) menu.textContent = 'Menu';
}));

// Current-page marker.
const current = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('#nav a').forEach(link => {
  const target = link.getAttribute('href')?.split('#')[0] || '';
  if ((current === 'essay.html' && target === 'essays.html') || target === current) {
    link.classList.add('active');
  }
});

// Reading/scroll progress.
const progress = document.createElement('div');
progress.className = 'scroll-progress';
progress.setAttribute('aria-hidden', 'true');
document.body.prepend(progress);
const updateProgress = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
};
addEventListener('scroll', updateProgress, { passive: true });
addEventListener('resize', updateProgress, { passive: true });
updateProgress();

// Soft reveal system; content remains visible if JS is unavailable.
const revealItems = document.querySelectorAll('main section, .essay-card, .article-body > *, .article-aside');
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('reveal-ready');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  revealItems.forEach((item, index) => {
    item.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 55}ms`);
    observer.observe(item);
  });
}

// Card spotlight follows the pointer without replacing ordinary hover behavior.
document.querySelectorAll('.essay-card, .card').forEach(card => {
  card.addEventListener('pointermove', event => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    card.style.setProperty('--my', `${event.clientY - rect.top}px`);
  });
});

const form = document.getElementById('demo-form');
form?.addEventListener('submit', event => {
  event.preventDefault();
  const note = document.getElementById('demo-note');
  if (note) {
    note.textContent = 'Prototype only: the message was not sent.';
    note.classList.add('success-note');
  }
});
