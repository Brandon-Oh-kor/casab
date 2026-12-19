/* Studio. 까사비 (CASA B) — interactions */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── header state ─────────────────────────────────────────────────────── */
  var header = document.getElementById('header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 60);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── mobile menu ──────────────────────────────────────────────────────── */
  var toggle = document.getElementById('menuToggle');
  var menu = document.getElementById('mobileMenu');
  if (toggle && menu) {
    var setMenu = function (open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
      document.body.style.overflow = open ? 'hidden' : '';
      document.body.classList.toggle('menu-open', open);
      if (open) {
        menu.hidden = false;
        requestAnimationFrame(function () { menu.classList.add('is-open'); });
      } else {
        menu.classList.remove('is-open');
        window.setTimeout(function () { menu.hidden = true; }, reduceMotion ? 0 : 380);
      }
    };
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 768 && toggle.getAttribute('aria-expanded') === 'true') setMenu(false);
    });
  }

  /* ── hero slider ──────────────────────────────────────────────────────── */
  var slides = Array.prototype.slice.call(document.querySelectorAll('.hero-slide'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.hero-dot'));
  var indexEl = document.getElementById('slideIndex');
  var current = 0;
  var timer = null;

  function showSlide(i) {
    if (!slides.length) return;
    current = (i + slides.length) % slides.length;
    slides.forEach(function (slide, n) {
      slide.classList.toggle('is-active', n === current);
      slide.setAttribute('aria-hidden', n === current ? 'false' : 'true');
    });
    dots.forEach(function (dot, n) {
      dot.classList.toggle('is-active', n === current);
      if (n === current) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    if (indexEl) indexEl.textContent = String(current + 1).padStart(2, '0');
  }

  function startTimer() {
    if (reduceMotion || slides.length < 2) return;
    stopTimer();
    timer = window.setInterval(function () { showSlide(current + 1); }, 7000);
  }
  function stopTimer() {
    if (timer) { window.clearInterval(timer); timer = null; }
  }

  if (slides.length) {
    showSlide(0);
    startTimer();
    dots.forEach(function (dot, n) {
      dot.addEventListener('click', function () {
        showSlide(n);
        startTimer();
      });
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopTimer(); else startTimer();
    });
  }

  /* ── reveal on scroll ─────────────────────────────────────────────────── */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ── project lightbox ────────────────────────────────────────────────── */
  var lightbox = document.getElementById('lightbox');
  var lbImage = document.getElementById('lbImage');
  var lbCaption = document.getElementById('lbCaption');
  var lbCount = document.getElementById('lbCount');
  var lbClose = document.getElementById('lbClose');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');
  var gallery = [];
  var lbIndex = 0;
  var lastTrigger = null;

  function renderLightbox() {
    var item = gallery[lbIndex];
    if (!item) return;
    lbImage.src = item.full;
    lbImage.alt = item.alt;
    lbCaption.textContent = item.caption || item.alt;
    lbCount.textContent = String(lbIndex + 1).padStart(2, '0') + ' / ' + String(gallery.length).padStart(2, '0');
  }

  function openGallery(items, index, trigger) {
    if (!items || !items.length) return;
    gallery = items;
    lbIndex = Math.min(Math.max(index || 0, 0), gallery.length - 1);
    lastTrigger = trigger || null;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    renderLightbox();
    requestAnimationFrame(function () { lightbox.classList.add('is-open'); });
    lbClose.focus();
  }

  function openLightbox(project, index, trigger) {
    var buttons = Array.prototype.slice.call(
      project.querySelectorAll('.pm[data-full]')
    );
    openGallery(buttons.map(function (btn) {
      var img = btn.querySelector('img');
      return { full: btn.getAttribute('data-full'), alt: img ? img.alt : '' };
    }), index, trigger);
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    window.setTimeout(function () {
      lightbox.hidden = true;
      lbImage.src = '';
      document.body.style.overflow = '';
      if (lastTrigger) lastTrigger.focus();
    }, reduceMotion ? 0 : 320);
  }

  function stepLightbox(dir) {
    if (!gallery.length) return;
    lbIndex = (lbIndex + dir + gallery.length) % gallery.length;
    renderLightbox();
  }

  document.querySelectorAll('.project-item').forEach(function (project) {
    project.querySelectorAll('.pm[data-full]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openLightbox(project, parseInt(btn.getAttribute('data-index'), 10) || 0, btn);
      });
    });
  });

  /* ── site archive / 3D renders: card galleries ───────────────────────── */
  var galleryCards = Array.prototype.slice.call(document.querySelectorAll('.project-card, .render-card'));
  galleryCards.forEach(function (card) {
    var hit = card.querySelector('.card-hit');
    if (!hit) return;
    var photos = [];
    try {
      photos = (JSON.parse(hit.getAttribute('data-photos') || '[]') || []).map(function (p) {
        return { full: p.src, alt: p.alt || '', caption: p.caption || '' };
      });
    } catch (err) { photos = []; }
    hit.addEventListener('click', function () {
      openGallery(photos, 0, hit);
    });
  });

  /* ── site archive: year filter ───────────────────────────────────────── */
  var cards = Array.prototype.slice.call(document.querySelectorAll('.project-card'));
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var statusEl = document.getElementById('archiveStatus');
  if (filterBtns.length && cards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-filter');
        var shown = 0;
        filterBtns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        cards.forEach(function (card) {
          var ok = key === 'all' || card.getAttribute('data-year') === key;
          card.classList.toggle('is-hidden', !ok);
          if (ok) shown += 1;
        });
        if (statusEl) {
          statusEl.textContent = (key === 'all' ? '전체 ' : key + '년 ') + shown + '개 현장';
        }
      });
    });
  }

  if (lightbox) {
    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', function () { stepLightbox(-1); });
    lbNext.addEventListener('click', function () { stepLightbox(1); });
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
      else if (e.key === 'ArrowRight') stepLightbox(1);
    });
    // basic focus containment
    lightbox.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var focusables = [lbClose, lbPrev, lbNext];
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* contact form (3-step quote) lives in estimate.js */

  /* ── year ─────────────────────────────────────────────────────────────── */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
