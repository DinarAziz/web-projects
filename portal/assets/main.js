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
})();
