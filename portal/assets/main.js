(function () {
  var root = document.documentElement;

  // Theme: follows the system until the visitor picks one, then remembers it.
  var toggle = document.querySelector('.theme-toggle');
  function current() {
    return root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }
  toggle.addEventListener('click', function () {
    var next = current() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  // Live status: loading each site's favicon proves nginx and the tunnel answer.
  // A Cloudflare error page is HTML, so the image fails and the badge says so.
  document.querySelectorAll('.status[data-probe]').forEach(function (el) {
    var img = new Image();
    var done = false;
    function set(state, label) {
      if (done) return;
      done = true;
      el.dataset.state = state;
      el.textContent = label;
    }
    var timer = setTimeout(function () { set('down', 'Offline'); }, 8000);
    img.onload = function () { clearTimeout(timer); set('up', 'Online'); };
    img.onerror = function () { clearTimeout(timer); set('down', 'Offline'); };
    img.src = el.dataset.probe + '?t=' + Date.now();
  });

  // Copy email.
  var copy = document.querySelector('.copy');
  copy.addEventListener('click', function () {
    var label = copy.querySelector('span');
    function done(text) {
      copy.dataset.done = '';
      label.textContent = text;
      setTimeout(function () { delete copy.dataset.done; label.textContent = 'Copy'; }, 2200);
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(copy.dataset.copy).then(function () { done('Copied'); }, function () { label.textContent = 'Copy failed'; });
    } else {
      label.textContent = 'Copy failed';
    }
  });

  // Certificate viewer: each card is a plain link to the full image, so it still works without JS.
  var viewer = document.querySelector('.viewer');
  var cards = Array.prototype.slice.call(document.querySelectorAll('a.cert'));
  var vImg = viewer.querySelector('.viewer-img');
  var vTitle = viewer.querySelector('.viewer-title');
  var vMeta = viewer.querySelector('.viewer-meta');
  var vVerify = viewer.querySelector('.viewer-verify');
  var index = 0;
  function show(i) {
    index = (i + cards.length) % cards.length;
    var c = cards[index];
    vImg.src = c.getAttribute('href');
    vImg.alt = c.querySelector('img').alt;
    vTitle.textContent = c.dataset.title;
    vMeta.textContent = c.dataset.meta;
    vVerify.hidden = !c.dataset.verify;
    if (c.dataset.verify) vVerify.href = c.dataset.verify;
  }
  if (viewer.showModal) {
    cards.forEach(function (c, i) {
      c.addEventListener('click', function (e) {
        e.preventDefault();
        show(i);
        viewer.showModal();
      });
    });
    viewer.addEventListener('click', function (e) {
      var step = e.target.closest('[data-step]');
      if (step) return show(index + Number(step.dataset.step));
      if (e.target.closest('[data-close]') || e.target === viewer) viewer.close();
    });
    viewer.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') show(index + 1);
      if (e.key === 'ArrowLeft') show(index - 1);
    });
    viewer.addEventListener('close', function () { cards[index].focus(); });
  }

  // The 3D hero loads after the page is idle so it never delays the first paint.
  var saveData = navigator.connection && navigator.connection.saveData;
  if (!saveData && document.querySelector('.hero-canvas')) {
    var load = function () { import('./hero-scene.js').catch(function () {}); };
    if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 2000 });
    else setTimeout(load, 600);
  }
})();
