(() => {
  'use strict';

  const init = () => {
    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const header = $('#site-header');
    const menuToggle = $('#menu-toggle');
    const navigation = $('#site-nav');
    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());

    // A disclosure menu keeps the same navigation usable on small screens.
    const setMenuOpen = (open, returnFocus = false) => {
      if (!menuToggle || !navigation) return;
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      const menuIcon = $('span[aria-hidden="true"]', menuToggle);
      if (menuIcon) menuIcon.textContent = open ? '−' : '+';
      navigation.classList.toggle('is-open', open);
      if (returnFocus) menuToggle.focus();
    };
    menuToggle?.addEventListener('click', () => {
      setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
    });
    navigation?.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenuOpen(false);
    });
    document.addEventListener('click', (event) => {
      if (!menuToggle || !navigation || menuToggle.getAttribute('aria-expanded') !== 'true') return;
      if (!navigation.contains(event.target) && !menuToggle.contains(event.target)) setMenuOpen(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle?.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false, true);
      }
    });

    const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 20);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });

    const navLinks = $$('#site-nav a[href^="#"]').filter((link) => link.hash.length > 1);
    const sections = navLinks.map((link) => document.getElementById(link.hash.slice(1))).filter(Boolean);
    const updateActiveSection = () => {
      const threshold = window.innerHeight * 0.38;
      let current = null;
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= threshold) current = section.id;
      }
      navLinks.forEach((link) => {
        const active = link.hash === `#${current}`;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    };
    if ('IntersectionObserver' in window) {
      const sectionObserver = new IntersectionObserver(updateActiveSection, {
        rootMargin: '-12% 0px -50% 0px',
        threshold: [0, 0.15, 0.5, 1],
      });
      sections.forEach((section) => sectionObserver.observe(section));
    }
    updateActiveSection();

    // Reveal behavior is progressive enhancement: all content starts visible.
    const revealElements = $$('[data-reveal], .reveal');
    if ('IntersectionObserver' in window && !reducedMotion.matches) {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          if (typeof entry.target.animate === 'function' && !reducedMotion.matches) {
            entry.target.animate(
              [{ opacity: 0.25, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }],
              { duration: 520, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'none' },
            );
          }
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.08 });
      revealElements.forEach((element) => revealObserver.observe(element));
    } else {
      revealElements.forEach((element) => element.classList.add('is-visible'));
    }

    // The hero switches between original CAD and a photographed physical build.
    const heroViews = {
      assembly: {
        src: 'assets/capper-assembly.png',
        alt: 'Jeffrey Reagan’s capping machine CAD assembly, showing the conveyor, starwheel, overhead carriage, and cap feeder.',
        label: 'THE MACHINE · CAD ASSEMBLY',
        caption: 'Bottle handling, a flying capping head, and cap feeding brought together in one machine design.',
      },
      mechanism: {
        src: 'assets/capper-mechanism.png',
        alt: 'CAD detail of the telescoping capping head, springs, guide rods, and bottle clamp.',
        label: 'THE MECHANISM · CAD DETAIL',
        caption: 'A closer look at the custom capping head and bottle clamp, designed in Fusion 360.',
      },
      build: {
        src: 'assets/capper-built.jpeg',
        alt: 'The assembled black capping-head prototype on a workshop bench, with its helical mechanism extended.',
        label: 'THE BUILD · PHYSICAL PROTOTYPE',
        caption: 'From CAD to the workbench: the assembled mechanical capping-head prototype.',
      },
    };
    let currentHeroView = 'assembly';
    const heroButtons = $$('[data-hero-view]');
    heroButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const view = heroViews[button.dataset.heroView];
        if (!view) return;
        currentHeroView = button.dataset.heroView;
        $('#hero-open')?.classList.toggle('is-photo', currentHeroView === 'build');
        const heroImage = $('#hero-image');
        if (heroImage) {
          heroImage.src = view.src;
          heroImage.alt = view.alt;
          heroImage.dataset.view = currentHeroView;
        }
        if ($('#hero-caption')) $('#hero-caption').textContent = view.caption;
        if ($('#hero-label')) $('#hero-label').textContent = view.label;
        heroButtons.forEach((item) => {
          const selected = item === button;
          item.setAttribute('aria-pressed', String(selected));
          item.classList.toggle('is-active', selected);
        });
      });
    });

    // Native dialogs supply focus trapping and Escape handling; restore the trigger on close.
    const imageDialog = $('#image-dialog');
    const projectDialog = $('#project-dialog');
    $('#lightbox-caption')?.setAttribute('aria-live', 'polite');
    const dialogTriggers = new WeakMap();
    const openDialog = (dialog, trigger) => {
      if (!dialog || typeof dialog.showModal !== 'function') return false;
      if (dialog.open) return true;
      dialogTriggers.set(dialog, trigger || document.activeElement);
      dialog.showModal();
      document.documentElement.classList.add('dialog-open');
      return true;
    };
    [imageDialog, projectDialog].filter(Boolean).forEach((dialog) => {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const outside = event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom;
        if (outside) dialog.close();
      });
      dialog.addEventListener('close', () => {
        if (!$('dialog[open]')) document.documentElement.classList.remove('dialog-open');
        const trigger = dialogTriggers.get(dialog);
        if (trigger?.isConnected && !trigger.hidden) trigger.focus({ preventScroll: true });
      });
    });
    document.addEventListener('click', (event) => {
      const closeButton = event.target.closest('[data-close-dialog]');
      if (closeButton) closeButton.closest('dialog')?.close();
    });

    let gallery = [];
    let galleryIndex = 0;
    const renderLightbox = () => {
      const item = gallery[galleryIndex];
      if (!item) return;
      const img = $('#lightbox-image');
      if (img) { img.src = item.src; img.alt = item.alt || item.caption; }
      if ($('#lightbox-caption')) $('#lightbox-caption').textContent = item.caption;
      if ($('#lightbox-count')) $('#lightbox-count').textContent = `${galleryIndex + 1} / ${gallery.length}`;
      ['#lightbox-prev', '#lightbox-next'].forEach((selector) => {
        const button = $(selector);
        if (button) button.hidden = gallery.length < 2;
      });
    };
    const openLightbox = (items, index, trigger) => {
      gallery = items;
      galleryIndex = Math.max(0, Math.min(index, items.length - 1));
      renderLightbox();
      if (!openDialog(imageDialog, trigger) && items[galleryIndex]?.src) {
        window.location.href = items[galleryIndex].src;
      }
    };
    const changeImage = (direction) => {
      if (!gallery.length) return;
      galleryIndex = (galleryIndex + direction + gallery.length) % gallery.length;
      renderLightbox();
    };
    $('#lightbox-prev')?.addEventListener('click', () => changeImage(-1));
    $('#lightbox-next')?.addEventListener('click', () => changeImage(1));
    imageDialog?.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        changeImage(event.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    $('#hero-open')?.addEventListener('click', (event) => {
      const keys = Object.keys(heroViews);
      openLightbox(keys.map((key) => heroViews[key]), keys.indexOf(currentHeroView), event.currentTarget);
    });
    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-lightbox]');
      if (!trigger) return;
      event.preventDefault();
      const group = trigger.dataset.gallery;
      const members = group ? $$('[data-lightbox]').filter((item) => item.dataset.gallery === group) : [trigger];
      const items = members.map((item) => ({
        src: item.dataset.image || $('img', item)?.getAttribute('src'),
        caption: item.dataset.caption || $('img', item)?.alt || '',
        alt: $('img', item)?.alt || item.dataset.caption || '',
      })).filter((item) => item.src);
      if (items.length) openLightbox(items, members.indexOf(trigger), trigger);
    });

    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-project]');
      if (!trigger) return;
      const template = document.getElementById(`project-${trigger.dataset.project}`);
      const content = $('#project-dialog-content');
      if (!(template instanceof HTMLTemplateElement) || !content) return;
      event.preventDefault();
      content.replaceChildren(template.content.cloneNode(true));
      const heading = $('h2', content);
      if (heading) {
        heading.id = 'project-dialog-heading';
        projectDialog?.setAttribute('aria-labelledby', heading.id);
      }
      if (openDialog(projectDialog, trigger)) projectDialog.scrollTop = 0;
    });

    const filterButtons = $$('[data-filter]');
    const projectCards = $$('#project-grid .project-card[data-category]');
    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const category = button.dataset.filter;
        let count = 0;
        projectCards.forEach((card) => {
          const visible = category === 'all' || card.dataset.category === category;
          card.hidden = !visible;
          if (visible) count += 1;
        });
        filterButtons.forEach((item) => {
          const selected = item === button;
          item.setAttribute('aria-pressed', String(selected));
          item.classList.toggle('is-active', selected);
        });
        const status = $('#filter-status');
        if (status) status.textContent = `${count} ${count === 1 ? 'project' : 'projects'} shown`;
      });
    });


  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
