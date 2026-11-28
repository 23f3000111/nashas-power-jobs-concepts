/* Ms Naseem's diary: the one source of truth for meeting times, used by the booking widget, the chat and the team desk.
   Every slot is 30 minutes. A slot is free, busy (seeded sample entries), blocked or opened by Ms Naseem, requested by a
   visitor, or confirmed. A request holds its slot at once, so the public calendar updates the moment someone asks.
   In this demo the diary lives in the browser (localStorage); a second tab with the desk open updates live. */
(() => {
  const NP = window.NP;
  const D = () => NP.data.diary;

  const requests = () => NP.store.get('requests', []);
  const overrides = () => NP.store.get('overrides', {});
  const key = (iso, t) => iso + '@' + t;

  /* start times for a day: weekdays 9:00 to 4:30 pm, Saturday to 12:30 pm, no starts over lunch */
  function grid(iso) {
    const d = NP.fromIso(iso), dow = d.getDay();
    if (dow === 0 || (D().holidays || []).includes(iso)) return [];
    const to = dow === 6 ? D().satTo : D().to;
    const out = [];
    for (let t = D().from; t + D().every <= to; t += D().every) if (!(t >= D().lunch[0] && t < D().lunch[1])) out.push(t);
    return out;
  }

  function seeded(iso, t) {
    const rnd = NP.seed('nashas:' + iso + ':' + t);
    const r = rnd();
    const d = NP.fromIso(iso).getDay();
    const p = d === 1 ? 0.42 : d === 6 ? 0.25 : 0.3; // Mondays fill fastest
    if (r >= p) return null;
    const labels = NP.data.busyLabels;
    return labels[Math.floor(rnd() * labels.length)];
  }

  function stateOf(iso, t, opts) {
    opts = opts || {};
    const today = NP.iso(NP.today());
    if (iso < today || (iso === today && t < NP.nowMins() + 60)) return { state: 'past' };
    const req = requests().find((r) => r.date === iso && r.time === t && (r.status === 'Requested' || r.status === 'Confirmed'));
    if (req) return { state: req.status === 'Confirmed' ? 'confirmed' : 'requested', req };
    const o = overrides()[key(iso, t)];
    if (o === 'blocked') return { state: 'blocked' };
    if (o === 'free') return { state: 'free' };
    const busy = seeded(iso, t);
    if (busy) return { state: 'busy', label: busy };
    return { state: 'free' };
  }

  /* every slot of a day with its state (the desk's diary) */
  function day(iso) { return grid(iso).map((t) => Object.assign({ time: t }, stateOf(iso, t))); }
  /* free start times (the public calendar and the chat) */
  function free(iso) { return grid(iso).filter((t) => stateOf(iso, t).state === 'free'); }

  function dayState(iso) {
    const today = NP.iso(NP.today());
    if (iso < today) return 'past';
    if (iso > NP.iso(NP.addDays(NP.today(), D().window))) return 'later';
    if (!grid(iso).length) return 'closed';
    if (iso === today && grid(iso).every((t) => stateOf(iso, t).state === 'past')) return 'past';
    return free(iso).length ? 'open' : 'full';
  }
  function nextDays(n) {
    const out = [];
    for (let i = 0; i <= D().window && out.length < n; i++) {
      const iso = NP.iso(NP.addDays(NP.today(), i));
      if (dayState(iso) === 'open') out.push(iso);
    }
    return out;
  }
  /* the soonest free slot, for "next free with Ms Naseem" lines */
  function soonest() {
    const d = nextDays(1)[0];
    return d ? { date: d, time: free(d)[0] } : null;
  }

  const changed = () => NP.emit('diary:changed');
  NP.on('store:changed', (k) => { if (k === 'requests' || k === 'overrides') changed(); });

  const meet = (id) => NP.data.meetings.find((m) => m.id === id) || NP.data.meetings[0];
  const purpose = (id) => NP.data.purposes.find((p) => p.id === id) || { id, label: id };

  function request(s, source) {
    const m = meet(s.meet);
    if (stateOf(s.date, s.time).state !== 'free') return null; // someone took it a moment ago
    const job = s.jobId ? NP.jobs && NP.jobs.get(s.jobId) : null;
    const rec = {
      ref: NP.ref('NPM'), source: source || 'Website',
      purpose: s.purpose, purposeLabel: purpose(s.purpose).label, jobId: s.jobId || '', jobTitle: job ? job.title + (job.location ? ', ' + job.location : '') : '',
      meet: m.id, meetName: m.name, dur: m.dur, date: s.date, time: s.time,
      name: s.name, phone: s.phone, email: s.email || '', company: s.company || '', cv: s.cv || '', note: s.note || '',
      status: 'Requested', created: new Date().toISOString(),
    };
    const list = requests(); list.unshift(rec); NP.store.set('requests', list.slice(0, 200));
    NP.store.set('lead', { name: rec.name, phone: rec.phone, email: rec.email, company: rec.company });
    changed();
    NP.emit('requested', rec);
    return rec;
  }
  function setStatus(ref, status) {
    const list = requests();
    const r = list.find((x) => x.ref === ref);
    if (!r) return;
    r.status = status; r.updated = new Date().toISOString();
    NP.store.set('requests', list);
    changed();
  }
  /* Ms Naseem opens or closes a slot in her diary */
  function toggle(iso, t) {
    const st = stateOf(iso, t).state;
    const o = overrides();
    if (st === 'free') o[key(iso, t)] = 'blocked';
    else if (st === 'blocked' || st === 'busy') o[key(iso, t)] = 'free';
    else return st;
    NP.store.set('overrides', o);
    changed();
    return o[key(iso, t)];
  }

  function when(rec) { return NP.longDate(rec.date) + ' at ' + NP.clock(rec.time); }
  function stampIcs(iso, mins) { return iso.replace(/-/g, '') + 'T' + String(Math.floor(mins / 60)).padStart(2, '0') + String(mins % 60).padStart(2, '0') + '00'; }
  function ics(rec) {
    const b = NP.data.brand;
    const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const where = rec.meet === 'office' ? b.address : rec.meet === 'video' ? 'Video call (the link comes on WhatsApp)' : 'Phone call to ' + rec.phone;
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nashas Power Jobs//Meeting//EN', 'BEGIN:VEVENT',
      'UID:' + rec.ref + '@nashaspowerjobs', 'DTSTAMP:' + now, 'DTSTART:' + stampIcs(rec.date, rec.time), 'DTEND:' + stampIcs(rec.date, rec.time + rec.dur),
      'SUMMARY:Meeting with Ms Naseem, Nashas Power Jobs (' + rec.ref + ', to be confirmed)', 'LOCATION:' + where.replace(/,/g, '\\,'),
      'DESCRIPTION:' + rec.purposeLabel + (rec.jobTitle ? ': ' + rec.jobTitle : '') + '. Questions: ' + b.phone + ' or ' + b.email + '.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }
  function waText(rec) {
    return 'Hello Nashas Power Jobs, this is ' + rec.name + '. I have requested a meeting with Ms Naseem (' + rec.ref + '): ' + rec.meetName.toLowerCase() + ' on ' + when(rec) + '. Topic: ' + rec.purposeLabel + (rec.jobTitle ? ', ' + rec.jobTitle : '') + '.';
  }

  NP.diary = { grid, day, free, dayState, nextDays, soonest, stateOf, request, setStatus, toggle, requests, meet, purpose, when, ics, waText };
})();
