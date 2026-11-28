/* Kazi (Swahili for work): the site's chat, modelled on the MIR (Malaysia Industrial Realtors) assistant.
   A lead gate first (name, WhatsApp number, optional email, job seeker or employer, consent, "Prefer WhatsApp?"),
   then free text with intents and quick replies. It searches the jobs board, explains how to send a CV (never uploaded
   here), requests a meeting with Ms Naseem inside the conversation from the same diary as the page, takes employers to
   the job form, and passes anything else to the team. Every lead, question and transcript goes to the team desk. */
(() => {
  const NP = window.NP;
  const { h } = NP;
  const D = () => NP.data;
  const B = () => NP.data.brand;

  let panel, log, form, input, chipsBox, launch, gateBox;
  let pending = null;
  let flow = null;
  const chatId = NP.store.get('chatId', null) || (() => { const id = Math.random().toString(36).slice(2, 10); NP.store.set('chatId', id); return id; })();
  let transcript = NP.store.get('chat', []);
  let lead = NP.store.get('chatLead', null);

  function fmt(text) {
    return text.split('\n\n').map((para) => h('p', para.split('\n').flatMap((line, i) => {
      const bits = line.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((b) => (b.startsWith('**') ? h('strong', b.slice(2, -2)) : b));
      return i ? [h('br'), ...bits] : bits;
    })));
  }
  function bubble(who, content) {
    const el = h('div.ch-msg.is-' + who, [who === 'bot' ? h('span.ch-av', { 'aria-hidden': 'true' }) : null, h('div.ch-bub', content)]);
    log.appendChild(el);
    requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
    return el;
  }
  function remember(who, text) {
    transcript.push({ who, text, t: Date.now() });
    transcript = transcript.slice(-120);
    NP.store.set('chat', transcript);
    if (NP.desk && lead) NP.desk.add('chat', { chatId, name: lead.name, phone: lead.phone, messages: transcript, updated: new Date().toISOString() });
  }
  function you(text) { bubble('you', [h('p', text)]); remember('you', text); }

  let queue = Promise.resolve();
  function say(text, opts) {
    opts = opts || {};
    queue = queue.then(() => new Promise((res) => {
      const typing = bubble('bot', [h('span.ch-typing', [h('i'), h('i'), h('i')])]);
      const wait = NP.reducedMotion() ? 50 : Math.min(1000, 350 + text.length * 5);
      setTimeout(() => {
        typing.remove();
        bubble('bot', [...fmt(text), opts.extra || null].filter(Boolean));
        remember('bot', text);
        setChips(opts.chips || []);
        res();
      }, wait);
    }));
    return queue;
  }
  const chipLabels = {};
  function setChips(list) {
    chipsBox.innerHTML = '';
    list.forEach((c) => {
      if (typeof c !== 'string' && c.send) chipLabels[c.send] = c.label;
      const label = typeof c === 'string' ? c : c.label;
      chipsBox.appendChild(h('button.ch-chip', { type: 'button', on: { click: () => {
        if (c.href) { window.open(c.href, c.href.startsWith('mailto:') ? '_self' : '_blank', 'noopener'); return; }
        if (c.act) { c.act(); return; }
        handle(c.send || label);
      } } }, label));
    });
  }

  /* ---------- the gate ---------- */
  function gate() {
    const err = h('p.ch-err', { role: 'alert' });
    const name = h('input.ch-in', { type: 'text', name: 'name', autocomplete: 'name', placeholder: 'Your name', 'aria-label': 'Your name' });
    const phone = h('input.ch-in', { type: 'tel', name: 'phone', autocomplete: 'tel', inputmode: 'tel', placeholder: 'Mobile (WhatsApp), e.g. 0712 345 678', 'aria-label': 'Mobile number' });
    const email = h('input.ch-in', { type: 'email', name: 'email', autocomplete: 'email', placeholder: 'Email (optional)', 'aria-label': 'Email, optional' });
    let role = '';
    const roleBox = h('div.ch-roles', { role: 'group', 'aria-label': 'I am' }, ['Looking for work', 'Hiring staff'].map((r) => h('button.ch-role', { type: 'button', 'aria-pressed': 'false', on: { click: (e) => { role = r; NP.$$('.ch-role', roleBox).forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } } }, r)));
    const ok = h('input', { type: 'checkbox', name: 'consent' });
    gateBox = h('form.ch-gate', { novalidate: true, on: { submit: (e) => {
      e.preventDefault();
      if (!name.value.trim()) { err.textContent = 'Tell us your name.'; name.focus(); return; }
      if (!NP.phoneOk(phone.value)) { err.textContent = 'A Kenyan mobile number, so the team can reply on WhatsApp.'; phone.focus(); return; }
      if (!NP.emailOk(email.value.trim())) { err.textContent = 'That email does not look right.'; email.focus(); return; }
      if (!role) { err.textContent = 'Are you looking for work, or hiring?'; return; }
      if (!ok.checked) { err.textContent = 'Tick the box so the team can reply.'; return; }
      lead = { name: name.value.trim(), phone: phone.value.trim(), email: email.value.trim(), role };
      NP.store.set('chatLead', lead);
      const known = NP.store.get('lead', {}) || {};
      NP.store.set('lead', Object.assign({}, known, { name: lead.name, phone: lead.phone, email: lead.email || known.email || '' }));
      if (NP.desk) NP.desk.add('lead', Object.assign({ interests: ['Started a chat'], source: 'Chat' }, lead));
      gateBox.remove();
      panel.classList.remove('is-gated');
      input.disabled = false;
      greet(true);
      const waiting = NP.store.get('chatPending', null);
      if (waiting) { NP.store.del('chatPending'); setTimeout(() => handle(waiting), 900); }
      setTimeout(() => input.focus(), 50);
    } } }, [
      h('p.ch-gate-h', 'Before we start'),
      h('p.ch-gate-p', 'So the team can pick up where this chat leaves off.'),
      name, phone, email, roleBox,
      h('label.ch-consent', [ok, h('span', 'Nashas Power Jobs may contact me about my enquiry.')]),
      err,
      h('button.btn.btn-main.ch-go', { type: 'submit' }, 'Start chatting'),
      h('a.ch-wa', { href: NP.wa('Hello Nashas Power Jobs'), target: '_blank', rel: 'noopener' }, [NP.brandIcon('whatsapp'), 'Prefer WhatsApp? Chat with us directly']),
    ]);
    log.appendChild(gateBox);
    panel.classList.add('is-gated');
    input.disabled = true;
  }

  const SEEK = ['Find a job', 'How do I apply?', 'Meet Ms Naseem', 'CV and interview help', 'Are you on Google?'];
  const HIRE = ['Post a job', 'How do you vet candidates?', 'Meet Ms Naseem about hiring', 'Which sectors?', 'Are you on Google?'];
  const MAIN = () => (lead && lead.role === 'Hiring staff' ? HIRE : SEEK);
  function greet(first) {
    const n = NP.firstName(lead.name);
    const seek = lead.role !== 'Hiring staff';
    say((first ? 'Thanks, ' + n + '. ' : 'Welcome back, ' + n + '. ') + 'I’m Kazi, the Nashas Power Jobs assistant. ' + (seek
      ? 'I can search the open jobs, tell you how to send your CV, or find you a time with Ms Naseem.\n\nWhat kind of work are you looking for?'
      : 'I can post your vacancy, explain how the team vets candidates, or find you a time with Ms Naseem.\n\nWhat roles are you hiring for?'), { chips: MAIN() });
  }

  const T = (re) => (txt) => re.test(txt);
  let lastText = '';
  const interest = (label) => { if (NP.desk && lead) NP.desk.add('lead', { phone: lead.phone, name: lead.name, interests: [label], last: lastText }); };

  function showJobs(q) {
    const res = NP.jobs.results({ q, loc: '', sector: '', sort: 'new' });
    if (!res.length) {
      interest('Job search: ' + q);
      say('Nothing on the board matches “' + q + '” today. Many roles are filled before they are ever posted, so the best move is to **send your CV to the team** and talk to Ms Naseem about what fits.', { chips: [{ label: 'Email my CV', href: NP.mail('CV: looking for ' + q) }, { label: 'Send CV on WhatsApp', href: NP.wa('Hello Nashas Power Jobs, I am looking for ' + q + ' work. Here is my CV.') }, { label: 'Meet Ms Naseem', send: 'Meet Ms Naseem' }, { label: 'See every job', send: '__all' }] });
      return;
    }
    interest('Job search: ' + q);
    const top = res.slice(0, 5);
    say((res.length === 1 ? 'One role matches:' : res.length + ' roles match. The newest first:') + '\n\n' + top.map((j) => '• **' + j.title + '**, ' + j.location + ', ' + NP.jobs.salaryText(j)).join('\n') + (res.length > 5 ? '\n\nAnd ' + (res.length - 5) + ' more on the board.' : ''),
      { chips: top.map((j) => ({ label: 'Open: ' + j.title + (top.filter((x) => x.title === j.title).length > 1 ? ' (' + j.location + ')' : ''), act: () => { NP.jobs.open(j.id); } })).concat([{ label: 'Show them on the board', act: () => { toggle(false); NP.jobs.search(q, ''); } }]) });
  }

  const INTENTS = [
    { id: 'scam', test: T(/\b(scam|fake|legit|genuine|real\b|trust(ed|worthy)?|con\b|fraud)/i), run: () => {
      interest('Trust');
      const r = NP.review('naomi');
      say('A fair question. Nashas Power Jobs has an office you can walk into, inside **Tudor Water Sports on Tom Mboya Road**, open Monday to Saturday, and it is rated **5.0 on Google from ' + D().rating.count + ' reviews**.\n\n“' + r.lead + '” ' + r.name, { chips: [{ label: 'Read the reviews on Google', href: B().reviewsUrl }, { label: 'Directions', send: '__directions' }, 'Meet Ms Naseem'] });
    } },
    { id: 'apply', test: T(/\b(apply|application|cv|c\.v|resume|résumé|curriculum|upload|send (my )?(cv|documents|papers))\b/i), run: () => {
      interest('How to apply');
      say('Two steps:\n\n**1. Send your CV to the team** by email to **' + B().email + '** or on WhatsApp to **' + B().phone + '**, with the job’s reference if you have one. CVs are not uploaded on the website.\n\n**2. Request a meeting with Ms Naseem** to talk it through. I can find you a time now.', { chips: [{ label: 'Email my CV', href: NP.mail('My CV') }, { label: 'Send CV on WhatsApp', href: NP.wa('Hello Nashas Power Jobs, here is my CV.') }, { label: 'Find a time with Ms Naseem', send: 'Meet Ms Naseem' }] });
    } },
    { id: 'hire', test: T(/\b(hire|hiring|recruit(ing|ment)? (staff|for)|post (a )?(job|vacancy)|employer|i need (staff|workers|a |an )|looking for (staff|workers|candidates|employees)|my (company|business|hotel|shop))\b/i), run: () => {
      interest('Hiring');
      say('Glad to help. Post the vacancy on the jobs board in about two minutes, and tick **Screen and shortlist for me**: the team interviews, checks references and sends you only pre vetted, job ready candidates.\n\nOr talk it through with Ms Naseem first.', { chips: [{ label: 'Open the job form', act: () => { toggle(false); NP.post.open(); } }, { label: 'Meet Ms Naseem about hiring', send: '__book:hiring' }, 'How do you vet candidates?'] });
    } },
    { id: 'vet', test: T(/\b(vet|vetting|screen|screening|background|reference|verified|check)/i), run: () => {
      interest('Vetting');
      say('Every candidate goes through:\n\n' + D().vetting.map((v, i) => (i + 1) + '. **' + v.name + '**: ' + v.text.charAt(0).toLowerCase() + v.text.slice(1)).join('\n') + '\n\n“Let us handle the screening, you hire with confidence.”', { chips: [{ label: 'Post a job', act: () => { toggle(false); NP.post.open(); } }, { label: 'Meet Ms Naseem about hiring', send: '__book:hiring' }] });
    } },
    { id: 'train', test: T(/\b(train|training|interview (skills|tips|prep\w*|practice)|cv writing|resume writing|write (a|my) (cv|resume)|counsel\w*|coach\w*|career (advice|guidance|path)|lost)\b/i), run: () => {
      interest('CV and interview help');
      say('The team runs **CV writing and interview skills training**, and Ms Naseem gives career guidance one to one. Reviewers mention both.\n\n“It has been very simple to get a job with this company, they also offers training ranging from how to write a resume and how to response during an interview.” Duncan M.', { chips: [{ label: 'Book CV and interview help', send: '__book:prep' }, { label: 'Career guidance with Ms Naseem', send: '__book:career' }] });
    } },
    { id: 'book', test: T(/\b(meet|meeting|appointment|book|booking|naseem|madam|consult|talk to (her|someone|you)|see (her|someone)|visit (the|your) office|slot)\b/i), run: (txt) => startBook(txt) },
    { id: 'fees', test: T(/\b(fee|fees|cost|charge|charges|price|how much do you|pay you|free\b)/i), run: () => {
      interest('Fees');
      pass('Fees: ' + lastText);
    } },
    { id: 'reviews', test: T(/\b(review|reviews|rating|rated|google|stars|feedback)\b/i), run: () => {
      interest('Reviews');
      const r = NP.review('afsana');
      say('Rated **5.0 on Google from ' + D().rating.count + ' reviews**. What reviewers mention most: job placement (22 reviews), helpfulness (8), welcoming staff (6) and career guidance (4).\n\n“' + r.lead + '” ' + r.name, { chips: [{ label: 'Read them on Google', href: B().reviewsUrl }, { label: 'Leave a review', href: B().writeReviewUrl }, 'Find a job'] });
    } },
    { id: 'sectors', test: T(/\b(sectors?|industr(y|ies)|categor(y|ies)|what (kind|type) of (jobs|staff|candidates)|which roles)\b/i), run: () => {
      say('The candidate database covers:\n\n' + D().sectors.map((s) => '• **' + s.name + '**: ' + s.roles.toLowerCase()).join('\n'), { chips: MAIN() });
    } },
    { id: 'where', test: T(/\b(where|address|office|located|location|direction|directions|map|tudor|find you)\b/i), run: () => {
      interest('Directions');
      say('The office is **inside Tudor Water Sports, Tom Mboya Road, Tudor, Mombasa**.\n\nOpen Monday to Friday, 8:00 am to 5:30 pm, and Saturday, 8:00 am to 2:30 pm.', { chips: [{ label: 'Directions', send: '__directions' }, 'Meet Ms Naseem'] });
    } },
    { id: 'hours', test: T(/\b(hours|open|opening|closing|close|saturday|sunday|weekend|today)\b/i), run: () => {
      say('Monday to Friday, 8:00 am to 5:30 pm. Saturday, 8:00 am to 2:30 pm. Closed on Sunday.', { chips: ['Meet Ms Naseem', 'Find a job'] });
    } },
    { id: 'contact', test: T(/\b(phone|call|whatsapp|email|e-mail|contact|number|reach)\b/i), run: () => {
      say('Call or WhatsApp **' + B().phone + '**, or email **' + B().email + '**. Employers can also use **' + B().phone2 + '**.', { chips: [{ label: 'WhatsApp', href: NP.wa('Hello Nashas Power Jobs') }, { label: 'Call', href: 'tel:' + B().tel }, { label: 'Email', href: NP.mail('Enquiry') }] });
    } },
    { id: 'human', test: T(/\b(human|real person|talk to (a person|someone)|agent|speak to)\b/i), run: () => {
      say('Of course. WhatsApp is quickest: your message goes straight to the team.', { chips: [{ label: 'Open WhatsApp', href: NP.wa('Hello Nashas Power Jobs, this is ' + (lead ? lead.name : '') + '. ' + (lastText || '')) }, { label: 'Call ' + B().phone, href: 'tel:' + B().tel }] });
    } },
    { id: 'thanks', test: T(/\b(thank|thanks|asante|shukran)\b/i), run: () => say('You’re welcome. Anything else?', { chips: MAIN().slice(0, 3) }) },
    { id: 'greet', test: T(/^(hi|hello|hey|habari|jambo|mambo|salam|assalamu|good (morning|afternoon|evening))\b/i), run: () => say('Hello again. How can I help?', { chips: MAIN() }) },
    { id: 'bye', test: T(/\b(bye|goodbye|kwaheri|that'?s all|nothing else)\b/i), run: () => say('Thanks for stopping by. The team has this conversation, so you won’t need to repeat yourself.') },
    { id: 'job', test: (txt) => NP.jobs.results({ q: txt, loc: '', sector: '', sort: 'new' }).length > 0, run: (txt) => jobRun(txt) },
  ];
  INTENTS.splice(3, 0, { id: 'jobs', test: T(/\b(jobs?|vacanc\w*|openings?|positions?|employment|any work|looking for work)\b/i), run: (txt) => jobRun(txt) });
  function jobRun(txt) {
      const q = txt.replace(/\b(i('m| am)?|looking|look|for|a|an|any|some|job|jobs|work|working|vacancy|vacancies|opening|openings|in|me|find|search|do|you|have|there|is|are|need|want|position|role|employment)\b/gi, ' ').replace(/\s+/g, ' ').trim();
      if (!q) { say('What kind of work? A job title, a skill or a sector is enough: accountant, waitress, driver, sales.', { chips: ['Accountant', 'Waitress', 'Delivery rider', 'Sales', 'Supervisor'] }); pending = (t) => showJobs(t); return; }
      showJobs(q);
  }

  function pass(q) {
    if (NP.desk) NP.desk.add('question', { name: lead && lead.name, phone: lead && lead.phone, text: q });
    say('I’ll pass that to the team with your question written out, and they’ll reply on WhatsApp. If it can’t wait, send it yourself:', { chips: [{ label: 'Send on WhatsApp', href: NP.wa('Hello Nashas Power Jobs, this is ' + (lead ? lead.name : '') + '. ' + q) }, 'Meet Ms Naseem'] });
  }

  /* ---------- a meeting with Ms Naseem, inside the conversation ---------- */
  function parseWhen(txt) {
    const out = {};
    if (/\b(office|in person|visit|come in)\b/i.test(txt)) out.meet = 'office';
    else if (/\b(video|zoom|google meet|teams)\b/i.test(txt)) out.meet = 'video';
    else if (/\b(call|phone)\b/i.test(txt)) out.meet = 'call';
    const today = NP.today();
    if (/\btoday\b/i.test(txt)) out.date = NP.iso(today);
    else if (/\btomorrow\b/i.test(txt)) out.date = NP.iso(NP.addDays(today, 1));
    else {
      const m = txt.match(/\b(mon|tue|wed|thu|fri|sat|sun)[a-z]*\b/i);
      if (m) { const want = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(m[1].toLowerCase()); for (let i = 1; i <= 7; i++) { const d = NP.addDays(today, i); if (d.getDay() === want) { out.date = NP.iso(d); break; } } }
    }
    const tm = txt.match(/\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)\b/i) || txt.match(/\bat\s+(\d{1,2})(?:[:.](\d{2}))?\b/i);
    if (tm) { let hh = +tm[1]; const mm = +(tm[2] || 0); const ap = (tm[3] || '').toLowerCase(); if (ap === 'pm' && hh < 12) hh += 12; if (ap === 'am' && hh === 12) hh = 0; if (!ap && hh < 8) hh += 12; out.time = hh * 60 + mm; }
    else if (/\bmorning\b/i.test(txt)) out.part = 'am';
    else if (/\bafternoon\b/i.test(txt)) out.part = 'pm';
    return out;
  }
  function startBook(txt, purpose) {
    interest('Meeting with Ms Naseem');
    flow = Object.assign({}, parseWhen(txt || ''));
    if (purpose) { flow.purpose = purpose; return askMeet(); }
    if (lead && lead.role === 'Hiring staff' && /hir|staff|recruit/i.test(txt || '')) { flow.purpose = 'hiring'; return askMeet(); }
    say('Happy to find you a time with Ms Naseem. What would you like to talk about?', { chips: D().purposes.map((p) => ({ label: p.label, send: '__p:' + p.id })) });
    pending = (t) => {
      const id = t.startsWith('__p:') ? t.slice(4) : (D().purposes.find((p) => p.label.toLowerCase() === t.toLowerCase()) || {}).id || (/hir|staff/i.test(t) ? 'hiring' : /cv|interview|resume/i.test(t) ? 'prep' : /appl/i.test(t) ? 'application' : 'career');
      flow.purpose = id;
      if (id === 'application') return askJob();
      askMeet();
    };
  }
  function askJob() {
    const jobs = NP.jobs.list().slice(0, 8);
    say('Which job did you apply for?', { chips: jobs.map((j) => ({ label: j.title + ', ' + j.location, send: '__job:' + j.id })).concat([{ label: 'Not on the list', send: '__job:' }]) });
    pending = (t) => { flow.jobId = t.startsWith('__job:') ? t.slice(6) : ''; if (!flow.jobId) flow.purpose = 'career'; askMeet(); };
  }
  function askMeet() {
    if (flow.meet) return askDay();
    say('How would you like to meet?', { chips: D().meetings.map((m) => ({ label: m.name + ' (' + NP.dur(m.dur) + ')', send: '__meet:' + m.id })) });
    pending = (t) => { flow.meet = t.startsWith('__meet:') ? t.slice(7) : /video/i.test(t) ? 'video' : /call|phone/i.test(t) ? 'call' : 'office'; askDay(); };
  }
  function askDay(skip) {
    if (flow.date && !skip) {
      if (NP.diary.dayState(flow.date) === 'open') return askTime();
      say('Ms Naseem has nothing free on ' + NP.longDate(flow.date) + '. Here are the next free days.');
      flow.date = null; flow.time = null;
    }
    const days = NP.diary.nextDays(12);
    const off = flow.dayOffset || 0;
    const show = days.slice(off, off + 6);
    say('Which day suits you?', { chips: show.map((iso) => ({ label: NP.shortDate(iso), send: '__day:' + iso })).concat(days.length > off + 6 ? [{ label: 'Later dates', send: '__more' }] : []) });
    pending = (t) => {
      if (t === '__more') { flow.dayOffset = off + 6; return askDay(true); }
      const iso = t.startsWith('__day:') ? t.slice(6) : parseWhen(t).date;
      if (!iso || NP.diary.dayState(iso) !== 'open') { say('That day isn’t free. Pick one of these.', { chips: show.map((d) => ({ label: NP.shortDate(d), send: '__day:' + d })) }); pending = (t2) => { flow.date = t2.startsWith('__day:') ? t2.slice(6) : parseWhen(t2).date; askTime(); }; return; }
      flow.date = iso; askTime();
    };
  }
  function askTime() {
    const times = NP.diary.free(flow.date);
    if (flow.time != null && times.includes(flow.time)) return confirmBook();
    let list = times;
    if (flow.part) list = times.filter((t) => (flow.part === 'am' ? t < 720 : t >= 720));
    if (!list.length) list = times;
    say((flow.time != null ? NP.clock(flow.time) + ' is taken. ' : '') + 'What time on ' + NP.longDate(flow.date) + '?', { chips: list.map((t) => ({ label: NP.clock(t), send: '__time:' + t })) });
    pending = (t) => {
      const v = t.startsWith('__time:') ? +t.slice(7) : parseWhen(t).time;
      if (v == null || !times.includes(v)) { say('That time isn’t free. Pick one of these.', { chips: list.map((x) => ({ label: NP.clock(x), send: '__time:' + x })) }); pending = (t2) => { const v2 = t2.startsWith('__time:') ? +t2.slice(7) : parseWhen(t2).time; flow.time = v2; askTime(); }; return; }
      flow.time = v; confirmBook();
    };
    flow.part = null;
  }
  function confirmBook() {
    const m = NP.diary.meet(flow.meet);
    const job = flow.jobId ? NP.jobs.get(flow.jobId) : null;
    say('Here is the request:\n\n**' + m.name + ' with Ms Naseem**, ' + NP.longDate(flow.date) + ' at ' + NP.clock(flow.time) + '\nAbout: ' + NP.diary.purpose(flow.purpose).label + (job ? ', ' + job.title : '') + '\nReply to: ' + lead.name + ', ' + lead.phone + '\n\nShall I send it?', { chips: [{ label: 'Yes, send it', send: '__yes' }, { label: 'Change the time', send: '__time' }, { label: 'Cancel', send: '__cancel' }] });
    pending = (t) => {
      if (t === '__time' || /change|another/i.test(t)) { flow.date = null; flow.time = null; return askDay(); }
      if (t === '__cancel' || /cancel|\bno\b|stop/i.test(t)) { pending = null; flow = null; say('No problem, nothing has been sent. Anything else?', { chips: MAIN() }); return; }
      const rec = NP.diary.request({ purpose: flow.purpose, jobId: flow.jobId, meet: flow.meet, date: flow.date, time: flow.time, name: lead.name, phone: lead.phone, email: lead.email, cv: flow.purpose === 'hiring' ? '' : 'later', note: 'Requested in the chat' }, 'Chat');
      if (!rec) { flow.time = null; say('Someone took that time a moment ago.'); return askTime(); }
      pending = null; flow = null;
      const ticket = h('div.ch-ticket', [h('span.ch-ticket-ref', rec.ref), h('strong', rec.meetName + ' with Ms Naseem'), h('span', NP.diary.when(rec)),
        h('div.ch-ticket-acts', [
          h('button.ch-tbtn', { type: 'button', on: { click: () => NP.download(rec.ref + '.ics', NP.diary.ics(rec), 'text/calendar') } }, 'Add to calendar'),
          h('a.ch-tbtn', { href: NP.wa(NP.diary.waText(rec)), target: '_blank', rel: 'noopener' }, 'WhatsApp'),
        ])]);
      say('Sent. **' + rec.ref + '** is in Ms Naseem’s diary, and the time is held for you. The team confirms on WhatsApp.' + (rec.purpose !== 'hiring' ? '\n\nSend your CV before the meeting, by email or WhatsApp, so she has read it.' : ''),
        { extra: ticket, chips: rec.purpose !== 'hiring' ? [{ label: 'Email my CV', href: NP.mail('CV for my meeting with Ms Naseem (' + rec.ref + ')') }, { label: 'Send CV on WhatsApp', href: NP.wa('Hello Nashas Power Jobs, my CV for meeting ' + rec.ref + '.') }] : ['How do you vet candidates?'] });
    };
  }

  /* ---------- dispatch ---------- */
  function handle(raw) {
    const txt = String(raw || '').trim();
    if (!txt) return;
    you(txt.startsWith('__') ? labelFor(txt) : txt);
    setChips([]);
    lastText = txt.startsWith('__') ? '' : txt;
    if (lead && lastText && NP.desk) NP.desk.add('lead', { phone: lead.phone, name: lead.name, last: lastText });
    if (txt === '__directions') { NP.directions(); say('The route opens over the page, from wherever you are starting.'); return; }
    if (txt === '__all') { toggle(false); NP.jobs.search('', ''); return; }
    if (txt.startsWith('__book:')) { startBook('', txt.slice(7)); return; }
    if (pending) { const p = pending; pending = null; p(txt); return; }
    if (/^find a job$/i.test(txt)) { say('What kind of work? A job title, a skill or a sector is enough.', { chips: ['Accountant', 'Waitress', 'Delivery rider', 'Sales', 'Supervisor', { label: 'Show every job', send: '__all' }] }); pending = (t) => showJobs(t); return; }
    if (/^(meet ms naseem|find a time with ms naseem)$/i.test(txt)) { startBook(''); return; }
    if (/^meet ms naseem about hiring$/i.test(txt)) { startBook('', 'hiring'); return; }
    if (/^post a job$/i.test(txt)) { INTENTS.find((i) => i.id === 'hire').run(txt); return; }
    if (/^are you on google\??$/i.test(txt)) { INTENTS.find((i) => i.id === 'reviews').run(txt); return; }
    if (/^which sectors\??$/i.test(txt)) { INTENTS.find((i) => i.id === 'sectors').run(txt); return; }
    const hit = INTENTS.find((i) => i.test(txt));
    if (hit) hit.run(txt);
    else pass(txt);
  }
  function labelFor(code) { return chipLabels[code] || code.replace(/^__\w+:?/, ''); }

  /* ---------- shell ---------- */
  function build() {
    launch = h('button.ch-launch', { type: 'button', 'aria-label': 'Chat with Nashas Power Jobs', 'aria-expanded': 'false', on: { click: () => toggle() } }, [h('span.ch-launch-av', { 'aria-hidden': 'true' }), h('span.ch-launch-txt', 'Ask Kazi'), h('span.ch-dot', { 'aria-hidden': 'true' })]);
    log = h('div.ch-log', { role: 'log', 'aria-live': 'polite' });
    chipsBox = h('div.ch-chips');
    input = h('input.ch-input', { type: 'text', placeholder: 'Type a message', 'aria-label': 'Message', autocomplete: 'off', maxlength: 400 });
    form = h('form.ch-form', { on: { submit: (e) => { e.preventDefault(); const v = input.value; input.value = ''; handle(v); } } }, [input, h('button.ch-send', { type: 'submit', 'aria-label': 'Send' }, NP.icon('arrow'))]);
    panel = h('div.ch', { role: 'dialog', 'aria-label': 'Chat with Nashas Power Jobs', hidden: true, 'data-lenis-prevent': true }, [
      h('header.ch-head', [h('span.ch-av.is-big', { 'aria-hidden': 'true' }), h('div', [h('strong', 'Kazi'), h('span', [h('i.ch-live'), 'Nashas Power Jobs assistant'])]),
        h('a.ch-headwa', { href: NP.wa('Hello Nashas Power Jobs'), target: '_blank', rel: 'noopener', title: 'WhatsApp the team' }, [NP.brandIcon('whatsapp'), h('span.sr-only', 'WhatsApp')]),
        h('button.ch-x', { type: 'button', 'aria-label': 'Close the chat', on: { click: () => toggle(false) } }, NP.icon('close'))]),
      log, chipsBox, form,
      h('p.ch-foot', ['Demo assistant. ', h('button.ch-desk', { type: 'button', 'data-desk': 'leads' }, 'See what the team receives')]),
    ]);
    document.body.append(launch, panel);
    if (transcript.length && lead) transcript.slice(-30).forEach((m) => bubble(m.who, m.who === 'bot' ? fmt(m.text) : [h('p', m.text)]));
    /* the launcher stays out of the hero (it would sit on the hero photograph) and appears once the visitor scrolls */
    const onScroll = () => launch.classList.toggle('is-away', scrollY < 160);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function toggle(open) {
    if (!panel) build();
    const want = open == null ? panel.hidden : open;
    panel.hidden = !want;
    launch.setAttribute('aria-expanded', String(want));
    document.documentElement.classList.toggle('chat-open', want);
    if (want) {
      if (!lead) { if (!gateBox || !gateBox.isConnected) gate(); setTimeout(() => { const f = panel.querySelector('.ch-gate input'); if (f) f.focus(); }, 60); }
      else { panel.classList.remove('is-gated'); input.disabled = false; if (!log.querySelector('.ch-msg')) greet(false); setTimeout(() => input.focus(), 60); }
    } else launch.focus({ preventScroll: true });
  }
  function open(text) {
    toggle(true);
    if (text && lead) setTimeout(() => handle(text), 250);
    else if (text) NP.store.set('chatPending', text);
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-chat]');
    if (!t) return;
    e.preventDefault();
    open(t.getAttribute('data-chat') || '');
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel && !panel.hidden && !document.documentElement.classList.contains('sheet-open') && !document.documentElement.classList.contains('dk-open')) toggle(false); });
  NP.on('desk:cleared', () => { lead = null; transcript = []; NP.store.del('chatLead'); if (log) { log.innerHTML = ''; setChips([]); } });

  NP.chat = { init: build, open, toggle };
})();
