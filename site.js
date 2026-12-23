/* 案件の動き（土台の部品＋案件だけの動き）。ページ送りには触らない（swipe.js が担当。AGENTS.md 4）
 * 案件だけの動きは、この下に 2. 3. … と番号を足して書く。土台の部品（1.）は消さない・書き換えない
 */

/* 1. 数字のカウントアップ（土台の部品。v5 11/12。責任者決定「数字は基本カウントアップ」・sp-34。AGENTS.md 2.8）
 *    class="cu" を付けた要素の中の数字を、画面に見えたときに 0 から数え上げ、終わったら元の文字に戻す。
 *    HTML の文字はシートのまま（文言照合に影響しない）。画面から外れたら元の文字に戻し、また見えたら数え直す
 *    数えるもの：整数（「13,000」はカンマを付けたまま数える。「30万円」の 30 も数える）。範囲（13,000円～20,000円）は両端を同時に数える
 *    数えないもの（そのまま残す）：小数（1.5）・0 で始まる数字（05）・全角の数字
 *    style="--cd:1" で始まりを 0.65 秒ずつずらせる
 *    募集要項・会社概要の表（.req）の中の .cu は数えない（v5.2 12/18。寺嶋さんの1か月の指摘の集計から・責任者決定：表の給与などがカウントアップして約10件の削除の指摘。表の数字には .cu を付けない）
 *    動きを減らす設定（prefers-reduced-motion）では数えない。自動操作のブラウザ（検査の道具。navigator.webdriver）でも数えない
 *    （検査が数えている途中の短い文字で測らないように。検査は最後の文字で測る）
 *    スワイプ中は数えない（v5.2 12/20。寺嶋さん 12/18 大島電気 v2：数えている途中にスワイプすると、文字の幅が毎コマ変わってページ送りが乱れた）：
 *    ページが動いている間（最後のスクロールから 150ms 以内）は数え始めを待ち、数えている途中にスクロールが始まったら、すぐ元の文字（最後の値）にして止める
 */
(() => {
  const els = [...document.querySelectorAll('.cu')].filter((e) => !e.closest('.req'));
  if (!els.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.webdriver) return;
  const DUR = 1100, START = 300, STEP = 650, IDLE = 150;
  let lastScroll = 0;
  const ticking = new Set();
  document.addEventListener('scroll', () => {
    lastScroll = performance.now();
    ticking.forEach((el) => { cancelAnimationFrame(el._cuR); (el._cuN || []).forEach((x) => { x.n.data = x.orig; }); });
    ticking.clear();
  }, { capture: true, passive: true });
  const NUM = /\d+(?:,\d{3})*(?:\.\d+)?/g;
  const fmt = (src, k) => src.replace(NUM, (m) => {
    if (m.includes('.') || /^0\d/.test(m)) return m;
    const v = Math.round(Number(m.replace(/,/g, '')) * k);
    return m.includes(',') ? v.toLocaleString('en-US') : String(v);
  });
  const texts = (el) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const out = [];
    while (w.nextNode()) if (/\d/.test(w.currentNode.data)) out.push({ n: w.currentNode, orig: w.currentNode.data });
    return out;
  };
  const stop = (el) => {
    clearTimeout(el._cuT); cancelAnimationFrame(el._cuR); ticking.delete(el);
    (el._cuN || []).forEach((x) => { x.n.data = x.orig; });
  };
  const run = (el) => {
    stop(el);
    const nodes = el._cuN || (el._cuN = texts(el));
    const delay = START + STEP * (parseFloat(getComputedStyle(el).getPropertyValue('--cd')) || 0);
    const begin = () => {
      const wait = IDLE - (performance.now() - lastScroll);
      if (wait > 0) { el._cuT = setTimeout(begin, wait); return; }
      ticking.add(el);
      nodes.forEach((x) => { x.n.data = fmt(x.orig, 0); });
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, Math.max(0, (t - t0) / DUR)), k = 1 - Math.pow(1 - p, 3);
        nodes.forEach((x) => { x.n.data = p < 1 ? fmt(x.orig, k) : x.orig; });
        if (p < 1) el._cuR = requestAnimationFrame(tick); else ticking.delete(el);
      };
      el._cuR = requestAnimationFrame(tick);
    };
    el._cuT = setTimeout(begin, delay);
  };
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    const el = en.target;
    if (en.isIntersecting && !el._cuOn) { el._cuOn = true; run(el); }
    else if (!en.isIntersecting && el._cuOn) { el._cuOn = false; stop(el); }
  }), { threshold: 0.6 });
  els.forEach((el) => io.observe(el));
})();

/* 2. 冒頭の演出：開いたときに1回だけ。#p1 などへ直接来たとき・動きを減らす設定・自動操作のブラウザでは出さない */
(() => {
  const el = document.getElementById('intro');
  if (!el) return;
  const skip = window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.webdriver || (location.hash && location.hash !== '#top');
  if (skip) { el.remove(); return; }
  el.classList.add('is-play');
  setTimeout(() => el.remove(), 2700);
})();

/* 3. 切り口から合わさる文字：.slice の中身を上半分にし、下半分は同じ文字の疑似要素（::after）で描く */
(() => {
  document.querySelectorAll('.slice').forEach((el) => {
    const a = document.createElement('span');
    a.className = 'slice__a';
    el.dataset.copy = el.textContent;
    while (el.firstChild) a.append(el.firstChild);
    el.append(a);
  });
})();
