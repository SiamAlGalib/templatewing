/* Favorites: header link, bookmark and heart on template cards (kept in this browser). */
(function () {
  var right = document.querySelector('.site-header .mw-right');
  if (!right || !document.getElementById('favBtn') || window.twFavReady) return;
  window.twFavReady = true;
  var KEY = 'tw-favorites';
  function read() { try { var a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  var favs = read(), likes = [];
  try { likes = JSON.parse(localStorage.getItem('tw-likes')) || []; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(favs)); localStorage.setItem('tw-likes', JSON.stringify(likes)); } catch (e) {} }
  var heart = '<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20S3 15 3 8.500A4.500 4.500 0 0 1 12 6a4.500 4.500 0 0 1 9 2.500C21 15 12 20 12 20z"/></svg>';

  var mark = '<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>';

  var css = document.createElement('style');
  css.textContent =
    '.tcard .fav-acts{position:absolute;top:10px!important;right:10px!important;bottom:auto!important;left:auto!important;margin:0!important;padding:0!important;background:none!important;z-index:5;display:flex;gap:8px}' +
    '.fav-heart{width:36px;height:36px;border:0;border-radius:10px;background:rgba(0,0,0,.5);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:opacity .15s}' +
    '.fav-heart svg{fill:none}.fav-heart.on svg{fill:currentColor}.fav-heart[data-kind=save].on{background:#a5a0f5}.fav-heart[data-kind=like].on{color:#fb7185}' +
    '@media(hover:hover){.fav-heart:not(.on){opacity:0}.tcard:hover .fav-heart,.fav-heart:focus-visible{opacity:1}}';
  document.head.appendChild(css);

  var btn = document.getElementById('favBtn'); // already in shared/site-header.html

  /* Everything liked or bookmarked, without repeats. */
  function all() { return favs.concat(likes.filter(function (f) { return favs.indexOf(f) < 0; })); }
  function paint() {
    btn.classList.toggle('has', all().length > 0);
    btn.querySelector('#favCount').textContent = all().length || '';
    document.querySelectorAll('.fav-heart').forEach(function (h) {
      var on = (h.dataset.kind === 'like' ? likes : favs).indexOf(h.dataset.fav) > -1;
      h.classList.toggle('on', on); h.setAttribute('aria-pressed', on);
    });
  }
  /* Capture on window, registered before the preview popup, so a tap here does not open it. */
  window.addEventListener('click', function (e) {
    var h = e.target.closest('.fav-heart');
    if (h) {
      e.preventDefault(); e.stopImmediatePropagation();
      var f = h.dataset.fav, arr = h.dataset.kind === 'like' ? likes : favs, i = arr.indexOf(f);
      if (i > -1) arr.splice(i, 1); else arr.unshift(f);
      save(); paint();
    }
  }, true);
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('fav-heart')) e.stopPropagation();
  }, true);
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
