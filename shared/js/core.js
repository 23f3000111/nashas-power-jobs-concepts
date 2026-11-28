/* Nashas Power Jobs shared core: namespace, DOM helpers, dates, safe storage, a tiny event bus.
   Both concepts load this first; every other shared module hangs off window.NP. */
(() => {
  const NP = (window.NP = window.NP || {});

  NP.$ = (s, r) => (r || document).querySelector(s);
  NP.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* h('button.chip', { type: 'button', on: { click }, data: { id } }, ['Text', node]) */
  NP.h = (spec, attrs, kids) => {
    const m = spec.match(/^([a-z0-9-]+)?((?:[.#][\w-]+)*)$/i);
    const el = document.createElement((m && m[1]) || 'div');
    if (m && m[2]) m[2].replace(/([.#])([\w-]+)/g, (_, t, v) => { if (t === '.') el.classList.add(v); else el.id = v; });
    if (Array.isArray(attrs) || typeof attrs === 'string' || attrs instanceof Node) { kids = attrs; attrs = null; }
    if (attrs) {
      Object.keys(attrs).forEach((k) => {
        const v = attrs[k];
        if (v == null || v === false) return;
        if (k === 'on') Object.keys(v).forEach((e) => el.addEventListener(e, v[e]));
        else if (k === 'data') Object.keys(v).forEach((d) => { el.dataset[d] = v[d]; });
        else if (k === 'text') el.textContent = v;
        else if (k === 'html') el.innerHTML = v;
        else if (k === 'class') el.className += (el.className ? ' ' : '') + v;
        else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
        else if (v === true) el.setAttribute(k, '');
        else el.setAttribute(k, v);
      });
    }
    [].concat(kids == null ? [] : kids).flat(Infinity).forEach((k) => {
      if (k == null || k === false) return;
      el.appendChild(k instanceof Node ? k : document.createTextNode(String(k)));
    });
    return el;
  };

  NP.svg = (vb, paths, opts) => {
    opts = opts || {};
    const ns = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', vb);
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    if (opts.cls) s.setAttribute('class', opts.cls);
    paths.forEach((d) => {
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      if (opts.stroke !== false) { p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', opts.w || 1.7); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); } else p.setAttribute('fill', 'currentColor');
      s.appendChild(p);
    });
    return s;
  };
  NP.icons = {
    arrow: ['M5 12h14', 'M13 6l6 6-6 6'],
    back: ['M19 12H5', 'M11 6l-6 6 6 6'],
    close: ['M6 6l12 12', 'M18 6L6 18'],
    plus: ['M12 5v14', 'M5 12h14'],
    search: ['M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z', 'M15.5 15.5L20 20'],
    phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2'],
    pin: ['M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z', 'M12 12.2a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2z'],
    mail: ['M3.5 6h17v12h-17z', 'M4 7l8 6 8-6'],
    cal: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v5', 'M16 3v5'],
    chat: ['M4 5h16v11H9l-5 4z'],
    check: ['M5 12.5l4.5 4.5L19 7.5'],
    doc: ['M6 3h8l4 4v14H6z', 'M14 3v4h4', 'M9 12h6', 'M9 16h6'],
    clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7v5l3 2'],
    brief: ['M4 8h16v11H4z', 'M9 8V5h6v3', 'M4 13h16'],
    user: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4.5 20a7.5 7.5 0 0 1 15 0'],
    users: ['M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', 'M2.5 19.5a6.5 6.5 0 0 1 13 0', 'M16 4.3a3.5 3.5 0 0 1 0 6.4', 'M18 13.6a6.5 6.5 0 0 1 3.5 5.9'],
    shield: ['M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z', 'M9 12l2 2 4-4'],
    bookmark: ['M6 3.5h12v17l-6-4.5-6 4.5z'],
    share: ['M8.6 13.5l6.8 4', 'M15.4 6.5l-6.8 4', 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
    upload: ['M12 16V4', 'M7 9l5-5 5 5', 'M4 16v4h16v-4'],
    wallet: ['M4 7h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4z', 'M4 7l11-3v3', 'M16 13h1.5'],
    spark: ['M12 3v4', 'M12 17v4', 'M3 12h4', 'M17 12h4', 'M6 6l2.5 2.5', 'M15.5 15.5L18 18', 'M18 6l-2.5 2.5', 'M8.5 15.5L6 18'],
    video: ['M3.5 6.5h12v11h-12z', 'M15.5 10.5l5-3v9l-5-3'],
    building: ['M5 21V4h10v17', 'M15 9h4v12', 'M8 8h4', 'M8 12h4', 'M8 16h4', 'M3 21h18'],
    cloche: ['M4 17.5h16', 'M5.5 17.5a6.5 6.5 0 0 1 13 0', 'M12 8.5V7', 'M10.5 7h3'],
    calc: ['M6 3h12v18H6z', 'M9 7h6', 'M9 11h.01', 'M12 11h.01', 'M15 11h.01', 'M9 14.5h.01', 'M12 14.5h.01', 'M15 14.5h.01', 'M9 18h.01', 'M12 18h.01', 'M15 18h.01'],
    bag: ['M5 8h14l-1 12H6z', 'M9 8V6.5a3 3 0 0 1 6 0V8'],
    truck: ['M3 7h11v9H3z', 'M14 10h4l3 3v3h-7', 'M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
    home: ['M4 11l8-6 8 6', 'M6 10v10h12V10', 'M10 20v-5h4v5'],
    monitor: ['M3 5h18v11H3z', 'M8 20h8', 'M12 16v4'],
    star: ['M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6L3.2 9.6l6.1-.8z'],
  };
  NP.icon = (name, cls) => NP.svg('0 0 24 24', NP.icons[name] || NP.icons.arrow, { cls: 'ic' + (cls ? ' ' + cls : ''), stroke: name !== 'star' });

  /* Social and brand marks (filled) */
  NP.brandIcon = (name) => {
    const P = {
      facebook: 'M14 8.5V6.8c0-.8.5-1.3 1.4-1.3H17V2.3c-.3 0-1.4-.1-2.6-.1-2.6 0-4.3 1.6-4.3 4.4v1.9H7.3v3.4h2.8V22H14v-10.1h2.8l.4-3.4z',
      instagram: 'M12 7.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6zm0 7.9a3.1 3.1 0 1 1 0-6.2 3.1 3.1 0 0 1 0 6.2zM17.1 5.8a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zM21.9 7.9c-.1-1.6-.4-3-1.6-4.2S17.7 2.2 16.1 2.1C14.5 2 9.5 2 7.9 2.1 6.3 2.2 4.9 2.5 3.7 3.7S2.2 6.3 2.1 7.9C2 9.5 2 14.5 2.1 16.1c.1 1.6.4 3 1.6 4.2s2.6 1.5 4.2 1.6c1.6.1 6.6.1 8.2 0 1.6-.1 3-.4 4.2-1.6s1.5-2.6 1.6-4.2c.1-1.6.1-6.6 0-8.2zm-2.1 9.9a3.3 3.3 0 0 1-1.9 1.9c-1.3.5-4.4.4-5.9.4s-4.6.1-5.9-.4a3.3 3.3 0 0 1-1.9-1.9c-.5-1.3-.4-4.4-.4-5.8s-.1-4.6.4-5.9a3.3 3.3 0 0 1 1.9-1.9C7.4 3.7 10.5 3.8 12 3.8s4.6-.1 5.9.4a3.3 3.3 0 0 1 1.9 1.9c.5 1.3.4 4.4.4 5.9s.1 4.5-.4 5.8z',
      linkedin: 'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4v11H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6v5.4h-4v-4.8c0-1.2 0-2.6-1.6-2.6s-1.9 1.3-1.9 2.5v4.9h-4z',
      whatsapp: 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1s-.6.8-.8 1c-.1.2-.3.2-.5.1-.2-.1-1-.4-2-1.2-.7-.7-1.2-1.5-1.4-1.7-.1-.2 0-.4.1-.5l.4-.4.2-.4v-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1.1 2.7.1.2 1.8 2.8 4.4 3.9 2.2.9 2.6.7 3.1.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.2-.2-.4-.3-.7-.4z',
      google: 'M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z',
    };
    if (name === 'google') {
      const ns = 'http://www.w3.org/2000/svg';
      const s = document.createElementNS(ns, 'svg');
      s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'ic ic-g');
      [['#4285F4', 'M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z'],
        ['#34A853', 'M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z'],
        ['#FBBC05', 'M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2z'],
        ['#EA4335', 'M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.4 3-4.1 5.6-4.1z']].forEach(([c, d]) => {
        const p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); p.setAttribute('fill', c); s.appendChild(p);
      });
      return s;
    }
    return NP.svg('0 0 24 24', [P[name]], { cls: 'ic ic-brand', stroke: false });
  };

  NP.stars = (n, cls) => NP.h('span.stars' + (cls ? '.' + cls : ''), { role: 'img', 'aria-label': (n || 5) + ' out of 5 stars' }, Array.from({ length: 5 }, (_, i) => NP.svg('0 0 24 24', [NP.icons.star[0]], { cls: 'star' + (i < (n || 5) ? ' is-on' : ''), stroke: false })));

  NP.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Durations: 30 -> "30 min" */
  NP.dur = (m) => { const h = Math.floor(m / 60), r = m % 60; return (h ? h + ' hr' : '') + (h && r ? ' ' : '') + (r ? r + ' min' : ''); };
  /* Clock from minutes after midnight: 870 -> "2:30 pm" */
  NP.clock = (mins) => { const h = Math.floor(mins / 60) % 24, m = mins % 60; return ((h % 12) || 12) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' am' : ' pm'); };
  NP.iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  NP.fromIso = (s) => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  NP.addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  NP.today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  NP.DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  NP.MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  NP.longDate = (iso) => { const d = NP.fromIso(iso); return NP.DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + NP.MONTHS[d.getMonth()]; };
  NP.shortDate = (iso) => { const d = NP.fromIso(iso); return NP.DAYS[d.getDay()].slice(0, 3) + ' ' + d.getDate() + ' ' + NP.MONTHS[d.getMonth()].slice(0, 3); };
  NP.nowMins = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  NP.stamp = (iso) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  /* Storage that never throws (private windows, blocked site data) */
  NP.store = {
    get(k, fallback) { try { const v = localStorage.getItem('np.' + k); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
    set(k, v) { try { localStorage.setItem('np.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem('np.' + k); } catch (e) { /* ignore */ } },
  };

  const handlers = {};
  NP.on = (evt, fn) => { (handlers[evt] = handlers[evt] || []).push(fn); };
  NP.emit = (evt, data) => { (handlers[evt] || []).forEach((fn) => { try { fn(data); } catch (e) { console.error(e); } }); };
  /* another tab (the team desk open beside the site) changed the diary or the board */
  addEventListener('storage', (e) => { if (e.key && e.key.indexOf('np.') === 0) NP.emit('store:changed', e.key.slice(3)); });

  NP.reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  NP.ref = (p) => (p || 'NPJ') + '-' + String(Math.floor(1000 + Math.random() * 9000));
  NP.firstName = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  /* Kenyan mobile and landline numbers: 0791 790 301, +254 791 790 301, 254712662342, 041 222 0000 */
  NP.phoneOk = (p) => /^(?:\+?254|0)(?:7\d{8}|1\d{8}|[2-6]\d{7,8})$/.test(String(p || '').replace(/[\s()-]/g, ''));
  NP.emailOk = (e) => !e || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
  NP.money = (n) => 'KSh ' + Number(n).toLocaleString('en-GB');

  NP.wa = (text) => 'https://wa.me/' + ((NP.data && NP.data.brand.whatsapp) || '254791790301') + (text ? '?text=' + encodeURIComponent(text) : '');
  NP.mail = (subject, body) => 'mailto:' + NP.data.brand.email + '?subject=' + encodeURIComponent(subject || '') + (body ? '&body=' + encodeURIComponent(body) : '');

  NP.copy = (text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(() => true, () => false);
    const t = NP.h('textarea', { style: { position: 'fixed', opacity: '0' } }, text);
    document.body.appendChild(t); t.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    t.remove();
    return Promise.resolve(ok);
  };

  NP.download = (name, text, type) => {
    const a = NP.h('a', { href: URL.createObjectURL(new Blob([text], { type: type || 'text/plain' })), download: name });
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  };

  NP.toast = (msg, kind) => {
    let wrap = NP.$('.np-toasts');
    if (!wrap) { wrap = NP.h('div.np-toasts', { 'aria-live': 'polite' }); document.body.appendChild(wrap); }
    const t = NP.h('div.np-toast' + (kind ? '.is-' + kind : ''), msg);
    wrap.appendChild(t);
    requestAnimationFrame(() => t.classList.add('is-in'));
    setTimeout(() => { t.classList.remove('is-in'); setTimeout(() => t.remove(), 500); }, 3600);
  };

  /* Seeded random numbers so the demo diary is the same on every visit */
  NP.seed = (str) => {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };

  /* Each concept page lives one folder down, so shared assets sit at ../shared */
  NP.asset = (p) => (NP.base || '../shared/') + p;
  NP.img = (name) => NP.asset('img/' + name);
})();
