(function () {
  if (window.__rvDone) return; window.__rvDone = true;
  var SEL = 'h1,h2,h3,h4,h5,.ttl,.hd,p.body,p.close,.kome,.big,.sq,.list>li,.req__row,.step,.card,.bubble,img,video,a.btn,a.hb,button,.field';
  function decorative(e) {
    if (e.closest('[aria-hidden="true"],.page__label,.nb,.sm,.ln')) return true;
    for (var p = e; p; p = p.parentElement) {
      var c = p.className; if (typeof c !== 'string') continue;
      if (/(^|\s)(rail-|deco)/.test(c)) return true;
    }
    return false;
  }
  function roleOf(el) {
    var t = el.tagName, c = (typeof el.className === 'string' ? el.className : '');
    if (/^H[1-5]$/.test(t) || /\b(ttl|hd)\b/.test(c)) return '見出し';
    if (t === 'IMG') return '写真';
    if (t === 'VIDEO') return '動画';
    if (t === 'BUTTON' || /\b(btn|hb)\b/.test(c)) return 'ボタン';
    if (/\bfield\b/.test(c)) return '入力';
    if (/\bbubble\b/.test(c)) return '吹き出し';
    if (/\bkome\b/.test(c)) return '注記';
    if (/\bclose\b/.test(c)) return '締め';
    if (/\bbig\b/.test(c)) return '強調';
    if (/\bsq\b/.test(c) || t === 'LI') return '箇条';
    if (/\bcard\b/.test(c)) return 'カード';
    if (/\bstep\b/.test(c)) return 'ステップ';
    if (/\breq__row\b/.test(c)) return '項目';
    if (t === 'P' || /\bbody\b/.test(c)) return '本文';
    return '要素';
  }
  function addCss() {
    if (document.getElementById('__rvcss')) return;
    var s = document.createElement('style'); s.id = '__rvcss';
    s.textContent = '.__rvb{position:absolute;z-index:2147483000;background:#e2007a;color:#fff;font:700 12px/1.35 system-ui,-apple-system,sans-serif;'
      + 'padding:0 5px;border-radius:9px;pointer-events:none;white-space:nowrap;box-shadow:0 1px 2px rgba(0,0,0,.45);margin:2px 0 0 2px}'
      + '.__rvhide .__rvb{display:none}';
    document.head.appendChild(s);
  }
  var badges = []; var map = [];
  function number() {
    var pages = document.querySelectorAll('.page');
    for (var pi = 0; pi < pages.length; pi++) {
      var pg = pages[pi]; var pageNo = pi + 1; var pageId = pg.id || ('#' + pageNo);
      var cand = [].slice.call(pg.querySelectorAll(SEL)).filter(function (e) {
        if (decorative(e)) return false;
        var r = e.getBoundingClientRect(); return r.width >= 4 && r.height >= 4;
      });
      var leaves = cand.filter(function (e) { return !cand.some(function (o) { return o !== e && e.contains(o); }); });
      for (var k = 0; k < leaves.length; k++) {
        var el = leaves[k]; var num = pageNo + '-' + (k + 1);
        var canChild = !/^(IMG|VIDEO|INPUT|BR|HR|SVG)$/.test(el.tagName);
        var mount = canChild ? el : el.parentElement; if (!mount) mount = el;
        if (getComputedStyle(mount).position === 'static') mount.style.position = 'relative';
        var text = (el.innerText || el.getAttribute('alt') || '').replace(/\s+/g, ' ').trim().slice(0, 60);
        var cls = (typeof el.className === 'string' && el.className ? el.tagName.toLowerCase() + '.' + el.className.trim().split(/\s+/).join('.') : el.tagName.toLowerCase());
        map.push({ num: num, pageNo: pageNo, pageId: pageId, role: roleOf(el), text: text, mark: cls });
        var b = document.createElement('span'); b.className = '__rvb'; b.textContent = num;
        b.setAttribute('aria-hidden', 'true');
        mount.appendChild(b); badges.push({ el: el, mount: mount, badge: b });
      }
    }
    window.__rvMap = map;
  }
  function relayout() {
    for (var i = 0; i < badges.length; i++) {
      var x = badges[i]; var mr = x.mount.getBoundingClientRect(), er = x.el.getBoundingClientRect();
      x.badge.style.left = (er.left - mr.left + x.mount.scrollLeft) + 'px';
      x.badge.style.top = (er.top - mr.top + x.mount.scrollTop) + 'px';
    }
  }
  window.__rvRelayout = relayout;
  function init() {
    addCss(); number(); relayout(); setTimeout(relayout, 1200);
    var raf = 0; var sc = document.getElementById('slider') || window;
    sc.addEventListener('scroll', function () { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; relayout(); }); }, { passive: true });
    window.addEventListener('resize', relayout);
    document.addEventListener('keydown', function (e) { if (e.key === 'h' || e.key === 'H') document.documentElement.classList.toggle('__rvhide'); });
  }
  if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
})();
