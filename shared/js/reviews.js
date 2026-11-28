/* Google reviews, everywhere they are used: review cards ([data-reviews]), the topic filter that Google itself
   reports ([data-topics], with mention counts), the hero quote that changes ([data-quotes], concept B), and a card
   with a single review ([data-review-id]). Every review is a real Google review, word for word. */
(() => {
  const NP = window.NP;
  const { h } = NP;
  const R = () => NP.data.reviews;

  function card(r, opts) {
    opts = opts || {};
    const long = r.text.length > (opts.clip || 240);
    const text = h('p.rv-text', '“' + (long ? r.text.slice(0, r.text.lastIndexOf(' ', opts.clip || 240)) + '…' : r.text) + '”');
    const more = long ? h('button.rv-more', { type: 'button', 'aria-expanded': 'false', on: { click: (e) => {
      const open = e.currentTarget.getAttribute('aria-expanded') === 'true';
      text.textContent = '“' + (open ? r.text.slice(0, r.text.lastIndexOf(' ', opts.clip || 240)) + '…' : r.text) + '”';
      e.currentTarget.setAttribute('aria-expanded', String(!open));
      e.currentTarget.textContent = open ? 'Read all of it' : 'Show less';
    } } }, 'Read all of it') : null;
    return h('figure.rv-card' + (r.naseem ? '.is-naseem' : ''), { 'data-review': r.id }, [
      h('div.rv-top', [NP.stars(5), h('span.rv-src', [NP.brandIcon('google'), 'Google review'])]),
      opts.lead ? h('p.rv-lead', r.lead) : null,
      text, more,
      h('figcaption.rv-who', [h('span.rv-av', { 'aria-hidden': 'true' }, r.name.charAt(0)), h('span', [h('strong', r.name), r.when ? h('small', r.when) : null])]),
    ]);
  }

  function mount(root) {
    const ids = (root.getAttribute('data-ids') || '').split(',').map((s) => s.trim()).filter(Boolean);
    const limit = +(root.getAttribute('data-limit') || 0);
    const opts = { lead: root.hasAttribute('data-lead'), clip: +(root.getAttribute('data-clip') || 240) };
    let topic = '';
    let expanded = false;
    const box = h('div.rv-list');
    const moreBtn = h('button.btn.btn-ghost.rv-all', { type: 'button', on: { click: () => { expanded = !expanded; draw(); } } });
    root.innerHTML = '';
    root.append(box, moreBtn);
    function pool() {
      let list = ids.length ? ids.map(NP.review).filter(Boolean) : R().slice();
      if (topic) list = R().filter((r) => r.topics.includes(topic));
      return list;
    }
    function draw() {
      const list = pool();
      const show = limit && !expanded && !topic ? list.slice(0, limit) : list;
      box.innerHTML = '';
      show.forEach((r) => box.appendChild(card(r, opts)));
      moreBtn.hidden = !limit || !!topic || list.length <= limit;
      moreBtn.textContent = expanded ? 'Show fewer reviews' : 'Show all ' + list.length + ' reviews on this page';
      root.dataset.topic = topic;
    }
    draw();
    return { setTopic(t) { topic = t; draw(); } };
  }

  /* Google's own topic list with counts; picking one filters the reviews it is attached to */
  function mountTopics(root) {
    const target = NP.$(root.getAttribute('data-topics'));
    const style = root.getAttribute('data-style') || 'chips';
    const api = target && target.__rv;
    const max = NP.data.rating.topics[0].n;
    let cur = '';
    function draw() {
      root.innerHTML = '';
      const all = h('button.tp' + (style === 'bars' ? '.is-bar' : ''), { type: 'button', 'aria-pressed': String(!cur), on: { click: () => { cur = ''; api && api.setTopic(''); draw(); } } }, style === 'bars' ? [h('span.tp-name', 'Every review'), h('span.tp-n', String(NP.data.rating.count))] : ['All', h('span', String(NP.data.rating.count))]);
      root.appendChild(all);
      NP.data.rating.topics.forEach((t) => {
        const here = R().filter((r) => r.topics.includes(t.id)).length;
        const b = h('button.tp' + (style === 'bars' ? '.is-bar' : ''), { type: 'button', 'aria-pressed': String(cur === t.id), disabled: !here, title: here ? 'Show the reviews here that mention ' + t.id : 'None of these mentions are among the reviews on this page',
          on: { click: () => { cur = cur === t.id ? '' : t.id; api && api.setTopic(cur); draw(); } } },
        style === 'bars' ? [h('span.tp-name', t.id.charAt(0).toUpperCase() + t.id.slice(1)), h('span.tp-bar', h('i', { style: { width: Math.round(t.n / max * 100) + '%' } })), h('span.tp-n', String(t.n))]
          : [t.id.charAt(0).toUpperCase() + t.id.slice(1), h('span', String(t.n))]);
        root.appendChild(b);
      });
    }
    draw();
  }

  /* The hero quote: one review at a time, changed by the visitor (and slowly on its own unless motion is reduced) */
  function mountQuotes(root) {
    const ids = (root.getAttribute('data-quotes') || '').split(',').map((s) => s.trim());
    const list = ids.map(NP.review).filter(Boolean);
    const q = root.querySelector('[data-q-text]'), who = root.querySelector('[data-q-who]'), when = root.querySelector('[data-q-when]'), pos = root.querySelector('[data-q-pos]');
    let i = 0, timer = null;
    function show(n, instant) {
      i = (n + list.length) % list.length;
      const r = list[i];
      const swap = () => {
        q.textContent = '“' + r.lead + '”';
        who.textContent = r.name;
        if (when) when.textContent = r.when ? 'Google review, ' + r.when : 'Google review';
        if (pos) pos.textContent = (i + 1) + ' of ' + list.length;
        root.dataset.review = r.id;
      };
      if (instant || NP.reducedMotion() || !window.gsap) { swap(); return; }
      window.gsap.to([q, who.parentElement], { autoAlpha: 0, y: -8, duration: 0.35, ease: 'power2.in', onComplete: () => { swap(); window.gsap.fromTo([q, who.parentElement], { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06 }); } });
    }
    const next = () => show(i + 1), prev = () => show(i - 1);
    root.querySelectorAll('[data-q-next]').forEach((b) => b.addEventListener('click', () => { stop(); next(); }));
    root.querySelectorAll('[data-q-prev]').forEach((b) => b.addEventListener('click', () => { stop(); prev(); }));
    function start() { if (NP.reducedMotion() || timer) return; timer = setInterval(next, 8000); }
    function stop() { clearInterval(timer); timer = null; }
    root.addEventListener('mouseenter', stop); root.addEventListener('focusin', stop);
    root.addEventListener('mouseleave', start);
    show(0, true);
    start();
  }

  NP.reviews = {
    card,
    init() {
      NP.$$('[data-reviews]').forEach((r) => { r.__rv = mount(r); });
      NP.$$('[data-topics]').forEach(mountTopics);
      NP.$$('[data-quotes]').forEach(mountQuotes);
      NP.$$('[data-review-id]').forEach((el) => { const r = NP.review(el.getAttribute('data-review-id')); if (r) el.replaceWith(card(r, { lead: el.hasAttribute('data-lead'), clip: +(el.getAttribute('data-clip') || 240) })); });
    },
  };
})();
