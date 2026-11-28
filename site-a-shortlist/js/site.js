/* Concept A, Shortlist: page-specific rendering (vetting steps, services, sectors) and start-up. */
(() => {
  const NP = window.NP;
  const { h } = NP;

  function vetting() {
    const ol = NP.$('#vetting');
    if (!ol) return;
    NP.data.vetting.forEach((v) => ol.appendChild(h('li', [h('strong', v.name), h('p', v.text)])));
  }

  function services() {
    const box = NP.$('[data-services]');
    if (!box) return;
    NP.data.services.forEach((s, i) => {
      box.appendChild(h('article.svc' + (i % 2 ? '.is-flip' : ''), [
        h('button.svc-media', { type: 'button', 'data-service': s.id, 'aria-label': 'More about ' + s.name }, h('img', { src: NP.img('ai/' + s.img + '.webp'), alt: '', loading: 'lazy', style: { objectPosition: s.pos || '50% 30%' }, on: { error: (e) => { e.target.closest('.svc').classList.add('no-img'); e.target.remove(); } } })),
        h('div.svc-body', [
          h('h3', s.name),
          h('p.svc-short', s.short),
          h('ul', s.list.slice(0, 3).map((x) => h('li', [NP.icon('check'), x]))),
          h('button.svc-link', { type: 'button', 'data-service': s.id }, ['More about this', NP.icon('arrow')]),
        ]),
      ]));
    });
  }

  function sectors() {
    const box = NP.$('[data-sectors]');
    if (!box) return;
    NP.data.sectors.forEach((s) => {
      const n = NP.jobs.list().filter((j) => j.sector === s.id).length;
      const tile = h('button.sector', { type: 'button', 'data-sector': s.id }, [
        h('span.sector-ic', NP.icon(s.icon || 'brief')),
        h('span.sector-body', [h('strong', s.name), h('span', s.roles), h('em', n ? n + (n === 1 ? ' open role' : ' open roles') : 'Candidates on file')]),
        h('span.sector-go', NP.icon('arrow')),
      ]);
      box.appendChild(tile);
    });
  }

  function start() {
    vetting();
    services();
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
