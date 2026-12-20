// JCEE Home preview, style2: all interactions, shared by the Arabic and English pages.
// A plain script (not a module) so the pages also work when opened with a double click.

const isRtl = document.dir === 'rtl';
const canHover = window.matchMedia('(hover: hover) and (min-width: 1081px)');

function initHeader() {
  const header = document.querySelector('.site-header');
  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
  window.addEventListener('scroll', update, { passive: true });
  update();
}

// Desktop: dropdown cards open on hover or click. Small screens: a side drawer with accordions.
function initMenu() {
  const nav = document.querySelector('.main-nav');
  const backdrop = document.querySelector('.drawer-backdrop');
  const items = [...document.querySelectorAll('.nav-item.has-dropdown')];
  let closeTimer;

  const setDropdown = (item, open) => {
    item.querySelector('.nav-link').setAttribute('aria-expanded', String(open));
    item.querySelector('.dropdown').classList.toggle('is-open', open);
  };
  const closeDropdowns = (except) => items.forEach((item) => item !== except && setDropdown(item, false));

  const setDrawer = (open) => {
    nav.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    document.body.classList.toggle('no-scroll', open);
    document.querySelector('.menu-toggle').setAttribute('aria-expanded', String(open));
  };

  items.forEach((item) => {
    const button = item.querySelector('.nav-link');
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      const open = canHover.matches && item.matches(':hover') ? true : button.getAttribute('aria-expanded') !== 'true';
      closeDropdowns(item);
      setDropdown(item, open);
    });
    item.addEventListener('mouseenter', () => {
      if (!canHover.matches) return;
      clearTimeout(closeTimer);
      closeDropdowns(item);
      setDropdown(item, true);
    });
    item.addEventListener('mouseleave', () => {
      if (!canHover.matches) return;
      closeTimer = setTimeout(() => setDropdown(item, false), 160);
    });
  });

  document.querySelector('.menu-toggle').addEventListener('click', () => setDrawer(true));
  document.querySelector('.drawer-close').addEventListener('click', () => setDrawer(false));
  backdrop.addEventListener('click', () => setDrawer(false));
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setDrawer(false)));

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.has-dropdown, .ed-ui')) closeDropdowns();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    closeDropdowns();
    setDrawer(false);
  });
}

// Hero photos drift a little with the mouse, which gives the collage depth
function initCollage() {
  const collage = document.querySelector('.collage');
  if (!canHover.matches) return;
  window.addEventListener('mousemove', (event) => {
    const x = (event.clientX / window.innerWidth - 0.5) * 2;
    const y = (event.clientY / window.innerHeight - 0.5) * 2;
    collage.style.setProperty('--mx', x.toFixed(3));
    collage.style.setProperty('--my', y.toFixed(3));
  });
}

// Our work: tabs with arrow key support
function initTabs() {
  const tabs = [...document.querySelectorAll('.tab')];
  const select = (tab) => {
    tabs.forEach((item) => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(item.getAttribute('aria-controls'));
      panel.hidden = !selected;
      if (selected) {
        panel.classList.remove('is-entering');
        void panel.offsetWidth; // restart the entrance animation
        panel.classList.add('is-entering');
      }
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (event) => {
      const forward = isRtl ? 'ArrowLeft' : 'ArrowRight';
      const back = isRtl ? 'ArrowRight' : 'ArrowLeft';
      if (event.key !== forward && event.key !== back) return;
      const next = tabs[(index + (event.key === forward ? 1 : -1) + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  });
}

// Milestones: the line fills and the dots light up while the timeline scrolls through the screen
function initTimeline() {
  const timeline = document.querySelector('.timeline');
  const milestones = [...timeline.querySelectorAll('.milestone')];
  const update = () => {
    const rect = timeline.getBoundingClientRect();
    const start = window.innerHeight * 0.85;
    const distance = rect.height + window.innerHeight * 0.4;
    const progress = Math.min(1, Math.max(0, (start - rect.top) / distance));
    timeline.style.setProperty('--line-progress', progress.toFixed(3));
    milestones.forEach((milestone, index) => {
      milestone.classList.toggle('is-reached', progress >= index / (milestones.length - 1) - 0.02);
    });
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

// News: filter chips that hide and show cards with a short fade
function initNewsFilter() {
  const filters = [...document.querySelectorAll('.filter')];
  const cards = [...document.querySelectorAll('.news-card')];

  filters.forEach((filter) =>
    filter.addEventListener('click', () => {
      filters.forEach((item) => item.setAttribute('aria-pressed', String(item === filter)));
      const category = filter.dataset.filter;
      cards.forEach((card) => {
        const show = category === 'all' || card.dataset.category === category;
        if (show) {
          card.hidden = false;
          requestAnimationFrame(() => card.classList.remove('is-hiding'));
        } else {
          card.classList.add('is-hiding');
          setTimeout(() => card.classList.contains('is-hiding') && (card.hidden = true), 350);
        }
      });
    }),
  );
}

function initLightbox() {
  const dialog = document.querySelector('.lightbox');
  const image = dialog.querySelector('img');
  const caption = dialog.querySelector('.lightbox-caption');
  const photos = [...document.querySelectorAll('.photo-btn')];
  let current = 0;

  const show = (index) => {
    current = (index + photos.length) % photos.length;
    const source = photos[current].querySelector('img');
    image.src = source.src;
    image.alt = source.alt;
    caption.textContent = source.alt;
  };

  photos.forEach((photo, index) =>
    photo.addEventListener('click', () => {
      show(index);
      dialog.showModal();
    }),
  );
  dialog.querySelector('[data-lightbox="close"]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-lightbox="prev"]').addEventListener('click', () => show(current - 1));
  dialog.querySelector('[data-lightbox="next"]').addEventListener('click', () => show(current + 1));
  dialog.addEventListener('keydown', (event) => {
    if (event.key === (isRtl ? 'ArrowLeft' : 'ArrowRight')) show(current + 1);
    if (event.key === (isRtl ? 'ArrowRight' : 'ArrowLeft')) show(current - 1);
  });
  dialog.addEventListener('click', (event) => event.target === dialog && dialog.close());
}

// The service list: a button that opens a card of choices. Mouse, touch and keyboard
// (arrows to move, Enter or Space to choose, Esc to close). Choices added or changed later are picked up at once.
function initSelects() {
  document.querySelectorAll('[data-select]').forEach((select, index) => {
    const button = select.querySelector('.select-button');
    const list = select.querySelector('.select-list');
    const input = select.querySelector('input[type="hidden"]');
    const editing = () => document.body.classList.contains('ed-on');
    const options = () => [...list.querySelectorAll('.select-option')].filter((option) => editing() || !option.hasAttribute('data-ed-hidden'));
    const chosen = () => list.querySelector('.select-option[aria-selected="true"]') || options()[0];
    let active = null;

    // The button shows the chosen service, with its icon
    const show = () => {
      const option = chosen();
      if (!option) return;
      const title = option.querySelector('strong').textContent;
      select.querySelector('[data-select-value]').textContent = title;
      const icon = option.querySelector('svg use')?.getAttribute('href');
      if (icon) select.querySelector('[data-select-icon] use').setAttribute('href', icon);
      input.value = title;
    };
    const setActive = (option) => {
      active = option;
      options().forEach((item) => item.classList.toggle('is-active', item === option));
      if (!option) return;
      if (!option.id) option.id = `select-${index}-${Math.random().toString(36).slice(2, 8)}`;
      list.setAttribute('aria-activedescendant', option.id);
      option.scrollIntoView({ block: 'nearest' });
    };
    const setOpen = (open) => {
      select.classList.toggle('is-open', open);
      button.setAttribute('aria-expanded', String(open));
      if (open) {
        setActive(chosen());
        list.focus({ preventScroll: true });
      }
    };
    const choose = (option) => {
      list.querySelectorAll('.select-option').forEach((item) => item.setAttribute('aria-selected', String(item === option)));
      show();
      setOpen(false);
      button.focus();
    };

    button.addEventListener('click', () => setOpen(!select.classList.contains('is-open')));
    button.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      setOpen(true);
    });
    list.addEventListener('click', (event) => {
      const option = event.target.closest('.select-option');
      if (option) choose(option);
    });
    list.addEventListener('mousemove', (event) => {
      const option = event.target.closest('.select-option');
      if (option && option !== active) setActive(option);
    });
    list.addEventListener('keydown', (event) => {
      const all = options();
      const at = all.indexOf(active);
      const moves = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 };
      if (event.key in moves) {
        event.preventDefault();
        setActive(all[Math.max(0, Math.min(all.length - 1, moves[event.key]))]);
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (active) choose(active);
      } else if (event.key === 'Escape' || event.key === 'Tab') {
        setOpen(false);
        if (event.key === 'Escape') button.focus();
      }
    });
    // Clicks outside close it (but not clicks in the edit mode's own boxes, so it stays open while it is edited)
    document.addEventListener('click', (event) => !select.contains(event.target) && !event.target.closest('.ed-ui') && setOpen(false));
    new MutationObserver(show).observe(list, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['href', 'aria-selected'] });
    show();
  });
}

// Service form: a preview only, it never sends anything
function initServiceForm() {
  const form = document.querySelector('.mini-form');
  const toast = document.querySelector('.toast');
  let timer;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    toast.classList.add('is-visible');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('is-visible'), 3500);
  });
}

function initReveal() {
  document.querySelectorAll('[data-reveal-group]').forEach((group) => {
    [...group.children].forEach((child, index) => {
      child.setAttribute('data-reveal', '');
      child.style.setProperty('--i', index);
    });
  });
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
  );
  document.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element));
}

// Smooth, eased scrolling for the mouse wheel on desktop (phones already scroll smoothly)
function initSmoothScroll() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const EASE = 0.1;
  const LINE_HEIGHT = 40;
  let target = window.scrollY;
  let current = window.scrollY;
  let running = false;

  const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;
  const step = () => {
    current += (target - current) * EASE;
    if (Math.abs(target - current) < 0.5) {
      current = target;
      running = false;
    }
    window.scrollTo({ top: current, behavior: 'instant' });
    if (running) requestAnimationFrame(step);
  };

  window.addEventListener(
    'wheel',
    (event) => {
      const sideways = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      const blocked = document.body.classList.contains('no-scroll') || document.querySelector('dialog[open]');
      if (event.ctrlKey || sideways || blocked) return;
      event.preventDefault();
      if (!running) current = target = window.scrollY;
      const delta = event.deltaMode === 1 ? event.deltaY * LINE_HEIGHT : event.deltaY;
      target = Math.max(0, Math.min(maxScroll(), target + delta));
      if (!running) {
        running = true;
        requestAnimationFrame(step);
      }
    },
    { passive: false },
  );
}

// Buttons marked data-magnetic lean a little toward the mouse
function initMagnetic() {
  if (!canHover.matches) return;
  const STRENGTH = 0.25;
  document.querySelectorAll('[data-magnetic]').forEach((button) => {
    button.addEventListener('mousemove', (event) => {
      const rect = button.getBoundingClientRect();
      button.style.setProperty('--tx', `${(event.clientX - rect.left - rect.width / 2) * STRENGTH}px`);
      button.style.setProperty('--ty', `${(event.clientY - rect.top - rect.height / 2) * STRENGTH}px`);
    });
    button.addEventListener('mouseleave', () => {
      button.style.setProperty('--tx', '0px');
      button.style.setProperty('--ty', '0px');
    });
  });
}

// Partners: a strip of logos. The arrows move it one logo at a time; on its own it slides every few seconds,
// to the end and back. It rests while the mouse is on it, while the page is being edited, and with reduced motion.
function initPartners() {
  const strip = document.querySelector('.partner-strip');
  if (!strip) return;
  const track = strip.querySelector('.partner-track');
  const prev = strip.querySelector('[data-strip="prev"]');
  const next = strip.querySelector('[data-strip="next"]');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let forward = true;
  let paused = false;

  // In right to left pages scrollLeft counts down from 0, so work with the distance from the start
  const position = () => Math.abs(track.scrollLeft);
  const room = () => track.scrollWidth - track.clientWidth;
  const step = () => {
    const card = track.querySelector('.partner:not([hidden])');
    return card ? card.getBoundingClientRect().width + 16 : 200;
  };
  const move = (direction) => track.scrollBy({ left: direction * step() * (isRtl ? -1 : 1), behavior: 'smooth' });
  const update = () => {
    const still = room() < 4;
    strip.classList.toggle('is-static', still);
    prev.disabled = still || position() < 4;
    next.disabled = still || position() > room() - 4;
  };

  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  // Drag with the mouse (fingers already swipe it)
  let drag = null;
  track.addEventListener('dragstart', (event) => event.preventDefault());
  track.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || document.body.classList.contains('ed-on')) return;
    drag = { x: event.clientX, left: track.scrollLeft };
    track.style.scrollSnapType = 'none';
  });
  window.addEventListener('pointermove', (event) => drag && (track.scrollLeft = drag.left - (event.clientX - drag.x)));
  window.addEventListener('pointerup', () => {
    if (!drag) return;
    drag = null;
    track.style.scrollSnapType = '';
  });
  track.addEventListener('scroll', update, { passive: true });
  strip.addEventListener('mouseenter', () => (paused = true));
  strip.addEventListener('mouseleave', () => (paused = false));
  strip.addEventListener('focusin', () => (paused = true));
  strip.addEventListener('focusout', () => (paused = false));
  // Logos added, hidden or resized (for example by the edit mode) are picked up at once
  new ResizeObserver(update).observe(track);
  new MutationObserver(update).observe(track, { childList: true, subtree: true, attributes: true });

  setInterval(() => {
    if (paused || calm.matches || document.hidden || document.body.classList.contains('ed-on') || room() < 4) return;
    if (forward && position() > room() - 4) forward = false;
    else if (!forward && position() < 4) forward = true;
    move(forward ? 1 : -1);
  }, 2800);
  update();
}

function initNotesSwitch() {
  const notesSwitch = document.querySelector('.notes-switch');
  notesSwitch.addEventListener('click', () => {
    const hidden = document.body.classList.toggle('notes-hidden');
    notesSwitch.textContent = hidden ? notesSwitch.dataset.show : notesSwitch.dataset.hide;
  });
}

initHeader();
initMenu();
initCollage();
initTabs();
initTimeline();
initNewsFilter();
initLightbox();
initSelects();
initServiceForm();
initReveal();
initSmoothScroll();
initMagnetic();
initPartners();
initNotesSwitch();

// Start the opening sequence once the fonts are ready, so nothing jumps
document.fonts.ready.then(() => document.body.classList.add('is-ready'));

// Links to a part of the page glide there with an eased scroll instead of jumping.
// It also runs with Windows reduced motion on, because it only answers a click. Wheel or touch stops it.
function initAnchorGlide() {
  let frame = null;
  const ease = (t) => 1 - Math.pow(1 - t, 4);
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey) return;
    const hash = link.getAttribute('href');
    const target = hash === '#' || hash === '#top' ? null : document.querySelector(hash);
    if (hash !== '#' && hash !== '#top' && !target) return;
    event.preventDefault();
    // Wait one frame so a menu that closes on this click can give the page its scroll back first
    requestAnimationFrame(() => {
      const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const startY = window.scrollY;
      const endY = target ? target.getBoundingClientRect().top + startY - offset : 0;
      const duration = Math.min(1300, 500 + Math.abs(endY - startY) * 0.2);
      const startTime = performance.now();
      cancelAnimationFrame(frame);
      const step = (now) => {
        const t = Math.min(1, (now - startTime) / duration);
        window.scrollTo({ top: startY + (endY - startY) * ease(t), behavior: 'instant' });
        frame = t < 1 ? requestAnimationFrame(step) : null;
      };
      frame = requestAnimationFrame(step);
    });
    try {
      history.pushState(null, '', hash);
    } catch {}
  });
  ['wheel', 'touchstart'].forEach((type) =>
    window.addEventListener(type, () => cancelAnimationFrame(frame), { passive: true }),
  );
}
initAnchorGlide();
