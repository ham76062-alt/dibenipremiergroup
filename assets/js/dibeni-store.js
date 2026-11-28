// DibeNi Premier Group LTD — shared demonstration data store.
// Used by the property search and the Admin Dashboard demo so they always
// agree. Listings carry the same fields as the Kadima-style search:
// location, property type, sale or rent, bedrooms, price and status.
// Seeded from DibeNi's real Datoyili Fushagu offer: nine serviced plots
// (Land / Plot, for sale) at Datoyili Fushagu, Tamale, GH₵15,000 each,
// 4-month payment plan. The plots sit in a surveyed Blocks D & E layout.
// Statuses are DEMONSTRATION data until the company confirms them live.
// Changes save in this browser only.
window.DibeNiStore = (function () {
  var KEY = 'dibeni-store-v3';

  function plot(id, status) {
    return { id: id, price: 15000, status: status, category: 'land', mode: 'sale', location: 'Datoyili Fushagu', beds: null };
  }

  function seed() {
    return {
      plots: [
        plot('D1', 'Available'), plot('D2', 'Available'),
        plot('D3', 'Reserved'), plot('D4', 'Available'),
        plot('D5', 'Available'), plot('E1', 'Available'),
        plot('E2', 'Sold'), plot('E3', 'Available'),
        plot('E4', 'Available')
      ],
      project: { name: 'Datoyili Fushagu Serviced Plots', status: 'Now Selling' }
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.plots) return parsed;
      }
    } catch (e) {}
    return seed();
  }

  var data = load();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }
  save();

  return {
    get: function () { return data; },
    save: save,
    reset: function () { data = seed(); save(); return data; },
    fmt: function (n) { return 'GH₵' + Number(n).toLocaleString('en-GH'); },
    catLabel: function (c) {
      return { land: 'Land / Plot', house: 'House', apartment: 'Apartment', commercial: 'Commercial' }[c] || c;
    },
    modeLabel: function (m) { return m === 'rent' ? 'For Rent' : 'For Sale'; },
    locations: ['Datoyili Fushagu', 'Gumo', 'Wovugu', 'Sagnarigu', 'Lamashegu', 'Nyankpala Road']
  };
})();
