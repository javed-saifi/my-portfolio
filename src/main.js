import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CONTACT_FORM_URL, CONTACT_EMAIL, FORMSUBMIT_ENDPOINT } from './config.js';
import { initHeroCharacter } from './heroCharacter.js';
import { initHeroBackground } from './heroBackground.js';

gsap.registerPlugin(ScrollTrigger);

/* ── GSAP animations ── */
function initAnimations() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion) {
    gsap.set('.reveal-up', { opacity: 1, y: 0 });
    return;
  }

  // Hero stagger
  gsap.to('.hero .reveal-up', {
    opacity: 1,
    y: 0,
    duration: 1,
    stagger: 0.15,
    ease: 'power3.out',
    delay: 0.3,
  });

  // Scroll-triggered reveals
  gsap.utils.toArray('.reveal-up').forEach((el) => {
    if (el.closest('.hero')) return;

    gsap.to(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none none',
      },
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: 'power3.out',
    });
  });

  // Project cards parallax on scroll
  gsap.utils.toArray('[data-project]').forEach((project) => {
    const media = project.querySelector('.project__image');
    if (!media) return;

    gsap.to(media, {
      scrollTrigger: {
        trigger: project,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
      },
      y: -30,
      ease: 'none',
    });
  });

  // Section titles line reveal
  gsap.utils.toArray('.section-title').forEach((title) => {
    gsap.from(title, {
      scrollTrigger: {
        trigger: title,
        start: 'top 85%',
      },
      clipPath: 'inset(0 100% 0 0)',
      duration: 1,
      ease: 'power4.out',
    });
  });

  // Service cards stagger
  gsap.from('.service-card', {
    scrollTrigger: {
      trigger: '.services__grid',
      start: 'top 80%',
    },
    opacity: 0,
    y: 50,
    duration: 0.7,
    stagger: 0.12,
    ease: 'power3.out',
  });
}

/* ── Header scroll state ── */
function initHeader() {
  const header = document.querySelector('.site-header');

  ScrollTrigger.create({
    start: 'top -80',
    onUpdate: (self) => {
      header.classList.toggle('scrolled', self.scroll() > 80);
    },
  });
}

/* ── Mobile nav ── */
function initNav() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');

  toggle?.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('open');
  });

  nav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', 'false');
      nav.classList.remove('open');
    });
  });
}

/* ── Smooth anchor scroll ── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      gsap.to(window, {
        duration: 1,
        scrollTo: { y: target, offsetY: 80 },
        ease: 'power3.inOut',
      });
    });
  });
}

/* ── Cursor bubble follower ── */
function initCursorBubbles() {
  const container = document.getElementById('cursor-bubbles');
  if (!container) return;

  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (isTouch || reducedMotion) {
    container.remove();
    return;
  }

  document.body.classList.add('has-cursor-bubbles');

  const trails = [...container.querySelectorAll('.cursor-bubble--trail')];
  const positions = [{ x: 0, y: 0 }, ...trails.map(() => ({ x: 0, y: 0 }))];

  gsap.set(trails, { xPercent: -50, yPercent: -50, opacity: 0 });

  const showCursor = () => {
    gsap.to(trails, { opacity: 1, duration: 0.25 });
  };

  const hideCursor = () => {
    gsap.to(trails, { opacity: 0, duration: 0.25 });
  };

  window.addEventListener('mousemove', (e) => {
    positions[0].x = e.clientX;
    positions[0].y = e.clientY;
    showCursor();
  });

  window.addEventListener('mouseleave', hideCursor);

  gsap.ticker.add(() => {
    for (let i = 1; i < positions.length; i++) {
      positions[i].x += (positions[i - 1].x - positions[i].x) * 0.22;
      positions[i].y += (positions[i - 1].y - positions[i].y) * 0.22;
      gsap.set(trails[i - 1], { x: positions[i].x, y: positions[i].y });
    }
  });

  const interactive = 'a, button, input, textarea, .btn, .link-accent, .project__media, .service-card';
  document.querySelectorAll(interactive).forEach((el) => {
    el.addEventListener('mouseenter', () => {
      gsap.to(trails, { scale: 1.35, opacity: 0.5, duration: 0.25 });
    });
    el.addEventListener('mouseleave', () => {
      gsap.to(trails, { scale: 1, opacity: 0.65, duration: 0.25 });
    });
  });

  window.addEventListener('mousedown', () => {
    trails.forEach((trail, index) => {
      gsap.fromTo(
        trail,
        { scale: 1, opacity: 0.65 },
        { scale: 2.6 - index * 0.4, opacity: 0, duration: 0.5, ease: 'power2.out' }
      );
      gsap.to(trail, { scale: 1, opacity: 0.65, duration: 0.35, delay: 0.4 });
    });
  });
}

/* ── Contact form ── */
async function sendViaGoogleScript(formData) {
  const response = await fetch(CONTACT_FORM_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(formData),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.error || 'Failed to send message.');
  }
}

async function sendViaFormSubmit(formData) {
  const response = await fetch(FORMSUBMIT_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      name: formData.name,
      email: formData.email,
      subject: formData.subject,
      message: formData.message,
      _subject: `Portfolio Contact: ${formData.subject}`,
      _template: 'table',
      _captcha: 'false',
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to send message. Please email ' + CONTACT_EMAIL + ' directly.');
  }

  const result = await response.json();
  if (result.success === false) {
    throw new Error('Failed to send message. Please email ' + CONTACT_EMAIL + ' directly.');
  }
}

function initForm() {
  const form = document.querySelector('.contact__form');
  const statusEl = document.getElementById('form-status');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = form.querySelector('button[type="submit"]');
    const original = btn.innerHTML;
    const formData = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      subject: form.subject.value.trim(),
      message: form.message.value.trim(),
    };

    const setStatus = (message, type = '') => {
      if (!statusEl) return;
      statusEl.textContent = message;
      statusEl.className = `form-status${type ? ` form-status--${type}` : ''}`;
    };

    btn.disabled = true;
    btn.innerHTML = 'SENDING...';
    setStatus('');

    try {
      if (CONTACT_FORM_URL) {
        await sendViaGoogleScript(formData);
      } else {
        await sendViaFormSubmit(formData);
      }

      setStatus('Message sent! I will get back to you soon.', 'success');
      btn.innerHTML = 'SENT ✓';
      gsap.fromTo(btn, { scale: 1 }, { scale: 1.05, duration: 0.2, yoyo: true, repeat: 1 });
      form.reset();

      setTimeout(() => {
        btn.innerHTML = original;
        btn.disabled = false;
        setStatus('');
      }, 4000);
    } catch (err) {
      setStatus(
        err.message || `Something went wrong. Please email ${CONTACT_EMAIL} directly.`,
        'error'
      );
      btn.innerHTML = original;
      btn.disabled = false;
    }
  });
}

/* ── Init ── */
document.addEventListener('DOMContentLoaded', () => {
  initCursorBubbles();
  initHeroBackground();
  initHeroCharacter();
  initAnimations();
  initHeader();
  initNav();
  initForm();

  // Load ScrollToPlugin dynamically for smooth anchor scroll
  import('gsap/ScrollToPlugin').then(({ ScrollToPlugin }) => {
    gsap.registerPlugin(ScrollToPlugin);
    initSmoothScroll();
  });
});
