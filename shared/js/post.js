/* "Post a job": where companies upload a vacancy, mounted in [data-post]. Three short steps (the role, what it
   needs, the company), then the listing goes on the board straight away, marked "Just posted", and onto the team desk,
   where the team can take it down. A job description file can be attached (only its name is kept in this demo). */
(() => {
  const NP = window.NP;
  const { h } = NP;
  const D = () => NP.data;
  const STEPS = ['The role', 'Requirements', 'Your company'];
  let api = null;

  function mount(root) {
    const lead = NP.store.get('employer', {}) || {};
    const fresh = () => ({
      step: 1, title: '', sector: '', location: 'Mombasa', locOther: '', type: 'Full time', pay: 'range', min: '', max: '', positions: '1', start: 'Immediately', urgent: false,
      summary: '', reqs: '', duties: '', file: null, screen: true,
      company: lead.company || '', contact: lead.contact || '', phone: lead.phone || '', email: lead.email || '', showCompany: false, consent: false, err: {},
    });
    let s = fresh();
    let rec = null;
    root.classList.add('pj');
    root.innerHTML = '';
    const head = h('div.pj-head');
    const main = h('div.pj-main', { 'aria-live': 'polite' });
    root.append(head, main);

    const err = (k) => (s.err[k] ? h('p.bk-err', { role: 'alert' }, s.err[k]) : null);
    const chips = (list, cur, set) => h('div.bk-chips', list.map((x) => h('button.bk-chip', { type: 'button', 'aria-pressed': String(cur === x), on: { click: () => { set(x); s.err = {}; render(); } } }, x)));
    function field(label, k, attrs, tag) {
      const input = tag === 'textarea'
        ? h('textarea.bk-input', Object.assign({ rows: 4, on: { input: (e) => { s[k] = e.target.value; } } }, attrs || {}), s[k])
        : h('input.bk-input', Object.assign({ value: s[k] || '', on: { input: (e) => { s[k] = e.target.value; } } }, attrs || {}));
      return h('label.bk-lab' + (s.err[k] ? '.has-err' : ''), [h('span', label), input, err(k)]);
    }
    function nav(back, next, label) {
      return h('div.bk-nav', [
        back ? h('button.bk-back', { type: 'button', on: { click: () => go(s.step - 1) } }, [NP.icon('back'), 'Back']) : h('span'),
        h('button.btn.btn-main.bk-next', { type: 'button', on: { click: next } }, label),
      ]);
    }
    function go(n) {
      s.step = n; root.dataset.step = n; render();
      const top = root.getBoundingClientRect().top;
      if (top < 0 || top > innerHeight * 0.5) NP.scrollTo(scrollY + top - 96);
      const f = main.querySelector('h3'); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
    }

    function step1() {
      const locs = ['Mombasa', 'Diani', 'Mtwapa', 'Malindi', 'Kilifi', 'Nairobi', 'Other'];
      return [h('h3.bk-h', 'The role'),
        h('div.bk-row', [field('Job title', 'title', { placeholder: 'For example, Front Office Supervisor' }),
          h('label.bk-lab' + (s.err.sector ? '.has-err' : ''), [h('span', 'Sector'), h('select.bk-input', { on: { change: (e) => { s.sector = e.target.value; } } },
            [h('option', { value: '' }, 'Choose a sector')].concat(D().sectors.map((x) => h('option', { value: x.id, selected: s.sector === x.id }, x.name)))), err('sector')])]),
        h('fieldset.bk-field', [h('legend', 'Where is the job?'), chips(locs, s.location, (v) => { s.location = v; }),
          s.location === 'Other' ? h('input.bk-input', { type: 'text', placeholder: 'Town or area', 'aria-label': 'Town or area', value: s.locOther, on: { input: (e) => { s.locOther = e.target.value; } } }) : null, err('location')]),
        h('fieldset.bk-field', [h('legend', 'Type of job'), chips(['Full time', 'Part time', 'Contract', 'Temporary'], s.type, (v) => { s.type = v; })]),
        h('fieldset.bk-field', [h('legend', 'Monthly salary'), chips(['Give a range', 'Discuss at interview'], s.pay === 'range' ? 'Give a range' : 'Discuss at interview', (v) => { s.pay = v === 'Give a range' ? 'range' : 'talk'; }),
          s.pay === 'range' ? h('div.bk-row.is-tight', [field('From (KSh)', 'min', { type: 'number', min: '0', step: '1000', inputmode: 'numeric' }), field('To (KSh, optional)', 'max', { type: 'number', min: '0', step: '1000', inputmode: 'numeric' })]) : null]),
        h('div.bk-row', [field('How many people?', 'positions', { type: 'number', min: '1', max: '200', inputmode: 'numeric' }),
          h('fieldset.bk-field', [h('legend', 'Start'), chips(['Immediately', 'Within two weeks', 'Within a month', 'Flexible'], s.start, (v) => { s.start = v; })])]),
        h('label.bk-consent', [h('input', { type: 'checkbox', checked: s.urgent, on: { change: (e) => { s.urgent = e.target.checked; } } }), h('span', 'Mark it as urgent on the board')]),
        nav(false, () => {
          const e = {};
          if (s.title.trim().length < 3) e.title = 'Give the job a title.';
          if (!s.sector) e.sector = 'Choose the closest sector.';
          if (s.location === 'Other' && !s.locOther.trim()) e.location = 'Type the town or area.';
          if (s.pay === 'range' && !(+s.min > 0)) e.min = 'Give a starting salary, or choose “Discuss at interview”.';
          if (s.pay === 'range' && s.max && +s.max < +s.min) e.max = 'The top of the range is below the start.';
          s.err = e; if (Object.keys(e).length) { render(); return; }
          go(2);
        }, 'Next: requirements')];
    }

    function step2() {
      const fileIn = h('input', { type: 'file', id: 'pj-file', accept: '.pdf,.doc,.docx,.txt,.jpg,.jpeg,.png', on: { change: (e) => { const f = e.target.files[0]; s.file = f ? { name: f.name, size: f.size } : null; render(); } } });
      return [h('h3.bk-h', 'What the job needs'),
        field('One line about the job', 'summary', { placeholder: 'For example, run the front desk of a 40 room beach hotel in Diani' }),
        field('Requirements, one per line', 'reqs', { placeholder: 'Diploma in Hospitality\nTwo years at a hotel front desk\nGood spoken English and Swahili' }, 'textarea'),
        field('Duties, one per line (optional)', 'duties', {}, 'textarea'),
        h('div.bk-file', [h('label.bk-filebtn', { for: 'pj-file' }, [NP.icon('upload'), s.file ? s.file.name : 'Attach the job description']), fileIn,
          s.file ? h('button.bk-clear', { type: 'button', on: { click: () => { s.file = null; render(); } } }, 'Remove') : h('span.bk-small', 'PDF, Word or a photo of your advert. Optional.')]),
        h('label.bk-consent.is-feature', [h('input', { type: 'checkbox', checked: s.screen, on: { change: (e) => { s.screen = e.target.checked; } } }),
          h('span', [h('strong', 'Screen and shortlist for me. '), 'The team interviews, checks references and sends you only pre vetted, job ready candidates.'])]),
        nav(true, () => {
          const e = {};
          if (s.summary.trim().length < 8) e.summary = 'A line about the job helps people decide to apply.';
          if (!s.reqs.trim()) e.reqs = 'List at least one requirement.';
          s.err = e; if (Object.keys(e).length) { render(); return; }
          go(3);
        }, 'Next: your company')];
    }

    function step3() {
      return [h('h3.bk-h', 'Your company'), h('p.bk-sub', 'Your details go to the team only. On the board the job shows as a client of Nashas Power Jobs unless you choose otherwise.'),
        h('div.bk-row', [field('Company', 'company', { autocomplete: 'organization' }), field('Your name', 'contact', { autocomplete: 'name' })]),
        h('div.bk-row', [field('Phone (WhatsApp)', 'phone', { type: 'tel', autocomplete: 'tel', inputmode: 'tel', placeholder: '07xx xxx xxx' }), field('Email', 'email', { type: 'email', autocomplete: 'email' })]),
        h('label.bk-consent', [h('input', { type: 'checkbox', checked: s.showCompany, on: { change: (e) => { s.showCompany = e.target.checked; } } }), h('span', 'Show our company name on the listing')]),
        h('label.bk-consent' + (s.err.consent ? '.has-err' : ''), [h('input', { type: 'checkbox', checked: s.consent, on: { change: (e) => { s.consent = e.target.checked; } } }), h('span', 'Nashas Power Jobs may contact me about this vacancy.')]), err('consent'),
        nav(true, () => {
          const e = {};
          if (!s.company.trim()) e.company = 'Which company is hiring?';
          if (!s.contact.trim()) e.contact = 'Who should the team speak to?';
          if (!NP.phoneOk(s.phone)) e.phone = 'A Kenyan number, for example 0712 345 678.';
          if (!s.email.trim() || !NP.emailOk(s.email.trim())) e.email = 'An email for the shortlist.';
          if (!s.consent) e.consent = 'Tick this so the team can reply.';
          s.err = e; if (Object.keys(e).length) { render(); return; }
          rec = commit(s);
          go(4);
          NP.toast(rec.title + ' is on the jobs board');
        }, 'Post the job')];
    }

    function step4() {
      return [h('div.bk-ticket.pj-done', [
        h('div.bk-ticket-top', [h('span.bk-ticket-tag', [NP.icon('brief'), rec.ref]), h('h3.bk-h', 'Your job is on the board.'),
          h('p.bk-sub', rec.screen ? 'The team will call ' + NP.firstName(rec.contact) + ' within one working day to agree the screening and start the shortlist.' : 'The team will call ' + NP.firstName(rec.contact) + ' within one working day to check the details.')]),
        h('div.pj-preview', [h('p.bk-small', 'How it looks to job seekers'), NP.jobs.card(rec)]),
        h('div.bk-ticket-actions', [
          h('button.btn.btn-main', { type: 'button', on: { click: () => NP.jobs.search(rec.title, rec.location) } }, 'See it on the board'),
          h('button.btn.btn-ghost', { type: 'button', 'data-book': 'hiring' }, [NP.icon('cal'), 'Meet Ms Naseem about hiring']),
          h('button.btn.btn-ghost', { type: 'button', on: { click: () => { s = fresh(); rec = null; go(1); } } }, 'Post another job'),
        ]),
        h('p.bk-small', ['Demo: the listing stays in this browser. ', h('button.bk-link', { type: 'button', 'data-desk': 'listings' }, 'See it on the team desk')]),
      ])];
    }

    function commit(st) {
      const loc = st.location === 'Other' ? st.locOther.trim() : st.location;
      const min = st.pay === 'range' ? +st.min : 0, max = st.pay === 'range' && st.max ? +st.max : 0;
      const job = {
        id: 'emp-' + Math.random().toString(36).slice(2, 8), ref: NP.ref('NPE'), mine: true, fresh: true, status: 'Live', created: new Date().toISOString(),
        title: st.title.trim(), sector: st.sector, location: loc, type: st.type, urgent: st.urgent,
        salary: st.pay === 'range' ? NP.money(min) + (max ? ' to ' + Number(max).toLocaleString('en-GB') : '') : 'Discussed at interview', min,
        summary: st.summary.trim(), reqs: st.reqs.split('\n').map((x) => x.trim()).filter(Boolean), duties: st.duties.split('\n').map((x) => x.trim()).filter(Boolean),
        positions: +st.positions || 1, start: st.start, file: st.file, screen: st.screen,
        company: st.company.trim(), contact: st.contact.trim(), phone: st.phone.trim(), email: st.email.trim(), showCompany: st.showCompany, poster: false,
      };
      const list = NP.store.get('posted', []); list.unshift(job); NP.store.set('posted', list.slice(0, 60));
      NP.store.set('employer', { company: job.company, contact: job.contact, phone: job.phone, email: job.email });
      NP.emit('posted:changed', job);
      return job;
    }

    function render() {
      head.innerHTML = '';
      head.appendChild(h('ol.pj-steps', STEPS.map((n, i) => h('li', { class: i + 1 < s.step ? 'is-done' : i + 1 === s.step ? 'is-now' : '' }, [h('span', String(i + 1)), n]))));
      head.hidden = s.step > 3;
      main.innerHTML = '';
      (s.step === 1 ? step1() : s.step === 2 ? step2() : s.step === 3 ? step3() : step4()).filter(Boolean).forEach((p) => main.appendChild(p));
    }
    root.dataset.step = 1;
    render();
    return { reset() { s = fresh(); rec = null; render(); }, preset(p) { if (s.step >= 4) { s = fresh(); rec = null; } if (p && p.sector) s.sector = p.sector; render(); } };
  }

  function open(p) {
    const root = NP.$('[data-post]');
    if (!root) return;
    if (!api) api = mount(root);
    if (p) api.preset(p);
    NP.scrollTo(root.closest('section') || root);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-post-open]');
    if (!b) return;
    e.preventDefault();
    if (NP.closeSheet) NP.closeSheet();
    open({ sector: b.getAttribute('data-post-open') || '' });
  });

  NP.post = { init() { const root = NP.$('[data-post]'); if (root && !api) api = mount(root); }, open };
})();
