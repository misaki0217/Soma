/* 杣工務店 見学会LP */
(() => {
  'use strict';

  /* ---------- 家づくりのきっかけ（スライダー） ---------- */
  const intro = document.querySelector('.intro');
  if (intro) {
    const track = intro.querySelector('.intro__track');
    const slides = [...intro.querySelectorAll('.intro__slide')];
    const dots = [...intro.querySelectorAll('.intro__dots button')];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let index = 0;
    let timer = null;

    const go = (i) => {
      index = (i + slides.length) % slides.length;
      track.style.transform = `translateX(${-100 * index}%)`;
      slides.forEach((s, k) => s.setAttribute('aria-hidden', k === index ? 'false' : 'true'));
      dots.forEach((d, k) => d.setAttribute('aria-selected', k === index ? 'true' : 'false'));
    };
    const start = () => { if (reduce) return; stop(); timer = setInterval(() => go(index + 1), 5000); };
    const stop = () => { if (timer) clearInterval(timer); timer = null; };

    intro.querySelector('.intro__arrow--prev').addEventListener('click', () => { go(index - 1); start(); });
    intro.querySelector('.intro__arrow--next').addEventListener('click', () => { go(index + 1); start(); });
    dots.forEach((d, k) => d.addEventListener('click', () => { go(k); start(); }));

    // スワイプ
    let x0 = null;
    const vp = intro.querySelector('.intro__viewport');
    vp.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; stop(); }, { passive: true });
    vp.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      x0 = null; start();
    });

    intro.addEventListener('mouseenter', stop);
    intro.addEventListener('mouseleave', start);
    intro.addEventListener('focusin', stop);
    go(0); start();
  }

  /* ---------- 固定の予約ボタン（ファーストビューを過ぎたら表示、予約フォームでは隠す） ---------- */
  const fixed = document.querySelector('.fixed-cta');
  const hero = document.querySelector('.hero');
  const reserve = document.querySelector('#reserve');
  if (fixed && hero && 'IntersectionObserver' in window) {
    let heroVisible = true, reserveVisible = false;
    const update = () => {
      const show = !heroVisible && !reserveVisible;
      fixed.classList.toggle('is-visible', show);
      fixed.setAttribute('aria-hidden', show ? 'false' : 'true');
      fixed.querySelector('a').tabIndex = show ? 0 : -1;
    };
    new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; update(); }).observe(hero);
    if (reserve) new IntersectionObserver(([e]) => { reserveVisible = e.isIntersecting; update(); }).observe(reserve);
  }

  /* ---------- ご家族に送る（LINE・URLコピー） ---------- */
  const url = location.href.split('#')[0];
  const line = document.getElementById('share-line');
  if (line) line.href = 'https://social-plugins.line.me/lineit/share?url=' + encodeURIComponent(url);
  const copy = document.getElementById('share-copy');
  if (copy) {
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(url);
        const label = copy.textContent;
        copy.textContent = 'コピーしました';
        setTimeout(() => { copy.textContent = label; }, 2000);
      } catch (_) {
        window.prompt('このURLをコピーしてください', url);
      }
    });
  }

  /* ---------- 予約フォーム（見た目のみ：必須チェックをして送信後の画面へ） ---------- */
  const form = document.querySelector('.form');
  if (form) {
    const err = form.querySelector('.form__error');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        err.hidden = false;
        const first = form.querySelector(':invalid');
        if (first) first.focus();
        return;
      }
      err.hidden = true;
      location.href = 'thanks.html';
    });
  }
})();
