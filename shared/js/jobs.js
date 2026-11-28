/* The jobs board: search (hero, sticky header, chat), filters, the board itself (cards for A, rows for B), the job
   card pop-up with "how to apply" (CV by email or WhatsApp, never uploaded here, then a meeting with Ms Naseem),
   the shortlist a job seeker builds as they browse, and the jobs employers post through the site. */
(() => {
  const NP = window.NP;
  const { h } = NP;
  const D = () => NP.data;

  /* ---------- data ---------- */
  const posted = () => NP.store.get('posted', []);
  function list() {
    const mine = posted().filter((p) => p.status === 'Live');
    return mine.concat(D().jobs);
  }
  const get = (id) => list().find((j) => j.id === id) || posted().find((j) => j.id === id);
  const sectorName = (id) => (NP.sector(id) || { name: id }).name;

  /* ---------- search ---------- */
  const SYN = {
    accountant: ['account', 'bookkeep'], accounting: ['account', 'bookkeep'],
    accounts: ['account', 'finance'], finance: ['account', 'finance'],
    driver: ['rider', 'delivery', 'motor', 'transport', 'logistic'], rider: ['rider', 'delivery', 'motor'], boda: ['rider', 'motor'], delivery: ['rider', 'delivery'],
    waiter: ['waitress', 'hospitality', 'boba'], waitress: ['waitress', 'hospitality'], hotel: ['hospitality', 'waitress'], restaurant: ['hospitality', 'waitress'], chef: ['hospitality'], cook: ['hospitality', 'domestic'],
    sales: ['sales', 'marketing', 'cashier', 'showroom', 'retail'], marketing: ['marketing', 'digital'], retail: ['sales', 'cashier', 'showroom'], shop: ['sales', 'cashier', 'showroom'],
    it: ['digital', 'computer', 'it and digital'], digital: ['digital'], computer: ['computer', 'digital', 'excel'],
    office: ['office', 'admin', 'assistant', 'manager'], admin: ['admin', 'office', 'assistant'], secretary: ['assistant', 'office'], pa: ['personal assistant'], receptionist: ['admin', 'office'],
    manager: ['manager', 'supervisor', 'lead'], supervisor: ['supervisor', 'manager'], logistics: ['logistic', 'transport', 'rider'], transport: ['transport', 'logistic', 'rider'],
    mombasa: ['mombasa'], diani: ['diani'], mtwapa: ['mtwapa'],
  };
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const hay = (j) => norm([j.title, j.level, sectorName(j.sector), j.sector, j.location, j.summary, (j.reqs || []).join(' '), (j.duties || []).join(' '), j.company || ''].join(' '));
  function match(j, q) {
    const words = norm(q).split(' ').filter((w) => w.length > 1 && !['job', 'jobs', 'in', 'for', 'and', 'the', 'a', 'work', 'vacancy', 'vacancies', 'role', 'position'].includes(w));
    if (!words.length) return true;
    const text = hay(j);
    return words.every((w) => {
      const stem = w.replace(/(ies|es|s)$/, '');
      const alts = [w, stem].concat(SYN[w] || SYN[stem] || []);
      return alts.some((a) => a && text.includes(a));
    });
  }
  const state = { q: '', loc: '', sector: '', sort: 'new' };
  function results(st) {
    st = st || state;
    let out = list().filter((j) => match(j, st.q) && (!st.loc || j.location === st.loc) && (!st.sector || j.sector === st.sector));
    if (st.sort === 'pay') out = out.slice().sort((a, b) => (b.min || 0) - (a.min || 0));
    else out = out.slice().sort((a, b) => (b.mine ? 2 : b.fresh ? 1 : 0) - (a.mine ? 2 : a.fresh ? 1 : 0));
    return out;
  }
  function locations() { return Array.from(new Set(list().map((j) => j.location))).sort((a, b) => (a === 'Mombasa' ? -1 : b === 'Mombasa' ? 1 : a.localeCompare(b))); }

  /* ---------- shortlist ---------- */
  const saved = () => NP.store.get('saved', []);
  function toggleSave(id) {
    const s = saved();
    const on = !s.includes(id);
    NP.store.set('saved', on ? s.concat(id) : s.filter((x) => x !== id));
    /* update every shortlist button for this job in place (redrawing the board would lose the visitor's focus) */
    NP.$$('[data-save="' + id + '"]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(on));
      btn.title = on ? 'On your shortlist' : 'Add to your shortlist';
      const t = btn.querySelector('span'); if (t && !t.classList.contains('sr-only')) t.textContent = on ? 'Shortlisted' : 'Shortlist';
    });
    NP.emit('saved:changed', { id, on });
    NP.toast(on ? 'Added to your shortlist' : 'Taken off your shortlist');
    return on;
  }
  function shortlistMail(ids) {
    const jobs = ids.map(get).filter(Boolean);
    const lines = jobs.map((j) => '- ' + j.title + ', ' + j.location + ' (' + j.ref + ')').join('\n');
    return NP.mail('CV for ' + jobs.length + ' roles at Nashas Power Jobs', 'Hello Nashas Power Jobs,\n\nPlease find my CV attached. I would like to be considered for:\n' + lines + '\n\nThank you.');
  }
  function shortlistWa(ids) {
    const jobs = ids.map(get).filter(Boolean);
    return NP.wa('Hello Nashas Power Jobs, I am sending my CV for: ' + jobs.map((j) => j.title + ' (' + j.ref + ')').join(', ') + '.');
  }

  /* ---------- rendering pieces ---------- */
  const salaryText = (j) => j.salary || 'Salary on request';
  function tags(j) {
    return [j.mine ? h('span.tag.is-new', 'Just posted') : null, j.urgent ? h('span.tag.is-urgent', 'Urgent') : null, j.fresh && !j.urgent && !j.mine ? h('span.tag', 'New') : null].filter(Boolean);
  }
  function saveBtn(j, compact) {
    const on = saved().includes(j.id);
    return h('button.job-save' + (compact ? '.is-compact' : ''), { type: 'button', 'aria-pressed': String(on), 'data-save': j.id, title: on ? 'On your shortlist' : 'Add to your shortlist' },
      [NP.icon('bookmark'), h('span' + (compact ? '.sr-only' : ''), on ? 'Shortlisted' : 'Shortlist')]);
  }
  function card(j) {
    return h('article.job-card', { 'data-job-card': j.id }, [
      h('div.job-card-top', [h('span.job-sector', sectorName(j.sector)), h('div.job-tags', tags(j))]),
      h('h3.job-title', h('button.job-open', { type: 'button', 'data-job': j.id }, j.title)),
      j.level ? h('p.job-level', j.level) : null,
      h('p.job-sum', j.summary),
      h('dl.job-facts', [h('div', [h('dt', NP.icon('pin')), h('dd', j.location)]), h('div', [h('dt', NP.icon('wallet')), h('dd', salaryText(j))])]),
      h('div.job-card-foot', [h('span.job-ref', j.ref), saveBtn(j, true)]),
    ]);
  }
  function row(j) {
    return h('article.job-row', { 'data-job-card': j.id }, [
      h('div.job-row-main', [
        h('h3.job-title', h('button.job-open', { type: 'button', 'data-job': j.id }, j.title)),
        h('p.job-sum', [j.level ? h('span.job-level', j.level + '. ') : null, j.summary]),
      ]),
      h('p.job-row-loc', [NP.icon('pin'), j.location]),
      h('p.job-row-pay', salaryText(j)),
      h('div.job-row-tags', tags(j).concat(h('span.job-sector', sectorName(j.sector)))),
      saveBtn(j, true),
    ]);
  }

  /* ---------- the board ---------- */
  const boards = [];
  function mountBoard(root) {
    const variant = root.getAttribute('data-board') || 'cards';
    const listBox = h('div.board-list.is-' + variant, { 'aria-live': 'polite' });
    const count = h('p.board-count');
    const qIn = h('input.board-q', { type: 'search', placeholder: 'Job title, skill or sector', 'aria-label': 'Search jobs', value: state.q, on: { input: (e) => { state.q = e.target.value; draw(); } } });
    const locSel = h('select.board-loc', { 'aria-label': 'Location', on: { change: (e) => { state.loc = e.target.value; draw(); } } });
    const sortSel = h('select.board-sort', { 'aria-label': 'Sort', on: { change: (e) => { state.sort = e.target.value; draw(); } } }, [h('option', { value: 'new' }, 'Newest first'), h('option', { value: 'pay' }, 'Highest pay first')]);
    const chipBox = h('div.board-sectors', { role: 'group', 'aria-label': 'Filter by sector' });
    const tools = h('div.board-tools', [h('label.board-search', [NP.icon('search'), qIn]), locSel, sortSel]);
    const limit = +(root.getAttribute('data-limit') || 0);
    let expanded = false;
    const more = h('button.btn.btn-ghost.board-more', { type: 'button', on: { click: () => { expanded = !expanded; draw(); if (!expanded) NP.scrollTo(root.closest('section') || root); } } });
    root.innerHTML = '';
    root.append(tools, chipBox, count, listBox, more);

    function drawChips() {
      const used = new Set(list().map((j) => j.sector));
      chipBox.innerHTML = '';
      [{ id: '', name: 'All sectors' }].concat(D().sectors.filter((s) => used.has(s.id))).forEach((s) => {
        const n = s.id ? list().filter((j) => j.sector === s.id).length : list().length;
        chipBox.appendChild(h('button.board-chip', { type: 'button', 'aria-pressed': String(state.sector === s.id), on: { click: () => { state.sector = s.id; draw(); } } }, [s.short || s.name, h('span', String(n))]));
      });
    }
    function draw() {
      qIn.value = state.q;
      locSel.innerHTML = '';
      [''].concat(locations()).forEach((l) => locSel.appendChild(h('option', { value: l, selected: state.loc === l }, l || 'Anywhere')));
      sortSel.value = state.sort;
      drawChips();
      const res = results();
      count.textContent = res.length === list().length && !state.q && !state.loc && !state.sector ? list().length + ' open roles' : res.length + ' of ' + list().length + ' roles match';
      listBox.innerHTML = '';
      if (!res.length) {
        more.hidden = true;
        listBox.appendChild(h('div.board-empty', [h('p', [h('strong', 'Nothing matches that yet. '), 'New roles come in every week, and many are filled before they are posted.']),
          h('div.board-empty-acts', [h('button.btn.btn-main', { type: 'button', on: { click: () => { state.q = ''; state.loc = ''; state.sector = ''; draw(); } } }, 'Show every role'),
            h('button.btn.btn-ghost', { type: 'button', 'data-book': 'career' }, 'Talk to Ms Naseem instead')])]));
        return;
      }
      const filtered = !!(state.q || state.loc || state.sector);
      const cut = limit && !expanded && !filtered && res.length > limit + 1;
      (cut ? res.slice(0, limit) : res).forEach((j) => listBox.appendChild(variant === 'rows' ? row(j) : card(j)));
      more.hidden = !(limit && !filtered && res.length > limit + 1);
      more.textContent = expanded ? 'Show fewer roles' : 'Show all ' + res.length + ' roles';
    }
    boards.push(draw);
    draw();
    return draw;
  }
  const redraw = () => boards.forEach((d) => d());
  NP.on('saved:changed', drawTrays);
  NP.on('posted:changed', redraw);
  NP.on('store:changed', (k) => { if (k === 'posted' || k === 'saved') { redraw(); drawTrays(); } });

  function search(q, loc, opts) {
    state.q = q || ''; state.loc = loc || ''; if (!opts || !opts.keepSector) state.sector = '';
    redraw();
    const b = NP.$('[data-board]');
    if (b) NP.scrollTo(b.closest('section') || b);
  }
  function filterSector(id) { state.sector = id; state.q = ''; redraw(); const b = NP.$('[data-board]'); if (b) NP.scrollTo(b.closest('section') || b); }

  /* ---------- search boxes with live suggestions ---------- */
  function wireSearch(form) {
    const q = form.querySelector('[name="q"]');
    const loc = form.querySelector('[name="loc"]');
    if (loc && loc.tagName === 'SELECT' && loc.options.length < 2) locations().forEach((l) => loc.appendChild(h('option', { value: l }, l)));
    const box = h('div.suggest', { role: 'listbox', hidden: true });
    (form.querySelector('.search-field') || form).appendChild(box);
    let items = [], cur = -1;
    function show() {
      const v = q.value.trim();
      if (v.length < 2) { box.hidden = true; return; }
      const res = results({ q: v, loc: loc ? loc.value : '', sector: '', sort: 'new' });
      box.innerHTML = '';
      items = res.slice(0, 5).map((j) => h('button.suggest-item', { type: 'button', role: 'option', on: { mousedown: (e) => e.preventDefault(), click: () => { box.hidden = true; open(j.id); } } },
        [h('strong', j.title), h('span', j.location + ', ' + salaryText(j))]));
      items.forEach((i) => box.appendChild(i));
      box.appendChild(h('button.suggest-all', { type: 'button', on: { mousedown: (e) => e.preventDefault(), click: () => { box.hidden = true; search(v, loc ? loc.value : ''); } } },
        res.length ? 'See all ' + res.length + ' matching roles' : 'No exact match. See every open role'));
      cur = -1;
      box.hidden = false;
    }
    q.setAttribute('autocomplete', 'off');
    q.addEventListener('input', show);
    q.addEventListener('focus', show);
    q.addEventListener('blur', () => setTimeout(() => { box.hidden = true; }, 120));
    q.addEventListener('keydown', (e) => {
      if (box.hidden || !items.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items.forEach((it, i) => it.classList.toggle('is-active', i === cur));
      } else if (e.key === 'Enter' && cur > -1) { e.preventDefault(); items[cur].click(); } else if (e.key === 'Escape') box.hidden = true;
    });
    form.addEventListener('submit', (e) => { e.preventDefault(); box.hidden = true; q.blur(); search(q.value, loc ? loc.value : ''); });
  }

  /* ---------- the job card pop-up ---------- */
  function open(id) {
    const j = get(id);
    if (!j) return;
    const order = results().map((x) => x.id);
    const i = order.indexOf(id);
    const n = (k) => order[(i + k + order.length) % order.length];
    const proof = NP.review('afsana');
    const poster = j.poster === false || j.mine ? null : NP.img('posters/' + j.id + '.webp');
    const body = h('div.jsheet', [
      h('div.jsheet-side', poster ? [
        h('button.jsheet-poster', { type: 'button', on: { click: () => NP.poster(j) }, 'aria-label': 'Open the vacancy poster for ' + j.title }, h('img', { src: NP.img('posters/' + j.id + '-sm.webp'), alt: 'Vacancy poster for ' + j.title + ' from Nashas Power Jobs', width: 360, height: 540, loading: 'lazy' })),
        h('p.jsheet-cap', 'As posted on our socials. Select to enlarge.'),
      ] : [h('div.jsheet-blank', [h('img', { src: NP.img('logo/mark.png'), alt: '', width: 63, height: 60 }), h('p', j.mine ? 'Posted through this website' + (j.company && j.showCompany ? ' by ' + j.company : '') + '.' : 'Nashas Power Jobs')])]),
      h('div.jsheet-body', [
        h('div.jsheet-meta', [h('span.job-sector', sectorName(j.sector)), h('span.job-ref', j.ref)].concat(tags(j))),
        h('h2.sheet-title', j.title),
        j.level ? h('p.jsheet-level', j.level) : null,
        h('dl.jsheet-facts', [
          h('div', [h('dt', 'Location'), h('dd', j.location)]),
          h('div', [h('dt', 'Type'), h('dd', j.type || 'Full time')]),
          h('div', [h('dt', 'Salary'), h('dd', salaryText(j))]),
        ]),
        h('p.jsheet-sum', j.summary),
        j.reqs && j.reqs.length ? h('div.jsheet-block', [h('h3', 'What they are looking for'), h('ul.jsheet-list', j.reqs.map((r) => h('li', [NP.icon('check'), r])))]) : null,
        j.duties && j.duties.length ? h('div.jsheet-block', [h('h3', 'What you will do'), h('ul.jsheet-list', j.duties.map((r) => h('li', [NP.icon('check'), r])))]) : null,
        j.offers && j.offers.length ? h('div.jsheet-block', [h('h3', 'What it offers'), h('ul.jsheet-list', j.offers.map((r) => h('li', [NP.icon('check'), r])))]) : null,
        h('div.jsheet-apply', [
          h('h3', 'How to apply'),
          h('ol.apply-steps', [
            h('li', [h('div', [h('strong', 'Send your CV to the team'), h('p', 'By email or WhatsApp, with the reference ' + j.ref + '. We do not take CV uploads on the website.')]),
              h('div.apply-acts', [
                h('a.btn.btn-main.btn-sm', { href: NP.mail('CV for ' + j.title + ' (' + j.ref + ')', 'Hello Nashas Power Jobs,\n\nPlease find my CV attached for the ' + j.title + ' role in ' + j.location + ' (' + j.ref + ').\n\nThank you.') }, [NP.icon('mail'), 'Email your CV']),
                h('a.btn.btn-ghost.btn-sm', { href: NP.wa('Hello Nashas Power Jobs, I would like to apply for ' + j.title + ' in ' + j.location + ' (' + j.ref + '). I am sending my CV here.'), target: '_blank', rel: 'noopener' }, [NP.brandIcon('whatsapp'), 'Send on WhatsApp']),
              ])]),
            h('li', [h('div', [h('strong', 'Request a meeting with Ms Naseem'), h('p', 'Pick a free time in her diary to talk the role through.')]),
              h('div.apply-acts', [h('button.btn.btn-ghost.btn-sm', { type: 'button', 'data-book': 'application', 'data-job': j.id }, [NP.icon('cal'), 'Request a meeting'])])]),
          ]),
        ]),
        h('div.jsheet-tools', [saveBtn(j), h('a.jsheet-share', { href: 'https://wa.me/?text=' + encodeURIComponent(j.title + ', ' + j.location + ' (' + j.ref + '), through Nashas Power Jobs: ' + location.href.split('#')[0] + '#job=' + j.id), target: '_blank', rel: 'noopener' }, [NP.icon('share'), 'Share with a friend'])]),
        h('figure.jsheet-proof', [NP.stars(5), h('blockquote', '“' + proof.lead + '”'), h('figcaption', [proof.name, ', Google review'])]),
      ]),
      order.length > 1 && i > -1 ? h('div.sheet-nav', [
        h('button.sheet-step', { type: 'button', on: { click: () => open(n(-1)) } }, [NP.icon('back'), get(n(-1)).title]),
        h('button.sheet-step', { type: 'button', on: { click: () => open(n(1)) } }, [get(n(1)).title, NP.icon('arrow')]),
      ]) : null,
    ]);
    NP.sheet(body, { label: j.title, className: 'is-job' });
    try { history.replaceState(null, '', '#job=' + j.id); } catch (e) { /* file:// */ }
  }

  /* ---------- shortlist trays ([data-shortlist]) ---------- */
  function drawTrays() {
    NP.$$('[data-shortlist]').forEach((tray) => {
      const ids = saved().filter((id) => get(id));
      tray.hidden = !ids.length;
      tray.classList.toggle('has-items', !!ids.length);
      const n = tray.querySelector('[data-shortlist-count]');
      if (n) n.textContent = String(ids.length);
    });
  }
  function shortlistSheet() {
    const ids = saved().filter((id) => get(id));
    const body = h('div.slsheet', [
      h('h2.sheet-title', 'Your shortlist'),
      h('p.slsheet-sub', ids.length ? 'Send one CV for all of them, then talk them through with Ms Naseem.' : 'Nothing saved yet. Use Shortlist on any job to keep it here.'),
      h('ul.slsheet-list', ids.map((id) => { const j = get(id); return h('li', [h('button.slsheet-job', { type: 'button', on: { click: () => open(id) } }, [h('strong', j.title), h('span', j.location + ', ' + salaryText(j))]),
        h('button.slsheet-x', { type: 'button', 'aria-label': 'Remove ' + j.title, on: { click: () => { toggleSave(id); shortlistSheet(); } } }, NP.icon('close'))]); })),
      ids.length ? h('div.sheet-actions', [
        h('a.btn.btn-main', { href: shortlistMail(ids) }, [NP.icon('mail'), 'Email one CV for all ' + ids.length]),
        h('a.btn.btn-ghost', { href: shortlistWa(ids), target: '_blank', rel: 'noopener' }, [NP.brandIcon('whatsapp'), 'Send on WhatsApp']),
        h('button.btn.btn-ghost', { type: 'button', 'data-book': 'career' }, [NP.icon('cal'), 'Talk them through with Ms Naseem']),
      ]) : null,
      h('p.slsheet-note', 'Your shortlist stays in this browser. The CV goes to the team by email or WhatsApp, never to this website.'),
    ]);
    NP.sheet(body, { label: 'Your shortlist', className: 'is-shortlist' });
  }

  /* ---------- clicks ---------- */
  document.addEventListener('click', (e) => {
    const sv = e.target.closest('[data-save]');
    if (sv) { e.preventDefault(); toggleSave(sv.getAttribute('data-save')); return; }
    const jb = e.target.closest('[data-job]:not([data-book])');
    if (jb) { e.preventDefault(); open(jb.getAttribute('data-job')); return; }
    const sec = e.target.closest('[data-sector-filter]');
    if (sec) { e.preventDefault(); NP.closeSheet && NP.closeSheet(); filterSector(sec.getAttribute('data-sector-filter')); return; }
    const sq = e.target.closest('[data-search-term]');
    if (sq) { e.preventDefault(); search(sq.getAttribute('data-search-term'), ''); return; }
    const sl = e.target.closest('[data-shortlist-open]');
    if (sl) { e.preventDefault(); shortlistSheet(); }
  });

  NP.jobs = {
    list, get, results, locations, search, filterSector, open, toggleSave, saved, posted, sectorName, salaryText,
    init() {
      NP.$$('[data-board]').forEach(mountBoard);
      NP.$$('form[data-search]').forEach(wireSearch);
      drawTrays();
      const m = location.hash.match(/^#job=([\w-]+)/);
      if (m && get(m[1])) setTimeout(() => open(m[1]), 400);
    },
    card, row,
  };
})();
