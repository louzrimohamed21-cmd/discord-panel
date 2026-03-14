(function () {
  function createParticles() {
    const particles = document.getElementById('particles');
    if (!particles) return;

    particles.innerHTML = '';

    const count = window.innerWidth < 900 ? 28 : 50;

    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'particle';

      const size = Math.random() * 4 + 2;
      const left = Math.random() * 100;
      const delay = Math.random() * 12;
      const duration = Math.random() * 14 + 12;
      const opacity = Math.random() * 0.35 + 0.08;

      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.left = `${left}%`;
      el.style.bottom = `${-10 - Math.random() * 20}px`;
      el.style.animationDelay = `${delay}s`;
      el.style.animationDuration = `${duration}s`;
      el.style.opacity = opacity;

      particles.appendChild(el);
    }
  }

  function setupReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    items.forEach(el => obs.observe(el));
  }

  function setupProfileMenu() {
    const menu = document.querySelector('[data-profile-menu]');
    const toggle = document.querySelector('[data-profile-toggle]');
    const dropdown = document.querySelector('[data-profile-dropdown]');
    if (!menu || !toggle || !dropdown) return;

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
      if (!menu.contains(e.target)) {
        menu.classList.remove('open');
      }
    });
  }

  function setupRipple() {
    const clickable = document.querySelectorAll('button, .feature-card, .dashboard-nav-item, .nav-item, .chip, .support-btn');
    clickable.forEach(el => {
      el.style.position = el.style.position || 'relative';
      el.style.overflow = 'hidden';

      el.addEventListener('click', function (e) {
        const rect = this.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        const size = Math.max(rect.width, rect.height);

        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;

        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 650);
      });
    });
  }

  function setupMouseParallax() {
    const bg = document.querySelector('.bg-image-layer');
    const glow1 = document.querySelector('.glow-1');
    const glow2 = document.querySelector('.glow-2');
    const logo = document.querySelector('.hero-main-logo');

    document.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5);
      const y = (e.clientY / window.innerHeight - 0.5);

      if (bg) {
        bg.style.transform = `scale(1.08) translate(${x * 18}px, ${y * 18}px)`;
      }

      if (glow1) {
        glow1.style.transform = `translate(${x * -40}px, ${y * -30}px)`;
      }

      if (glow2) {
        glow2.style.transform = `translate(${x * 35}px, ${y * 28}px)`;
      }

      if (logo) {
        logo.style.transform = `translate(${x * 10}px, ${y * 10}px)`;
      }
    });
  }

  function setupTiltCards() {
    const cards = document.querySelectorAll('.feature-card, .panel-card');
    cards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;

        const rx = (0.5 - py) * 4;
        const ry = (px - 0.5) * 6;

        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  function run() {
    createParticles();
    setupReveal();
    setupProfileMenu();
    setupRipple();
    setupMouseParallax();
    setupTiltCards();
  }

  window.addEventListener('resize', createParticles);
  document.addEventListener('DOMContentLoaded', run);
})();