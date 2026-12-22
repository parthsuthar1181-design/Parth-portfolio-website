/* ========================================
   PARTH SUTHAR — PORTFOLIO SCRIPT
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
  const isTouchDevice = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  /* ---------- 1. SINGLE-rAF 60FPS CUSTOM CURSOR & BACKGROUND SPOTLIGHT ---------- */
  function initCursor() {
    if (isTouchDevice) return;

    const cursorDot = document.getElementById('cursor') || document.getElementById('cursor-dot');
    const cursorRing = document.getElementById('cursor-ring');
    if (!cursorDot || !cursorRing) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let isVisible = false;
    let rafId = null;

    const showCursor = () => {
      if (!isVisible) {
        isVisible = true;
        cursorDot.style.opacity = '1';
        cursorRing.style.opacity = '1';
      }
    };

    const hideCursor = () => {
      isVisible = false;
      cursorDot.style.opacity = '0';
      cursorRing.style.opacity = '0';
      document.body.classList.remove('cursor-hover', 'cursor-active');
    };

    document.addEventListener(
      'mousemove',
      (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        showCursor();
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', hideCursor);
    window.addEventListener('blur', hideCursor);

    const animateCursor = () => {
      try {
        if (isVisible) {
          ringX += (mouseX - ringX) * 0.16;
          ringY += (mouseY - ringY) * 0.16;

          cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
          cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;

          document.documentElement.style.setProperty('--mouse-x', `${ringX}px`);
          document.documentElement.style.setProperty('--mouse-y', `${ringY}px`);
        }
      } catch (err) {
        // Keep 60fps cursor loop alive even if an unrelated style write fails
      }
      rafId = requestAnimationFrame(animateCursor);
    };

    rafId = requestAnimationFrame(animateCursor);

    /* Subtle press shrink on click */
    document.addEventListener('mousedown', () => document.body.classList.add('cursor-active'));
    document.addEventListener('mouseup', () => document.body.classList.remove('cursor-active'));

    /* Delegated hover state so nested spans/SVGs/headings never break or stick */
    const hoverSelector =
      'a, button, .card, .skill-tag, .stag, .approach-card, .project-card, .service-card, .skill-card, .edu-card, .contact-card, .modal-option, .modal-close, .modal-copy-btn';

    document.addEventListener('mouseover', (e) => {
      const target = e.target;
      if (target && typeof target.closest === 'function' && target.closest(hoverSelector)) {
        document.body.classList.add('cursor-hover');
      }
    });

    document.addEventListener('mouseout', (e) => {
      const target = e.target;
      if (target && typeof target.closest === 'function' && target.closest(hoverSelector)) {
        const nextTarget = e.relatedTarget;
        if (!nextTarget || typeof nextTarget.closest !== 'function' || !nextTarget.closest(hoverSelector)) {
          document.body.classList.remove('cursor-hover');
        }
      }
    });

    window.addEventListener('beforeunload', () => {
      if (rafId) cancelAnimationFrame(rafId);
    });
  }

  initCursor();

  /* ---------- 2. PROFILE CARD 3D PARALLAX TILT (CAPPED AT 4deg, rAF THROTTLED) ---------- */
  if (!isTouchDevice) {
    const heroRight = document.querySelector('.hero-right');
    const heroImage = document.getElementById('heroImage');
    const heroAura = document.querySelector('.hero-aura');

    if (heroRight && heroImage) {
      let tiltRaf = null;
      let latestClientX = 0;
      let latestClientY = 0;

      heroRight.addEventListener(
        'mousemove',
        (e) => {
          latestClientX = e.clientX;
          latestClientY = e.clientY;

          if (tiltRaf) return;
          tiltRaf = requestAnimationFrame(() => {
            tiltRaf = null;
            try {
              const rect = heroImage.getBoundingClientRect();
              if (!rect.width || !rect.height) return;

              const relX = Math.max(-0.5, Math.min(0.5, (latestClientX - rect.left) / rect.width - 0.5));
              const relY = Math.max(-0.5, Math.min(0.5, (latestClientY - rect.top) / rect.height - 0.5));

              /* Cap max tilt angle to ±4deg to prevent edge jitter */
              const tiltX = (-relY * 8).toFixed(2);
              const tiltY = (relX * 8).toFixed(2);
              heroImage.style.setProperty('--tilt-x', `${tiltX}deg`);
              heroImage.style.setProperty('--tilt-y', `${tiltY}deg`);

              const ax = Math.max(0, Math.min(100, ((latestClientX - rect.left) / rect.width) * 100)).toFixed(1);
              const ay = Math.max(0, Math.min(100, ((latestClientY - rect.top) / rect.height) * 100)).toFixed(1);
              heroImage.style.setProperty('--aura-x', `${ax}%`);
              heroImage.style.setProperty('--aura-y', `${ay}%`);

              if (heroAura) {
                heroAura.style.setProperty('--aura-x', `${ax}%`);
                heroAura.style.setProperty('--aura-y', `${ay}%`);
              }
            } catch (err) {
              // Safe guard
            }
          });
        },
        { passive: true }
      );

      heroRight.addEventListener('mouseleave', () => {
        if (tiltRaf) {
          cancelAnimationFrame(tiltRaf);
          tiltRaf = null;
        }
        heroImage.style.setProperty('--tilt-x', '0deg');
        heroImage.style.setProperty('--tilt-y', '0deg');
        heroImage.style.setProperty('--aura-x', '50%');
        heroImage.style.setProperty('--aura-y', '50%');
        if (heroAura) {
          heroAura.style.setProperty('--aura-x', '50%');
          heroAura.style.setProperty('--aura-y', '50%');
        }
      });
    }
  }

  /* ---------- 3. SPOTLIGHT CARDS & MAGNETIC BUTTONS (clientX/clientY + rAF) ---------- */
  if (!isTouchDevice) {
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      let cardRaf = null;
      let cx = 0;
      let cy = 0;

      card.addEventListener(
        'mousemove',
        (e) => {
          cx = e.clientX;
          cy = e.clientY;
          if (cardRaf) return;
          cardRaf = requestAnimationFrame(() => {
            cardRaf = null;
            try {
              const rect = card.getBoundingClientRect();
              if (!rect.width || !rect.height) return;
              const x = (((cx - rect.left) / rect.width) * 100).toFixed(2);
              const y = (((cy - rect.top) / rect.height) * 100).toFixed(2);
              card.style.setProperty('--mx', `${x}%`);
              card.style.setProperty('--my', `${y}%`);
            } catch (err) {
              // Safe guard
            }
          });
        },
        { passive: true }
      );

      card.addEventListener('mouseleave', () => {
        if (cardRaf) {
          cancelAnimationFrame(cardRaf);
          cardRaf = null;
        }
        card.style.setProperty('--mx', '50%');
        card.style.setProperty('--my', '50%');
      });
    });

    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      let btnRaf = null;
      let bx = 0;
      let by = 0;

      btn.addEventListener(
        'mousemove',
        (e) => {
          bx = e.clientX;
          by = e.clientY;
          if (btnRaf) return;
          btnRaf = requestAnimationFrame(() => {
            btnRaf = null;
            try {
              const rect = btn.getBoundingClientRect();
              const relX = bx - rect.left - rect.width / 2;
              const relY = by - rect.top - rect.height / 2;
              btn.style.setProperty('--mag-x', `${(relX * 0.22).toFixed(2)}px`);
              btn.style.setProperty('--mag-y', `${(relY * 0.26).toFixed(2)}px`);
            } catch (err) {
              // Safe guard
            }
          });
        },
        { passive: true }
      );

      btn.addEventListener('mouseleave', () => {
        if (btnRaf) {
          cancelAnimationFrame(btnRaf);
          btnRaf = null;
        }
        btn.style.setProperty('--mag-x', '0px');
        btn.style.setProperty('--mag-y', '0px');
      });
    });
  }

  /* ---------- 4. NAVBAR SCROLL, ACTIVE LINK & PROGRESS BAR ---------- */
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const sections = document.querySelectorAll('section[id]');

  function updateScrollState() {
    const scrollY = window.scrollY;

    if (navbar) {
      navbar.classList.toggle('scrolled', scrollY > 40);
    }

    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
      scrollProgress.style.width = `${progress}%`;
    }

    let currentId = 'hero';
    sections.forEach((sec) => {
      if (scrollY >= sec.offsetTop - 150) {
        currentId = sec.id;
      }
    });

    [...navLinks, ...mobileNavLinks].forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${currentId}`;
      link.classList.toggle('active', isMatch);
    });
  }

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  /* ---------- 5. MOBILE HAMBURGER DRAWER ---------- */
  const navToggle = document.getElementById('navToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  function setMobileMenu(open) {
    if (!navToggle || !mobileDrawer) return;
    navToggle.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.classList.toggle('open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('open');
      setMobileMenu(!isOpen);
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });

    document.addEventListener('click', (e) => {
      if (
        mobileDrawer.classList.contains('open') &&
        !mobileDrawer.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        setMobileMenu(false);
      }
    });
  }

  /* ---------- 6. TYPED EFFECT (ZERO LAYOUT SHIFT) ---------- */
  const words = ['Python & AI Dev', 'Frontend Dev', 'PHP Developer', 'Problem Solver'];
  const typedEl = document.getElementById('typed');
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function runTyped() {
    if (!typedEl) return;
    const currentWord = words[wordIndex];

    if (isDeleting) {
      charIndex = Math.max(0, charIndex - 1);
      typedEl.textContent = currentWord.slice(0, charIndex);
    } else {
      charIndex = Math.min(currentWord.length, charIndex + 1);
      typedEl.textContent = currentWord.slice(0, charIndex);
    }

    let delay = isDeleting ? 50 : 90;

    if (!isDeleting && charIndex === currentWord.length) {
      delay = 1800;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      delay = 320;
    }

    setTimeout(runTyped, delay);
  }
  runTyped();

  /* ---------- 7. SCROLL REVEAL ---------- */
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const parent = entry.target.parentElement;
          const siblings = parent ? Array.from(parent.querySelectorAll(':scope > .reveal')) : [];
          const idx = Math.max(0, siblings.indexOf(entry.target));
          const delay = Math.min((idx % 4) * 75, 225);

          entry.target.style.transitionDelay = `${delay}ms`;
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('visible'));
  }

  /* ---------- 8. CONTACT MODAL (ACCESSIBILITY & SCROLL-SAFE FOCUS) ---------- */
  const modalBackdrop = document.getElementById('contactModal');
  const openModalBtn = document.getElementById('openModalBtn');
  const mobileModalBtn = document.getElementById('mobileModalBtn');
  const closeModalBtn = document.getElementById('closeModalBtn');
  let lastFocusedElement = null;

  function openModal() {
    if (!modalBackdrop) return;
    lastFocusedElement = document.activeElement;
    setMobileMenu(false);
    modalBackdrop.classList.add('open');
    document.body.style.overflow = 'hidden';

    if (closeModalBtn) {
      closeModalBtn.focus({ preventScroll: true });
    }
  }

  function closeModal() {
    if (!modalBackdrop || !modalBackdrop.classList.contains('open')) return;
    modalBackdrop.classList.remove('open');
    document.body.style.overflow = '';

    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus({ preventScroll: true });
    }
  }

  if (openModalBtn) openModalBtn.addEventListener('click', openModal);
  if (mobileModalBtn) mobileModalBtn.addEventListener('click', openModal);
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      setMobileMenu(false);
    }
  });

  /* ---------- 9. COPY-TO-CLIPBOARD EMAIL & TOAST ---------- */
  const copyToast = document.getElementById('copyToast');
  let toastTimeout = null;

  function showToast() {
    if (!copyToast) return;
    copyToast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      copyToast.classList.remove('show');
    }, 2400);
  }

  async function copyEmailToClipboard(email) {
    try {
      await navigator.clipboard.writeText(email);
      showToast();
    } catch {
      const tempInput = document.createElement('input');
      tempInput.value = email;
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand('copy');
      document.body.removeChild(tempInput);
      showToast();
    }
  }

  document.querySelectorAll('.copy-email-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const email = btn.getAttribute('data-email') || 'parthsuthar1181@gmail.com';
      copyEmailToClipboard(email);
    });
  });

  document.querySelectorAll('[data-copy-email]').forEach((link) => {
    link.addEventListener('click', () => {
      const email = link.getAttribute('data-copy-email') || 'parthsuthar1181@gmail.com';
      copyEmailToClipboard(email);
    });
  });
});