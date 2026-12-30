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
    { k: 'Type', opts: ['Paint', 'Washer', 'Dryer', 'Washer and dryer', 'Refrigerator', 'Stove', 'Dishwasher', 'Microwave', 'Water heater', 'Heating and AC', 'Flooring', 'Window covering', 'Light fixture', 'Plumbing fixture', 'Lock', 'Smoke alarm', 'Furniture', 'Other'] },
    { k: 'Name', req: 1, hint: 'Such as Washer, or Living room walls' }, { k: 'Property', t: 'property' }, { k: 'Unit', t: 'unit' }, { k: 'Room' }, { k: 'Brand' },
    { k: 'Paint Color', show: PAINT, hint: 'The name on the can' }, { k: 'Paint Code', show: PAINT }, { k: 'Paint Finish', show: PAINT, opts: ['Flat', 'Matte', 'Eggshell', 'Satin', 'Semi-gloss', 'Gloss'] },
    { k: 'Swatch', t: 'color', show: PAINT, hint: 'Pick a close match so it is easy to spot' },
    { k: 'Model', show: NOT_PAINT }, { k: 'Serial Number', show: NOT_PAINT }, { k: 'Condition', opts: ['New', 'Good', 'Fair', 'Needs replacing'] },
    { k: 'Photo', t: 'files', image: 1, wide: 1 },
    { h: 'Purchase and invoice' }, { k: 'Bought From', v3: 1, hint: 'The store or website' }, { k: 'Purchase Date', t: 'date' }, { k: 'Order Number', v3: 1 }, { k: 'Invoice Number', v3: 1 },
    { k: 'Price', t: 'money', hint: 'Before tax and delivery' }, { k: 'Total Paid', t: 'money', v3: 1, hint: 'With tax, delivery and installation' },
    { k: 'Paid With', v3: 1, hint: 'Such as Amex or check. Never a full card number.' }, { k: 'Delivery Date', t: 'date', v3: 1 }, { k: 'Invoice Files', t: 'files', wide: 1, v3: 1, hint: 'Photos or PDFs of the invoice or receipt' },
    { h: 'Service' }, { k: 'Warranty Ends', t: 'date', show: NOT_PAINT, hint: 'The maker’s own warranty. Extra warranties you bought have their own list.' }, { k: 'Vendor', t: 'vendor', hint: 'Who installs or repairs it' }, { k: 'Notes', t: 'long' }] },
  warranties: { sheet: 'Extra Warranties', title: 'Extra warranties', one: 'extra warranty', fields: [
    { k: 'Item ID', label: 'Item', t: 'item', req: 1, wide: 1 }, { k: 'Name', req: 1 }, { k: 'Provider', hint: 'The company that handles claims' }, { k: 'Contract Number', label: 'Contract or plan number' }, { k: 'Cost', t: 'money' },
    { k: 'Purchase Date', t: 'date' }, { k: 'Cover Starts', t: 'date' }, { k: 'Cover Ends', t: 'date' }, { k: 'What Is Covered', t: 'long' },
    { h: 'Making a claim' }, { k: 'Claim Phone', t: 'tel' }, { k: 'Claim Website', t: 'url' }, { k: 'Files', t: 'files', wide: 1, hint: 'Photos or PDFs of the contract' }, { k: 'Notes', t: 'long' }] },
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
let oldScript = false; // true while the sheet still runs a script from before invoices and extra warranties
function take(d) { oldScript = !demo && !d['Extra Warranties']; d['Extra Warranties'] = d['Extra Warranties'] || []; return d; }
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
function signOut() { token = ''; store.set('token', ''); reach.picked.clear(); reach.draft = newDraft(); db = null; demo = false; dirty = false; images.clear(); render(); }

const demoFiles = new Map();
function demoCall(action, p) {
  const list = db && db[p.tab];
  if (action === 'save') {
    const rec = list.find(r => r.ID === p.id), old = rec && rec.Name;
    if (rec) Object.assign(rec, p.fields); else list.push({ ID: p.id, ...p.fields });
    if (rec && p.fields.Name) for (const [tab, key, from] of [['Tenants', 'Property', 'Properties'], ['Items', 'Property', 'Properties'], ['Extra Warranties', 'Property', 'Properties'], ['Items', 'Vendor', 'Vendors']])
      if (from === p.tab) db[tab].forEach(r => { if (same(r[key], old)) r[key] = p.fields.Name; });
  }
  if (action === 'save') db['Extra Warranties'].forEach(w => { const i = db.Items.find(x => x.ID === w['Item ID']); if (i) Object.assign(w, { Item: i.Name, Property: i.Property, Unit: i.Unit }); });
  if (action === 'remove') {
    const rec = list.find(r => r.ID === p.id);
    if (p.tab === 'Items' && coverOf(rec).length) throw new Error('This item has an extra warranty. Delete the warranty or move it to another item first.');
    if (p.tab === 'Properties' && [...db.Tenants, ...db.Items].some(r => same(r.Property, rec.Name))) throw new Error('Tenants or items still use this property. Move or delete those first.');
    db[p.tab] = list.filter(r => r !== rec);
  }
  if (action === 'upload') { const id = 'sample' + newId() + newId(); demoFiles.set(id, { mime: p.mime, data: p.data }); return { url: `https://drive.google.com/file/d/${id}/view` }; }
  if (action === 'file') return demoFiles.get(p.id);
  if (action === 'email') { db.Messages = [...(db.Messages || []), { ID: p.id, Name: p.subject, Type: p.type, To: p.names, Message: p.message, Result: 'Sent', 'Last Updated': new Date().toISOString().slice(0, 16) }]; return { sent: p.messages.length, failed: [], db }; }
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
  db.Items.forEach(i => add(i['Delivery Date'], 0, 14, `Delivery, ${i.Name}${i.Property ? ' at ' + i.Property : ''}`, '#items-' + encodeURIComponent(i.ID)));
  db['Extra Warranties'].forEach(w => add(w['Cover Ends'], 0, 60, `Extra warranty ends, ${w.Item || w.Name}${w.Property ? ' at ' + w.Property : ''}`, '#warranties-' + encodeURIComponent(w.ID)));
  return out.sort((a, b) => a.d - b.d);
}
const inDays = d => d === 0 ? 'Today' : d < 0 ? count(-d, 'day') + ' ago' : 'In ' + count(d, 'day');
const place = r => [r.Property, r.Unit && unitName(r.Unit)].filter(Boolean).join(', ');
const unitName = u => /^[\w-]{1,3}$/.test(u) ? 'Unit ' + u : u;

// ── Rows shared by several screens ────────────────────────────────────────────
const href = (tab, r) => `#${tab}-${encodeURIComponent(r.ID)}`;
const phone = v => String(v || '').replace(/[^\d+]/g, '');
function contact(r, labels) {
  const look = (i, what) => `aria-label="${what} ${esc(r.Name)}">${icon(i)}${labels ? what : ''}`, cls = `class="btn quiet ${labels ? '' : 'icon'}"`;
  const link = (url, i, what) => `<a ${cls} href="${esc(url)}" ${look(i, what)}</a>`;
  const write = (mode, i, what) => `<button ${cls} data-act="write" data-mode="${mode}" data-keys="${esc(JSON.stringify([keyOf(r)]))}" ${look(i, what)}</button>`;
  return (phone(r.Mobile) ? link('tel:' + phone(r.Mobile), 'phone', 'Call') + (onPhone ? link('sms:' + phone(r.Mobile), 'text', 'Text') : write('text-each', 'text', 'Text')) : '') + (r.Email ? write('email-each', 'mail', 'Email') : '');
}
const tenantRow = (t, sub) => `<li><a href="${href('tenants', t)}"><span class="txt"><strong>${esc(t.Name || 'No name')}</strong><small>${esc([num(t.Rent) && money(t.Rent), sub].filter(Boolean).join(', '))}</small></span></a>${contact(t)}</li>`;
function swatch(i) {
  if (isHex(i.Swatch) && i.Type === 'Paint') return `<span class="sw" ${paintVars(i.Swatch)}></span>`;
  const pic = links(i.Photo)[0];
  return `<span class="sw">${driveId(pic || '') ? `<img alt="" data-pic="${esc(pic)}">` : icon('items')}</span>`;
}
function itemRow(i, showPlace) {
  const facts = i.Type === 'Paint' ? [i['Paint Color'], i['Paint Code'], i['Paint Finish']] : [i.Brand, i.Model];
  return `<li><a href="${href('items', i)}">${swatch(i)}<span class="txt"><strong>${esc(i.Name || i.Type || 'No name')}</strong><small>${esc([...facts, i.Room].filter(Boolean).join(', '))}</small>${showPlace && place(i) ? `<small>${esc(place(i))}</small>` : ''}</span></a></li>`;
}
const coverOf = i => db['Extra Warranties'].filter(w => String(w['Item ID']) === String(i.ID));
function coverRow(w, showItem) {
  const d = daysTo(w['Cover Ends']), when = d === null ? 'No end date yet' : `${d < 0 ? 'Ended' : 'Covered until'} ${showDate(w['Cover Ends'])}`;
  return `<li><a href="${href('warranties', w)}"><span class="sw">${icon('warranties')}</span><span class="txt"><strong>${esc(w.Name || 'Extra warranty')}</strong><small>${esc([showItem && w.Unit && unitName(w.Unit), w.Provider].filter(Boolean).join(', '))}</small><small class="${d !== null && d < 0 ? 'due' : ''}">${esc(when)}</small></span></a></li>`;
}
const itemSwitch = now => `<div class="switch">${[['items', 'Items'], ['warranties', 'Extra warranties']].map(([k, t]) => `<a href="#${k}" ${k === now ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</div>`;
const updateNote = what => `<p class="note">${what} will work once the new script is in your sheet. Paste it into Apps Script, then deploy a new version.</p>`;
const heading = (title, sub, actions = '') => `<div class="top"><div><h1>${esc(title)}</h1>${sub ? `<p class="sub">${esc(sub)}</p>` : ''}</div><div class="row">${actions}</div></div>`;
const addBtn = tab => `<a class="btn" href="#new-${tab}" data-prefill="{}">Add ${TABS[tab].one}</a>`;
const back = (to, text) => `<a class="back" href="${to}">${icon('back')}${esc(text)}</a>`;
const groupHead = p => p ? `<h2 class="group" ${paintVars(colorOf(p))}><i></i><a href="${href('properties', p)}">${esc(p.Name)}</a></h2>` : '<h2>No property chosen</h2>';

// ── Screens ───────────────────────────────────────────────────────────────────
const filters = { tenants: { q: '', a: 'Current' }, items: { q: '', a: '', b: '' }, warranties: { q: '' }, vendors: { q: '' } };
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
    return itemSwitch('items') + heading('Items', count(db.Items.length, 'item') + ' recorded', addBtn('items')) +
      `<div class="tools">${search('items', 'Search by name, brand, model or color')}${pick('items', 'a', 'Type', [['', 'Every type'], ...used.map(t => [t, t])])}${pick('items', 'b', 'Property', [['', 'Every property'], ...db.Properties.map(p => [p.Name, p.Name])])}</div><div id="results"></div>`;
  },
  warranties() {
    return itemSwitch('warranties') + heading('Extra warranties', 'Cover you bought on top of the maker’s warranty', oldScript ? '' : addBtn('warranties')) + (oldScript ? updateNote('Extra warranties') : '') +
      `<div class="tools">${search('warranties', 'Search by item, property or provider')}</div><div id="results"></div>`;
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
  if (!list.length) return `<p class="empty" style="margin-top:20px">${db[TABS[tab].sheet].length ? 'Nothing matches. Try a different search or filter.' : `No ${TABS[tab].title.toLowerCase()} yet. Add the first one here or in the sheet.`}</p>`;
  if (tab === 'vendors') {
    const trades = [...new Set(list.map(v => v.Trade || ''))].sort((a, b) => !a - !b || a.localeCompare(b));
    return trades.map(t => `<section><h2>${esc(t || 'Other')}</h2><ul class="list">${list.filter(v => (v.Trade || '') === t).map(v => `<li><a href="${href('vendors', v)}"><span class="txt"><strong>${esc(v.Name || v.Company)}</strong><small>${esc([v.Company, v.Mobile].filter(Boolean).join(', '))}</small></span></a>${contact(v)}</li>`).join('')}</ul></section>`).join('');
  }
  const row = r => tab === 'warranties' ? coverRow(r, true) : tab === 'items' ? itemRow(r, false).replace('</small></span></a>', `${r.Unit ? (`${r.Room || r.Brand ? ', ' : ''}${esc(unitName(r.Unit))}`) : ''}</small></span></a>`) : tenantRow(r, [r.Unit && unitName(r.Unit), !onPhone && r.Mobile].filter(Boolean).join(', '));
  const groups = [...db.Properties.map(p => [p, list.filter(r => same(r.Property, p.Name))]), [null, list.filter(r => !findProperty(r.Property))]];
  return groups.filter(g => g[1].length).map(([p, rows]) => `<section>${groupHead(p)}<ul class="list" style="margin-top:8px">${rows.map(row).join('')}</ul></section>`).join('');
}

function propertyPage(p) {
  const l = letting(p), pic = links(p.Photo)[0], has = driveId(pic || ''), units = unitsOf(p);
  const here = tab => db[tab].filter(r => same(r.Property, p.Name)).sort(byName);
  const people = here('Tenants').filter(t => t.Status !== 'Past'), things = here('Items'), past = here('Tenants').filter(t => t.Status === 'Past');
  const block = (title, unit, ts, is) => `<div class="unit"><h3>${esc(title)}<span>${ts.some(isCurrent) ? money(ts.filter(isCurrent).reduce((s, t) => s + num(t.Rent), 0)) + ' a month' : unit !== null && l.rental && l.taken < l.total ? 'Vacant' : ''}</span></h3>
    <ul class="list">${ts.map(t => tenantRow(t, isCurrent(t) ? (t['Lease Type'] === 'Month to month' ? 'Month to month' : t['Lease End'] ? 'Lease ends ' + showDate(t['Lease End']) : 'Tenant') : t.Status)).join('')}${is.map(i => itemRow(i)).join('')}</ul>
    <div class="row">${['tenants', 'items'].map(tab => `<a class="btn quiet" href="#new-${tab}" data-prefill="${esc(JSON.stringify({ Property: p.Name, Unit: unit || '' }))}">Add ${TABS[tab].one}</a>`).join('')}${reachBtn(ts.filter(isCurrent), units.length ? 'Reach this unit' : 'Reach tenants')}</div></div>`;
  const inUnit = u => r => same(r.Unit, u), noUnit = r => !String(r.Unit || '').trim();
  const shared = units.length && (people.some(noUnit) || things.some(noUnit));
  return back('#properties', 'Properties') + `<div class="hero ${has ? 'photo' : ''}" ${paintVars(colorOf(p))}>${has ? `<img alt="" data-pic="${esc(pic)}">` : ''}<div><h1>${esc(p.Name)}</h1>
      ${p.Address ? `<p><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.Address)}" target="_blank" rel="noopener">${esc(p.Address)}</a></p>` : ''}
      <p>${esc([count(l.people.length, 'tenant'), l.rent && money(l.rent) + ' a month'].filter(Boolean).join(', '))}</p></div></div>
    <section><header><h2>${units.length ? 'Units' : 'Tenants and items'}</h2></header>${units.length ? `<div class="row">${reachBtn(l.people, 'Reach everyone here')}</div>` : ''}${units.length ? units.map(u => block(unitName(u), u, people.filter(inUnit(u)), things.filter(inUnit(u)))).join('') + (shared ? block('Whole property', null, people.filter(noUnit), things.filter(noUnit)) : '') : block('Whole property', '', people, things)}</section>
    ${here('Extra Warranties').length ? `<section><h2>Extra warranties</h2><ul class="list" style="margin-top:8px">${here('Extra Warranties').map(w => coverRow(w, true)).join('')}</ul></section>` : ''}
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
    if (f.t === 'item') { const x = db.Items.find(i => String(i.ID) === String(v)); out = x ? `<a href="${href('items', x)}">${esc(x.Name)}</a>` : esc(r.Item || 'This item is no longer in the sheet'); }
    return `<dt>${esc(f.label || f.k)}</dt><dd>${out}</dd>`;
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
    (tab === 'items' && r.Type !== 'Paint' ? `<section><header><h2>Extra warranties</h2></header>${coverOf(r).length ? `<ul class="list">${coverOf(r).map(w => coverRow(w)).join('')}</ul>` : '<p class="empty">None recorded for this item.</p>'}${oldScript ? updateNote('Extra warranties') : `<div class="row" style="margin-top:12px"><a class="btn quiet" href="#new-warranties" data-prefill="${esc(JSON.stringify({ 'Item ID': r.ID, Name: r.Name + ' extra warranty' }))}">Add extra warranty</a></div>`}</section>` : '') +
    (things.length ? `<section><h2>Items from this vendor</h2><ul class="list" style="margin-top:8px">${things.map(i => itemRow(i, true)).join('')}</ul></section>` : '') + editRow(tab, r);
}

// ── Reach: email or text everyone, a group, or one person ─────────────────────
const onPhone = /Android|iPhone|iPad/i.test(navigator.userAgent), onApple = /iPhone|iPad/i.test(navigator.userAgent);
const MODES = { 'email-each': 'Email individually', 'email-all': 'Email together', 'text-each': 'Text individually', 'text-all': 'Text together' };
const newDraft = () => ({ id: newId(), subject: '', message: '', cc: '', files: [] });
const reach = { picked: new Set(), group: 'current', q: '', mode: '', draft: newDraft(), opened: new Set() };
const keyOf = r => (db.Tenants.includes(r) ? 'Tenants:' : 'Vendors:') + r.ID;
const byKey = k => { const i = k.indexOf(':'); return db[k.slice(0, i)].find(r => String(r.ID) === k.slice(i + 1)); };
const reachBtn = (people, text) => people.length ? `<button class="btn quiet" data-act="reach" data-keys="${esc(JSON.stringify(people.map(keyOf)))}">${icon('reach')}${text}</button>` : '';
const canEmail = () => demo || !!db.Messages;
const plural = n => count(n, 'person', 'people');

function groups() {
  const now = db.Tenants.filter(isCurrent), out = [{ id: 'current', label: 'All current tenants', people: now }];
  db.Properties.forEach(p => {
    const here = now.filter(t => same(t.Property, p.Name)), units = unitsOf(p).filter(u => here.some(t => same(t.Unit, u)));
    if (here.length) out.push({ id: 'p:' + p.ID, label: p.Name, people: here });
    if (units.length > 1) units.forEach(u => out.push({ id: `u:${p.ID}:${u}`, label: `${p.Name}, ${unitName(u)}`, people: here.filter(t => same(t.Unit, u)) }));
  });
  ['Applicant', 'Past'].forEach(s => { const x = db.Tenants.filter(t => t.Status === s); if (x.length) out.push({ id: s, label: s === 'Past' ? 'Past tenants' : 'Applicants', people: x }); });
  if (db.Vendors.length) out.push({ id: 'vendors', label: 'All vendors', people: db.Vendors });
  [...new Set(db.Vendors.map(v => v.Trade).filter(Boolean))].sort().forEach(t => out.push({ id: 't:' + t, label: 'Vendors: ' + t, people: db.Vendors.filter(v => v.Trade === t) }));
  return out;
}
const picked = () => [...reach.picked].map(byKey).filter(Boolean).sort(byName);
function reachShown() {
  const g = groups().find(x => x.id === reach.group) || groups()[0], q = reach.q.toLowerCase();
  return g.people.filter(r => [r.Name, r.Company, r.Property, r.Email, r.Mobile].join(' ').toLowerCase().includes(q)).sort((a, b) => String(a.Property || '').localeCompare(String(b.Property || '')) || String(a.Unit || '').localeCompare(String(b.Unit || ''), undefined, { numeric: true }) || byName(a, b));
}
function reachPage() {
  const past = [...(db.Messages || [])].sort((a, b) => String(b['Last Updated']).localeCompare(String(a['Last Updated']))).slice(0, 5);
  return heading('Reach', 'Choose people, then email or text them.') +
    `<div class="tools"><select id="reachGroup" aria-label="Group">${groups().map(g => `<option value="${esc(g.id)}" ${g.id === reach.group ? 'selected' : ''}>${esc(g.label)} (${g.people.length})</option>`).join('')}</select><input type="search" id="reachQ" aria-label="Search people" placeholder="Search people" value="${esc(reach.q)}"></div>
    <div id="reachList"></div><div class="actions bar" id="reachBar"></div>` +
    (past.length ? `<section><h2>Recent emails</h2><ul class="list" style="margin-top:8px">${past.map(m => `<li><span class="txt" style="padding:12px 0"><strong>${esc(m.Name)}</strong><small>${esc([showDate(m['Last Updated']), m.Type, m.To].filter(Boolean).join(', ').slice(0, 160))}</small>${m.Result && m.Result !== 'Sent' ? `<small class="due">${esc(m.Result)}</small>` : ''}</span><button class="btn quiet" data-act="reuse" data-id="${esc(m.ID)}">Reuse</button></li>`).join('')}</ul></section>` : '');
}
function drawReach() {
  const list = reachShown(), all = list.length && list.every(r => reach.picked.has(keyOf(r))), n = picked().length;
  $('#reachList').innerHTML = list.length ? `<ul class="list" style="margin-top:16px"><li><label class="pick"><input type="checkbox" id="pickAll" ${all ? 'checked' : ''}><strong>Select all ${list.length} shown</strong></label></li>${list.map(r => `<li><label class="pick"><input type="checkbox" data-pick="${esc(keyOf(r))}" ${reach.picked.has(keyOf(r)) ? 'checked' : ''}><span class="txt"><strong>${esc(r.Name || r.Company)}</strong><small>${esc(place(r) || [r.Company, r.Trade].filter(Boolean).join(', '))}</small>${!r.Email || !phone(r.Mobile) ? `<small class="due">${!r.Email && !phone(r.Mobile) ? 'No email or mobile' : !r.Email ? 'No email' : 'No mobile'}</small>` : ''}</span></label></li>`).join('')}</ul>` : '<p class="empty">Nobody matches.</p>';
  $('#reachBar').innerHTML = `<p>${n ? plural(n) + ' selected' : 'Nobody selected yet'}${n ? '<button class="plain" data-act="clearpicks">Clear</button>' : ''}</p><div class="modes">${Object.entries(MODES).map(([m, t]) => `<button class="btn" data-act="write" data-mode="${m}" ${n ? '' : 'disabled'}>${t}</button>`).join('')}</div>`;
}

const firstName = r => String(r.Name || '').trim().split(/\s+/)[0] || '';
const TOKENS = { 'First name': firstName, 'Full name': r => r.Name, Property: r => r.Property, Unit: r => r.Unit && unitName(r.Unit), Rent: r => num(r.Rent) ? money(r.Rent) : '', 'Lease end': r => showDate(r['Lease End']) };
const fill = (text, r) => text.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (all, k) => { const key = Object.keys(TOKENS).find(t => same(t, k)); return key ? TOKENS[key](r) || '' : all; });
const tokensIn = text => [...text.matchAll(/\{\{\s*([^{}]*?)\s*\}\}/g)].map(m => m[1]);
const isText = () => reach.mode.startsWith('text'), isEach = () => reach.mode.endsWith('each');
const reachable = () => picked().filter(r => isText() ? phone(r.Mobile) : String(r.Email || '').trim());
const addresses = people => [...new Set(people.map(r => String(r.Email).trim()))];
const smsLink = (people, body) => { const to = [...new Set(people.map(r => phone(r.Mobile)))], b = 'body=' + encodeURIComponent(body); return onApple ? (to.length > 1 ? `sms:/open?addresses=${to.join(',')}&${b}` : `sms:${to[0]}&${b}`) : `sms:${to.join(',')}?${b}`; };
const gmailLink = (to, subject, body) => 'https://mail.google.com/mail/?view=cm&fs=1&' + Object.entries({ to: to.join(','), cc: reach.draft.cc, su: subject, body }).filter(x => x[1]).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');

function writePage() {
  const d = reach.draft, to = reachable(), none = picked().filter(r => !to.includes(r)), text = isText();
  return back('#reach', 'Reach') + heading(MODES[reach.mode], `To ${to.map(r => r.Name).join(', ') || 'nobody'}`) +
    `<form class="write" id="write" novalidate autocomplete="off">
    ${none.length ? `<p class="err">${text ? 'No mobile number' : 'No email address'} for ${esc(none.map(r => r.Name).join(', '))}. They will be left out.</p>` : ''}
    ${!isEach() && to.length > 1 ? `<p class="hint">One message to everyone. They will see each other’s ${text ? 'numbers' : 'addresses'}. To keep those private, go back and choose ${text ? 'Text' : 'Email'} individually.</p>` : ''}
    ${text ? '' : `<label for="w-subject">Subject<input id="w-subject" data-draft="subject" value="${esc(d.subject)}"></label>`}
    <div><label for="w-message">Message<textarea id="w-message" data-draft="message">${esc(d.message)}</textarea></label>
      ${isEach() ? `<div class="tokens">${Object.keys(TOKENS).map(t => `<button type="button" class="btn quiet" data-act="token" data-token="${t}">${t}</button>`).join('')}</div><p class="hint" style="margin-top:6px">Tap one to add it. Each person gets their own details.</p>` : ''}</div>
    ${text ? '' : `<label for="w-cc">Copy to (cc)<input id="w-cc" type="email" data-draft="cc" value="${esc(d.cc)}"></label>
      <div><label for="w-files">Attachments</label><ul class="files" id="w-list"></ul><input type="file" id="w-files" multiple></div>`}
    <div id="w-out"></div>
    ${text || !canEmail() ? '' : `<div class="actions"><p class="err" id="w-err" role="alert"></p><div class="row"><button class="btn" id="w-send" ${to.length ? '' : 'disabled'}>${isEach() && to.length > 1 ? `Send ${to.length} emails` : 'Send email'}</button></div></div>`}</form>`;
}
function drawWrite() {
  const d = reach.draft, to = reachable(), out = $('#w-out');
  if (!to.length) { out.innerHTML = ''; return; }
  const sample = isEach() && (d.message.includes('{{') || d.subject.includes('{{')) ? `<div class="preview"><small>What ${esc(to[0].Name)} will get</small>${isText() ? '' : `<strong>${esc(fill(d.subject, to[0]))}</strong>\n`}${esc(fill(d.message, to[0]))}</div>` : '';
  if (isText()) {
    const copy = (what, label) => `<button type="button" class="btn quiet" data-act="copy" data-copy="${esc(what)}">${label}</button>`;
    out.innerHTML = !d.message.trim() ? '<p class="hint">Write your message to see the send buttons.</p>' : isEach()
      ? sample + `<p class="hint" style="margin-top:14px">${onPhone ? 'Each button opens your messages app with the text ready. Press send there, then come back for the next one.' : 'Texts go out from your phone. Open the app there, or copy each message into Messages for web.'}</p><ul class="list">${to.map(r => `<li><span class="txt" style="padding:12px 0"><strong>${esc(r.Name)}</strong><small>${esc(r.Mobile)}</small></span>${reach.opened.has(keyOf(r)) ? '<small>Opened</small>' : ''}${onPhone ? `<a class="btn" data-act="opened" data-key="${esc(keyOf(r))}" href="${esc(smsLink([r], fill(d.message, r)))}">Text</a>` : copy(phone(r.Mobile), 'Number') + copy(fill(d.message, r), 'Message')}</li>`).join('')}</ul>`
      : onPhone ? `<a class="btn" href="${esc(smsLink(to, d.message))}">Open group text to ${plural(to.length)}</a>`
        : `<p class="hint">Texts go out from your phone. Open the app there, or copy these into Messages for web.</p><div class="row" style="margin-top:8px">${copy(to.map(r => phone(r.Mobile)).join(', '), 'Copy numbers')}${copy(d.message, 'Copy message')}</div>`;
    return;
  }
  const old = !canEmail() ? '<p class="err">To send from here, the sheet needs the new script and a new version. Until then you can open the email in Gmail.</p>' : '';
  const gmail = demo ? '' : !isEach() || to.length === 1 ? `<p style="margin-top:12px"><a href="${esc(gmailLink(addresses(to), isEach() ? fill(d.subject, to[0]) : d.subject, isEach() ? fill(d.message, to[0]) : d.message))}" target="_blank" rel="noopener">Open in Gmail instead</a></p>`
    : old ? `<ul class="list" style="margin-top:12px">${to.map(r => `<li><span class="txt" style="padding:12px 0">${esc(r.Name)}</span><a class="btn quiet" href="${esc(gmailLink([r.Email.trim()], fill(d.subject, r), fill(d.message, r)))}" target="_blank" rel="noopener">Open in Gmail</a></li>`).join('')}</ul>` : '';
  out.innerHTML = sample + old + gmail;
  $('#w-list').innerHTML = d.files.map((f, i) => `<li><span>${esc(f.name)}</span><button type="button" data-act="dropattach" data-i="${i}">Remove</button></li>`).join('');
}
async function sendEmail() {
  const d = reach.draft, to = reachable(), each = isEach(), err = $('#w-err'), btn = $('#w-send'), label = btn.textContent;
  const stop = text => { err.textContent = text; };
  stop('');
  if (!d.subject.trim()) return stop('Please add a subject.');
  if (!d.message.trim()) return stop('Please write a message.');
  for (const t of tokensIn(d.subject + d.message)) {
    const key = Object.keys(TOKENS).find(k => same(k, t));
    if (!key || !each) return stop(`{{${t}}} can’t be filled in here. Please remove it.`);
    const gaps = to.filter(r => !TOKENS[key](r));
    if (gaps.length) return stop(`${key} is empty for ${gaps.slice(0, 4).map(r => r.Name).join(', ')}${gaps.length > 4 ? ` and ${gaps.length - 4} more` : ''}. Fill it in or remove it from the message.`);
  }
  if (d.files.reduce((s, f) => s + f.size, 0) > 15 * 1024 * 1024) return stop('The attachments are over 15 MB together. Please remove one.');
  if (!await ask(each && to.length > 1 ? `Send ${to.length} separate emails now?` : `Send this email to ${to.length === 1 ? to[0].Name : plural(to.length)} now?`, 'Send')) return;
  btn.disabled = true;
  try {
    for (const f of d.files) if (!f.id) {
      btn.textContent = 'Uploading ' + f.name.slice(0, 24) + '…';
      f.id = driveId((await call('upload', { name: f.name, mime: f.file.type || 'application/octet-stream', data: await base64(f.file) })).url);
    }
    btn.textContent = 'Sending…';
    const res = await call('email', {
      id: d.id, type: MODES[reach.mode], subject: d.subject, message: d.message, cc: d.cc, names: to.map(r => r.Name).join(', '), files: d.files.map(f => f.id),
      messages: each ? to.map(r => ({ to: [r.Email.trim()], subject: fill(d.subject, r), body: fill(d.message, r) })) : [{ to: addresses(to), subject: d.subject, body: d.message }]
    });
    db = take(res.db);
    if (res.failed.length) {
      btn.disabled = false; btn.textContent = 'Try those again';
      return stop(`${res.sent} sent. Not sent to ${res.failed.map(f => f.to).join(', ')}: ${res.failed[0].error}`);
    }
    reach.draft = newDraft(); reach.picked.clear();
    toast(demo ? 'Sample only. Nothing was sent.' : each ? count(res.sent, 'email') + ' sent' : 'Email sent');
    if (location.hash === '#reach-write') location.replace('#reach');
  } catch (e) {
    if (!btn.isConnected) return toast(e.message);
    btn.disabled = false; btn.textContent = label; stop(e.message);
  }
}
function startWriting(mode, keys) {
  if (keys) reach.picked = new Set(keys);
  reach.mode = mode; reach.opened.clear();
  location.hash = '#reach-write';
}

// ── Add and edit form ─────────────────────────────────────────────────────────
let form = null; // { tab, id, isNew, start, files }
function formPage(tab, r) {
  // Leave out boxes that an old script would not save.
  const T = TABS[tab], start = {}, fields = T.fields.filter(f => !(f.v3 && oldScript));
  fields.forEach(f => { if (f.k) start[f.k] = String(r ? r[f.k] ?? '' : prefill[f.k] ?? f.def ?? ''); });
  form = { tab, fields, id: r ? r.ID : newId(), isNew: !r, start, files: {} };
  fields.filter(f => f.t === 'files').forEach(f => { form.files[f.k] = links(start[f.k]).map(url => ({ url })); });
  return back(r ? href(tab, r) : '#' + tab, 'Cancel') + `<form id="form" novalidate autocomplete="off">${heading(r ? 'Edit ' + (r.Name || T.one) : 'New ' + T.one)}${oldScript && tab === 'items' ? updateNote('Invoice details') : ''}${oldScript && tab === 'warranties' ? updateNote('Extra warranties') : ''}<div class="grid">${fields.map(f => f.h ? `<h2>${f.h}</h2>` : field(f, start[f.k])).join('')}</div>
    <div class="actions"><p class="err" id="formErr" role="alert"></p><div class="row"><button class="btn" id="saveBtn" ${oldScript && tab === 'warranties' ? 'disabled' : ''}>Save ${T.one}</button></div></div></form>`;
}
const fid = k => 'x-' + k.toLowerCase().replace(/\W+/g, '-');
function options(list, v, blank = 'Choose') {
  const all = v && !list.some(o => same(o, v)) ? [...list, v] : list;
  return `<option value="">${blank}</option>` + all.map(o => `<option ${same(o, v) ? 'selected' : ''} value="${esc(o)}">${esc(o)}</option>`).join('');
}
function field(f, v) {
  const id = fid(f.k), at = `id="${id}" name="${esc(f.k)}"`, hint = f.hint ? `<span class="hint">${esc(f.hint)}</span>` : '';
  const wrap = (inner, el = 'label') => `<${el} class="${f.wide || f.t === 'long' ? 'wide' : ''}" data-field="${esc(f.k)}" ${el === 'label' ? `for="${id}"` : ''}>${f.label || f.k}${inner}${hint}</${el}>`;
  if (f.opts) return wrap(`<select ${at}>${options(f.opts, v)}</select>`);
  if (f.t === 'property') return wrap(`<select ${at}>${options(db.Properties.map(p => p.Name).filter(Boolean), v)}</select>`);
  if (f.t === 'item') {
    const list = db.Items.filter(i => i.Type !== 'Paint' || String(i.ID) === v).sort((a, b) => String(a.Property || '').localeCompare(String(b.Property || '')) || byName(a, b));
    return wrap(`<select ${at}><option value="">Choose</option>${list.map(i => `<option value="${esc(i.ID)}" ${String(i.ID) === v ? 'selected' : ''}>${esc([i.Name || i.Type, place(i)].filter(Boolean).join(', '))}</option>`).join('')}</select>${list.length ? '' : '<span class="hint">Add the item first, then its warranty.</span>'}`);
  }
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
  const vals = readForm();
  form.fields.filter(f => f.show).forEach(f => { main.querySelector(`[data-field="${f.k}"]`).hidden = !f.show(vals); });
  const unit = $('#x-unit');
  if (unit && (!changed || changed === 'Property')) {
    const p = findProperty(vals.Property), v = changed ? '' : form.start.Unit;
    unit.innerHTML = options(p ? unitsOf(p) : [], v, 'Whole property');
  }
  if (changed === 'Item ID' && form.isNew && !vals.Name) { const i = db.Items.find(x => String(x.ID) === vals['Item ID']); if (i) $('#x-name').value = i.Name + ' extra warranty'; }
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
  const gap = f.fields.find(x => x.req && !vals[x.k]);
  if (gap) return fail(gap.t === 'item' ? 'Please choose the item it covers.' : 'Please enter a name.', gap.k);
  if (/^(properties|vendors)$/.test(f.tab) && db[T.sheet].some(r => r.ID !== f.id && same(r.Name, vals.Name))) return fail(`“${vals.Name}” is already used. Please choose a different name.`, 'Name');
  for (const x of f.fields) {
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
    if (f.isNew || Object.keys(fields).length) db = take((await call('save', { tab: T.sheet, id: f.id, isNew: f.isNew, fields })).db);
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
async function load() { db = take((await call('load')).db); render(); }
function startDemo() { demo = true; db = take(window.demoData()); render(); }

// ── Moving around ─────────────────────────────────────────────────────────────
let shown = null, screenNow = '';
function render() {
  const hash = location.hash.slice(1);
  form = null; dirty = false; shown = location.hash;
  $('#nav').hidden = !db;
  if (!db) { screenNow = ''; main.innerHTML = token && backend() ? '<p class="wait">Opening your sheet…</p>' : door(); return; }
  const nav = tab => { $('#nav').innerHTML = '<b>Tomas Rover App</b>' + Object.entries({ ...TABS, reach: { title: 'Reach' } }).map(([k, t]) => `<a href="#${k}" ${k === tab ? 'aria-current="page"' : ''}>${icon(k)}${t.title}</a>`).join(''); };
  const note = demo ? '<div class="sample"><span>Sample data. Nothing here is saved.</span></div>' : '';
  if (/^reach(-write)?$/.test(hash)) {
    nav('reach'); screenNow = '';
    const writing = hash === 'reach-write' && reach.mode && picked().length;
    main.innerHTML = note + (writing ? writePage() : reachPage());
    if (writing) drawWrite(); else drawReach();
    return;
  }
  const m = /^(?:(new|edit)-)?(properties|tenants|items|warranties|vendors)(?:-(.+))?$/.exec(hash) || [null, null, 'properties'];
  const [, mode, tab] = m;
  let id = m[3] || '';
  try { id = decodeURIComponent(id); } catch { /* leave as typed */ }
  const rec = id && db[TABS[tab].sheet].find(r => String(r.ID) === id);
  nav(tab);
  if (tab === 'warranties') $('#nav a[href="#items"]').classList.add('near');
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
  if (act === 'write') startWriting(b.dataset.mode, b.dataset.keys && JSON.parse(b.dataset.keys));
  if (act === 'reach') { reach.picked = new Set(JSON.parse(b.dataset.keys)); reach.group = 'current'; reach.q = ''; location.hash = '#reach'; }
  if (act === 'clearpicks') { reach.picked.clear(); drawReach(); }
  if (act === 'reuse') { const m = db.Messages.find(x => x.ID === b.dataset.id); reach.draft = { ...newDraft(), subject: m.Name, message: m.Message }; toast('Message ready. Choose people, then how to send it.'); }
  if (act === 'dropattach') { reach.draft.files.splice(+b.dataset.i, 1); drawWrite(); }
  if (act === 'opened') { reach.opened.add(b.dataset.key); setTimeout(() => { if ($('#w-out')) drawWrite(); }, 600); }
  if (act === 'copy') navigator.clipboard.writeText(b.dataset.copy).then(() => toast('Copied'), () => toast('Could not copy. Select the text and copy it by hand.'));
  if (act === 'token') {
    const box = $('#w-message'), at = box.selectionStart, add = `{{${b.dataset.token}}}`;
    box.setRangeText(add, at, box.selectionEnd, 'end'); reach.draft.message = box.value; box.focus(); drawWrite();
  }
  if (act === 'demo') startDemo();
  if (act === 'signout') signOut();
  if (act === 'refresh') { b.disabled = true; try { await load(); toast('Up to date'); } catch (x) { b.disabled = false; toast(x.message); } }
  if (act === 'dropfile') { form.files[b.dataset.key].splice(+b.dataset.i, 1); dirty = true; drawFiles(); }
  if (act === 'remove') {
    const T = TABS[b.dataset.tab], r = db[T.sheet].find(x => String(x.ID) === b.dataset.id);
    if (!r || !await ask(`Delete ${r.Name || 'this ' + T.one} from the sheet?`, 'Delete')) return;
    b.disabled = true;
    try { db = take((await call('remove', { tab: T.sheet, id: r.ID })).db); toast(cap(T.one) + ' deleted'); location.replace('#' + b.dataset.tab); }
    catch (x) { b.disabled = false; toast(x.message); }
  }
});
main.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'door') signIn(); else if (e.target.id === 'write') { if ($('#w-send') && !$('#w-send').disabled) sendEmail(); } else saveForm(); });
main.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'reachGroup' || t.id === 'reachQ') { reach[t.id === 'reachQ' ? 'q' : 'group'] = t.value; drawReach(); return; }
  if (t.id === 'pickAll') { reachShown().forEach(r => reach.picked[t.checked ? 'add' : 'delete'](keyOf(r))); drawReach(); $('#pickAll').focus(); return; }
  if (t.dataset.pick) { reach.picked[t.checked ? 'add' : 'delete'](t.dataset.pick); drawReach(); main.querySelector(`[data-pick="${CSS.escape(t.dataset.pick)}"]`).focus({ preventScroll: true }); return; }
  if (t.dataset.draft) { reach.draft[t.dataset.draft] = t.value; drawWrite(); return; }
  if (t.dataset.filter) { filters[screenNow][t.dataset.filter] = t.value; $('#results').innerHTML = results(screenNow); loadPictures(); return; }
  if (!form) return;
  dirty = true;
  if (t.matches('[data-color]')) t.nextElementSibling.value = t.value;
  if (t.name === 'Type' || t.name === 'Property' || t.name === 'Item ID') updateForm(t.name);
});
main.addEventListener('change', e => {
  if (e.target.id === 'w-files') { reach.draft.files.push(...[...e.target.files].map(file => ({ file, name: file.name, size: file.size }))); e.target.value = ''; drawWrite(); return; }
  const k = e.target.dataset.files;
  if (!k) return;
  form.files[k].push(...[...e.target.files].map(file => ({ file })));
  e.target.value = ''; dirty = true; drawFiles();
});

if (window.APP_CONFIG.demo) startDemo();
else { render(); if (token && backend()) load().catch(e => { if (!db) main.innerHTML = door(e.message); }); }
