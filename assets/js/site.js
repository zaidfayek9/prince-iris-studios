/* ==========================================================================
   Prince Iris Studios — site script
   1) comics + chapters  2) artwork slots  3) reader  4) screens
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------------------
     1. COMICS — the only block you normally edit.
        A comic or a volume with status 'soon' is drawn closed and does not
        open. A chapter with `pages` (a number, or a list of file names) opens
        in the reader; a chapter with status 'soon' does not.
        folder: the folder under assets/art/ that holds that chapter's pages.
     --------------------------------------------------------------------- */
  var COMICS = [
    {
      id: 'captain-art',
      title: 'Captain Art',
      status: 'live',
      note: 'A young noble joins the crew of Captain John Art, and finds himself as noble, surgeon and sailor on the open sea.',
      volumes: [
        {
          n: 1, title: 'Before the mast', status: 'live', cover: 'volume-1-cover',
          chapters: [
            { n: 1, title: 'A Noble and a Scoundrel', folder: 'volume-1', pages: ['page-01','page-03','page-04','page-05','page-06','page-07','page-08','page-09','page-10','page-11','page-12','page-13','page-14','page-15','page-16','page-17','page-18','page-20'] },
            { n: 2, title: 'A memory by a dim lantern', status: 'soon' },
            { n: 3, title: 'Sebastian, A man of medicine', status: 'soon' },
            { n: 4, title: 'Battening down the hatches', status: 'soon' },
            { n: 5, title: 'Mutiny aboard the Mermaid', status: 'soon' },
            { n: 6, title: 'Nassau, New Providence', status: 'soon' }
          ]
        },
        { n: 2, title: 'New York to the Round', status: 'soon', cover: 'volume-2-cover', chapters: [] },
        { n: 3, title: 'Eastward past the cape', status: 'soon', cover: 'volume-3-cover', chapters: [] },
        { n: 4, title: 'Wrecked and Diseased', status: 'soon', cover: 'volume-4-cover', chapters: [] },
        { n: 5, title: 'Sails of the Red Sea', status: 'soon', cover: 'volume-5-cover', chapters: [] },
        { n: 6, title: 'Pardoned Passage', status: 'soon', cover: 'volume-6-cover', chapters: [] }
      ]
    },
    {
      id: 'circulatory',
      title: 'Circulatory',
      status: 'soon',
      volumes: []
    }
  ];

  function findComic(id) {
    for (var i = 0; i < COMICS.length; i++) if (COMICS[i].id === id) return COMICS[i];
    return null;
  }

  function findVolume(comic, n) {
    if (!comic) return null;
    for (var i = 0; i < comic.volumes.length; i++) if (comic.volumes[i].n === n) return comic.volumes[i];
    return null;
  }

  function findChapter(vol, n) {
    if (!vol) return null;
    for (var i = 0; i < vol.chapters.length; i++) if (vol.chapters[i].n === n) return vol.chapters[i];
    return null;
  }

  /* a chapter's page files: page-01, page-02 ... or a list of names */
  function chapterPages(ch) {
    if (!ch || typeof ch.pages === 'undefined') return [];
    if (typeof ch.pages === 'number') {
      var list = [];
      for (var i = 1; i <= ch.pages; i++) list.push('page-' + (i < 10 ? '0' : '') + i);
      return list;
    }
    return ch.pages || [];
  }

  function isLive(node) { return !!node && node.status !== 'soon'; }
  function chapterOpen(ch) { return isLive(ch) && chapterPages(ch).length > 0; }

  /* ---------------------------------------------------------------------
     POSTS — the gallery. One entry is one card in the grid.
        { id: 'sebastian', title: 'Sebastian', images: [{ file: 'sebastian' }] }
     file is the name under assets/art/gallery/ without the extension
     (.webp, .jpg or .png all work). A post with more than one image opens a
     small slider inside the lightbox. caption is optional and falls back to
     the post title. With nothing listed the page shows the «قريبًا» note.
     --------------------------------------------------------------------- */
  var POSTS = [
    { id: 'comic-pages', title: 'Comic pages', images: [
      { file: 'comic-01' }, { file: 'comic-02' }, { file: 'comic-03' }
    ] },
    { id: 'sebastian', title: 'Sebastian', images: [
      { file: 'sebastian' }
    ] },
    { id: 'samuel', title: 'Samuel', images: [
      { file: 'samuel-01' }, { file: 'samuel-02' }, { file: 'samuel-03' }, { file: 'samuel-04' }
    ] },
    { id: 'captain-kidd', title: 'Captain Kidd', images: [
      { file: 'captain-kidd-01' }, { file: 'captain-kidd-02' }, { file: 'captain-kidd-03' }
    ] },
    { id: 'iris', title: 'Iris', images: [
      { file: 'iris' }
    ] }
  ];

  var EXTS = ['.webp', '.jpg', '.png'];
  var SCREENS = ['home', 'volumes', 'chapters', 'volume', 'about', 'gallery'];

  /* ---------------------------------------------------------------------
     2. Artwork slots.
        An <img data-art="assets/art/name"> tries name.webp, .jpg, .png.
        Nothing is requested until loadArt() is called on it.
        If no file exists, its [data-slot] parent drops .has-art for good and
        the dashed placeholder underneath stays visible.
     --------------------------------------------------------------------- */
  function slotOf(img) {
    var host = img.parentNode;
    while (host && !(host.hasAttribute && host.hasAttribute('data-slot'))) host = host.parentNode;
    return host;
  }

  function bindArt(img) {
    img.addEventListener('load', function () {
      var host = slotOf(img);
      if (host) {
        host.classList.add('has-art');
        host.classList.remove('is-pending');
      }
    });

    img.addEventListener('error', function () {
      var tries = Number(img.getAttribute('data-try') || 0) + 1;
      if (tries < EXTS.length) {
        img.setAttribute('data-try', tries);
        img.src = img.getAttribute('data-art') + EXTS[tries];
      } else {
        img.classList.add('is-missing');
        var host = slotOf(img);
        if (host) host.classList.remove('is-pending');
      }
    });
  }

  function loadArt(img) {
    if (!img || img.getAttribute('src')) return;
    img.src = img.getAttribute('data-art') + EXTS[0];
  }

  /* slots that are on the page from the start (covers) load straight away */
  var staticArt = document.querySelectorAll('img[data-art]');
  for (var a = 0; a < staticArt.length; a++) {
    bindArt(staticArt[a]);
    loadArt(staticArt[a]);
  }

  /* ---------------------------------------------------------------------
     3. Reader
     --------------------------------------------------------------------- */
  var stage = document.getElementById('stage');
  var prevBtn = document.getElementById('prev');
  var nextBtn = document.getElementById('next');
  var countEl = document.getElementById('pgcount');
  var chipEl = document.getElementById('reader-count');
  var nameEl = document.getElementById('reader-name');
  var seriesEl = document.getElementById('reader-series');
  var modeBtn = document.getElementById('mode');

  var state = { key: null, index: 0, sheets: [], images: [], flip: true };

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------------------------------------------------------------------
     2b. Comics, volumes and chapters — drawn from COMICS, so the cards, the
         chapter list and the reader can never disagree.
     --------------------------------------------------------------------- */
  function node(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function placeholderSlot() {
    var slot = node('div', 'slot');
    slot.appendChild(node('b', null, 'Placeholder'));
    slot.appendChild(node('i', null, 'cover artwork'));
    return slot;
  }

  function coverInto(frame, base, alt) {
    var img = node('img', 'art');
    img.setAttribute('data-art', 'assets/art/' + base);
    img.alt = alt;
    frame.appendChild(img);
    bindArt(img);
    loadArt(img);
  }

  function renderComics() {
    var host = document.getElementById('cgrid');
    if (!host) return;
    host.innerHTML = '';

    COMICS.forEach(function (comic) {
      var live = isLive(comic);
      var card = node(live ? 'a' : 'div', 'ccard' + (live ? '' : ' is-soon'));
      if (live) card.href = '#volume/1';

      var head = node('div', 'chead');
      head.appendChild(node('h2', null, comic.title));
      head.appendChild(node('span', 'ccount', live ? comic.volumes.length + ' volumes' : 'soon'));
      card.appendChild(head);

      if (comic.note) card.appendChild(node('p', 'cline', comic.note));

      card.appendChild(node('span', 'copen' + (live ? '' : ' copen--soon'),
        live ? 'Start reading' : 'Coming soon'));
      host.appendChild(card);
    });
  }

  function renderVolumes(comic) {
    var host = document.getElementById('vgrid');
    if (!host || !comic) return;
    host.innerHTML = '';

    comic.volumes.forEach(function (vol) {
      var live = isLive(vol);
      var card = node(live ? 'a' : 'div', 'vcard' + (live ? '' : ' is-soon'));
      if (live) card.href = '#volume/' + vol.n;

      var frame = node('div', 'vframe');
      frame.setAttribute('data-slot', '');
      frame.appendChild(placeholderSlot());
      if (vol.cover) coverInto(frame, vol.cover, 'Vol.' + vol.n + ' cover artwork');
      if (!live) frame.appendChild(node('span', 'vlock', 'soon'));
      card.appendChild(frame);

      var body = node('div', 'vbody');
      var head = node('div', 'vhead');
      head.appendChild(node('span', 'vnum', 'Vol.' + vol.n));
      if (live) {
        var chapters = vol.chapters.length;
        head.appendChild(node('span', 'vcount', chapters + (chapters === 1 ? ' chapter' : ' chapters')));
      }
      body.appendChild(head);
      body.appendChild(node('h2', null, vol.title));
      body.appendChild(node('span', 'vopen' + (live ? '' : ' vopen--soon'),
        live ? 'Open volume' : 'Coming soon'));
      card.appendChild(body);

      host.appendChild(card);
    });
  }

  function renderChapters(comic, vol) {
    var host = document.getElementById('chgrid');
    if (!host || !comic || !vol) return;
    host.innerHTML = '';

    var seriesEl2 = document.getElementById('ch-series');
    var titleEl = document.getElementById('ch-title');
    if (seriesEl2) seriesEl2.textContent = comic.title;
    if (titleEl) titleEl.textContent = 'Vol.' + vol.n + ' \u00b7 ' + vol.title;

    vol.chapters.forEach(function (ch) {
      var open = chapterOpen(ch);
      var row = node(open ? 'a' : 'div', 'chcard' + (open ? '' : ' is-soon'));
      if (open) row.href = '#volume/' + vol.n + '/chapter/' + ch.n;

      row.appendChild(node('span', 'chnum', 'Chp.' + ch.n));
      row.appendChild(node('span', 'chtitle', ch.title));

      var pages = chapterPages(ch);
      row.appendChild(node('span', 'chmeta', open
        ? pages.length + (pages.length === 1 ? ' page' : ' pages')
        : 'soon'));
      row.appendChild(node('span', 'char', open ? '\u2192' : ''));
      host.appendChild(row);
    });
  }

  /* ---------------------------------------------------------------------
     3. Reader — one chapter's pages
     --------------------------------------------------------------------- */
  function renderChapter(comic, vol, ch) {
    var pages = chapterPages(ch);
    var folder = ch.folder || ('volume-' + vol.n);

    state.key = comic.id + ':' + vol.n + ':' + ch.n;
    state.index = 0;
    state.sheets = [];
    state.images = [];
    stage.innerHTML = '';

    pages.forEach(function (page, i) {
      var sheet = document.createElement('article');
      sheet.className = 'sheet is-pending';
      sheet.setAttribute('data-slot', '');

      var slot = document.createElement('div');
      slot.className = 'slot';
      var b = document.createElement('b');
      b.textContent = 'Placeholder';
      var it = document.createElement('i');
      it.textContent = 'page ' + pad(i + 1) + ' \u2014 your artwork';
      slot.appendChild(b);
      slot.appendChild(it);
      sheet.appendChild(slot);

      var img = document.createElement('img');
      img.className = 'art';
      img.alt = 'Chp.' + ch.n + ' page ' + pad(i + 1);
      img.width = 1600;
      img.height = 2266;
      img.setAttribute('data-art', 'assets/art/' + folder + '/' + page);
      sheet.appendChild(img);
      bindArt(img);

      var pnum = document.createElement('span');
      pnum.className = 'pnum';
      pnum.textContent = 'Page ' + pad(i + 1);
      sheet.appendChild(pnum);

      stage.appendChild(sheet);
      state.sheets.push(sheet);
      state.images.push(img);
    });

    if (!pages.length) {
      var empty = document.createElement('p');
      empty.className = 'reader-end';
      empty.textContent = 'No pages in this chapter yet.';
      stage.appendChild(empty);
    }

    nameEl.textContent = 'Chp.' + ch.n + ' \u00b7 ' + ch.title;
    seriesEl.textContent = comic.title + ' \u00b7 Vol.' + vol.n;
    chipEl.textContent = pages.length
      ? pages.length + (pages.length === 1 ? ' page' : ' pages')
      : 'no pages yet';

    var back = document.getElementById('reader-back');
    if (back) back.href = '#volume/' + vol.n;

    paint(null);
    prefetch();
  }

  /* only the pages near you are downloaded:
     one page each way in flip mode, anything close to the screen in scroll mode */
  var watcher = null;

  function prefetch() {
    var n = state.images.length;
    if (!n) return;
    if (!state.flip) return; /* the scroll watcher does this */
    loadArt(state.images[state.index - 1]);
    loadArt(state.images[state.index]);
    loadArt(state.images[state.index + 1]);
  }

  function watchScroll() {
    if (watcher || !state.sheets.length) return;
    if (!('IntersectionObserver' in window)) {
      for (var j = 0; j < state.images.length; j++) loadArt(state.images[j]);
      return;
    }
    watcher = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) loadArt(entries[i].target.querySelector('img'));
      }
    }, { rootMargin: '1200px 0px' });
    for (var k = 0; k < state.sheets.length; k++) watcher.observe(state.sheets[k]);
  }

  function unwatchScroll() {
    if (!watcher) return;
    watcher.disconnect();
    watcher = null;
  }

  function paint(dir) {
    var n = state.sheets.length;
    for (var i = 0; i < n; i++) {
      var sheet = state.sheets[i];
      sheet.classList.toggle('is-current', i === state.index);
      if (dir === null) sheet.classList.remove('is-out');
    }
    countEl.textContent = n
      ? 'Page ' + pad(state.index + 1) + ' / ' + pad(n)
      : 'No pages yet';
    prevBtn.disabled = !n || state.index === 0;
    nextBtn.disabled = !n || state.index === n - 1;
  }

  function goTo(target, dir) {
    var n = state.sheets.length;
    if (!n) return;
    var next = Math.max(0, Math.min(n - 1, target));
    if (next === state.index) return;

    var from = state.sheets[state.index];
    state.index = next;
    stage.classList.toggle('is-back', dir < 0);

    for (var i = 0; i < n; i++) {
      var sheet = state.sheets[i];
      sheet.classList.remove('is-out');
      sheet.classList.toggle('is-current', i === next);
    }
    if (from) from.classList.add('is-out');

    paint(undefined);
    prefetch();
    if (!state.flip) {
      state.sheets[next].scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }

  function setMode(flip) {
    state.flip = flip;
    /* no transition on the switch itself: the pages would fly in from the left */
    stage.classList.add('no-anim');
    stage.classList.toggle('is-flip', flip);
    modeBtn.textContent = flip ? 'Scroll view' : 'Flip view';
    modeBtn.setAttribute('aria-pressed', flip ? 'false' : 'true');
    void stage.offsetWidth;
    window.requestAnimationFrame(function () { stage.classList.remove('no-anim'); });
    if (flip) { unwatchScroll(); }
    else { watchScroll(); }
    prefetch();
  }

  prevBtn.addEventListener('click', function () { goTo(state.index - 1, -1); });
  nextBtn.addEventListener('click', function () { goTo(state.index + 1, 1); });
  modeBtn.addEventListener('click', function () {
    setMode(!state.flip);
    if (!state.flip && state.sheets[state.index]) {
      state.sheets[state.index].scrollIntoView({ block: 'center' });
    }
  });

  /* keyboard: arrow keys turn pages in flip mode.
     Manga order: the next page is to the left. */
  document.addEventListener('keydown', function (e) {
    if (document.documentElement.getAttribute('data-screen') !== 'volume') return;
    if (!state.flip) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); goTo(state.index + 1, 1); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); goTo(state.index - 1, -1); }
  });

  /* touch: manga order — swipe right = next page, swipe left = previous */
  var touchX = 0, touchY = 0, tracking = false;
  stage.addEventListener('touchstart', function (e) {
    if (!state.flip || e.touches.length !== 1) return;
    tracking = true;
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
  }, { passive: true });

  stage.addEventListener('touchend', function (e) {
    if (!tracking) return;
    tracking = false;
    var t = e.changedTouches[0];
    var dx = t.clientX - touchX;
    var dy = t.clientY - touchY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      goTo(state.index + (dx > 0 ? 1 : -1), dx > 0 ? 1 : -1);
    }
  }, { passive: true });

  /* ---------------------------------------------------------------------
     4. Screens
     --------------------------------------------------------------------- */
  var lastScreen = null;

  /* the screen settles in when it opens: the class is re-added on every
     navigation so the entrance replays, then removed once it has played */
  function animateIn(el) {
    el.classList.remove('is-in');
    void el.offsetWidth;
    el.classList.add('is-in');
    if (el._inTimer) clearTimeout(el._inTimer);
    el._inTimer = setTimeout(function () { el.classList.remove('is-in'); }, 1200);
  }

  function route() {
    var raw = (location.hash || '#home').replace(/^#/, '');
    var bits = raw.split('/');
    var id = bits[0] || 'home';
    /* #volume/1 is the chapter list; the pages live at #volume/1/chapter/1 */
    if (id === 'volume' && bits[2] !== 'chapter') id = 'chapters';
    if (SCREENS.indexOf(id) === -1) id = 'home';

    SCREENS.forEach(function (name) {
      var el = document.getElementById(name);
      if (el) el.classList.toggle('is-active', name === id);
    });
    document.documentElement.setAttribute('data-screen', id);

    var comic = findComic('captain-art');

    if (id === 'chapters') {
      var vol = findVolume(comic, Number(bits[1] || 1)) || (comic && comic.volumes[0]);
      renderChapters(comic, vol);
    }

    if (id === 'volume') {
      var rv = findVolume(comic, Number(bits[1] || 1));
      var rc = findChapter(rv, Number(bits[3] || 1));
      if (rv && rc && chapterOpen(rc)) {
        if (state.key !== comic.id + ':' + rv.n + ':' + rc.n) renderChapter(comic, rv, rc);
      } else {
        location.replace('#volume/' + (rv ? rv.n : 1));
        return;
      }
    }

    var active = document.getElementById(id);
    if (active) animateIn(active);

    lastScreen = id;
    window.scrollTo(0, 0);
  }

  /* ---------------------------------------------------------------------
     5. Intro — a board, the player's king (the logo) steps one square, the
        rival king tips over, the studio name lands. Home, first visit in a
        session. Any touch, click, scroll or Esc ends it at once. Fixed overlay,
        so the page layout never moves, and it is removed from the DOM when done.
     --------------------------------------------------------------------- */
  (function intro() {
    var el = document.getElementById('intro');
    if (!el) return;

    var KEY = 'pi-intro-seen';
    var seen = false;
    try { seen = window.sessionStorage.getItem(KEY) === '1'; } catch (err) { seen = false; }
    if (seen) return;

    var where = (location.hash || '#home').replace(/^#/, '').split('/')[0];
    if (where !== 'home') return;
    try { window.sessionStorage.setItem(KEY, '1'); } catch (err) {}

    var calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var finished = false, holdTimer = null, killTimer = null;

    el.classList.add('is-live');

    function cleanup() {
      if (holdTimer) clearTimeout(holdTimer);
      if (killTimer) clearTimeout(killTimer);
      window.removeEventListener('pointerdown', skip, true);
      window.removeEventListener('touchstart', skip, true);
      window.removeEventListener('wheel', skip, true);
      window.removeEventListener('keydown', skip, true);
      if (el.parentNode) el.parentNode.removeChild(el);
    }
    function finish(fast) {
      if (finished) return;
      finished = true;
      el.classList.add('is-out');
      if (fast) el.classList.add('is-fast');
      killTimer = setTimeout(cleanup, calm ? 430 : (fast ? 300 : 540));
    }
    function skip(e) {
      if (e && e.type === 'keydown' && e.key !== 'Escape' && e.key !== 'Esc') return;
      finish(true);
    }

    window.addEventListener('pointerdown', skip, true);
    window.addEventListener('touchstart', skip, true);
    window.addEventListener('wheel', skip, { capture: true, passive: true });
    window.addEventListener('keydown', skip, true);

    /* the scene runs to 2.45s, then the overlay lifts; calm mode is a 0.4s fade */
    holdTimer = setTimeout(function () { finish(false); }, calm ? 200 : 2450);
  })();

  /* the cards and the chapter list are built from COMICS on load */
  renderComics();
  renderVolumes(findComic('captain-art'));

  /* ---------------------------------------------------------------------
     4b. Gallery — one square card per post, built from POSTS. A tap opens the
         lightbox on that post; a post with more than one image gets a small
         slider (arrows, arrow keys, swipe). A file that is not there removes
         its own card; with no cards left the «قريبًا» note stays.
     --------------------------------------------------------------------- */
  (function gallery() {
    var grid = document.getElementById('gal-grid');
    var soon = document.getElementById('gal-soon');
    var box = document.getElementById('lightbox');
    if (!grid || !soon || !box) return;

    var boxImg = document.getElementById('lb-img');
    var boxCap = document.getElementById('lb-cap');
    var boxCount = document.getElementById('lb-count');
    var boxPrev = document.getElementById('lb-prev');
    var boxNext = document.getElementById('lb-next');
    var boxClose = document.getElementById('lb-close');
    var stage = document.getElementById('lb-stage');
    var lastFocus = null;
    var post = null;
    var at = 0;

    function draw() {
      if (!post) return;
      var img = post.images[at];
      boxImg.src = 'assets/art/gallery/' + img.file + EXTS[0];
      boxImg.alt = img.caption || post.title || '';
      boxImg.onerror = function () {
        if (boxImg.getAttribute('src').indexOf('.webp') > -1) boxImg.src = 'assets/art/gallery/' + img.file + '.jpg';
        else if (boxImg.getAttribute('src').indexOf('.jpg') > -1) boxImg.src = 'assets/art/gallery/' + img.file + '.png';
      };
      boxCap.textContent = img.caption || post.title || '';
      boxCap.hidden = !boxCap.textContent;
      var many = post.images.length > 1;
      boxCount.hidden = !many;
      boxCount.textContent = (at + 1) + ' / ' + post.images.length;
      boxPrev.hidden = !many;
      boxNext.hidden = !many;
    }

    function step(dir) {
      if (!post) return;
      var n = post.images.length;
      if (n < 2) return;
      at = (at + dir + n) % n;
      draw();
    }

    function closeBox() {
      if (box.hidden) return;
      box.hidden = true;
      boxImg.removeAttribute('src');
      document.documentElement.classList.remove('is-locked');
      post = null;
      if (lastFocus && lastFocus.focus) lastFocus.focus();
      lastFocus = null;
    }

    function openBox(p, index, from) {
      post = p;
      at = index || 0;
      lastFocus = from || null;
      draw();
      box.hidden = false;
      document.documentElement.classList.add('is-locked');
      boxClose.focus();
    }

    boxClose.addEventListener('click', function (e) { e.stopPropagation(); closeBox(); });
    boxPrev.addEventListener('click', function (e) { e.stopPropagation(); step(-1); });
    boxNext.addEventListener('click', function (e) { e.stopPropagation(); step(1); });
    box.addEventListener('click', closeBox);
    boxCap.addEventListener('click', function (e) { e.stopPropagation(); });
    boxCount.addEventListener('click', function (e) { e.stopPropagation(); });

    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape' || e.key === 'Esc') closeBox();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
    });

    var touchX = null;
    stage.addEventListener('touchstart', function (e) {
      if (e.touches.length === 1) touchX = e.touches[0].clientX;
    }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = (e.changedTouches[0] ? e.changedTouches[0].clientX : touchX) - touchX;
      touchX = null;
      if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
    }, { passive: true });

    var posts = POSTS.filter(function (p) { return p && p.images && p.images.length; });
    if (!posts.length) return;

    function showSoon() {
      grid.hidden = true;
      grid.innerHTML = '';
      soon.hidden = false;
    }

    function dropCard(card) {
      if (card && card.parentNode) card.parentNode.removeChild(card);
      if (!grid.querySelector('.gal-item')) showSoon();
    }

    function load(card, img, base, t) {
      img.onerror = function () {
        if (t + 1 < EXTS.length) load(card, img, base, t + 1);
        else dropCard(card);
      };
      img.src = base + EXTS[t];
    }

    soon.hidden = true;
    grid.hidden = false;

    posts.forEach(function (p) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'gal-item';
      card.setAttribute('aria-label', (p.title ? p.title + ': ' : '') +
        (p.images.length > 1 ? p.images.length + ' images' : '1 image'));

      var img = document.createElement('img');
      img.alt = p.title || '';
      img.loading = 'lazy';
      img.decoding = 'async';
      card.appendChild(img);

      if (p.images.length > 1) {
        var badge = document.createElement('span');
        badge.className = 'gal-count';
        badge.setAttribute('aria-hidden', 'true');
        badge.textContent = String(p.images.length);
        card.appendChild(badge);
      }

      card.addEventListener('click', function () { openBox(p, 0, card); });

      grid.appendChild(card);
      load(card, img, 'assets/art/gallery/' + p.images[0].file, 0);
    });
  })();

  window.addEventListener('hashchange', route);
  setMode(true);
  route();
})();
