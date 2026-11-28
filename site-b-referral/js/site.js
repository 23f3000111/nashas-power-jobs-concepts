/* Concept B, Referral: page-specific rendering (the vetting line, the sector index with its picture) and start-up. */
(() => {
  const NP = window.NP;
  const { h } = NP;

  function vetting() {
    const ol = NP.$('#vetting');
    if (!ol) return;
    NP.data.vetting.forEach((v) => ol.appendChild(h('li', [h('strong', v.name), h('p', v.text)])));
  }

  /* the sector index: names in a list, one picture beside it that follows the pointer or keyboard focus */
  function sectors() {
    const list = NP.$('[data-sector-index]');
    const img = NP.$('[data-sx-img]');
    if (!list) return;
    const ok = new Set();
    const fallback = NP.img('ai/three-pros.webp');
    const show = (s) => {
      if (!img) return;
      const src = s && ok.has(s.img) ? NP.img('ai/' + s.img + '.webp') : fallback;
      if (img.getAttribute('src') === src) return;
      img.classList.add('is-swap');
      setTimeout(() => { img.src = src; img.style.objectPosition = s && ok.has(s.img) ? (s.pos || '50% 30%') : '50% 25%'; img.classList.remove('is-swap'); }, 160);
    };
    NP.data.sectors.forEach((s) => {
      if (s.img) {
        const probe = new Image();
        probe.onload = () => ok.add(s.img);
        probe.src = NP.img('ai/' + s.img + '.webp');
      }
      const n = NP.jobs.list().filter((j) => j.sector === s.id).length;
      list.appendChild(h('li', h('button.sx', { type: 'button', 'data-sector': s.id, on: { mouseenter: () => show(s), focus: () => show(s) } }, [
        h('strong', s.name), h('span.sx-roles', s.roles), h('span.sx-n', n ? n + (n === 1 ? ' open role' : ' open roles') : 'On file'), NP.icon('arrow'),
      ])));
    });
    list.addEventListener('mouseleave', () => show(null));
  }

  function start() {
    vetting();
    NP.ui.init();
    NP.jobs.init();
    sectors();
    NP.reviews.init();
    NP.book.init();
    NP.post.init();
    NP.chat.init();
    NP.fx.init();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
