// DibeNi Premier Group LTD — property search.
// The search itself lives on the homepage (Kadima-style bar: Location,
// Property Type, Sale or Rent, Bedrooms). It sends visitors to the
// results page (check-availability.html), which reads the filters from
// the URL and lists matching property from the shared DibeNiStore.
// The Datoyili project page shows a plain availability list (no form).
(function () {
  if (!window.DibeNiStore) return;
  var WA = '233549363205';
  var store = window.DibeNiStore;

  function pillClass(s) { return s === 'Available' ? 'avail' : (s === 'Reserved' ? 'res' : 'sold'); }

  function waLink(p) {
    var msg;
    if (p.status === 'Available') {
      msg = 'Hello DibeNi, I am interested in ' + (p.category === 'land' ? 'Plot ' + p.id : p.id) + ' at ' + p.location + ', Tamale (' + store.catLabel(p.category) + ', ' + store.modeLabel(p.mode) + ', ' + store.fmt(p.price) + (p.mode === 'rent' ? ' per month' : '') + ').';
    } else if (p.status === 'Reserved') {
      msg = 'Hello DibeNi, I am interested in ' + (p.category === 'land' ? 'Plot ' + p.id : p.id) + ' at ' + p.location + ', Tamale, which shows as reserved. Please let me know if it becomes available.';
    } else {
      msg = 'Hello DibeNi, ' + (p.category === 'land' ? 'Plot ' + p.id : p.id) + ' at ' + p.location + ', Tamale shows as sold. Please tell me about similar available options.';
    }
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
  }

  function card(p) {
    var act = p.status === 'Available'
      ? '<a class="reserve" href="' + waLink(p) + '">' + (p.category === 'land' ? 'Reserve This Plot' : (p.mode === 'rent' ? 'Rent This Property' : 'Enquire Now')) + '</a>'
      : '<a class="enquire" href="' + waLink(p) + '">' + (p.status === 'Reserved' ? 'Enquire Anyway' : 'Ask About Similar') + '</a>';
    return '<article class="plot-card"><h3>' + (p.category === 'land' ? 'Plot ' + p.id : store.catLabel(p.category) + ' ' + p.id) + '</h3>' +
      '<div class="blk">' + store.catLabel(p.category) + ' · ' + store.modeLabel(p.mode) + (p.beds ? ' · ' + p.beds + ' Bed' : '') + '</div>' +
      '<div class="blk" style="letter-spacing:.14em">' + p.location + ' · Tamale</div>' +
      '<span class="pill ' + pillClass(p.status) + '">' + p.status + '</span>' +
      '<div class="pr">' + store.fmt(p.price) + (p.mode === 'rent' ? ' <span style="font-size:14px;font-family:\'Jost\',sans-serif;font-weight:400;color:var(--mut)">/ month</span>' : '') + '</div>' +
      '<div class="plan">' + (p.mode === 'rent' ? 'Rent direct from DibeNi' : (p.category === 'land' ? 'Outright, or 4 monthly instalments' : 'Sold direct by DibeNi')) + '</div>' +
      '<div class="act">' + act + '</div></article>';
  }

  function emptyState(grid) {
    grid.innerHTML = '<div class="av-empty"><h3>Nothing listed here yet</h3>' +
      '<p>DibeNi is selling serviced plots at Datoyili Fushagu right now. Houses, apartments, commercial property and rentals will appear here as new developments are added. Tell the team what you are looking for and they will come back to you.</p>' +
      '<a class="btn btn-gold" href="https://wa.me/' + WA + '?text=' + encodeURIComponent('Hello DibeNi, I am looking for a property. Please let me know what you have available or coming up.') + '">Tell Us What You Need</a></div>';
  }

  // Live availability counts (homepage bar)
  document.querySelectorAll('[data-av-count]').forEach(function (el) {
    var plots = store.get().plots;
    var avail = plots.filter(function (p) { return p.status === 'Available'; }).length;
    el.textContent = avail + ' of ' + plots.length + ' plots available';
  });

  // Homepage search bar -> results page with the filters in the URL
  document.querySelectorAll('form[data-av-jump]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = new URLSearchParams();
      [['data-avj-loc', 'loc'], ['data-avj-cat', 'cat'], ['data-avj-mode', 'mode'], ['data-avj-beds', 'beds']].forEach(function (pair) {
        var el = form.querySelector('[' + pair[0] + ']');
        if (el && el.value) q.set(pair[1], el.value);
      });
      var qs = q.toString();
      window.location.href = 'check-availability.html' + (qs ? '?' + qs : '');
    });
  });

  // Results page: filters come from the URL only (no form on this page)
  document.querySelectorAll('[data-av-results]').forEach(function (root) {
    var grid = root.querySelector('[data-av-grid]');
    var summary = root.querySelector('[data-av-summary]');
    var applied = root.querySelector('[data-av-applied]');
    if (!grid) return;
    var q = new URLSearchParams(window.location.search);
    var loc = q.get('loc') || '', cat = q.get('cat') || '', mode = q.get('mode') || '';
    var beds = q.get('beds') ? Number(q.get('beds')) : null;
    var plots = store.get().plots.filter(function (p) {
      if (loc && p.location !== loc) return false;
      if (cat && p.category !== cat) return false;
      if (mode && p.mode !== mode) return false;
      if (beds !== null && !(p.beds && p.beds >= beds)) return false;
      return true;
    });
    var avail = plots.filter(function (p) { return p.status === 'Available'; }).length;
    if (applied) {
      var parts = [];
      parts.push(loc || 'All of Tamale');
      parts.push(cat ? store.catLabel(cat) : 'Any type');
      parts.push(mode ? store.modeLabel(mode) : 'Sale or rent');
      parts.push(beds !== null ? (beds >= 5 ? '5+ bedrooms' : beds + '+ bedrooms') : 'Any bedrooms');
      applied.textContent = 'Showing results for: ' + parts.join(' · ');
    }
    if (summary) {
      summary.innerHTML = plots.length
        ? '<b>' + plots.length + ' result' + (plots.length === 1 ? '' : 's') + '</b>, ' + avail + ' available now.'
        : '<b>No results</b> match that search yet.';
    }
    if (!plots.length) { emptyState(grid); return; }
    grid.innerHTML = plots.map(card).join('');
  });

  // Plain availability list (Datoyili project page — no search form)
  document.querySelectorAll('[data-av-list]').forEach(function (root) {
    var grid = root.querySelector('[data-av-grid]');
    var summary = root.querySelector('[data-av-summary]');
    if (!grid) return;
    var plots = store.get().plots;
    var avail = plots.filter(function (p) { return p.status === 'Available'; }).length;
    if (summary) {
      summary.innerHTML = '<b>' + avail + ' of ' + plots.length + ' plots available</b> at Datoyili Fushagu, at ' + store.fmt(15000) + ' per plot.';
    }
    grid.innerHTML = plots.map(card).join('');
  });
})();
