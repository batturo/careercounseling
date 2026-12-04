/*
 * CareerCounselling India — UI (hash-routed single-page app)
 *
 *   #/                       qualification selection
 *   #/courses?cls=&stream=…  eligible courses
 *   #/course/:id             choose what to view
 *   #/course/:id/exams       competitive exams
 *   #/course/:id/colleges    colleges / universities
 *   #/course/:id/near        colleges / universities near me
 */
(function () {
  'use strict';

  const DATA = window.CC_DATA;
  const E = window.CC_ENGINE.create(DATA);
  const { QUALIFICATIONS, LEVELS, CITIES } = DATA;

  const app = document.getElementById('app');
  const backBtn = document.getElementById('backBtn');
  const installBtn = document.getElementById('installBtn');
  const toastEl = document.getElementById('toast');

  const STORE_SEL = 'cc.selection';
  const STORE_LOC = 'cc.location';
  const STORE_RADIUS = 'cc.radius';

  const FIELD_META = [
    { field: 'cls', placeholder: 'Select Class' },
    { field: 'stream', placeholder: 'Select 10+2 Stream' },
    { field: 'grad', placeholder: 'Select Graduation' },
    { field: 'pg', placeholder: 'Select Post Graduation' },
    { field: 'phd', placeholder: 'Select Doctorate' }
  ];

  /* ---------------- helpers ---------------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  const chevron = '<svg class="tile__chev" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z" fill="currentColor"/></svg>';
  const ICONS = {
    exams: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm-1 7V3.5L18.5 9zM8 13h8v2H8zm0 4h5v2H8z"/></svg>',
    colleges: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 3 1 9l11 6 9-4.9V17h2V9zM5 13.2v4L12 21l7-3.8v-4L12 17z"/></svg>',
    near: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.3 7 13 7 13s7-7.7 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
    gps: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm9 3h-2.1A7 7 0 0 0 13 5.1V3h-2v2.1A7 7 0 0 0 5.1 11H3v2h2.1a7 7 0 0 0 5.9 5.9V21h2v-2.1a7 7 0 0 0 5.9-5.9H21z"/></svg>'
  };

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => { toastEl.hidden = true; }, 3200);
  }

  function parseHash() {
    const raw = location.hash.replace(/^#/, '') || '/';
    const [path, query] = raw.split('?');
    const params = new URLSearchParams(query || '');
    return { path, params, parts: path.split('/').filter(Boolean) };
  }

  function selectionFromParams(params) {
    const sel = {};
    E.FIELDS.forEach(f => { const v = params.get(f); if (v) sel[f] = v; });
    return sel;
  }

  function selectionQuery(sel, extra) {
    const p = new URLSearchParams();
    E.FIELDS.forEach(f => { if (sel[f]) p.set(f, sel[f]); });
    Object.entries(extra || {}).forEach(([k, v]) => { if (v) p.set(k, v); });
    return p.toString();
  }

  function selectionLabels(sel) {
    return E.FIELDS.filter(f => sel[f]).map(f => {
      const o = QUALIFICATIONS[f].find(x => x.id === sel[f]);
      return o ? o.label : sel[f];
    });
  }

  function mapsLink(query) {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
  }

  function courseOr404(id) {
    const c = E.course(id);
    if (!c) { render404(); return null; }
    return c;
  }

  function courseHeader(c, title) {
    return `<div class="intro"><p>${esc(c.name)}</p><h1>${esc(title)}</h1></div>`;
  }

  /* ---------------- navigation ---------------- */
  // Remember the previous in-app page so Back can use browser history when it matches the parent.
  let prevHash = null, curHash = location.hash;
  window.addEventListener('hashchange', () => { prevHash = curHash; curHash = location.hash; route(); });
  const pathOf = h => (h || '').replace(/^#/, '').split('?')[0] || '/';

  function parentOf(parts) {
    if (parts[0] === 'courses') return '#/';
    if (parts[0] === 'course' && parts.length > 2) return '#/course/' + parts[1];
    if (parts[0] === 'course') {
      const sel = store.get(STORE_SEL, {});
      return E.isEmpty(sel) ? '#/' : '#/courses?' + selectionQuery(sel);
    }
    return '#/';
  }

  backBtn.addEventListener('click', () => {
    const parent = parentOf(parseHash().parts);
    if (prevHash !== null && pathOf(prevHash) === pathOf(parent)) history.back();
    else location.hash = parent;
  });

  function route() {
    const { parts, params } = parseHash();
    backBtn.hidden = parts.length === 0;
    window.scrollTo(0, 0);
    if (parts.length === 0) return renderHome();
    if (parts[0] === 'courses') return renderCourses(params);
    if (parts[0] === 'course' && parts[1]) {
      const c = courseOr404(parts[1]);
      if (!c) return;
      const sub = parts[2];
      if (!sub) return renderCourse(c);
      if (sub === 'exams') return renderExams(c);
      if (sub === 'colleges') return renderColleges(c, params);
      if (sub === 'near') return renderNear(c);
    }
    render404();
  }

  function setTitle(t) { document.title = t ? t + ' · Career Counselling India' : 'Career Counselling India'; }

  /* ---------------- screens ---------------- */
  function renderHome() {
    setTitle('');
    const sel = store.get(STORE_SEL, {});
    const fields = FIELD_META.map(({ field, placeholder }) => {
      const opts = QUALIFICATIONS[field].map(o =>
        `<option value="${esc(o.id)}"${sel[field] === o.id ? ' selected' : ''}>${esc(o.label)}</option>`).join('');
      return `<label class="field"><span class="sr-only">${esc(placeholder)}</span>
        <select name="${field}" class="${sel[field] ? '' : 'is-empty'}">
          <option value="">${esc(placeholder)}</option>${opts}
        </select></label>`;
    }).join('');

    app.innerHTML = `
      <div class="intro">
        <h1>Find courses you are eligible for</h1>
        <p>Select one or more of your qualifications. We'll show courses, entrance exams and colleges across India.</p>
      </div>
      <form class="card" id="qualForm" novalidate>
        <div class="stack">${fields}</div>
      </form>
      <div class="actions">
        <button class="btn" type="submit" form="qualForm">Find my Courses</button>
        <button class="btn btn--ghost" type="button" id="clearBtn">Clear</button>
      </div>`;

    const form = document.getElementById('qualForm');
    form.addEventListener('change', e => {
      if (e.target.tagName === 'SELECT') e.target.classList.toggle('is-empty', !e.target.value);
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const s = {};
      new FormData(form).forEach((v, k) => { if (v) s[k] = v; });
      if (E.isEmpty(s)) { toast('Please select at least one qualification.'); return; }
      store.set(STORE_SEL, s);
      location.hash = '#/courses?' + selectionQuery(s);
    });
    document.getElementById('clearBtn').addEventListener('click', () => {
      store.set(STORE_SEL, {});
      form.querySelectorAll('select').forEach(s => { s.value = ''; s.classList.add('is-empty'); });
    });
  }

  function renderCourses(params) {
    let sel = selectionFromParams(params);
    if (E.isEmpty(sel)) sel = store.get(STORE_SEL, {});
    if (E.isEmpty(sel)) { location.replace('#/'); return; }
    store.set(STORE_SEL, sel);
    const includeLower = params.get('lower') === '1';
    const { groups, hasLower } = E.eligibleCourses(sel, { includeLower });
    setTitle('Courses for you');

    const chips = selectionLabels(sel).map(l => `<span class="chip">${esc(l)}</span>`).join('');
    const body = groups.length ? groups.map(g => `
        <h2 class="group">${esc(g.title)}${g.primary ? '' : ' <span>(other options)</span>'}</h2>
        <div class="stack stack--tight">
          ${g.items.map(({ course, maybe, via }) => `
            <a class="tile" href="#/course/${esc(course.id)}">
              <span class="tile__main">
                <span>${esc(course.name)}</span>
                <span class="tile__sub">${esc(course.dur)}</span>
                ${maybe ? `<span><span class="badge badge--maybe">If you studied: ${esc(via.join(' / '))}</span></span>` : ''}
              </span>${chevron}
            </a>`).join('')}
        </div>`).join('')
      : `<p class="empty">No courses matched this combination. Try selecting your highest qualification, or <a href="#/">change your selection</a>.</p>`;

    const count = groups.reduce((n, g) => n + g.items.length, 0);
    app.innerHTML = `
      <div class="intro"><h1>${count} course${count === 1 ? '' : 's'} for you</h1><p>Tap a course to see entrance exams and colleges.</p></div>
      <div class="chips">${chips}</div>
      <div class="card">${body}
        ${hasLower ? `<label class="toggle"><input type="checkbox" id="lowerToggle"${includeLower ? ' checked' : ''}> Also show courses open to my lower qualifications</label>` : ''}
      </div>
      <div class="actions"><a class="btn btn--outline" href="#/">Change qualifications</a></div>`;

    const t = document.getElementById('lowerToggle');
    if (t) t.addEventListener('change', () => {
      location.replace('#/courses?' + selectionQuery(sel, { lower: t.checked ? '1' : '' }));
    });
  }

  function renderCourse(c) {
    setTitle(c.name);
    const sel = store.get(STORE_SEL, {});
    let fit = '';
    if (!E.isEmpty(sel)) {
      const q = E.profile(sel);
      const res = c.levels.map(l => E.evaluate(c, q, l)).find(Boolean);
      if (res && res.ok === true) fit = '<span class="badge badge--ok">You are eligible</span>';
      else if (res) fit = `<span class="badge badge--maybe">If you studied: ${esc(res.via.join(' / '))}</span>`;
    }
    const levelNames = c.levels.map(l => LEVELS.find(x => x.id === l).title).join(' · ');
    const nExams = E.examsFor(c).length;
    const nInst = E.institutionsFor(c).length;

    app.innerHTML = `
      <article class="card card--detail detail">
        <h1>${esc(c.name)}</h1>
        <div class="meta"><span class="badge">${esc(c.dur)}</span><span class="badge">${esc(levelNames)}</span>${fit}</div>
        <dl>
          <div><dt>About</dt><dd>${esc(c.about)}</dd></div>
          <div><dt>Eligibility</dt><dd>${esc(c.elig)}</dd></div>
          <div><dt>Career options</dt><dd>${esc(c.careers)}</dd></div>
        </dl>
      </article>
      <p class="section-title">What would you like to view?</p>
      <div class="stack stack--tight" style="max-width:none">
        ${optionTile('exams', `#/course/${c.id}/exams`, 'List of Competitive Exams', `${nExams} exam${nExams === 1 ? '' : 's'}`)}
        ${optionTile('colleges', `#/course/${c.id}/colleges`, 'List of Colleges / Universities', c.schoolNote ? 'Schools' : `${nInst} institutions`)}
        ${optionTile('near', `#/course/${c.id}/near`, 'Colleges / Universities Near Me', 'Choose your location')}
      </div>`;
  }

  function optionTile(icon, href, label, sub) {
    return `<a class="tile tile--option" href="${href}">
      <span class="tile__left"><span class="tile__icon">${ICONS[icon]}</span>
        <span class="tile__main"><span>${esc(label)}</span><span class="tile__sub">${esc(sub)}</span></span></span>${chevron}</a>`;
  }

  function renderExams(c) {
    setTitle('Exams · ' + c.name);
    const exams = E.examsFor(c);
    app.innerHTML = `${courseHeader(c, 'Competitive Exams')}
      <div class="list">${exams.map(x => `
        <div class="item">
          <h3>${esc(x.name)}</h3>
          <p>${esc(x.full)}</p>
          <p><strong>Conducted by:</strong> ${esc(x.body)}</p>
          <div class="row">
            <span class="badge">${esc(x.level)}</span>
            ${x.when ? `<span class="badge badge--ok">${esc(x.when)}</span>` : ''}
          </div>
          ${x.note ? `<div class="note">${esc(x.note)}</div>` : ''}
          <div class="row">${x.url
            ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">Official website ↗</a>`
            : `<a href="https://www.google.com/search?q=${encodeURIComponent(x.name + ' official notification')}" target="_blank" rel="noopener">Search official notification ↗</a>`}</div>
        </div>`).join('')}
      </div>`;
  }

  function schoolNoteHtml(c) {
    return `<div class="note-box">${esc(c.schoolNote)}<br><br>
      <a href="${mapsLink('CBSE schools near me')}" target="_blank" rel="noopener">Find schools near me on Google Maps ↗</a></div>`;
  }

  function typeGroup(type) {
    if (/Aided/i.test(type)) return 'aided';
    if (/^Govt|Statutory/i.test(type)) return 'govt';
    return 'private';
  }

  function institutionItem(i, km) {
    const city = i.cityInfo;
    return `<div class="item">
      <h3>${esc(i.name)}</h3>
      <p>${esc(city.name)}, ${esc(city.state)}</p>
      <div class="row">
        <span class="badge">${esc(i.type)}</span>
        <a href="${mapsLink(i.name + ', ' + city.name + ', ' + city.state)}" target="_blank" rel="noopener">View on map ↗</a>
        ${km != null ? `<span class="km">${km < 5 ? 'In your city' : '≈ ' + Math.round(km) + ' km'}</span>` : ''}
      </div></div>`;
  }

  function renderColleges(c, params) {
    setTitle('Colleges · ' + c.name);
    if (c.schoolNote) {
      app.innerHTML = `${courseHeader(c, 'Schools')}${schoolNoteHtml(c)}`;
      return;
    }
    const all = E.institutionsFor(c).sort((a, b) => a.name.localeCompare(b.name));
    const states = Array.from(new Set(all.map(i => i.cityInfo.state))).sort();
    const st = params.get('state') || '';

    app.innerHTML = `${courseHeader(c, 'Colleges / Universities')}
      <div class="filters">
        <label class="field field--input"><span class="sr-only">Search</span><input type="search" id="q" placeholder="Search by name or city"></label>
        <label class="field field--small"><span class="sr-only">State</span><select id="st"><option value="">All states</option>
          ${states.map(s => `<option${s === st ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select></label>
        <label class="field field--small"><span class="sr-only">Type</span><select id="ty">
          <option value="">All types</option><option value="govt">Government</option><option value="private">Private / Deemed</option><option value="aided">Govt-aided</option></select></label>
      </div>
      <p class="count" id="count"></p>
      <div class="list" id="list"></div>`;

    const qEl = document.getElementById('q'), stEl = document.getElementById('st'), tyEl = document.getElementById('ty');
    function draw() {
      const q = qEl.value.trim().toLowerCase();
      const rows = all.filter(i =>
        (!stEl.value || i.cityInfo.state === stEl.value) &&
        (!tyEl.value || typeGroup(i.type) === tyEl.value) &&
        (!q || (i.name + ' ' + i.cityInfo.name).toLowerCase().includes(q)));
      document.getElementById('count').textContent = `${rows.length} of ${all.length} institutions`;
      document.getElementById('list').innerHTML = rows.length
        ? rows.map(i => institutionItem(i)).join('')
        : '<p class="empty">No institutions match these filters.</p>';
    }
    [qEl, stEl, tyEl].forEach(el => el.addEventListener('input', draw));
    draw();
  }

  function renderNear(c) {
    setTitle('Near me · ' + c.name);
    if (c.schoolNote) {
      app.innerHTML = `${courseHeader(c, 'Schools Near Me')}${schoolNoteHtml(c)}`;
      return;
    }
    const loc = store.get(STORE_LOC, null);
    app.innerHTML = `${courseHeader(c, 'Colleges / Universities Near Me')}<div id="nearBody"></div>`;
    if (loc) showNearby(c, loc); else showLocationPicker(c);
  }

  function showLocationPicker(c) {
    const body = document.getElementById('nearBody');
    const states = E.states();
    body.innerHTML = `
      <div class="card card--detail">
        <div class="locate">
          <button class="btn" type="button" id="gpsBtn">${ICONS.gps} Use my current location</button>
          <div class="or">— or select your location —</div>
          <div class="pair">
            <label class="field field--small"><span class="sr-only">State</span>
              <select id="locState" class="is-empty"><option value="">Select State / UT</option>
                ${states.map(s => `<option>${esc(s)}</option>`).join('')}</select></label>
            <label class="field field--small"><span class="sr-only">City</span>
              <select id="locCity" class="is-empty" disabled><option value="">Select City</option></select></label>
          </div>
          <p class="tile__sub">Don't see your city? Pick the nearest one listed — distances are approximate.</p>
        </div>
      </div>`;

    const stEl = document.getElementById('locState'), cityEl = document.getElementById('locCity');
    stEl.addEventListener('change', () => {
      stEl.classList.toggle('is-empty', !stEl.value);
      const cities = stEl.value ? E.citiesIn(stEl.value) : [];
      cityEl.innerHTML = '<option value="">Select City</option>' +
        cities.map(ci => `<option value="${esc(ci.key)}">${esc(ci.name)}</option>`).join('');
      cityEl.disabled = !cities.length;
      cityEl.classList.add('is-empty');
      if (cities.length === 1) { cityEl.value = cities[0].key; cityEl.dispatchEvent(new Event('change')); }
    });
    cityEl.addEventListener('change', () => {
      const ci = CITIES[cityEl.value];
      if (!ci) return;
      const loc = { lat: ci.lat, lng: ci.lng, label: `${ci.name}, ${ci.state}`, source: 'city' };
      store.set(STORE_LOC, loc);
      showNearby(c, loc);
    });
    document.getElementById('gpsBtn').addEventListener('click', e => {
      if (!('geolocation' in navigator)) { toast('Location is not available on this device. Please select your city.'); return; }
      const btn = e.currentTarget;
      btn.disabled = true; btn.lastChild.textContent = ' Finding your location…';
      navigator.geolocation.getCurrentPosition(pos => {
        const { latitude: lat, longitude: lng } = pos.coords;
        const near = E.nearestCity(lat, lng);
        const label = near && near.d < 60 ? `Near ${near.city.name}, ${near.city.state}` : 'Your current location';
        const loc = { lat, lng, label, source: 'gps' };
        store.set(STORE_LOC, loc);
        showNearby(c, loc);
      }, err => {
        btn.disabled = false; btn.lastChild.textContent = ' Use my current location';
        toast(err.code === 1 ? 'Location permission denied. Please select your city instead.' : 'Could not get your location. Please select your city.');
      }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 });
    });
  }

  function showNearby(c, loc) {
    const body = document.getElementById('nearBody');
    const radius = store.get(STORE_RADIUS, 250);
    const radii = [25, 50, 100, 250, 500, 0];
    body.innerHTML = `
      <div class="card card--detail">
        <div class="located">
          <div><div class="tile__sub">${loc.source === 'gps' ? 'Using GPS location' : 'Selected location'}</div><strong>${esc(loc.label)}</strong></div>
          <button class="btn btn--outline" type="button" id="changeLoc">Change location</button>
        </div>
        <div style="margin-top:16px">
          <label class="field field--small"><span class="sr-only">Distance</span><select id="radius">
            ${radii.map(r => `<option value="${r}"${r === radius ? ' selected' : ''}>${r ? 'Within ' + r + ' km' : 'Any distance'}</option>`).join('')}
          </select></label>
        </div>
      </div>
      <p class="count" id="count" style="margin-top:20px"></p>
      <div class="list" id="list"></div>`;

    document.getElementById('changeLoc').addEventListener('click', () => {
      store.set(STORE_LOC, null);
      showLocationPicker(c);
    });
    const rEl = document.getElementById('radius');
    function draw() {
      const r = Number(rEl.value);
      store.set(STORE_RADIUS, r);
      const sorted = E.nearby(c, loc.lat, loc.lng);
      let rows = r ? sorted.filter(i => i.km <= r) : sorted;
      let msg = `${rows.length} institution${rows.length === 1 ? '' : 's'} ${r ? 'within ' + r + ' km' : 'sorted by distance'}`;
      if (!rows.length) {
        rows = sorted.slice(0, 5);
        msg = `None within ${r} km — showing the ${rows.length} nearest`;
      }
      document.getElementById('count').textContent = msg;
      document.getElementById('list').innerHTML = rows.length
        ? rows.map(i => institutionItem(i, i.km)).join('')
        : '<p class="empty">No institutions listed for this course yet.</p>';
    }
    rEl.addEventListener('change', draw);
    draw();
  }

  function render404() {
    setTitle('Not found');
    app.innerHTML = '<div class="card"><p class="empty">Page not found. <a href="#/">Go to home</a></p></div>';
  }

  /* ---------------- install (PWA) ---------------- */
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.hidden = false;
  });
  installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    installBtn.hidden = true;
  });
  window.addEventListener('appinstalled', () => { installBtn.hidden = true; });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

  route();
})();
