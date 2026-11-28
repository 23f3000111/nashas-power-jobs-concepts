/* The team desk: what Ms Naseem and the team see. Three tabs:
   - Ms Naseem's diary: a week of 30 minute slots. Requests arrive here the moment a visitor sends one; she confirms or
     declines, and closes or opens any time. The website calendar follows straight away.
   - Job listings: vacancies employers posted through the site (take one down or put it back).
   - Leads and chats: who started a chat, what they asked about, questions passed on, transcripts.
   In this demo the records live in the browser (localStorage). */
(() => {
  const NP = window.NP;
  const { h } = NP;

  const all = () => NP.store.get('desk', []);
  function add(kind, rec) {
    const list = all();
    const same = (r) => (kind === 'lead' && r.kind === 'lead' && r.phone && rec.phone && r.phone.replace(/\D/g, '') === rec.phone.replace(/\D/g, ''))
      || (kind === 'chat' && r.kind === 'chat' && r.chatId === rec.chatId);
    const i = list.findIndex(same);
    if (i > -1) {
      const old = list[i];
      list[i] = Object.assign({}, old, rec, kind === 'lead' ? { interests: Array.from(new Set((old.interests || []).concat(rec.interests || []))) } : {}, { updated: new Date().toISOString() });
    } else list.unshift(Object.assign({ id: Math.random().toString(36).slice(2, 9), kind, created: new Date().toISOString() }, rec));
    NP.store.set('desk', list.slice(0, 300));
    refresh();
  }

  const SAMPLE_LISTING = { sample: true, ref: 'NPE-0000', title: 'Front Office Supervisor', location: 'Diani', sector: 'hospitality', company: 'Sample beach hotel', contact: 'Sample manager', phone: '0700 000 000', email: 'hr@example.com', positions: 2, start: 'Within a month', screen: true, file: { name: 'front-office-supervisor-JD.pdf' }, status: 'Live', created: '2026-11-24T10:20:00' };
  const SAMPLE_LEAD = { sample: true, kind: 'lead', name: 'Sample job seeker', phone: '0700 000 001', role: 'Looking for work', interests: ['Accounting jobs', 'CV help'], last: 'Do you have accountant jobs in Mtwapa?', created: '2026-11-26T15:05:00' };

  let dlg = null, tab = 'diary', week = 0, picked = null;
  const cell = (x) => h('td', x);
  const table = (head, rows) => h('div.dk-scroll', h('table.dk-table', [h('thead', h('tr', head.map((x) => h('th', { scope: 'col' }, x)))), h('tbody', rows)]));

  function monday(offset) { const d = NP.today(); const back = (d.getDay() + 6) % 7; return NP.addDays(d, -back + offset * 7); }

  function diaryTab() {
    const start = monday(week);
    const days = Array.from({ length: 6 }, (_, i) => NP.iso(NP.addDays(start, i)));
    const times = NP.diary.grid(days[0]);
    const box = h('div.dk-diary');
    const head = h('div.dk-weekbar', [
      h('div.dk-weeknav', [
        h('button.dk-tool', { type: 'button', disabled: week <= 0, 'aria-label': 'Previous week', on: { click: () => { week--; picked = null; refresh(); } } }, NP.icon('back')),
        h('strong', 'Week of ' + NP.shortDate(days[0])),
        h('button.dk-tool', { type: 'button', disabled: week >= 5, 'aria-label': 'Next week', on: { click: () => { week++; picked = null; refresh(); } } }, NP.icon('arrow')),
      ]),
      h('ul.dk-legend', [['free', 'Free'], ['requested', 'Requested'], ['confirmed', 'Confirmed'], ['busy', 'Busy (sample)'], ['blocked', 'Closed by Ms Naseem']].map(([k, l]) => h('li.is-' + k, l))),
    ]);
    const grid = h('div.dk-grid', { style: { gridTemplateColumns: '64px repeat(' + days.length + ', minmax(0, 1fr))' } });
    grid.appendChild(h('span.dk-gh'));
    days.forEach((d) => grid.appendChild(h('span.dk-gh', { class: d === NP.iso(NP.today()) ? 'is-today' : '' }, NP.shortDate(d))));
    times.forEach((t) => {
      grid.appendChild(h('span.dk-gt', NP.clock(t)));
      days.forEach((d) => {
        const inDay = NP.diary.grid(d).includes(t);
        if (!inDay) { grid.appendChild(h('span.dk-slot.is-none')); return; }
        const st = NP.diary.stateOf(d, t);
        const label = st.state === 'requested' || st.state === 'confirmed' ? st.req.name : st.state === 'busy' ? st.label : st.state === 'blocked' ? 'Closed' : st.state === 'past' ? '' : 'Free';
        grid.appendChild(h('button.dk-slot.is-' + st.state, { type: 'button', disabled: st.state === 'past', 'aria-pressed': String(!!(picked && picked.date === d && picked.time === t)),
          title: st.state === 'free' ? 'Close this time' : st.state === 'blocked' || st.state === 'busy' ? 'Open this time' : st.state === 'past' ? '' : 'See the request',
          on: { click: () => {
            if (st.state === 'requested' || st.state === 'confirmed') { picked = { date: d, time: t }; refresh(); return; }
            const r = NP.diary.toggle(d, t);
            NP.toast(r === 'blocked' ? NP.shortDate(d) + ', ' + NP.clock(t) + ' closed on the website' : NP.shortDate(d) + ', ' + NP.clock(t) + ' is open on the website');
          } } }, label));
      });
    });
    box.append(head, h('p.dk-hint', 'Select a free time to close it, or a closed or busy time to open it. The website calendar changes at once, in every open tab.'), grid);

    const reqs = NP.diary.requests().filter((r) => r.status === 'Requested' || r.status === 'Confirmed').sort((a, b) => (a.date + String(a.time).padStart(4, '0')).localeCompare(b.date + String(b.time).padStart(4, '0')));
    const pick = picked ? reqs.find((r) => r.date === picked.date && r.time === picked.time) : null;
    const actions = (r) => h('div.dk-acts', r.status === 'Requested'
      ? [h('button.dk-btn.is-ok', { type: 'button', on: { click: () => { NP.diary.setStatus(r.ref, 'Confirmed'); NP.toast(r.ref + ' confirmed'); } } }, 'Confirm'),
        h('a.dk-btn', { href: 'https://wa.me/' + r.phone.replace(/\D/g, '').replace(/^0/, '254') + '?text=' + encodeURIComponent('Hello ' + NP.firstName(r.name) + ', this is Nashas Power Jobs. Your meeting with Ms Naseem on ' + NP.diary.when(r) + ' is confirmed.'), target: '_blank', rel: 'noopener' }, 'WhatsApp'),
        h('button.dk-btn.is-no', { type: 'button', on: { click: () => { NP.diary.setStatus(r.ref, 'Declined'); picked = null; NP.toast(r.ref + ' declined; the time is free again'); } } }, 'Decline')]
      : [h('span.dk-status.is-ok', 'Confirmed'), h('button.dk-btn.is-no', { type: 'button', on: { click: () => { NP.diary.setStatus(r.ref, 'Cancelled'); picked = null; NP.toast(r.ref + ' cancelled; the time is free again'); } } }, 'Cancel')]);
    if (pick) {
      box.appendChild(h('div.dk-pick', [
        h('div', [h('strong', pick.name), h('span', ' ' + pick.phone + (pick.email ? ', ' + pick.email : '')), h('p', pick.meetName + ', ' + NP.diary.when(pick) + '. ' + pick.purposeLabel + (pick.jobTitle ? ': ' + pick.jobTitle : '') + '.'),
          h('p.dk-cv', pick.purpose === 'hiring' ? 'Employer' + (pick.company ? ': ' + pick.company : '') : pick.cv === 'email' ? 'CV sent by email' : pick.cv === 'whatsapp' ? 'CV sent on WhatsApp' : 'CV not sent yet'),
          pick.note ? h('p.dk-notes', pick.note) : null]),
        actions(pick),
      ]));
    }
    box.appendChild(h('h3.dk-h', 'Requests and meetings'));
    box.appendChild(reqs.length ? table(['When', 'Who', 'About', 'CV', 'From', ''], reqs.map((r) => h('tr', { class: r.status === 'Requested' ? 'is-new' : '' }, [
      cell([h('strong', NP.shortDate(r.date) + ', ' + NP.clock(r.time)), h('br'), h('small', r.meetName)]),
      cell([h('strong', r.name), h('br'), r.phone, r.company ? [h('br'), r.company] : null]),
      cell([r.purposeLabel, r.jobTitle ? [h('br'), h('small', r.jobTitle)] : null]),
      cell(r.purpose === 'hiring' ? 'Employer' : r.cv === 'email' ? 'By email' : r.cv === 'whatsapp' ? 'On WhatsApp' : h('span.dk-warn', 'Not yet')),
      cell([r.source, h('br'), h('small', r.ref)]),
      cell(actions(r)),
    ]))) : h('p.dk-empty', 'No requests yet. Request a meeting on the website and it lands here.'));
    return box;
  }

  function listingsTab() {
    const posted = NP.store.get('posted', []);
    const rows = posted.concat([SAMPLE_LISTING]);
    const box = h('div');
    box.appendChild(h('p.dk-hint', 'Jobs employers posted through the website. They go on the board at once, marked “Just posted”; take one down here and it leaves the board. The agency’s own ' + NP.data.jobs.length + ' roles are managed by the team as before.'));
    box.appendChild(table(['Job', 'Employer', 'Screening', 'Attached', 'Status', ''], rows.map((r) => h('tr', [
      cell([h('strong', r.title), r.sample ? h('span.dk-tag', 'Sample') : null, h('br'), h('small', r.location + ', ' + (r.positions || 1) + (r.positions > 1 ? ' people' : ' person') + ', start ' + String(r.start || '').toLowerCase()), h('br'), h('small', r.ref)]),
      cell([h('strong', r.company), h('br'), r.contact, h('br'), r.phone, h('br'), r.email]),
      cell(r.screen ? 'Screen and shortlist' : 'Listing only'),
      cell(r.file ? h('span.dk-chip.is-file', r.file.name) : h('small', 'Nothing attached')),
      cell(h('span.dk-status' + (r.status === 'Live' ? '.is-ok' : ''), r.status === 'Live' ? 'On the board' : 'Taken down')),
      cell(r.sample ? h('small', 'Not on the board') : h('button.dk-btn', { type: 'button', on: { click: () => {
        const list = NP.store.get('posted', []); const x = list.find((y) => y.id === r.id); if (!x) return;
        x.status = x.status === 'Live' ? 'Down' : 'Live'; NP.store.set('posted', list); NP.emit('posted:changed', x); refresh();
      } } }, r.status === 'Live' ? 'Take down' : 'Put back')),
    ]))));
    return box;
  }

  function leadsTab() {
    const list = all();
    const leads = list.filter((r) => r.kind === 'lead').concat([SAMPLE_LEAD]);
    const qs = list.filter((r) => r.kind === 'question');
    const chats = list.filter((r) => r.kind === 'chat');
    const box = h('div');
    box.appendChild(h('h3.dk-h', 'Chat leads'));
    box.appendChild(table(['First contact', 'Name and number', 'Here for', 'Asked about', 'Last said'], leads.map((r) => h('tr', [
      cell(NP.stamp(r.created)), cell([h('strong', r.name || 'Visitor'), r.sample ? h('span.dk-tag', 'Sample') : null, h('br'), r.phone || '', r.email ? [h('br'), r.email] : null]),
      cell(r.role || ''), cell(h('div.dk-chips', (r.interests || []).map((i) => h('span.dk-chip', i)))), cell(r.last || ''),
    ]))));
    if (qs.length) {
      box.appendChild(h('h3.dk-h', 'Questions passed to the team'));
      box.appendChild(table(['When', 'Who', 'Question'], qs.map((r) => h('tr', [cell(NP.stamp(r.created)), cell([h('strong', r.name || ''), h('br'), r.phone || '']), cell(r.text)]))));
    }
    box.appendChild(h('h3.dk-h', 'Conversations'));
    if (!chats.length) box.appendChild(h('p.dk-empty', 'No conversations yet. Open the chat, leave a name and number, and ask anything.'));
    chats.forEach((c) => box.appendChild(h('details.dk-chat', [h('summary', [h('strong', c.name || 'Visitor'), ' ', h('span', (c.messages || []).length + ' messages, ' + NP.stamp(c.updated || c.created))]),
      h('ol.dk-msgs', (c.messages || []).map((m) => h('li.is-' + m.who, [h('span', m.who === 'bot' ? 'Kazi' : c.name || 'Visitor'), m.text])))])));
    return box;
  }

  function csv() {
    const rows = NP.diary.requests();
    const head = ['ref', 'status', 'created', 'source', 'date', 'time', 'meeting', 'topic', 'job', 'name', 'phone', 'email', 'company', 'cv', 'note'];
    const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const lines = rows.map((r) => [r.ref, r.status, r.created, r.source, r.date, NP.clock(r.time), r.meetName, r.purposeLabel, r.jobTitle, r.name, r.phone, r.email, r.company, r.cv, r.note].map(q).join(','));
    NP.download('ms-naseem-meetings.csv', [head.join(',')].concat(lines).join('\n'), 'text/csv');
  }

  function build() {
    dlg = h('div.dk', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'dk-title', hidden: true, 'data-lenis-prevent': true, on: { click: (e) => { if (e.target === dlg) close(); } } });
    document.body.appendChild(dlg);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dlg && !dlg.hidden) close(); });
  }
  function refresh() {
    if (!dlg || dlg.hidden) return;
    const scroller = dlg.querySelector('.dk-body');
    const keep = scroller ? scroller.scrollTop : 0;
    const pending = NP.diary.requests().filter((r) => r.status === 'Requested').length;
    const live = NP.store.get('posted', []).filter((r) => r.status === 'Live').length;
    const leads = all().filter((r) => r.kind === 'lead').length;
    dlg.innerHTML = '';
    const body = h('div.dk-body', tab === 'diary' ? diaryTab() : tab === 'listings' ? listingsTab() : leadsTab());
    dlg.appendChild(h('div.dk-card', [
      h('header.dk-head', [h('img', { src: NP.img('logo/mark.png'), alt: '', width: 42, height: 40 }), h('div', [h('h2#dk-title', 'Team desk'), h('p', 'What Ms Naseem and the team see. In this demo it lives in your browser; open the site in a second tab to watch the calendar follow.')]),
        h('button.dk-close', { type: 'button', 'aria-label': 'Close the team desk', on: { click: close } }, NP.icon('close'))]),
      h('div.dk-bar', [h('div.dk-tabs', { role: 'tablist' }, [['diary', 'Ms Naseem’s diary', pending], ['listings', 'Job listings', live], ['leads', 'Leads and chats', leads]].map(([id, name, count]) =>
        h('button.dk-tab', { type: 'button', role: 'tab', 'aria-selected': String(tab === id), on: { click: () => { tab = id; picked = null; refresh(); } } }, [name, count ? h('span.dk-count', String(count)) : null]))),
      h('div.dk-tools', [h('button.dk-tool.is-text', { type: 'button', on: { click: csv } }, 'Export meetings (CSV)'), h('button.dk-tool.is-text', { type: 'button', on: { click: () => { ['desk', 'requests', 'overrides', 'posted', 'chat', 'lead', 'saved', 'employer'].forEach(NP.store.del); NP.toast('Demo data cleared'); NP.emit('diary:changed'); NP.emit('posted:changed'); NP.emit('saved:changed', {}); NP.emit('desk:cleared'); refresh(); } } }, 'Clear demo data')])]),
      body,
    ]));
    body.scrollTop = keep;
  }
  NP.on('diary:changed', refresh);
  NP.on('posted:changed', refresh);
  NP.on('store:changed', (k) => { if (k === 'desk') refresh(); });

  let lastFocus = null;
  /* open the diary on the week of the newest request; otherwise on the first week that still has times ahead */
  function startWeek() {
    const weekOf = (iso) => Math.floor((NP.fromIso(iso) - monday(0)) / (7 * 864e5));
    const r = NP.diary.requests().find((x) => x.status === 'Requested' || x.status === 'Confirmed');
    if (r) return Math.max(0, Math.min(5, weekOf(r.date)));
    for (let w = 0; w < 2; w++) {
      const start = monday(w);
      for (let i = 0; i < 6; i++) { const d = NP.iso(NP.addDays(start, i)); if (NP.diary.day(d).some((x) => x.state !== 'past')) return w; }
    }
    return 0;
  }
  function open(t) {
    if (!dlg) build();
    if (t) tab = t;
    if (tab === 'diary') { week = startWeek(); picked = null; }
    lastFocus = document.activeElement;
    dlg.hidden = false;
    document.documentElement.classList.add('dk-open');
    if (NP.lenis) NP.lenis.stop();
    refresh();
    const c = dlg.querySelector('.dk-close'); if (c) c.focus();
  }
  function close() {
    if (!dlg) return;
    dlg.hidden = true;
    document.documentElement.classList.remove('dk-open');
    if (NP.lenis && !document.documentElement.classList.contains('sheet-open')) NP.lenis.start();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener('click', (e) => { const t = e.target.closest('[data-desk]'); if (t) { e.preventDefault(); NP.closeSheet && NP.closeSheet(); open(t.getAttribute('data-desk') || 'diary'); } });

  NP.desk = { add, all, open, close };
})();
