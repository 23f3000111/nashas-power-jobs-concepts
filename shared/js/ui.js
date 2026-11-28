/* Page behaviour shared by both concepts: smooth scrolling, anchor links, the header (it stays at the top the whole
   way down, and offers a search once the hero's search has scrolled away), the phone menu, lazy maps, and the pop-up
   cards (Ms Naseem, a sector, a service, a vacancy poster, directions). */
(() => {
  const NP = window.NP;
  const { h } = NP;
  NP.lenis = null;

  NP.scrollTo = (target, opts) => {
    opts = opts || {};
    if (typeof target === 'string') target = document.querySelector(target);
    if (target == null) return;
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY - pad;
    if (NP.lenis) NP.lenis.scrollTo(y, { duration: opts.duration || Math.min(1.6, 0.7 + Math.abs(y - scrollY) / 5000), force: true });
    else scrollTo({ top: y, behavior: NP.reducedMotion() ? 'auto' : 'smooth' });
  };

  function smooth() {
    if (NP.reducedMotion() || typeof window.Lenis === 'undefined' || matchMedia('(hover: none)').matches) return;
    const gsapOn = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
    NP.lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 0.95, smoothWheel: true, autoRaf: !gsapOn, allowNestedScroll: true });
    if (gsapOn) {
      NP.lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((t) => NP.lenis.raf(t * 1000));
      window.gsap.ticker.lagSmoothing(0);
    }
  }

  function header() {
    const nav = NP.$('[data-nav]');
    if (!nav) return;
    const heroSearch = NP.$('[data-hero-search]');
    const on = () => {
      nav.classList.toggle('is-scrolled', scrollY > 8);
      if (heroSearch) {
        const r = heroSearch.getBoundingClientRect();
        nav.classList.toggle('has-search', r.bottom < nav.offsetHeight + 4);
      }
    };
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    on();
    const links = NP.$$('[data-nav] a[href^="#"]');
    const map = links.map((a) => [a, document.querySelector(a.getAttribute('href'))]).filter((x) => x[1]);
    if ('IntersectionObserver' in window && map.length) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        map.forEach(([a, sec]) => a.classList.toggle('is-active', sec === e.target));
      }), { rootMargin: '-45% 0px -50% 0px' });
      map.forEach(([, sec]) => io.observe(sec));
    }
  }

  function menu() {
    const btn = NP.$('[data-menu-toggle]');
    const panel = NP.$('[data-menu]');
    if (!btn || !panel) return;
    const set = (open) => {
      document.documentElement.classList.toggle('menu-open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (matchMedia('(max-width: 1100px)').matches) panel.toggleAttribute('inert', !open); else panel.removeAttribute('inert');
      if (NP.lenis) open ? NP.lenis.stop() : NP.lenis.start();
    };
    set(false);
    addEventListener('resize', () => { if (!document.documentElement.classList.contains('menu-open')) set(false); });
    btn.addEventListener('click', () => set(!document.documentElement.classList.contains('menu-open')));
    panel.addEventListener('click', (e) => { if (e.target.closest('a, button')) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.documentElement.classList.contains('menu-open')) { set(false); btn.focus(); } });
  }

  function anchors() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.hasAttribute('data-book') || a.hasAttribute('data-chat') || a.hasAttribute('data-desk')) return;
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      NP.scrollTo(t);
      try { history.replaceState(null, '', id); } catch (err) { /* ignore */ }
    });
    NP.$$('[data-top]').forEach((b) => b.addEventListener('click', () => NP.scrollTo(0)));
  }

  function maps() {
    const frames = NP.$$('iframe[data-src]');
    if (!frames.length) return;
    const load = (f) => { if (!f.src) f.src = f.getAttribute('data-src'); };
    if (!('IntersectionObserver' in window)) return frames.forEach(load);
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { load(e.target); io.unobserve(e.target); } }), { rootMargin: '500px 0px' });
    frames.forEach((f) => io.observe(f));
  }

  /* social links ([data-socials]) and "open now" lines ([data-open-now]) */
  function fill() {
    const b = NP.data.brand;
    NP.$$('[data-socials]').forEach((box) => {
      box.innerHTML = '';
      b.socials.concat([{ id: 'google', name: 'Google reviews', url: b.reviewsUrl }, { id: 'whatsapp', name: 'WhatsApp', url: NP.wa('Hello Nashas Power Jobs') }]).forEach((s) => {
        box.appendChild(h('a.social', { href: s.url, target: '_blank', rel: 'noopener', 'aria-label': s.name + ' (opens in a new tab)' }, [NP.brandIcon(s.id), h('span', s.name)]));
      });
    });
    const now = new Date(), d = now.getDay(), m = NP.nowMins();
    const o = b.open[d];
    const open = o && m >= o[0] && m < o[1];
    const nextDay = () => { for (let i = 1; i < 8; i++) { const dd = (d + i) % 7; if (b.open[dd]) return (i === 1 ? 'tomorrow' : NP.DAYS[dd]) + ' at ' + NP.clock(b.open[dd][0]); } return ''; };
    NP.$$('[data-open-now]').forEach((el) => {
      el.classList.toggle('is-open', !!open);
      el.textContent = open ? 'Open now, until ' + NP.clock(o[1]) : o && m < o[0] ? 'Opens today at ' + NP.clock(o[0]) : 'Closed now, opens ' + nextDay();
    });
    const soon = NP.diary && NP.diary.soonest();
    NP.$$('[data-next-free]').forEach((el) => { el.textContent = soon ? NP.shortDate(soon.date) + ', ' + NP.clock(soon.time) : 'New times every week'; });
    NP.$$('[data-year]').forEach((n) => { n.textContent = new Date().getFullYear(); });
    NP.$$('[data-since]').forEach((n) => { n.textContent = new Date().getFullYear() - b.since; });
    NP.$$('[data-jobs-count]').forEach((n) => { n.textContent = NP.jobs ? NP.jobs.list().length : NP.data.jobs.length; });
  }
  NP.on('diary:changed', () => { const soon = NP.diary.soonest(); NP.$$('[data-next-free]').forEach((el) => { el.textContent = soon ? NP.shortDate(soon.date) + ', ' + NP.clock(soon.time) : 'New times every week'; }); });
  NP.on('posted:changed', () => NP.$$('[data-jobs-count]').forEach((n) => { n.textContent = NP.jobs.list().length; }));

  /* ---------- pop-up sheets ---------- */
  let openSheet = null;
  NP.sheet = (content, opts) => {
    opts = opts || {};
    if (openSheet) openSheet.close(true);
    const last = document.activeElement;
    const close = (instant) => {
      if (!wrap.isConnected) return;
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('sheet-open');
      if (NP.lenis && !document.documentElement.classList.contains('dk-open')) NP.lenis.start();
      openSheet = null;
      if (/^#job=/.test(location.hash)) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ } }
      const done = () => wrap.remove();
      if (instant === true || NP.reducedMotion()) done(); else { wrap.classList.remove('is-in'); setTimeout(done, 300); }
      if (instant !== true && last && last.focus) last.focus({ preventScroll: true });
    };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    const card = h('div.sheet-card' + (opts.className ? '.' + opts.className : ''), [
      h('button.sheet-x', { type: 'button', 'aria-label': 'Close', on: { click: () => close() } }, NP.icon('close')),
      content,
    ]);
    const wrap = h('div.sheet', { role: 'dialog', 'aria-modal': 'true', 'aria-label': opts.label || 'Details', 'data-lenis-prevent': true, on: { click: (e) => { if (e.target === wrap) close(); } } }, card);
    document.body.appendChild(wrap);
    document.documentElement.classList.add('sheet-open');
    if (NP.lenis) NP.lenis.stop();
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(() => wrap.classList.add('is-in'));
    const x = card.querySelector('.sheet-x');
    if (x) x.focus({ preventScroll: true });
    openSheet = { close, el: wrap };
    return openSheet;
  };
  NP.closeSheet = () => { if (openSheet) openSheet.close(true); };

  /* Ms Naseem's card */
  NP.naseemCard = () => {
    const n = NP.data.naseem;
    const quote = NP.review('fridah');
    const body = h('div.ncard', [
      h('figure.ncard-photo', [h('img', { src: NP.img('people/naseem-cover.webp'), alt: 'Naseem Amin on the cover of MB Kenya Magazine, holding her MomBoss of the Year 2020 award', width: 720, height: 904 }),
        h('figcaption', [n.honour, '. ', n.honourSource, '.'])]),
      h('div.ncard-body', [
        h('p.sheet-kicker', n.role),
        h('h2.sheet-title', n.name),
        ...n.bio.map((t) => h('p.ncard-bio', t)),
        h('figure.ncard-quote', [NP.stars(5), h('blockquote', '“' + quote.lead + '”'), h('figcaption', quote.name + ', Google review')]),
        h('div.sheet-actions', [h('button.btn.btn-main', { type: 'button', 'data-book': 'career' }, [NP.icon('cal'), 'Request a meeting']),
          h('a.btn.btn-ghost', { href: 'https://ke.linkedin.com/in/naseem-amin-sokwalla-nashas-power-jobs-360121212', target: '_blank', rel: 'noopener' }, [NP.brandIcon('linkedin'), 'LinkedIn'])]),
      ]),
    ]);
    NP.sheet(body, { label: n.name, className: 'is-person' });
  };

  /* A sector: who is in the candidate database, the open jobs, and the two ways in */
  NP.sectorCard = (id) => {
    const s = NP.sector(id);
    if (!s) return;
    const jobs = NP.jobs ? NP.jobs.list().filter((j) => j.sector === id) : [];
    const body = h('div.scard', [
      h('figure.scard-photo', h('img', { src: NP.img('ai/' + (s.img || 'three-pros') + '.webp'), alt: '', style: { objectPosition: s.img ? (s.pos || '50% 30%') : '50% 25%' } })),
      h('div.scard-body', [
        h('p.sheet-kicker', 'In our candidate database'),
        h('h2.sheet-title', s.name),
        h('p.scard-lead', s.roles + '.'),
        h('h3.scard-h', jobs.length ? jobs.length + (jobs.length === 1 ? ' open role' : ' open roles') : 'No open roles right now'),
        jobs.length ? h('ul.scard-jobs', jobs.map((j) => h('li', h('button', { type: 'button', 'data-job': j.id }, [h('strong', j.title), h('span', j.location + ', ' + NP.jobs.salaryText(j))])))) : h('p.scard-note', 'New roles come in every week. Send your CV and the team will call when one fits.'),
        h('div.sheet-actions', [
          h('button.btn.btn-main', { type: 'button', 'data-post-open': id }, 'Hire in this sector'),
          jobs.length ? h('button.btn.btn-ghost', { type: 'button', 'data-sector-filter': id }, 'See these jobs on the board') : h('a.btn.btn-ghost', { href: NP.mail('CV for ' + s.name + ' roles') }, [NP.icon('mail'), 'Send your CV']),
        ]),
      ]),
    ]);
    NP.sheet(body, { label: s.name, className: 'is-sector' });
  };

  /* A service */
  NP.serviceCard = (id) => {
    const s = NP.svc(id);
    if (!s) return;
    const order = NP.data.services.map((x) => x.id);
    const i = order.indexOf(id);
    const nx = (k) => NP.svc(order[(i + k + order.length) % order.length]);
    const body = h('div.scard', [
      h('figure.scard-photo', h('img', { src: NP.img('ai/' + s.img + '.webp'), alt: '', style: { objectPosition: s.pos || '50% 30%' } })),
      h('div.scard-body', [
        h('h2.sheet-title', s.name),
        h('p.scard-lead', s.short),
        h('p.scard-text', s.text),
        h('ul.scard-list', s.list.map((x) => h('li', [NP.icon('check'), x]))),
        h('div.sheet-actions', id === 'vetting'
          ? [h('button.btn.btn-main', { type: 'button', 'data-post-open': '' }, 'Post a job'), h('button.btn.btn-ghost', { type: 'button', 'data-book': 'hiring' }, 'Meet Ms Naseem about hiring')]
          : id === 'counselling' ? [h('button.btn.btn-main', { type: 'button', 'data-book': 'prep' }, 'Book CV and interview help'), h('button.btn.btn-ghost', { type: 'button', 'data-book': 'career' }, 'Career guidance')]
            : [h('button.btn.btn-main', { type: 'button', on: { click: () => { NP.closeSheet(); NP.jobs.search('', ''); } } }, 'See open jobs'), h('button.btn.btn-ghost', { type: 'button', 'data-post-open': '' }, 'Post a job')]),
      ]),
      h('div.sheet-nav', [
        h('button.sheet-step', { type: 'button', on: { click: () => NP.serviceCard(nx(-1).id) } }, [NP.icon('back'), nx(-1).name]),
        h('button.sheet-step', { type: 'button', on: { click: () => NP.serviceCard(nx(1).id) } }, [nx(1).name, NP.icon('arrow')]),
      ]),
    ]);
    NP.sheet(body, { label: s.name, className: 'is-service' });
  };

  /* A vacancy poster at full size */
  NP.poster = (job) => {
    const id = typeof job === 'string' ? job : job.id;
    const j = NP.jobs && NP.jobs.get(id);
    const body = h('div.pbox', [
      h('img', { src: NP.img('posters/' + id + '.webp'), alt: j ? 'Vacancy poster for ' + j.title : 'Poster from Nashas Power Jobs' }),
      h('div.pbox-bar', [h('span', 'Shared on the agency’s socials'), j ? h('button.btn.btn-main.btn-sm', { type: 'button', on: { click: () => NP.jobs.open(id) } }, 'Back to the job') : null]),
    ]);
    NP.sheet(body, { label: 'Vacancy poster', className: 'is-poster' });
  };

  /* Directions: the route inside the page, from the visitor's location, a typed place or a landmark */
  NP.directions = () => {
    const b = NP.data.brand;
    const dest = b.lat + ',' + b.lng;
    const frame = h('iframe', { title: 'Route to Nashas Power Jobs, Tudor, Mombasa', loading: 'lazy', referrerpolicy: 'no-referrer-when-downgrade', src: b.embed });
    const status = h('p.dir-status', { 'aria-live': 'polite' }, 'Pick where you are starting from, or open the route in your maps app.');
    const input = h('input', { type: 'text', name: 'from', placeholder: 'Starting point, for example Nyali', autocomplete: 'off', 'aria-label': 'Starting point' });
    const gmaps = h('a.btn.btn-main.dir-btn', { href: 'https://www.google.com/maps/dir/?api=1&destination=' + dest + '&destination_place_id=' + b.placeId, target: '_blank', rel: 'noopener' }, 'Open in Google Maps');
    const route = (from, label) => {
      frame.src = 'https://maps.google.com/maps?saddr=' + encodeURIComponent(from) + '&daddr=' + dest + '&output=embed';
      status.textContent = 'Route from ' + (label || from) + ' to the office at Tudor Water Sports.';
      gmaps.href = 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent(from) + '&destination=' + dest + '&destination_place_id=' + b.placeId;
    };
    const mine = () => {
      if (!navigator.geolocation) { status.textContent = 'Your browser cannot share its location. Type your starting point instead.'; return; }
      status.textContent = 'Finding you…';
      navigator.geolocation.getCurrentPosition(
        (p) => route(p.coords.latitude.toFixed(5) + ',' + p.coords.longitude.toFixed(5), 'your location'),
        () => { status.textContent = 'Location is off or blocked. Type your starting point instead.'; input.focus(); },
        { timeout: 8000, maximumAge: 300000 });
    };
    const copyBtn = h('button.dir-copy', { type: 'button', on: { click: () => NP.copy(b.address).then((ok) => { copyBtn.textContent = ok ? 'Copied' : 'Copy address'; }) } }, 'Copy address');
    const body = h('div.dir', [
      h('div.dir-side', [
        h('h2.sheet-title', 'Directions to the office'),
        h('p.dir-addr', [h('strong', b.line1), h('br'), b.line2, h('br'), copyBtn]),
        h('form.dir-from', { on: { submit: (e) => { e.preventDefault(); const v = input.value.trim(); if (v) route(v + ', Mombasa'); else input.focus(); } } }, [input, h('button.btn.btn-ghost.dir-go', { type: 'submit' }, 'Show route')]),
        h('div.dir-chips', [h('button.dir-chip.is-me', { type: 'button', on: { click: mine } }, 'My location')].concat(b.from.map((f) => h('button.dir-chip', { type: 'button', on: { click: () => { input.value = f; route(f + ', Mombasa', f); } } }, f)))),
        status,
        h('div.dir-actions', [
          gmaps,
          h('a.btn.btn-ghost.dir-btn', { href: 'https://waze.com/ul?ll=' + dest + '&navigate=yes', target: '_blank', rel: 'noopener' }, 'Open in Waze'),
          h('a.btn.btn-ghost.dir-btn', { href: 'tel:' + b.tel }, [NP.icon('phone'), 'Call ' + b.phone]),
        ]),
      ]),
      h('div.dir-map', frame),
    ]);
    NP.sheet(body, { label: 'Directions to Nashas Power Jobs', className: 'is-dir' });
  };

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-directions],[data-naseem],[data-sector],[data-service],[data-poster]');
    if (!t) return;
    e.preventDefault();
    if (t.hasAttribute('data-directions')) NP.directions();
    else if (t.hasAttribute('data-naseem')) NP.naseemCard();
    else if (t.hasAttribute('data-sector')) NP.sectorCard(t.getAttribute('data-sector'));
    else if (t.hasAttribute('data-service')) NP.serviceCard(t.getAttribute('data-service'));
    else if (t.hasAttribute('data-poster')) NP.poster(t.getAttribute('data-poster'));
  });

  NP.ui = {
    init() {
      document.documentElement.classList.add('js');
      smooth();
      header();
      menu();
      anchors();
      maps();
      fill();
    },
  };
})();
