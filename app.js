'use strict';

// ── What each tab holds. The headings match the Google Sheet. ─────────────────
const HOUSE_COLORS = ['#1f6470', '#d9982b', '#a5402c', '#2c4470', '#7a9a8b', '#6d3a55', '#cf7350', '#4f8fb3', '#4a4f55', '#c2b280'];
const PAINT = f => f.Type === 'Paint';
const NOT_PAINT = f => f.Type !== 'Paint';
const TABS = {
  properties: { sheet: 'Properties', title: 'Properties', one: 'property', fields: [
    { k: 'Name', req: 1, hint: 'A short name you will recognize, such as Maple Street' }, { k: 'Address', wide: 1 },
    { k: 'Type', opts: ['House', 'Duplex', 'Triplex', 'Apartment building', 'Condo', 'Commercial', 'Other'] },
    { k: 'Status', opts: ['Rental', 'Being renovated', 'Owner occupied', 'Sold'], def: 'Rental' },
    { k: 'Units', wide: 1, hint: 'List them with commas, such as A, B, Back house. Leave empty if it is let as one place.' },
    { k: 'Photo', t: 'files', image: 1, wide: 1 },
    { h: 'Building' }, { k: 'Bedrooms', t: 'number' }, { k: 'Bathrooms', t: 'number' }, { k: 'Square Feet', t: 'number' }, { k: 'Year Built', t: 'number' },
    { k: 'Utilities', t: 'long', hint: 'Who pays for what, and account details' }, { k: 'Access and Shutoffs', t: 'long', hint: 'Water, gas and power shutoffs, keys, gates' },
    { h: 'Insurance' }, { k: 'Insurance Company' }, { k: 'Policy Number' }, { k: 'Insurance Renewal', t: 'date' }, { k: 'Notes', t: 'long' }] },
  tenants: { sheet: 'Tenants', title: 'Tenants', one: 'tenant', fields: [
    { k: 'Name', req: 1 }, { k: 'Status', opts: ['Current', 'Applicant', 'Past'], def: 'Current' }, { k: 'Mobile', t: 'tel' }, { k: 'Email', t: 'email' },
    { k: 'Property', t: 'property' }, { k: 'Unit', t: 'unit' },
    { h: 'Lease' }, { k: 'Rent', t: 'money', hint: 'This person’s share if they split the rent' }, { k: 'Rent Due Day', t: 'number', hint: 'Day of the month' }, { k: 'Deposit', t: 'money' },
    { k: 'Lease Type', opts: ['Fixed term', 'Month to month'] }, { k: 'Lease Start', t: 'date' }, { k: 'Lease End', t: 'date' },
    { k: 'Application Files', t: 'files', wide: 1 },
    { h: 'More' }, { k: 'Emergency Contact' }, { k: 'Emergency Mobile', t: 'tel' }, { k: 'Pets' }, { k: 'Vehicles' }, { k: 'Comments', t: 'long' }] },
  items: { sheet: 'Items', title: 'Items', one: 'item', fields: [
    { k: 'Type', opts: ['Paint', 'Washer', 'Dryer', 'Refrigerator', 'Stove', 'Dishwasher', 'Microwave', 'Water heater', 'Heating and AC', 'Flooring', 'Window covering', 'Light fixture', 'Plumbing fixture', 'Lock', 'Smoke alarm', 'Furniture', 'Other'] },
    { k: 'Name', req: 1, hint: 'Such as Washer, or Living room walls' }, { k: 'Property', t: 'property' }, { k: 'Unit', t: 'unit' }, { k: 'Room' }, { k: 'Brand' },
    { k: 'Paint Color', show: PAINT, hint: 'The name on the can' }, { k: 'Paint Code', show: PAINT }, { k: 'Paint Finish', show: PAINT, opts: ['Flat', 'Matte', 'Eggshell', 'Satin', 'Semi-gloss', 'Gloss'] },
    { k: 'Swatch', t: 'color', show: PAINT, hint: 'Pick a close match so it is easy to spot' },
    { k: 'Model', show: NOT_PAINT }, { k: 'Serial Number', show: NOT_PAINT }, { k: 'Condition', opts: ['New', 'Good', 'Fair', 'Needs replacing'] },
    { k: 'Photo', t: 'files', image: 1, wide: 1 },
    { h: 'Purchase' }, { k: 'Purchase Date', t: 'date' }, { k: 'Price', t: 'money' }, { k: 'Warranty Ends', t: 'date', show: NOT_PAINT }, { k: 'Vendor', t: 'vendor' }, { k: 'Notes', t: 'long' }] },
  vendors: { sheet: 'Vendors', title: 'Vendors', one: 'vendor', fields: [
    { k: 'Name', req: 1 }, { k: 'Company' }, { k: 'Trade', sug: ['Plumber', 'Electrician', 'Handyman', 'Appliance repair', 'Heating and AC', 'Painter', 'Roofer', 'Gardener', 'Cleaner', 'Pest control', 'Locksmith'] },
    { k: 'Mobile', t: 'tel' }, { k: 'Email', t: 'email' }, { k: 'Website', t: 'url' }, { k: 'Address', wide: 1 }, { k: 'License Number' }, { k: 'Notes', t: 'long' }] }
};

// ── Small helpers ─────────────────────────────────────────────────────────────
const $ = s => document.querySelector(s);
const main = $('#main');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const icon = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const same = (a, b) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();
const num = v => Number(String(v ?? '').replace(/[$,\s]/g, '')) || 0;
const money = v => { const n = num(v); return '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
const count = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const cap = s => s[0].toUpperCase() + s.slice(1);
const byName = (a, b) => String(a.Name).localeCompare(String(b.Name), undefined, { numeric: true });
const newId = () => [...crypto.getRandomValues(new Uint8Array(5))].map(b => b.toString(16).padStart(2, '0')).join('');
function toDate(v) { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(v || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; }
function showDate(v) { const d = toDate(v); return d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : String(v || ''); }
function daysTo(v) { const d = toDate(v), now = new Date(); return d ? Math.round((d - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5) : null; }
function onColor(hex) { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); return r * .299 + g * .587 + b * .114 > 145 ? '#16262c' : '#ffffff'; }
const isHex = v => /^#[0-9a-f]{6}$/i.test(v || '');
const paintVars = hex => `style="--c:${hex};--on:${onColor(hex)}"`;
const links = v => String(v || '').split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
const driveId = url => (/^https:\/\/(?:drive|docs)\.google\.com\/.*?(?:\/d\/|[?&]id=)([\w-]{20,})/.exec(url) || [])[1];
const web = v => { const s = String(v || '').trim(); if (!s) return ''; try { const u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch { return ''; } };
const store = { get(k) { try { return localStorage.getItem('landlord.' + k) || ''; } catch { return ''; } }, set(k, v) { try { v ? localStorage.setItem('landlord.' + k, v) : localStorage.removeItem('landlord.' + k); } catch { /* private window: stays signed in until closed */ } } };

let toastTimer;
function toast(text) { const t = $('#toast'); t.textContent = text; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 3500); }
function ask(text, yes) {
  $('#askText').textContent = text; $('#askYes').textContent = yes;
  const box = $('#ask'); box.returnValue = ''; box.showModal();
  return new Promise(done => box.addEventListener('close', () => done(box.returnValue === 'yes'), { once: true }));
}
$('#askYes').onclick = () => $('#ask').close('yes');
$('#askNo').onclick = () => $('#ask').close('');

// ── Talking to the sheet ──────────────────────────────────────────────────────
let db = null, demo = false, token = store.get('token'), dirty = false, prefill = {};
const backend = () => window.APP_CONFIG.backend || store.get('backend');

async function call(action, body = {}) {
  if (demo) return demoCall(action, body);
  let res;
  try {
    // Plain text keeps this a simple request, which is the only kind Apps Script accepts from another site.
    const r = await fetch(backend(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, token, ...body }) });
    res = await r.json();
  } catch { throw new Error('Could not reach the sheet. Check your connection and try again.'); }
  if (res.ok) return res;
  if (res.code === 'signin') { signOut(); }
  throw new Error(res.error || 'Something went wrong. Please try again.');
}
function signOut() { token = ''; store.set('token', ''); db = null; demo = false; dirty = false; images.clear(); render(); }

const demoFiles = new Map();
function demoCall(action, p) {
  const list = db && db[p.tab];
  if (action === 'save') {
    const rec = list.find(r => r.ID === p.id), old = rec && rec.Name;
    if (rec) Object.assign(rec, p.fields); else list.push({ ID: p.id, ...p.fields });
    if (rec && p.fields.Name) for (const [tab, key, from] of [['Tenants', 'Property', 'Properties'], ['Items', 'Property', 'Properties'], ['Items', 'Vendor', 'Vendors']])
      if (from === p.tab) db[tab].forEach(r => { if (same(r[key], old)) r[key] = p.fields.Name; });
  }
  if (action === 'remove') {
    const rec = list.find(r => r.ID === p.id);
    if (p.tab === 'Properties' && [...db.Tenants, ...db.Items].some(r => same(r.Property, rec.Name))) throw new Error('Tenants or items still use this property. Move or delete those first.');
    db[p.tab] = list.filter(r => r !== rec);
  }
  if (action === 'upload') { const id = 'sample' + newId() + newId(); demoFiles.set(id, { mime: p.mime, data: p.data }); return { url: `https://drive.google.com/file/d/${id}/view` }; }
  if (action === 'file') return demoFiles.get(p.id);
  return { db };
}

// Pictures come through the script, because the Drive files are private.
const images = new Map();
function picture(url) {
  const id = driveId(url);
  if (!id) return Promise.reject(new Error('Not a Drive file'));
  if (!images.has(id)) {
    const job = call('file', { id }).then(f => {
      if (!/^image\/(jpeg|png|gif|webp)$/.test(f.mime)) throw new Error('Not a picture');
      return URL.createObjectURL(new Blob([Uint8Array.from(atob(f.data), c => c.charCodeAt(0))], { type: f.mime }));
    });
    images.set(id, job);
    job.catch(() => images.delete(id));
  }
  return images.get(id);
}
function loadPictures() {
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    seen.unobserve(e.target);
    const img = e.target;
    picture(img.dataset.pic).then(src => { img.src = src; }, () => {
      const link = img.closest('[data-piclink]');
      if (link) link.textContent = 'Open photo in Drive'; else { img.closest('.hero')?.classList.remove('photo'); img.remove(); }
    });
  }));
  main.querySelectorAll('img[data-pic]').forEach(i => seen.observe(i));
}

// ── Facts worked out from the records ─────────────────────────────────────────
const colorOf = p => HOUSE_COLORS[Math.max(0, db.Properties.indexOf(p)) % HOUSE_COLORS.length];
const findProperty = name => name ? db.Properties.find(p => same(p.Name, name)) : null;
const isCurrent = t => !t.Status || t.Status === 'Current';
function unitsOf(p) {
  const units = links(p.Units), add = u => { if (!units.some(x => same(x, u))) units.push(u); };
  const here = [...db.Tenants.filter(t => t.Status !== 'Past'), ...db.Items].filter(r => same(r.Property, p.Name));
  here.forEach(r => { if (String(r.Unit || '').trim()) add(String(r.Unit).trim()); });
  return units;
}
function letting(p) {
  const units = unitsOf(p), people = db.Tenants.filter(t => isCurrent(t) && same(t.Property, p.Name));
  // Someone with no unit on a multi-unit property has the whole place.
  const whole = people.some(t => !String(t.Unit || '').trim());
  const total = units.length || 1;
  const taken = whole ? total : units.filter(u => people.some(t => same(t.Unit, u))).length;
  return { people, total, taken, rent: people.reduce((s, t) => s + num(t.Rent), 0), rental: !p.Status || p.Status === 'Rental' };
}
function comingUp() {
  const out = [];
  const add = (date, from, to, text, href) => { const d = daysTo(date); if (d !== null && d >= from && d <= to) out.push({ d, date, text, href }); };
  db.Tenants.filter(t => isCurrent(t) && t['Lease Type'] !== 'Month to month').forEach(t => add(t['Lease End'], -3650, 60, `${t.Name}’s lease ${daysTo(t['Lease End']) < 0 ? 'ended' : 'ends'}`, '#tenants-' + encodeURIComponent(t.ID)));
  db.Properties.filter(p => p.Status !== 'Sold').forEach(p => add(p['Insurance Renewal'], -3650, 45, `Insurance renewal, ${p.Name}`, '#properties-' + encodeURIComponent(p.ID)));
  db.Items.forEach(i => add(i['Warranty Ends'], 0, 45, `Warranty ends, ${i.Name}${i.Property ? ' at ' + i.Property : ''}`, '#items-' + encodeURIComponent(i.ID)));
  return out.sort((a, b) => a.d - b.d);
}
const inDays = d => d === 0 ? 'Today' : d < 0 ? count(-d, 'day') + ' ago' : 'In ' + count(d, 'day');
const place = r => [r.Property, r.Unit && unitName(r.Unit)].filter(Boolean).join(', ');
const unitName = u => /^[\w-]{1,3}$/.test(u) ? 'Unit ' + u : u;

// ── Rows shared by several screens ────────────────────────────────────────────
const href = (tab, r) => `#${tab}-${encodeURIComponent(r.ID)}`;
const phone = v => String(v || '').replace(/[^\d+]/g, '');
function contact(r, labels) {
  const b = (url, i, what) => `<a class="btn quiet ${labels ? '' : 'icon'}" href="${esc(url)}" aria-label="${what} ${esc(r.Name)}">${icon(i)}${labels ? what : ''}</a>`;
  return (phone(r.Mobile) ? b('tel:' + phone(r.Mobile), 'phone', 'Call') + b('sms:' + phone(r.Mobile), 'text', 'Text') : '') + (labels && r.Email ? b('mailto:' + encodeURIComponent(r.Email).replace('%40', '@'), 'mail', 'Email') : '');
}
const tenantRow = (t, sub) => `<li><a href="${href('tenants', t)}"><span class="txt"><strong>${esc(t.Name || 'No name')}</strong><small>${esc(sub)}</small></span>${num(t.Rent) ? `<span class="end">${money(t.Rent)}</span>` : ''}</a>${contact(t)}</li>`;
function swatch(i) {
  if (isHex(i.Swatch) && i.Type === 'Paint') return `<span class="sw" ${paintVars(i.Swatch)}></span>`;
  const pic = links(i.Photo)[0];
  return `<span class="sw">${driveId(pic || '') ? `<img alt="" data-pic="${esc(pic)}">` : icon('items')}</span>`;
}
function itemRow(i, showPlace) {
  const facts = i.Type === 'Paint' ? [i['Paint Color'], i['Paint Code'], i['Paint Finish']] : [i.Brand, i.Model];
  return `<li><a href="${href('items', i)}">${swatch(i)}<span class="txt"><strong>${esc(i.Name || i.Type || 'No name')}</strong><small>${esc([...facts, i.Room].filter(Boolean).join(', '))}</small>${showPlace && place(i) ? `<small>${esc(place(i))}</small>` : ''}</span></a></li>`;
}
const heading = (title, sub, actions = '') => `<div class="top"><div><h1>${esc(title)}</h1>${sub ? `<p class="sub">${esc(sub)}</p>` : ''}</div><div class="row">${actions}</div></div>`;
const addBtn = tab => `<a class="btn" href="#new-${tab}" data-prefill="{}">Add ${TABS[tab].one}</a>`;
const back = (to, text) => `<a class="back" href="${to}">${icon('back')}${esc(text)}</a>`;
const groupHead = p => p ? `<h2 class="group" ${paintVars(colorOf(p))}><i></i><a href="${href('properties', p)}">${esc(p.Name)}</a></h2>` : '<h2>No property chosen</h2>';

// ── Screens ───────────────────────────────────────────────────────────────────
const filters = { tenants: { q: '', a: 'Current' }, items: { q: '', a: '', b: '' }, vendors: { q: '' } };
const screens = {
  properties() {
    if (!db.Properties.length) return heading('Properties', '', addBtn('properties')) + '<p class="empty">Add your first property here, or type your properties into the Properties tab of the sheet and refresh.</p>' + foot();
    const facts = db.Properties.filter(p => p.Status !== 'Sold').map(letting), rentals = facts.filter(f => f.rental || f.people.length);
    const sum = k => rentals.reduce((s, f) => s + f[k], 0), due = comingUp();
    return heading('Properties', `${money(sum('rent'))} rent a month. ${sum('taken')} of ${count(sum('total'), 'unit')} rented.`, addBtn('properties')) +
      `<div class="chips">${db.Properties.map(p => {
        const l = letting(p), pic = links(p.Photo)[0], empty = l.total - l.taken;
        const state = p.Status && p.Status !== 'Rental' ? p.Status : !empty ? 'Rented' : l.total === 1 ? 'Vacant' : `${empty} vacant`;
        return `<a class="chip" href="${href('properties', p)}"><span class="color" ${paintVars(colorOf(p))}>${driveId(pic || '') ? `<img alt="" data-pic="${esc(pic)}">` : ''}<span>${esc(state)}</span></span>
          <span class="label"><strong>${esc(p.Name || p.Address || 'No name')}</strong><small>${esc(count(l.people.length, 'tenant'))}${l.rent ? ', ' + money(l.rent) : ''}</small></span></a>`;
      }).join('')}</div>` +
      (due.length ? `<section><header><h2>Coming up</h2></header><ul class="list">${due.map(x => `<li><a href="${x.href}"><span class="txt"><strong>${esc(x.text)}</strong><small>${esc(showDate(x.date))}</small></span><span class="end ${x.d <= 14 ? 'due' : ''}">${inDays(x.d)}</span></a></li>`).join('')}</ul></section>` : '') + foot();
  },
  tenants() {
    const f = filters.tenants;
    return heading('Tenants', count(db.Tenants.filter(isCurrent).length, 'current tenant'), addBtn('tenants')) +
      `<div class="tools">${search('tenants', 'Search by name, phone or property')}${pick('tenants', 'a', 'Status', [['Current', 'Current'], ['Applicant', 'Applicants'], ['Past', 'Past'], ['', 'Everyone']])}</div><div id="results"></div>`;
  },
  items() {
    const used = [...new Set(db.Items.map(i => i.Type).filter(Boolean))].sort();
    return heading('Items', count(db.Items.length, 'item') + ' recorded', addBtn('items')) +
      `<div class="tools">${search('items', 'Search by name, brand, model or color')}${pick('items', 'a', 'Type', [['', 'Every type'], ...used.map(t => [t, t])])}${pick('items', 'b', 'Property', [['', 'Every property'], ...db.Properties.map(p => [p.Name, p.Name])])}</div><div id="results"></div>`;
  },
  vendors() {
    return heading('Vendors', '', addBtn('vendors')) + `<div class="tools">${search('vendors', 'Search by name or trade')}</div><div id="results"></div>`;
  }
};
const search = (tab, text) => `<input type="search" id="q" aria-label="${text}" placeholder="${text}" value="${esc(filters[tab].q)}" data-filter="q">`;
const pick = (tab, key, label, opts) => `<select id="f-${key}" aria-label="${label}" data-filter="${key}">${opts.map(([v, t]) => `<option value="${esc(v)}" ${filters[tab][key] === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
const foot = () => `<section class="row"><button class="btn quiet" data-act="refresh">Refresh from sheet</button><button class="btn quiet" data-act="signout">${demo ? 'Close sample' : 'Sign out'}</button></section>`;

function results(tab) {
  const f = filters[tab], words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  const digits = f.q.replace(/\D/g, '');
  const hit = r => { const text = Object.entries(r).filter(([k]) => k !== 'ID').map(([, v]) => v).join(' ').toLowerCase(); return words.every(w => text.includes(w)) || (digits.length >= 4 && phone(r.Mobile).includes(digits)); };
  let list = db[TABS[tab].sheet].filter(hit).sort(byName);
  if (tab === 'tenants' && f.a) list = list.filter(t => (t.Status || 'Current') === f.a);
  if (tab === 'items') list = list.filter(i => (!f.a || i.Type === f.a) && (!f.b || same(i.Property, f.b)));
  if (!list.length) return `<p class="empty" style="margin-top:20px">${db[TABS[tab].sheet].length ? 'Nothing matches. Try a different search or filter.' : `No ${tab} yet. Add the first one here or in the sheet.`}</p>`;
  if (tab === 'vendors') {
    const trades = [...new Set(list.map(v => v.Trade || ''))].sort((a, b) => !a - !b || a.localeCompare(b));
    return trades.map(t => `<section><h2>${esc(t || 'Other')}</h2><ul class="list">${list.filter(v => (v.Trade || '') === t).map(v => `<li><a href="${href('vendors', v)}"><span class="txt"><strong>${esc(v.Name || v.Company)}</strong><small>${esc([v.Company, v.Mobile].filter(Boolean).join(', '))}</small></span></a>${contact(v)}</li>`).join('')}</ul></section>`).join('');
  }
  const row = r => tab === 'items' ? itemRow(r, false).replace('</small></span></a>', `${r.Unit ? (`${r.Room || r.Brand ? ', ' : ''}${esc(unitName(r.Unit))}`) : ''}</small></span></a>`) : tenantRow(r, [r.Unit && unitName(r.Unit), r.Mobile].filter(Boolean).join(', '));
  const groups = [...db.Properties.map(p => [p, list.filter(r => same(r.Property, p.Name))]), [null, list.filter(r => !findProperty(r.Property))]];
  return groups.filter(g => g[1].length).map(([p, rows]) => `<section>${groupHead(p)}<ul class="list" style="margin-top:8px">${rows.map(row).join('')}</ul></section>`).join('');
}

function propertyPage(p) {
  const l = letting(p), pic = links(p.Photo)[0], has = driveId(pic || ''), units = unitsOf(p);
  const here = tab => db[tab].filter(r => same(r.Property, p.Name)).sort(byName);
  const people = here('Tenants').filter(t => t.Status !== 'Past'), things = here('Items'), past = here('Tenants').filter(t => t.Status === 'Past');
  const block = (title, unit, ts, is) => `<div class="unit"><h3>${esc(title)}<span>${ts.some(isCurrent) ? money(ts.filter(isCurrent).reduce((s, t) => s + num(t.Rent), 0)) + ' a month' : unit !== null && l.rental && l.taken < l.total ? 'Vacant' : ''}</span></h3>
    <ul class="list">${ts.map(t => tenantRow(t, isCurrent(t) ? (t['Lease Type'] === 'Month to month' ? 'Month to month' : t['Lease End'] ? 'Lease ends ' + showDate(t['Lease End']) : 'Tenant') : t.Status)).join('')}${is.map(i => itemRow(i)).join('')}</ul>
    <div class="row">${['tenants', 'items'].map(tab => `<a class="btn quiet" href="#new-${tab}" data-prefill="${esc(JSON.stringify({ Property: p.Name, Unit: unit || '' }))}">Add ${TABS[tab].one}</a>`).join('')}</div></div>`;
  const inUnit = u => r => same(r.Unit, u), noUnit = r => !String(r.Unit || '').trim();
  const shared = units.length && (people.some(noUnit) || things.some(noUnit));
  return back('#properties', 'Properties') + `<div class="hero ${has ? 'photo' : ''}" ${paintVars(colorOf(p))}>${has ? `<img alt="" data-pic="${esc(pic)}">` : ''}<div><h1>${esc(p.Name)}</h1>
      ${p.Address ? `<p><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.Address)}" target="_blank" rel="noopener">${esc(p.Address)}</a></p>` : ''}
      <p>${esc([count(l.people.length, 'tenant'), l.rent && money(l.rent) + ' a month'].filter(Boolean).join(', '))}</p></div></div>
    <section><header><h2>${units.length ? 'Units' : 'Tenants and items'}</h2></header>${units.length ? units.map(u => block(unitName(u), u, people.filter(inUnit(u)), things.filter(inUnit(u)))).join('') + (shared ? block('Whole property', null, people.filter(noUnit), things.filter(noUnit)) : '') : block('Whole property', '', people, things)}</section>
    ${past.length ? `<section><h2>Past tenants</h2><ul class="list" style="margin-top:8px">${past.map(t => tenantRow(t, [t.Unit && unitName(t.Unit), t['Lease End'] && 'until ' + showDate(t['Lease End'])].filter(Boolean).join(', '))).join('')}</ul></section>` : ''}
    <section><header><h2>Property details</h2></header>${details('properties', p, ['Name', 'Address', 'Photo'])}</section>${editRow('properties', p)}`;
}

function details(tab, r, skip = []) {
  const rows = TABS[tab].fields.filter(f => f.k && !skip.includes(f.k) && String(r[f.k] ?? '').trim() !== '' && !(f.show && !f.show(r))).map(f => {
    const v = r[f.k];
    let out = esc(v);
    if (f.t === 'money') out = money(v);
    if (f.t === 'date') out = esc(showDate(v));
    if (f.t === 'tel') out = `<a href="tel:${phone(v)}">${esc(v)}</a>`;
    if (f.t === 'email') out = `<a href="mailto:${encodeURIComponent(v).replace('%40', '@')}">${esc(v)}</a>`;
    if (f.t === 'url' && web(v)) out = `<a href="${esc(web(v))}" target="_blank" rel="noopener">${esc(v)}</a>`;
    if (f.t === 'files') out = links(v).map((u, i) => web(u) ? `<a href="${esc(web(u))}" target="_blank" rel="noopener">Open file ${i + 1}</a>` : esc(u)).join('\n');
    if (f.t === 'property' && findProperty(v)) out = `<a href="${href('properties', findProperty(v))}">${esc(v)}</a>`;
    if (f.t === 'vendor') { const x = db.Vendors.find(o => same(o.Name, v)); if (x) out = `<a href="${href('vendors', x)}">${esc(v)}</a>`; }
    return `<dt>${esc(f.k)}</dt><dd>${out}</dd>`;
  });
  return rows.length ? `<dl>${rows.join('')}</dl>` : '<p class="empty">Nothing filled in yet.</p>';
}
const editRow = (tab, r) => `<section class="row"><a class="btn" href="#edit-${tab}-${encodeURIComponent(r.ID)}">Edit ${TABS[tab].one}</a><button class="btn quiet" data-act="remove" data-tab="${tab}" data-id="${esc(r.ID)}">Delete</button></section>`;

function recordPage(tab, r) {
  if (tab === 'properties') return propertyPage(r);
  const pics = tab === 'items' ? links(r.Photo).filter(driveId) : [];
  const sub = tab === 'vendors' ? [r.Company, r.Trade].filter(Boolean).join(', ') : place(r);
  const home = tab !== 'vendors' && findProperty(r.Property);
  const things = tab === 'vendors' ? db.Items.filter(i => same(i.Vendor, r.Name)) : [];
  return back(home ? href('properties', home) : '#' + tab, home ? home.Name : TABS[tab].title) + heading(r.Name || r.Type || 'No name', sub, contact(r, true)) +
    (r.Type === 'Paint' && isHex(r.Swatch) ? `<div class="paint" ${paintVars(r.Swatch)}>${esc([r['Paint Color'], r['Paint Code']].filter(Boolean).join(', '))}</div>` : '') +
    (pics.length ? `<div class="photos">${pics.map(u => `<a data-piclink href="${esc(u)}" target="_blank" rel="noopener"><img alt="Photo of ${esc(r.Name)}" data-pic="${esc(u)}"></a>`).join('')}</div>` : '') +
    `<section>${details(tab, r, ['Name', 'Swatch', ...(pics.length ? ['Photo'] : [])])}</section>` +
    (things.length ? `<section><h2>Items from this vendor</h2><ul class="list" style="margin-top:8px">${things.map(i => itemRow(i, true)).join('')}</ul></section>` : '') + editRow(tab, r);
}

// ── Add and edit form ─────────────────────────────────────────────────────────
let form = null; // { tab, id, isNew, start, files }
function formPage(tab, r) {
  const T = TABS[tab], start = {};
  T.fields.forEach(f => { if (f.k) start[f.k] = String(r ? r[f.k] ?? '' : prefill[f.k] ?? f.def ?? ''); });
  form = { tab, id: r ? r.ID : newId(), isNew: !r, start, files: {} };
  T.fields.filter(f => f.t === 'files').forEach(f => { form.files[f.k] = links(start[f.k]).map(url => ({ url })); });
  return back(r ? href(tab, r) : '#' + tab, 'Cancel') + `<form id="form" novalidate autocomplete="off">${heading(r ? 'Edit ' + (r.Name || T.one) : 'New ' + T.one)}<div class="grid">${T.fields.map(f => f.h ? `<h2>${f.h}</h2>` : field(f, start[f.k])).join('')}</div>
    <div class="actions"><p class="err" id="formErr" role="alert"></p><div class="row"><button class="btn" id="saveBtn">Save ${T.one}</button></div></div></form>`;
}
const fid = k => 'x-' + k.toLowerCase().replace(/\W+/g, '-');
function options(list, v, blank = 'Choose') {
  const all = v && !list.some(o => same(o, v)) ? [...list, v] : list;
  return `<option value="">${blank}</option>` + all.map(o => `<option ${same(o, v) ? 'selected' : ''} value="${esc(o)}">${esc(o)}</option>`).join('');
}
function field(f, v) {
  const id = fid(f.k), at = `id="${id}" name="${esc(f.k)}"`, hint = f.hint ? `<span class="hint">${esc(f.hint)}</span>` : '';
  const wrap = (inner, el = 'label') => `<${el} class="${f.wide || f.t === 'long' ? 'wide' : ''}" data-field="${esc(f.k)}" ${el === 'label' ? `for="${id}"` : ''}>${f.k}${inner}${hint}</${el}>`;
  if (f.opts) return wrap(`<select ${at}>${options(f.opts, v)}</select>`);
  if (f.t === 'property') return wrap(`<select ${at}>${options(db.Properties.map(p => p.Name).filter(Boolean), v)}</select>`);
  if (f.t === 'vendor') return wrap(`<select ${at}>${options(db.Vendors.map(p => p.Name).filter(Boolean).sort(), v)}</select>`);
  if (f.t === 'unit') return wrap(`<select ${at}></select>`);
  if (f.t === 'long') return wrap(`<textarea ${at}>${esc(v)}</textarea>`);
  if (f.t === 'color') return wrap(`<span class="row"><input type="color" id="${id}" value="${isHex(v) ? v : '#ffffff'}" data-color><input type="hidden" name="${esc(f.k)}" value="${esc(v)}"></span>`);
  if (f.t === 'files') return `<div class="wide" data-field="${esc(f.k)}"><label for="${id}">${f.k}</label><ul class="files"></ul><input type="file" id="${id}" multiple ${f.image ? 'accept="image/jpeg,image/png,image/webp"' : 'accept="image/*,application/pdf,.doc,.docx"'} data-files="${esc(f.k)}">${hint}</div>`;
  const kind = f.t === 'date' ? (v && !toDate(v) ? 'text' : 'date') : f.t === 'tel' ? 'tel' : f.t === 'email' ? 'email' : 'text';
  const extra = (f.t === 'number' || f.t === 'money' ? 'inputmode="decimal" ' : '') + (f.sug ? `list="${id}-list"` : '');
  return wrap(`<input type="${kind}" ${at} value="${esc(v)}" ${extra}>${f.sug ? `<datalist id="${id}-list">${f.sug.map(s => `<option value="${s}">`).join('')}</datalist>` : ''}`);
}
const readForm = () => Object.fromEntries([...new FormData($('#form'))].filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, v.trim()]));
function updateForm(changed) {
  const vals = readForm(), T = TABS[form.tab];
  T.fields.filter(f => f.show).forEach(f => { main.querySelector(`[data-field="${f.k}"]`).hidden = !f.show(vals); });
  const unit = $('#x-unit');
  if (unit && (!changed || changed === 'Property')) {
    const p = findProperty(vals.Property), v = changed ? '' : form.start.Unit;
    unit.innerHTML = options(p ? unitsOf(p) : [], v, 'Whole property');
  }
  if (changed === 'Type' && form.tab === 'items' && form.isNew && !vals.Name && vals.Type !== 'Paint' && vals.Type !== 'Other') $('#x-name').value = vals.Type;
}
function drawFiles() {
  for (const [k, list] of Object.entries(form.files))
    main.querySelector(`[data-field="${k}"] .files`).innerHTML = list.map((f, i) => `<li><span>${f.file ? esc(f.file.name) : `<a href="${esc(web(f.url))}" target="_blank" rel="noopener">Saved file ${i + 1}</a>`}</span><button type="button" data-act="dropfile" data-key="${esc(k)}" data-i="${i}">Remove</button></li>`).join('');
}
async function shrink(file) {
  if (/^image\/(jpeg|png|webp)$/.test(file.type)) {
    try {
      const bmp = await createImageBitmap(file), k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
      c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .85));
      if (blob && (blob.size < file.size || k < 1)) return { blob, mime: 'image/jpeg', name: file.name.replace(/\.\w+$/, '') + '.jpg' };
    } catch { /* unreadable as a picture: send it as it is */ }
  }
  return { blob: file, mime: file.type || 'application/octet-stream', name: file.name };
}
const base64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1] || ''); r.onerror = () => no(new Error('That file could not be read.')); r.readAsDataURL(blob); });

async function saveForm() {
  const f = form, T = TABS[f.tab], vals = readForm(), err = $('#formErr'), btn = $('#saveBtn');
  const fail = (text, key) => { err.textContent = text; if (key) $('#' + fid(key))?.focus(); };
  err.textContent = '';
  if (!vals.Name) return fail('Please enter a name.', 'Name');
  if (/^(properties|vendors)$/.test(f.tab) && db[T.sheet].some(r => r.ID !== f.id && same(r.Name, vals.Name))) return fail(`“${vals.Name}” is already used. Please choose a different name.`, 'Name');
  for (const x of T.fields) {
    if ((x.t === 'number' || x.t === 'money') && vals[x.k] && isNaN(Number(vals[x.k].replace(/[$,\s]/g, '')))) return fail(`${x.k} needs to be a number.`, x.k);
  }
  btn.disabled = true; btn.textContent = 'Saving…';
  try {
    for (const [k, list] of Object.entries(f.files)) {
      for (const item of list) if (item.file) {
        btn.textContent = 'Uploading ' + item.file.name.slice(0, 24) + '…';
        const s = await shrink(item.file);
        if (s.blob.size > 15 * 1024 * 1024) throw new Error(`${item.file.name} is over 15 MB. Please choose a smaller file.`);
        // Remember the saved address, so trying again does not upload it twice.
        item.url = (await call('upload', { name: s.name, mime: s.mime, data: await base64(s.blob) })).url;
        delete item.file;
      }
      vals[k] = list.map(i => i.url).join('\n');
    }
    btn.textContent = 'Saving…';
    // Send only what changed, so edits made in the sheet meanwhile are not overwritten.
    const fields = Object.fromEntries(Object.entries(vals).filter(([k, v]) => f.isNew ? v !== '' : v !== f.start[k].trim()));
    if (f.isNew || Object.keys(fields).length) db = (await call('save', { tab: T.sheet, id: f.id, isNew: f.isNew, fields })).db;
    dirty = false;
    if (form === f) { location.replace(`#${f.tab}-${encodeURIComponent(f.id)}`); }
    toast(cap(T.one) + ' saved');
  } catch (e) {
    if (!db || !btn.isConnected) return toast(e.message);
    btn.disabled = false; btn.textContent = 'Save ' + T.one; drawFiles(); fail(e.message);
  }
}

// ── Sign-in ───────────────────────────────────────────────────────────────────
function door(message = '') {
  const known = !!window.APP_CONFIG.backend;
  return `<form class="door" id="door"><div class="fan" aria-hidden="true">${HOUSE_COLORS.slice(0, 7).map(c => `<i style="background:${c}"></i>`).join('')}</div><h1>Tomas Rover App</h1>
    ${known ? '' : `<label for="address">Web app address<input id="address" type="url" autocapitalize="off" spellcheck="false" value="${esc(store.get('backend'))}" placeholder="https://script.google.com/…/exec"><span class="hint">From Apps Script, under Deploy. This device will remember it.</span></label>`}
    <label for="passcode">Passcode<input id="passcode" type="password" autocomplete="current-password"></label>
    <p class="err" id="doorErr" role="alert">${esc(message)}</p><button class="btn" id="doorBtn">Sign in</button><button type="button" class="btn quiet" data-act="demo">Look around with sample data</button></form>`;
}
async function signIn() {
  const err = $('#doorErr'), btn = $('#doorBtn'), box = $('#address');
  err.textContent = '';
  if (box) {
    const url = box.value.trim();
    if (!/^https:\/\/script\.google\.com\/(a\/macros\/[\w.-]+|macros)\/s\/[\w-]+\/exec$/.test(url)) { err.textContent = 'That address does not look right. It starts with https://script.google.com and ends in /exec.'; return; }
    store.set('backend', url);
  }
  btn.disabled = true; btn.textContent = 'Signing in…';
  try {
    token = (await call('login', { passcode: $('#passcode').value })).token;
    store.set('token', token);
    await load();
  } catch (e) { if ($('#doorErr')) { $('#doorErr').textContent = e.message; $('#doorBtn').disabled = false; $('#doorBtn').textContent = 'Sign in'; } }
}
async function load() { db = (await call('load')).db; render(); }
function startDemo() { demo = true; db = window.demoData(); render(); }

// ── Moving around ─────────────────────────────────────────────────────────────
let shown = null, screenNow = '';
function render() {
  const hash = location.hash.slice(1);
  form = null; dirty = false; shown = location.hash;
  $('#nav').hidden = !db;
  if (!db) { screenNow = ''; main.innerHTML = token && backend() ? '<p class="wait">Opening your sheet…</p>' : door(); return; }
  const m = /^(?:(new|edit)-)?(properties|tenants|items|vendors)(?:-(.+))?$/.exec(hash) || [null, null, 'properties'];
  const [, mode, tab] = m;
  let id = m[3] || '';
  try { id = decodeURIComponent(id); } catch { /* leave as typed */ }
  const rec = id && db[TABS[tab].sheet].find(r => String(r.ID) === id);
  $('#nav').innerHTML = '<b>Tomas Rover App</b>' + Object.entries(TABS).map(([k, t]) => `<a href="#${k}" ${k === tab ? 'aria-current="page"' : ''}>${icon(k)}${t.title}</a>`).join('');
  const note = demo ? '<div class="sample"><span>Sample data. Nothing here is saved.</span></div>' : '';
  screenNow = !mode && !id ? tab : '';
  main.innerHTML = note + (mode === 'new' ? formPage(tab, null) : id && !rec ? back('#' + tab, TABS[tab].title) + '<p class="empty">This record is no longer in the sheet.</p>' : mode === 'edit' ? formPage(tab, rec) : rec ? recordPage(tab, rec) : screens[tab]());
  if (form) { updateForm(); drawFiles(); }
  if ($('#results')) $('#results').innerHTML = results(tab);
  loadPictures();
}
window.addEventListener('hashchange', async () => {
  if (location.hash === shown) return;
  if (dirty) {
    const to = location.hash || '#properties';
    history.replaceState(null, '', shown || '#properties');
    if (!await ask('Leave without saving your changes?', 'Leave')) return;
    dirty = false;
    if (to !== location.hash) { location.hash = to; return; }
  }
  render(); scrollTo(0, 0); main.focus({ preventScroll: true });
});
window.addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });

document.addEventListener('click', async e => {
  const a = e.target.closest('[data-prefill]');
  if (a) prefill = JSON.parse(a.dataset.prefill);
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const act = b.dataset.act;
  if (act === 'demo') startDemo();
  if (act === 'signout') signOut();
  if (act === 'refresh') { b.disabled = true; try { await load(); toast('Up to date'); } catch (x) { b.disabled = false; toast(x.message); } }
  if (act === 'dropfile') { form.files[b.dataset.key].splice(+b.dataset.i, 1); dirty = true; drawFiles(); }
  if (act === 'remove') {
    const T = TABS[b.dataset.tab], r = db[T.sheet].find(x => String(x.ID) === b.dataset.id);
    if (!r || !await ask(`Delete ${r.Name || 'this ' + T.one} from the sheet?`, 'Delete')) return;
    b.disabled = true;
    try { db = (await call('remove', { tab: T.sheet, id: r.ID })).db; toast(cap(T.one) + ' deleted'); location.replace('#' + b.dataset.tab); }
    catch (x) { b.disabled = false; toast(x.message); }
  }
});
main.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'door') signIn(); else saveForm(); });
main.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.filter) { filters[screenNow][t.dataset.filter] = t.value; $('#results').innerHTML = results(screenNow); loadPictures(); return; }
  if (!form) return;
  dirty = true;
  if (t.matches('[data-color]')) t.nextElementSibling.value = t.value;
  if (t.name === 'Type' || t.name === 'Property') updateForm(t.name);
});
main.addEventListener('change', e => {
  const k = e.target.dataset.files;
  if (!k) return;
  form.files[k].push(...[...e.target.files].map(file => ({ file })));
  e.target.value = ''; dirty = true; drawFiles();
});

if (window.APP_CONFIG.demo) startDemo();
else { render(); if (token && backend()) load().catch(e => { if (!db) main.innerHTML = door(e.message); }); }
