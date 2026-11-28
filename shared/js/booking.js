/* "Request a meeting with Ms Naseem": the widget both concepts mount in [data-booking].
   Steps: 1 what it is about (and which job), 2 how and when (meeting type, month, free times from the diary),
   3 your details (and whether the CV is with the team yet: it is never uploaded here), 4 the request ticket.
   Free times come from NP.diary, so a request, or Ms Naseem closing a slot on the desk, shows here at once. */
(() => {
  const NP = window.NP;
  const { h } = NP;
  const D = () => NP.data;
  const STEPS = ['Topic', 'Time', 'Your details'];
  let api = null;

  function mount(root) {
    const lead = NP.store.get('lead', {}) || {};
    const fresh = () => ({
      step: 1, purpose: '', jobId: '', meet: 'office', month: (() => { const d = NP.today(); d.setDate(1); return d; })(), date: null, time: null,
      name: lead.name || '', phone: lead.phone || '', email: lead.email || '', company: lead.company || '', cv: '', note: '', consent: false, err: {},
    });
    let s = fresh();
    let rec = null;

    root.classList.add('bk');
    root.innerHTML = '';
    const side = h('aside.bk-side');
    const main = h('div.bk-main', { 'aria-live': 'polite' });
    root.append(side, main);

    function setStep(n, noScroll) {
      s.step = n;
      root.dataset.step = n;
      render();
      if (!noScroll) {
        const top = root.getBoundingClientRect().top;
        if (top < 0 || top > innerHeight * 0.5) NP.scrollTo(scrollY + top - 96);
      }
      const f = main.querySelector('h3');
      if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
    }

    const fact = (k, v, empty) => h('div' + (empty ? '.is-empty' : ''), [h('dt', k), h('dd', v)]);
    function renderSide() {
      side.innerHTML = '';
      const n = D().naseem, m = NP.diary.meet(s.meet);
      const job = s.jobId && NP.jobs ? NP.jobs.get(s.jobId) : null;
      side.append(
        h('div.bk-who', [h('img', { src: NP.img('people/naseem-face.webp'), alt: '', width: 72, height: 72 }), h('div', [h('strong', n.name), h('span', n.role)])]),
        h('dl.bk-facts', [
          fact('Topic', s.purpose ? NP.diary.purpose(s.purpose).label + (job ? ': ' + job.title : '') : 'Not chosen yet', !s.purpose),
          fact('Meeting', m.name + ', ' + NP.dur(m.dur)),
          fact('When', s.date && s.time != null ? NP.shortDate(s.date) + ', ' + NP.clock(s.time) : 'Pick a free time', !(s.date && s.time != null)),
        ]),
        s.step < 4 ? h('ol.bk-progress', STEPS.map((name, i) => h('li', { class: i + 1 < s.step ? 'is-done' : i + 1 === s.step ? 'is-now' : '', 'aria-current': i + 1 === s.step ? 'step' : null }, [h('span.bk-progress-n', String(i + 1)), h('span', name)]))) : h('span.bk-spacer'),
        h('p.bk-small', 'Your request holds the time in Ms Naseem’s diary straight away. The team confirms it on WhatsApp.'),
      );
    }

    function nav(back, next, label, ok) {
      return h('div.bk-nav', [
        back ? h('button.bk-back', { type: 'button', on: { click: () => setStep(s.step - 1) } }, [NP.icon('back'), 'Back']) : h('span'),
        h('button.btn.btn-main.bk-next', { type: 'button', 'aria-disabled': String(!ok), on: { click: next } }, label),
      ]);
    }
    const err = (k) => (s.err[k] ? h('p.bk-err', { role: 'alert' }, s.err[k]) : null);
    const chips = (list, cur, set) => h('div.bk-chips', list.map((x) => {
      const id = typeof x === 'string' ? x : x.id, label = typeof x === 'string' ? x : x.label;
      return h('button.bk-chip', { type: 'button', 'aria-pressed': String(cur === id), on: { click: () => { set(id); s.err = {}; render(); } } }, label);
    }));

    function step1() {
      const grid = h('div.bk-topics', D().purposes.map((p) => h('button.bk-topic', { type: 'button', 'aria-pressed': String(s.purpose === p.id), on: { click: () => { s.purpose = p.id; s.err = {}; render(); } } },
        [h('strong', p.label), h('span', p.note)])));
      const jobs = NP.jobs ? NP.jobs.list() : [];
      const pick = s.purpose === 'application' ? h('label.bk-lab', [h('span', 'Which job?'),
        h('select.bk-input', { on: { change: (e) => { s.jobId = e.target.value; s.err = {}; render(); } } },
          [h('option', { value: '' }, 'Choose the job')].concat(jobs.map((j) => h('option', { value: j.id, selected: s.jobId === j.id }, j.title + ', ' + j.location + ' (' + j.ref + ')')))), err('jobId')]) : null;
      return [h('h3.bk-h', 'What would you like to talk about?'), h('p.bk-sub', 'Pick the closest. It tells Ms Naseem what to have ready.'), grid, err('purpose'), pick,
        nav(false, () => {
          const e = {};
          if (!s.purpose) e.purpose = 'Pick a topic.';
          if (s.purpose === 'application' && !s.jobId) e.jobId = 'Choose the job you applied for.';
          s.err = e; if (Object.keys(e).length) { render(); return; }
          setStep(2);
        }, 'Next: pick a time', !!s.purpose && (s.purpose !== 'application' || !!s.jobId))];
    }

    function step2() {
      const tabs = h('div.bk-meets', { role: 'group', 'aria-label': 'How would you like to meet?' }, D().meetings.map((m) =>
        h('button.bk-meet', { type: 'button', 'aria-pressed': String(s.meet === m.id), on: { click: () => { s.meet = m.id; s.err = {}; render(); } } },
          [NP.icon(m.icon), h('span', [h('strong', m.name), h('small', m.note + ', ' + NP.dur(m.dur))])])));
      /* six weeks from this Monday, so the diary always shows weeks ahead, whatever the date (no empty month ends) */
      const start = (() => { const d = NP.today(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; })();
      const cells = [];
      for (let i = 0; i < 42; i++) {
        const day = NP.addDays(start, i), iso = NP.iso(day);
        const st = NP.diary.dayState(iso);
        const mon = i === 0 || day.getDate() === 1 ? h('small', NP.MONTHS[day.getMonth()].slice(0, 3)) : null;
        cells.push(h('button.bk-day.is-' + st, { type: 'button', disabled: st !== 'open', 'aria-pressed': String(s.date === iso), 'aria-label': NP.longDate(iso) + (st === 'open' ? ', free times' : st === 'full' ? ', fully booked' : ', not available'), on: { click: () => { s.date = iso; s.time = null; s.err = {}; render(); } } },
          [mon, String(day.getDate()), iso === NP.iso(NP.today()) ? h('i.bk-today', { 'aria-hidden': 'true' }) : null]));
      }
      const end = NP.addDays(start, 41);
      const cal = h('div.bk-cal', [
        h('div.bk-cal-head', [h('strong', 'Next six weeks'), h('span.bk-range', start.getDate() + ' ' + NP.MONTHS[start.getMonth()].slice(0, 3) + ' to ' + end.getDate() + ' ' + NP.MONTHS[end.getMonth()].slice(0, 3))]),
        h('div.bk-dow', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => h('span', d))),
        h('div.bk-days', cells),
      ]);
      const times = s.date ? NP.diary.free(s.date) : [];
      const timeCol = h('div.bk-times', [
        h('p.bk-times-h', s.date ? NP.longDate(s.date) : 'Pick a day'),
        s.date ? (times.length ? h('div.bk-time-list', times.map((t) => h('button.bk-time', { type: 'button', 'aria-pressed': String(s.time === t), on: { click: () => { s.time = t; s.err = {}; render(); } } }, NP.clock(t))))
          : h('p.bk-small', 'That day has just filled up. Pick another.'))
          : h('p.bk-small', 'Days with free times are marked. Ms Naseem meets Monday to Saturday.'),
        err('time'),
      ]);
      return [h('h3.bk-h', 'How and when?'), h('p.bk-sub', 'Times shown are free in Ms Naseem’s diary right now.'), tabs,
        h('div.bk-pick', [cal, timeCol]),
        nav(true, () => { if (!(s.date && s.time != null)) { s.err = { time: 'Pick a day and a time.' }; render(); return; } setStep(3); }, 'Next: your details', !!(s.date && s.time != null))];
    }

    function field(label, k, attrs) {
      return h('label.bk-lab' + (s.err[k] ? '.has-err' : ''), [h('span', label), h('input.bk-input', Object.assign({ value: s[k] || '', on: { input: (e) => { s[k] = e.target.value; } } }, attrs || {})), err(k)]);
    }
    function step3() {
      const hiring = s.purpose === 'hiring';
      const job = s.jobId && NP.jobs ? NP.jobs.get(s.jobId) : null;
      const cvBox = hiring ? null : h('fieldset.bk-field.bk-cv', [
        h('legend', 'Is your CV with the team?'),
        h('p.bk-small', 'CVs are not uploaded on this website. Send yours to the team by email or WhatsApp, so Ms Naseem has read it before you meet.'),
        chips([{ id: 'email', label: 'Yes, by email' }, { id: 'whatsapp', label: 'Yes, on WhatsApp' }, { id: 'later', label: 'Not yet' }], s.cv, (v) => { s.cv = v; }),
        s.cv === 'later' ? h('div.bk-cvsend', [
          h('a.btn.btn-ghost.btn-sm', { href: NP.mail('CV' + (job ? ' for ' + job.title + ' (' + job.ref + ')' : ''), 'Hello Nashas Power Jobs,\n\nPlease find my CV attached' + (job ? ' for the ' + job.title + ' role (' + job.ref + ')' : '') + '.\n\n' + (s.name || '')) }, [NP.icon('mail'), 'Email your CV']),
          h('a.btn.btn-ghost.btn-sm', { href: NP.wa('Hello Nashas Power Jobs, I am sending my CV' + (job ? ' for the ' + job.title + ' role (' + job.ref + ')' : '') + '.'), target: '_blank', rel: 'noopener' }, [NP.brandIcon('whatsapp'), 'Send on WhatsApp']),
        ]) : null,
        err('cv'),
      ]);
      return [h('h3.bk-h', 'Who is the meeting with?'), h('p.bk-sub', 'The team confirms on WhatsApp, so a working number matters most.'),
        h('div.bk-row', [field('Your name', 'name', { autocomplete: 'name' }), field('Mobile (WhatsApp)', 'phone', { type: 'tel', autocomplete: 'tel', inputmode: 'tel', placeholder: '07xx xxx xxx' })]),
        h('div.bk-row', [hiring ? field('Company', 'company', { autocomplete: 'organization' }) : null, field('Email (optional)', 'email', { type: 'email', autocomplete: 'email' })]),
        cvBox,
        h('label.bk-lab', [h('span', hiring ? 'Roles you are hiring for (optional)' : 'Anything Ms Naseem should know? (optional)'), h('textarea.bk-input', { rows: 2, on: { input: (e) => { s.note = e.target.value; } } }, s.note)]),
        h('label.bk-consent' + (s.err.consent ? '.has-err' : ''), [h('input', { type: 'checkbox', checked: s.consent, on: { change: (e) => { s.consent = e.target.checked; } } }), h('span', 'Nashas Power Jobs may contact me about this meeting.')]), err('consent'),
        nav(true, () => {
          const e = {};
          if (!s.name.trim()) e.name = 'Tell us your name.';
          if (!NP.phoneOk(s.phone)) e.phone = 'A Kenyan number, for example 0712 345 678.';
          if (!NP.emailOk(s.email.trim())) e.email = 'That email does not look right.';
          if (hiring && !s.company.trim()) e.company = 'Which company is hiring?';
          if (!hiring && !s.cv) e.cv = 'Tell us where your CV is, or pick “Not yet”.';
          if (!s.consent) e.consent = 'Tick this so the team can reply.';
          s.err = e; if (Object.keys(e).length) { render(); return; }
          const r = NP.diary.request(s, 'Website');
          if (!r) { s.time = null; s.err = { time: 'Someone requested that time a moment ago. Pick another.' }; setStep(2); return; }
          rec = r;
          setStep(4);
          NP.toast('Request ' + rec.ref + ' is in Ms Naseem’s diary');
        }, 'Send the request', true)];
    }

    function step4() {
      const hiring = rec.purpose === 'hiring';
      return [h('div.bk-ticket', [
        h('div.bk-ticket-top', [h('span.bk-ticket-tag', [NP.icon('cal'), rec.ref]), h('h3.bk-h', 'Requested, ' + NP.firstName(rec.name) + '.'),
          h('p.bk-sub', rec.meetName + ' with Ms Naseem, ' + NP.diary.when(rec) + '. The time is held for you while the team confirms.')]),
        h('ol.bk-next-steps', [
          h('li', [h('strong', 'Confirmation. '), 'The team confirms on WhatsApp, usually within the same working day.']),
          hiring ? h('li', [h('strong', 'Before you meet. '), 'Have the roles, numbers and start dates to hand. Posting them on the jobs board helps.'])
            : h('li', [h('strong', 'Your CV. '), rec.cv === 'later' ? 'Send it before the meeting, by email to ' + D().brand.email + ' or on WhatsApp.' : 'Thank you. Ms Naseem reads it before you meet.']),
          h('li', [h('strong', rec.meet === 'office' ? 'Finding us. ' : 'The call. '), rec.meet === 'office' ? 'The office is inside Tudor Water Sports, Tom Mboya Road.' : rec.meet === 'video' ? 'The link comes on WhatsApp before the meeting.' : 'Ms Naseem calls you on ' + rec.phone + '.']),
        ]),
        h('div.bk-ticket-actions', [
          h('button.btn.btn-main', { type: 'button', on: { click: () => NP.download(rec.ref + '.ics', NP.diary.ics(rec), 'text/calendar') } }, [NP.icon('cal'), 'Add to calendar']),
          h('a.btn.btn-ghost', { href: NP.wa(NP.diary.waText(rec)), target: '_blank', rel: 'noopener' }, [NP.brandIcon('whatsapp'), 'Send on WhatsApp']),
          !hiring && rec.cv === 'later' ? h('a.btn.btn-ghost', { href: NP.mail('CV for my meeting with Ms Naseem (' + rec.ref + ')', 'Hello Nashas Power Jobs,\n\nMy CV is attached for the meeting on ' + NP.diary.when(rec) + '.\n\n' + rec.name) }, [NP.icon('mail'), 'Email your CV']) : null,
        ]),
        h('p.bk-small', ['Demo: nothing has left this browser. ', h('button.bk-link', { type: 'button', 'data-desk': 'diary' }, 'See it in Ms Naseem’s diary'), '. ', h('button.bk-link', { type: 'button', on: { click: () => { s = fresh(); rec = null; setStep(1); } } }, 'Request another meeting')]),
      ])];
    }

    function render() {
      renderSide();
      main.innerHTML = '';
      const parts = s.step === 1 ? step1() : s.step === 2 ? step2() : s.step === 3 ? step3() : step4();
      parts.filter(Boolean).forEach((p) => main.appendChild(p));
    }

    /* the diary changed (a request elsewhere, or Ms Naseem on the desk): redraw the calendar if it is showing */
    NP.on('diary:changed', () => {
      if (s.step !== 2) return;
      if (s.date && s.time != null && NP.diary.stateOf(s.date, s.time).state !== 'free') { s.time = null; s.err = { time: 'That time has just been taken. Pick another.' }; }
      render();
    });

    root.dataset.step = 1;
    render();

    return {
      preset(p) {
        p = p || {};
        if (s.step >= 4) { s = fresh(); rec = null; }
        if (p.purpose) s.purpose = p.purpose;
        if (p.jobId) { s.jobId = p.jobId; s.purpose = 'application'; }
        if (p.meet) s.meet = p.meet;
        if (p.date && p.time != null && NP.diary.stateOf(p.date, p.time).state === 'free') {
          s.date = p.date; s.time = p.time;
          const d = NP.fromIso(p.date); d.setDate(1); s.month = d;
        }
        s.err = {};
        setStep(s.purpose ? (s.date && s.time != null ? 3 : 2) : 1, true);
      },
    };
  }

  function open(preset) {
    const root = NP.$('[data-booking]');
    if (!root) return;
    if (!api) api = mount(root);
    if (preset) api.preset(preset);
    NP.scrollTo(preset && (preset.purpose || preset.jobId) ? root : (root.closest('section') || root));
  }

  /* any [data-book] on the page: data-book="career|application|prep|hiring", data-job, data-meet */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-book]');
    if (!b) return;
    e.preventDefault();
    const p = {};
    if (b.getAttribute('data-book')) p.purpose = b.getAttribute('data-book');
    if (b.getAttribute('data-job')) p.jobId = b.getAttribute('data-job');
    if (b.getAttribute('data-meet')) p.meet = b.getAttribute('data-meet');
    if (NP.closeSheet) NP.closeSheet();
    open(p);
  });

  NP.book = { init() { const root = NP.$('[data-booking]'); if (root && !api) api = mount(root); }, open };
})();
