// Loads markdown files referenced via data-md="path/to/file.md" into their element,
// rendering them with marked.js so the .md files are the single source of truth for text.
//
// Two loading strategies are used:
//  1. fetch() the .md file directly — works when the site is served over http(s)
//     (e.g. start-site.bat, or GitHub Pages) and always reflects the latest edits.
//  2. Fallback to window.MD_CONTENT, a pre-generated bundle (content/content-bundle.js,
//     built by build-content.ps1) loaded via a plain <script> tag — this works even
//     when the page is opened directly via file://, where browsers block fetch()/XHR
//     of local files for security reasons.
(function () {
  function render(el, text) {
    el.innerHTML = window.marked ? window.marked.parse(text) : text;
    collapse(el);
  }

  // data-collapse="N": show only the first N list items, with a Show more / Show less toggle.
  function collapse(el) {
    var n = parseInt(el.getAttribute('data-collapse'), 10);
    var items = el.querySelectorAll(':scope > ul > li');
    if (!n || items.length <= n) return;
    var hidden = Array.prototype.slice.call(items, n);
    function setHidden(h) { hidden.forEach(function (li) { li.hidden = h; }); }
    setHidden(true);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toggle-more';
    btn.setAttribute('aria-expanded', 'false');
    btn.textContent = 'Show more...';
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      setHidden(!open);
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Show less' : 'Show more...';
    });
    el.appendChild(btn);
  }

  function renderFromBundle(el, src) {
    if (window.MD_CONTENT && Object.prototype.hasOwnProperty.call(window.MD_CONTENT, src)) {
      render(el, window.MD_CONTENT[src]);
      return true;
    }
    return false;
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-md]').forEach(function (el) {
      var src = el.getAttribute('data-md');
      fetch(src)
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.text();
        })
        .then(function (text) {
          render(el, text);
        })
        .catch(function () {
          if (!renderFromBundle(el, src)) {
            el.innerHTML =
              '<p class="md-error">Could not load "' + src + '". Run ' +
              '<code>.\\build-content.ps1</code> once to generate the offline content ' +
              'bundle, or preview via <code>start-site.bat</code> instead.</p>';
          }
        });
    });

    var yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  });
})();
