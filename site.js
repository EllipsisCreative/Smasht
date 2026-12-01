// smasht. redesign preview by Ellipsis Creative
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wipe = document.querySelector('.wipe');

  // Wave transition: sweep away on load
  function sweepOut() {
    wipe.classList.remove('is-cover', 'is-in');
    wipe.classList.add('is-out');
  }
  // The cover is added here, so the page still shows if scripts don't run
  if (!reduce) wipe.classList.add('is-cover');
  // Don't wait for the big photos: once the fonts are ready, hold the name a moment, then lift
  if (!reduce) {
    var lifted = false;
    var lift = function () { if (!lifted) { lifted = true; sweepOut(); } };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(lift, 1000); });
    setTimeout(lift, 1600);
  }
  // Coming back with the browser's Back button: clear the cover
  window.addEventListener('pageshow', function (e) { if (e.persisted) sweepOut(); });
  // Never leave the cover up if images are slow
  setTimeout(function () { if (wipe.classList.contains('is-cover')) sweepOut(); }, 2400);

  // Pop-up menu card
  var top = document.querySelector('.top');
  var menuBtn = document.querySelector('.pill--menu');
  var label = menuBtn.querySelector('.pill__label');
  function setMenu(open) {
    top.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open);
    label.textContent = open ? 'Close' : 'Menu';
  }
  menuBtn.addEventListener('click', function () { setMenu(!top.classList.contains('menu-open')); });
  document.querySelector('.nav-dim').addEventListener('click', function () { setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // Links: glide smoothly within the page; the wave only plays when changing page
  document.querySelectorAll('[data-wipe]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = link.getAttribute('href');
      setMenu(false);
      if (href.charAt(0) === '#') return;
      if (reduce) return;
      e.preventDefault();
      wipe.classList.remove('is-out');
      void wipe.offsetWidth;
      wipe.classList.add('is-in');
      setTimeout(function () { location.href = href; }, 520);
    });
  });

  // Gentle scroll-in: things rise into place as they come on screen
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-shown'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('main .big, .burger, .ph, .founder__photo, .founder__text, .hours, .visit__where, .dish, .home-band, .menu-group__note')
      .forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }

  // Burgers drift slightly with the mouse (computers only)
  if (!reduce && window.matchMedia('(pointer: fine)').matches) {
    var drifters = document.querySelectorAll('[data-drift]');
    var mx = 0, my = 0, ticking = false;
    // Update at most once per screen refresh, so moving the mouse stays smooth
    window.addEventListener('mousemove', function (e) {
      mx = e.clientX / window.innerWidth - .5;
      my = e.clientY / window.innerHeight - .5;
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        drifters.forEach(function (el) {
          el.style.transform = 'translate3d(' + mx * 24 + 'px,' + my * 18 + 'px,0) rotate(' + mx * 4 + 'deg)';
        });
        ticking = false;
      });
    }, { passive: true });
  }

  document.querySelector('[data-year]').textContent = new Date().getFullYear();
})();
