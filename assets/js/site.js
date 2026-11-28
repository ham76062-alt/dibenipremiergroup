// DibeNi Premier Group LTD — site behaviour
(function () {
  var WA = '233549363205';

  // Header: transparent over the homepage hero, solid navy once scrolled.
  var header = document.querySelector('header[data-scroll]');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Mobile menu
  var burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', function () {
      document.body.classList.toggle('menu-open');
    });
  }

  // Developments filter
  var filterBtns = document.querySelectorAll('.filters button');
  var cards = document.querySelectorAll('.dev-card[data-cat]');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) { b.classList.remove('on'); });
      btn.classList.add('on');
      var f = btn.getAttribute('data-filter');
      cards.forEach(function (card) {
        var cats = (card.getAttribute('data-cat') || '').split(' ');
        card.classList.toggle('hide', f !== 'all' && cats.indexOf(f) === -1);
      });
    });
  });

  // Scroll reveal: elements pop in as they enter the screen, staggered
  // within their group. Skipped entirely for reduced-motion visitors.
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion) {
    var revealSelectors = [
      '.sec-head', '.split .img', '.split > div:last-child', '.block',
      '.value', '.svc', '.dev-card', '.mv .panel', '.proposed',
      '.photo-row img', '.gallery figure', '.cta-band > *',
      '.c-item', '.contact-grid form', '.facts-card', '.feats li', '.chk-card', '.plot-card', '.adm-card', '.stat-chip',
      '.strip .cell', '.confirm-note', '.filters'
    ];
    var targets = [];
    revealSelectors.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        if (targets.indexOf(el) === -1) targets.push(el);
      });
    });
    // Stagger: delay grows with the element's position among its siblings.
    targets.forEach(function (el) {
      var idx = 0, sib = el;
      while ((sib = sib.previousElementSibling)) {
        if (targets.indexOf(sib) !== -1 && sib.parentElement === el.parentElement) idx++;
      }
      el._rvDelay = Math.min(idx, 5) * 85;
      el.classList.add('rv');
    });
    var reveal = function (el) {
      el.style.transitionDelay = el._rvDelay + 'ms';
      el.classList.add('in');
      // Once the pop finishes, hand the element back to its natural CSS
      // (so card hovers etc. are not slowed by the reveal delay).
      setTimeout(function () {
        el.classList.remove('rv', 'in');
        el.style.transitionDelay = '';
      }, 680 + el._rvDelay + 60);
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });
      targets.forEach(function (el) { io.observe(el); });
    } else {
      targets.forEach(reveal);
    }
  }

  // Forms hand off to WhatsApp (no server): build the message and open wa.me.
  document.querySelectorAll('form[data-wa]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var lines = [];
      form.querySelectorAll('[data-label]').forEach(function (field) {
        var v = (field.value || '').trim();
        if (v) lines.push(field.getAttribute('data-label') + ': ' + v);
      });
      var subject = form.getAttribute('data-wa') || 'Website enquiry';
      var text = subject + '\n' + lines.join('\n');
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(text), '_blank');
    });
  });
})();
