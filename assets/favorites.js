/* Favorites: header heart button, hearts on template cards, saved list (kept in this browser). */
(function () {
  var right = document.querySelector('.site-header .mw-right');
  if (!right || document.getElementById('favBtn')) return;
  var KEY = 'tw-favorites', meta = null;
  function read() { try { var a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  var favs = read(), likes = [];
  try { likes = JSON.parse(localStorage.getItem('tw-likes')) || []; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(favs)); localStorage.setItem('tw-likes', JSON.stringify(likes)); } catch (e) {} }
  var heart = '<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20S3 15 3 8.500A4.500 4.500 0 0 1 12 6a4.500 4.500 0 0 1 9 2.500C21 15 12 20 12 20z"/></svg>';

  var mark = '<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>';

  var css = document.createElement('style');
  css.textContent =
    '#favBtn{position:relative;flex:none;width:46px;height:46px;border-radius:50%;border:1px solid #cbd5e1;background:#fff;color:#0f172a;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0}' +
    '#favBtn svg{fill:none}#favBtn.has{color:#e11d48}#favBtn.has svg{fill:currentColor}' +
    '#favCount{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;border-radius:99px;background:#000;color:#fff;font:700 11px/20px Inter,sans-serif}' +
    '#favCount:empty{display:none}' +
    '#favBox{position:fixed;z-index:80;width:320px;max-width:calc(100vw - 24px);max-height:60vh;overflow:auto;background:#fff;color:#0f172a;border:1px solid #e2e8f0;border-radius:16px;box-shadow:0 16px 40px rgba(0,0,0,.18);padding:8px}' +
    '#favBox[hidden]{display:none}#favBox h3{margin:6px 8px 8px;font:800 15px Inter,sans-serif}#favBox p{margin:8px;font-size:13px;color:#475569}' +
    '#favBox a{display:flex;gap:10px;align-items:center;padding:8px;border-radius:10px;color:inherit;text-decoration:none;font:600 14px Inter,sans-serif}#favBox a:hover{background:#f1f5f9}' +
    '#favBox img{width:36px;height:64px;object-fit:cover;border-radius:6px}' +
    '.tcard .fav-acts{position:absolute;top:10px!important;right:10px!important;bottom:auto!important;left:auto!important;margin:0!important;padding:0!important;background:none!important;z-index:5;display:flex;gap:8px}' +
    '.fav-heart{width:36px;height:36px;border:0;border-radius:10px;background:rgba(0,0,0,.5);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:opacity .15s}' +
    '.fav-heart svg{fill:none}.fav-heart.on svg{fill:currentColor}.fav-heart[data-kind=save].on{background:#a5a0f5}.fav-heart[data-kind=like].on{color:#fb7185}' +
    '@media(hover:hover){.fav-heart:not(.on){opacity:0}.tcard:hover .fav-heart,.fav-heart:focus-visible{opacity:1}}';
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.id = 'favBtn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Favorites'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = heart + '<span id="favCount"></span>';
  right.insertBefore(btn, right.firstChild);
  var box = document.createElement('div');
  box.id = 'favBox'; box.hidden = true;
  document.body.appendChild(box);

  function paint() {
    btn.classList.toggle('has', favs.length > 0);
    btn.querySelector('#favCount').textContent = favs.length || '';
    document.querySelectorAll('.fav-heart').forEach(function (h) {
      var on = (h.dataset.kind === 'like' ? likes : favs).indexOf(h.dataset.fav) > -1;
      h.classList.toggle('on', on); h.setAttribute('aria-pressed', on);
    });
  }
  function list() {
    box.innerHTML = '<h3>My favorites</h3>';
    if (!favs.length) { box.insertAdjacentHTML('beforeend', '<p>No favorites yet. Tap the bookmark on a template on the home page to save it.</p>'); return; }
    favs.forEach(function (f) {
      var t = (meta && meta[f]) || {}, a = document.createElement('a');
      a.href = '/editor.html?t=' + encodeURIComponent(f);
      if (t.thumb) { var i = document.createElement('img'); i.src = '/' + t.thumb.replace(/^\//, ''); i.alt = ''; a.appendChild(i); }
      a.appendChild(document.createTextNode(t.name || f.replace('.json', '')));
      box.appendChild(a);
    });
  }
  function show(open) {
    box.hidden = !open; btn.setAttribute('aria-expanded', open);
    if (!open) return;
    var r = btn.getBoundingClientRect();
    box.style.top = (r.bottom + 10) + 'px';
    box.style.left = Math.max(12, Math.min(r.left, innerWidth - box.offsetWidth - 12)) + 'px';
    list();
    if (!meta) fetch('/templates/meta.json').then(function (r) { return r.json(); }).then(function (m) { meta = m; list(); }).catch(function () {});
  }

  /* Capture on window, registered before the preview popup, so a tap here does not open it. */
  window.addEventListener('click', function (e) {
    var h = e.target.closest('.fav-heart');
    if (h) {
      e.preventDefault(); e.stopImmediatePropagation();
      var f = h.dataset.fav, arr = h.dataset.kind === 'like' ? likes : favs, i = arr.indexOf(f);
      if (i > -1) arr.splice(i, 1); else arr.unshift(f);
      save(); paint(); if (!box.hidden) list();
    } else if (btn.contains(e.target)) show(box.hidden);
    else if (!box.contains(e.target)) show(false);
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') show(false);
    else if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('fav-heart')) e.stopPropagation();
  }, true);
  addEventListener('scroll', function () { if (!box.hidden) show(false); }, { passive: true });

  function addHearts() {
    var added = false;
    document.querySelectorAll('.tcard[data-tpl]').forEach(function (c) {
      if (c.querySelector('.fav-heart')) return;
      var w = document.createElement('span'); w.className = 'fav-acts';
      [['save', 'Save to favorites', mark], ['like', 'Like', heart]].forEach(function (k) {
        var h = document.createElement('button');
        h.type = 'button'; h.className = 'fav-heart'; h.dataset.kind = k[0]; h.dataset.fav = c.dataset.tpl;
        h.setAttribute('aria-label', k[1]); h.title = k[1]; h.innerHTML = k[2];
        w.appendChild(h);
      });
      (c.firstElementChild || c).appendChild(w); added = true;
    });
    if (added) paint();
  }
  var grid = document.getElementById('grid');
  if (grid) new MutationObserver(addHearts).observe(grid, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-tpl'] });
  addHearts(); paint();
})();
