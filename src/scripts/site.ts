(function () {
  const OFFSET = 90;
  const html = document.documentElement;
  const lang = html.getAttribute('lang') || 'en';
  const isRTL = html.getAttribute('dir') === 'rtl';

  const legacyHomeHashTargets: Record<string, string> = {
    'executive-roles': 'expertise',
    services: 'expertise',
    training: 'expertise',
    ventures: 'ventures',
    about: 'about',
    stanford: 'proof-insights',
    books: 'proof-insights',
    success: 'proof-insights',
    'video-testimonials': 'proof-insights',
    'professional-portfolio': 'about',
  };

  function normalizePath(pathname: string) {
    if (pathname === '/ar') return '/ar/';
    return pathname;
  }

  function maybeRedirectLegacyHomeHash() {
    const pathname = normalizePath(window.location.pathname);
    const isEnHome = pathname === '/';
    const isArHome = pathname === '/ar/';
    if (!isEnHome && !isArHome) return;

    const hashId = window.location.hash.replace(/^#/, '');
    if (!hashId || hashId === 'home' || hashId === 'contact') return;

    const page = legacyHomeHashTargets[hashId];
    if (!page) return;

    const prefix = isArHome ? '/ar' : '';
    window.location.replace(`${prefix}/${page}/#${hashId}`);
  }

  maybeRedirectLegacyHomeHash();

  function maybeRedirectStaleProofPortfolioHash() {
    const pathname = normalizePath(window.location.pathname);
    const hashId = window.location.hash.replace(/^#/, '');
    if (hashId !== 'professional-portfolio') return;
    if (pathname !== '/proof-insights/' && pathname !== '/ar/proof-insights/') return;
    const prefix = pathname.startsWith('/ar') ? '/ar' : '';
    window.location.replace(`${prefix}/about/#professional-portfolio`);
  }

  maybeRedirectStaleProofPortfolioHash();

  function scrollToHash(hash: string): boolean {
    if (!hash || hash.length <= 1) return false;
    const target = document.querySelector(hash);
    if (!target) return false;
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.pageYOffset - OFFSET,
      behavior: 'smooth'
    });
    return true;
  }

  function closeAllDropdowns() {
    document.querySelectorAll('.nav-dropdown.open').forEach((el) => {
      el.classList.remove('open');
      const trigger = el.querySelector('button[data-dropdown]');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
    });
  }

  function closeAllAccordions() {
    document.querySelectorAll('.mobile-accordion.open').forEach((el) => {
      el.classList.remove('open');
      const header = el.querySelector('button[data-accordion]');
      if (header) header.setAttribute('aria-expanded', 'false');
    });
  }

  document.addEventListener('click', function (e) {
    const target = e.target as Element | null;
    const anchor = target?.closest ? target.closest('a[href^="#"]') : null;
    if (anchor) {
      if (scrollToHash(anchor.getAttribute('href') || '')) {
        e.preventDefault();
        closeMenu();
        closeAllDropdowns();
        closeAllAccordions();
      }
    }
  });

  // Close dropdowns on outside click
  document.addEventListener('click', function (e) {
    const target = e.target as Element | null;
    if (!target) return;
    if (target.closest('.nav-dropdown')) return;
    closeAllDropdowns();
  });

  // Desktop dropdown triggers
  document.querySelectorAll('button[data-dropdown]').forEach((btn) => {
    btn.addEventListener('click', function () {
      const dropdown = btn.closest('.nav-dropdown');
      if (!dropdown) return;
      const isOpen = dropdown.classList.contains('open');
      closeAllDropdowns();
      if (!isOpen) {
        dropdown.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        const dropdown = btn.closest('.nav-dropdown');
        if (dropdown) {
          dropdown.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
        }
        btn.focus();
      }
    });
  });

  // Mobile accordion triggers
  document.querySelectorAll('button[data-accordion]').forEach((btn) => {
    btn.addEventListener('click', function () {
      const accordion = btn.closest('.mobile-accordion');
      if (!accordion) return;
      const isOpen = accordion.classList.contains('open');
      closeAllAccordions();
      if (!isOpen) {
        accordion.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      } else {
        btn.setAttribute('aria-expanded', 'false');
      }
    });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        const accordion = btn.closest('.mobile-accordion');
        if (accordion) {
          accordion.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
        }
        btn.focus();
      }
    });
  });

  // Modal focus trap (applied on open)
  function trapFocus(modal: HTMLElement) {
    if (!modal) return;
    const focusable = modal.querySelectorAll(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) return;
    const first = focusable[0] as HTMLElement;
    const last = focusable[focusable.length - 1] as HTMLElement;
    function handleTab(e: KeyboardEvent) {
      if (e.key !== 'Tab') return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    modal.addEventListener('keydown', handleTab);
    return () => modal.removeEventListener('keydown', handleTab);
  }

  // Reveal on scroll
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  document
    .querySelectorAll('.reveal,.reveal-left,.reveal-right,.reveal-scale')
    .forEach((el) => revealObserver.observe(el));

  // Counters
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        counterObserver.unobserve(entry.target);
        const el = entry.target as HTMLElement;
        const target = parseInt(el.dataset.target || '0', 10);
        let current = 0;
        const step = Math.max(1, Math.ceil(target / 60));
        const timer = setInterval(() => {
          current += step;
          if (current >= target) {
            current = target;
            clearInterval(timer);
          }
          el.textContent = current.toLocaleString(lang === 'ar' ? 'ar-AR' : undefined);
        }, 25);
      });
    },
    { threshold: 0.5 }
  );

  document.querySelectorAll('.counter-num').forEach((el) => {
    if ((el as HTMLElement).dataset.trainingCounter || (el as HTMLElement).dataset.trainingPrefix) return;
    counterObserver.observe(el);
  });

  // Header state + scroll progress + back to top
  const header = document.getElementById('site-header');
  const progressBar = document.querySelector('.scroll-progress') as HTMLElement | null;
  const backToTop = document.getElementById('back-to-top');

  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 20);

    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.transform =
        'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
    }

    if (backToTop) {
      const visible = window.scrollY > 700;
      backToTop.classList.toggle('opacity-100', visible);
      backToTop.classList.toggle('translate-y-0', visible);
      backToTop.classList.toggle('opacity-0', !visible);
      backToTop.classList.toggle('translate-y-4', !visible);
      backToTop.classList.toggle('pointer-events-none', !visible);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (window.location.hash) {
    window.requestAnimationFrame(() => {
      scrollToHash(window.location.hash);
    });
  }

  // Scroll spy
  const sectionIds = [
    'home',
    'executive-roles',
    'ventures',
    'services',
    'training',
    'about',
    'books',
    'success',
    'video-testimonials',
    'professional-portfolio',
    'contact',
    'stanford',
  ];
  const navLinks = Array.prototype.slice.call(document.querySelectorAll('#site-header nav a'));
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter((section): section is HTMLElement => section !== null);

  const scrollSpyObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) return;

      navLinks.forEach((link) => {
        if (link.getAttribute('aria-current') === 'page') return;
        const href = link.getAttribute('href') || '';
        if (!href.includes('#')) {
          link.setAttribute('data-active', 'false');
          return;
        }
        const targetId = href.split('#')[1] || '';
        link.setAttribute('data-active', targetId === visible.target.id ? 'true' : 'false');
      });
    },
    { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.25, 0.5, 1] }
  );

  sections.forEach((section) => scrollSpyObserver.observe(section));

  // Mobile menu
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  let menuOpen = false;

  function applyMenuState() {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.toggle('max-h-0', !menuOpen);
    mobileMenu.classList.toggle('opacity-0', !menuOpen);
    mobileMenu.classList.toggle('mobile-menu-open', menuOpen);
    menuToggle.setAttribute('aria-expanded', String(menuOpen));

    const bars = menuToggle.querySelectorAll('span');
    if (bars.length === 3) {
      bars[0].classList.toggle('translate-y-2', menuOpen);
      bars[0].classList.toggle('rotate-45', menuOpen);
      bars[1].classList.toggle('opacity-0', menuOpen);
      bars[2].classList.toggle('-translate-y-2', menuOpen);
      bars[2].classList.toggle('-rotate-45', menuOpen);
    }
  }

  function closeMenu() {
    menuOpen = false;
    applyMenuState();
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      menuOpen = !menuOpen;
      applyMenuState();
    });
  }

  // Close mobile menu / dropdowns / accordions with Escape (regardless of focus)
  document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;

    if (menuOpen) {
      closeMenu();
      closeAllDropdowns();
      closeAllAccordions();
      menuToggle?.focus();
      return;
    }

    const activeElement = document.activeElement;

    // If focus is inside an open dropdown panel, restore focus to its trigger.
    const openDropdown = activeElement?.closest?.('.nav-dropdown.open');
    if (openDropdown) {
      closeAllDropdowns();
      const trigger = openDropdown.querySelector('button[data-dropdown]') as HTMLElement | null;
      trigger?.focus();
      return;
    }

    // Same for an open mobile accordion panel.
    const openAccordion = activeElement?.closest?.('.mobile-accordion.open');
    if (openAccordion) {
      closeAllAccordions();
      const trigger = openAccordion.querySelector('button[data-accordion]') as HTMLElement | null;
      trigger?.focus();
      return;
    }

    closeAllDropdowns();
    closeAllAccordions();
  });

  // Close mobile menu when clicking outside it
  document.addEventListener('click', (e: MouseEvent) => {
    if (!menuOpen) return;
    const target = e.target as Element | null;
    if (menuToggle && target && menuToggle.contains(target)) return;
    if (mobileMenu && target && mobileMenu.contains(target)) return;
    closeMenu();
  });

  // Reset state when crossing xl breakpoint
  function handleResize() {
    const isDesktop = window.innerWidth >= 1280;
    if (isDesktop && menuOpen) {
      closeMenu();
    }
    if (isDesktop) {
      closeAllDropdowns();
      closeAllAccordions();
    }
  }
  window.addEventListener('resize', handleResize);

  // Flip cards
  document.querySelectorAll('.flip-card').forEach((el) => {
    const card = el as HTMLElement;
    function flip() {
      const isFlipped = card.getAttribute('data-flipped') === 'true';
      document.querySelectorAll('.flip-card').forEach((c) => {
        c.setAttribute('data-flipped', 'false');
      });
      card.setAttribute('data-flipped', isFlipped ? 'false' : 'true');
    }

    card.addEventListener('click', flip);
    card.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        flip();
      }
    });
  });
})();
