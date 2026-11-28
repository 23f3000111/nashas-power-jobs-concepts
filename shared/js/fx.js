/* Motion, kept minimal as the brief asks: one load sequence in the hero, quiet reveals for section heads and images,
   and nothing that moves on its own afterwards. GSAP, ScrollTrigger and SplitText are vendored.
   data-reveal="lines|up|fade|clip|stagger|rule"  data-delay  data-count (data-decimals)
   Reduced motion, or a missing library, leaves everything still and visible. */
(() => {
  const NP = window.NP;
  const html = document.documentElement;
  NP.fx = { on: false };

  NP.fx.init = () => {
    const go = () => start();
    if (document.fonts && document.fonts.status !== 'loaded') Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1400))]).then(go);
    else go();
  };

  function start() {
    const g = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText;
    if (!g || !ST || NP.reducedMotion() || html.classList.contains('fx-off')) { html.classList.remove('js-fx'); html.classList.add('fx-off'); return; }
    g.registerPlugin(ST);
    if (Split) g.registerPlugin(Split);
    NP.fx.on = true;

    /* CSS transitions on transform or opacity fight GSAP (a refresh can read a half-finished transition as the end
       state), so they are paused on anything being revealed and handed back when the reveal ends */
    const calm = (nodes) => {
      nodes.forEach((n) => { if (/all|transform|opacity|visibility|translate|filter/.test(getComputedStyle(n).transitionProperty)) { n.style.transition = 'none'; n.__calm = true; } });
      return () => nodes.forEach((n) => { if (n.__calm) { n.style.transition = ''; n.__calm = false; } });
    };

    NP.$$('[data-reveal]').forEach((el) => {
      const type = el.getAttribute('data-reveal') || 'up';
      const delay = +(el.getAttribute('data-delay') || 0);
      const first = el.getBoundingClientRect().top + scrollY < innerHeight;
      const st = { trigger: el, start: first ? 'top bottom' : 'top 88%', once: true };
      g.set(el, { visibility: 'visible' });
      if (type === 'lines' && Split) {
        const s = new Split(el, { type: 'lines', mask: 'lines', linesClass: 'fx-line' });
        g.from(s.lines, { yPercent: 105, duration: 1.15, ease: 'expo.out', stagger: 0.09, delay, scrollTrigger: st });
      } else if (type === 'clip') {
        const media = el.querySelector('img, video');
        g.fromTo(el, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut', delay, scrollTrigger: st, clearProps: 'clipPath' });
        if (media) g.fromTo(media, { scale: 1.08 }, { scale: 1, duration: 1.8, ease: 'expo.out', delay, scrollTrigger: st, clearProps: 'transform' });
      } else if (type === 'rule') {
        g.from(el, { scaleX: 0, transformOrigin: 'left center', duration: 1.4, ease: 'expo.inOut', delay, scrollTrigger: st });
      } else if (type === 'stagger') {
        const kids = Array.from(el.children);
        const done = calm(kids);
        g.from(kids, { y: 18, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06, delay, scrollTrigger: st, onComplete: done });
      } else if (type === 'fade') {
        const done = calm([el]);
        g.from(el, { autoAlpha: 0, duration: 1.1, ease: 'power2.out', delay, scrollTrigger: st, onComplete: done });
      } else {
        const done = calm([el]);
        g.from(el, { y: 22, autoAlpha: 0, duration: 1, ease: 'power3.out', delay, scrollTrigger: st, onComplete: done });
      }
    });

    NP.$$('[data-count]').forEach((el) => {
      const to = +el.getAttribute('data-count'), dec = +(el.getAttribute('data-decimals') || 0), o = { v: +(el.getAttribute('data-from') || 0) };
      const fmt = (v) => (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-GB'));
      el.textContent = fmt(o.v);
      /* numbers never overshoot: a 5.0 rating must never read 5.1 on the way */
      g.to(o, { v: to, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true }, onUpdate: () => { el.textContent = fmt(Math.min(o.v, to)); }, onComplete: () => { el.textContent = fmt(to); } });
    });

    /* When the page changes height (a booking step, a filtered board, more reviews), every trigger below is measured
       against the old layout and fires late or never. Re-measure after any real change in height. */
    if ('ResizeObserver' in window) {
      let lastH = document.body.scrollHeight, t = null;
      new ResizeObserver(() => {
        const hgt = document.body.scrollHeight;
        if (Math.abs(hgt - lastH) < 4) return;
        lastH = hgt;
        clearTimeout(t);
        t = setTimeout(() => ST.refresh(), 180);
      }).observe(document.body);
    }
    html.classList.add('fx-ready');
    addEventListener('load', () => ST.refresh());
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ST.refresh());
  }
})();
