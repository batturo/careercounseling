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
    { field: 'cls', label: 'Class', placeholder: 'Select class' },
    { field: 'stream', label: '10+2 stream', placeholder: 'Select stream' },
    { field: 'grad', label: 'Graduation', placeholder: 'Select graduation' },
    { field: 'pg', label: 'Post graduation', placeholder: 'Select post graduation' },
    { field: 'phd', label: 'Doctorate', placeholder: 'Select doctorate' }
  ];

  // The qualification ladder: one step per stage of study.
  const STEPS = [
    { key: 'has10', label: 'Class 10' },
    { key: 'has12', label: 'Class 12' },
    { key: 'hasGrad', label: 'UG', long: 'graduation' },
    { key: 'hasPG', label: 'PG', long: 'post graduation' },
    { key: 'hasPhD', label: 'PhD', long: 'a doctorate' }
  ];
  const LEVEL_STEP = { after10: 0, after12: 1, afterGrad: 2, afterPG: 3, afterPhD: 4 };

  /* ---------------- helpers ---------------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  // Line icons (lucide), one size and stroke throughout.
  const svg = (paths, size) => `<svg class="icon" viewBox="0 0 24 24" width="${size || 18}" height="${size || 18}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const ICONS = {
    chevron: '<path d="m9 18 6-6-6-6"/>',
    exams: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>',
    colleges: '<path d="M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
    near: '<path d="M20 10c0 5-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 15 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    gps: '<path d="M2 12h3"/><path d="M19 12h3"/><path d="M12 2v3"/><path d="M12 19v3"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>',
    out: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    back: '<path d="m15 18-6-6 6-6"/>'
  };
  const chevron = svg(ICONS.chevron).replace('class="icon"', 'class="icon tile__chev"');
  const outIcon = svg(ICONS.out, 14);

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
    return `<header class="page-head">
      <a class="crumb" href="#/course/${esc(c.id)}">${svg(ICONS.back, 16)}${esc(c.name)}</a>
      <h1>${esc(title)}</h1></header>`;
  }

  /** reached = how many steps are filled, current = index of the highlighted step (-1 for none). */
  function ladderHtml(reached, current) {
    return `<ol class="ladder">${STEPS.map((st, i) => `
      <li class="ladder__step${i < reached ? ' is-done' : ''}${i === current ? ' is-current' : ''}"${i === current ? ' aria-current="step"' : ''}>
        <span class="ladder__dot"></span><span class="ladder__label">${esc(st.label)}</span></li>`).join('')}</ol>`;
  }

  function profileStep(sel) {
    const q = E.profile(sel);
    return STEPS.filter(st => q[st.key]).length;
  }

  function animate() {
    app.classList.remove('enter');
    void app.offsetWidth;
    app.classList.add('enter');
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
    animate();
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
    const fields = FIELD_META.map(({ field, label, placeholder }) => {
      const opts = QUALIFICATIONS[field].map(o =>
        `<option value="${esc(o.id)}"${sel[field] === o.id ? ' selected' : ''}>${esc(o.label)}</option>`).join('');
      return `<label class="field"><span class="field__label">${esc(label)}</span>
        <span class="field__control"><select name="${field}" class="${sel[field] ? '' : 'is-empty'}">
          <option value="">${esc(placeholder)}</option>${opts}
        </select></span></label>`;
    }).join('');

    app.innerHTML = `
      <section class="home">
        <div class="home__intro">
          <h1>See every course your studies open up</h1>
          <p class="lede">Choose what you have completed so far. We'll list the courses you can apply for in India, with their entrance exams and the colleges that teach them.</p>
          <div class="path">
            <p class="path__label">Your path so far</p>
            <div id="ladder"></div>
            <p class="path__caption" id="ladderCap"></p>
          </div>
        </div>
        <form class="card form" id="qualForm" novalidate>
          <div class="form__fields">${fields}</div>
          <div class="form__actions">
            <button class="btn" type="submit">Find my courses</button>
            <button class="btn btn--ghost" type="button" id="clearBtn">Clear</button>
          </div>
          <p class="form__hint">Pick one or more. Your highest qualification matters most</p>
        </form>
      </section>`;

    const form = document.getElementById('qualForm');
    const readForm = () => { const s = {}; new FormData(form).forEach((v, k) => { if (v) s[k] = v; }); return s; };
    function drawLadder() {
      const reached = profileStep(readForm());
      document.getElementById('ladder').innerHTML = ladderHtml(reached, reached - 1);
      document.getElementById('ladderCap').innerHTML = reached
        ? `Showing courses open after <strong>${esc(STEPS[reached - 1].long || STEPS[reached - 1].label)}</strong>`
        : 'Nothing selected yet';
    }
    form.addEventListener('change', e => {
      if (e.target.tagName === 'SELECT') e.target.classList.toggle('is-empty', !e.target.value);
      drawLadder();
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const s = readForm();
      if (E.isEmpty(s)) { toast('Select at least one qualification'); return; }
      store.set(STORE_SEL, s);
      location.hash = '#/courses?' + selectionQuery(s);
    });
    document.getElementById('clearBtn').addEventListener('click', () => {
      store.set(STORE_SEL, {});
      form.querySelectorAll('select').forEach(s => { s.value = ''; s.classList.add('is-empty'); });
      drawLadder();
    });
    drawLadder();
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
        <section class="group">
          <h2 class="group__title">${esc(g.title)}${g.primary ? '' : ' <span class="other">other options</span>'} <span class="n">${g.items.length}</span></h2>
          <div class="tiles">
          ${g.items.map(({ course, maybe, via }) => `
            <a class="tile" href="#/course/${esc(course.id)}">
              <span class="tile__main">
                <span class="tile__title">${esc(course.name)}</span>
                <span class="tile__sub">${esc(course.dur)}</span>
                ${maybe ? `<span class="badge badge--maybe">If you studied ${esc(via.join(' / '))}</span>` : ''}
              </span>${chevron}
            </a>`).join('')}
          </div>
        </section>`).join('')
      : `<div class="card"><p class="empty">No courses matched this combination. Try selecting only your highest qualification, or <a href="#/">change your selection</a></p></div>`;

    const count = groups.reduce((n, g) => n + g.items.length, 0);
    app.innerHTML = `
      <header class="page-head"><h1>${count} course${count === 1 ? '' : 's'} for you</h1><p>Open a course to see its entrance exams and colleges</p></header>
      <div class="selection">${chips}<a class="selection__edit" href="#/">Edit</a></div>
      <div>${body}
        ${hasLower ? `<label class="switch"><input type="checkbox" role="switch" id="lowerToggle"${includeLower ? ' checked' : ''}> Also show courses open to my lower qualifications</label>` : ''}
      </div>`;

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
      else if (res) fit = `<span class="badge badge--maybe">If you studied ${esc(res.via.join(' / '))}</span>`;
    }
    const entry = Math.min(...c.levels.map(l => LEVEL_STEP[l]));
    const nExams = E.examsFor(c).length;
    const nInst = E.institutionsFor(c).length;
    const stat = (n, l) => `<div class="stat"><span class="stat__n">${n}</span><span class="stat__l">${esc(l)}</span></div>`;

    app.innerHTML = `
      <article class="card detail">
        <div class="detail__head">
          <h1>${esc(c.name)}</h1>
          <div class="meta"><span class="badge">${esc(c.dur)}</span>${fit}</div>
        </div>
        <div class="detail__path">
          <div>
            <p class="path__label">Open after ${esc(STEPS[entry].long || STEPS[entry].label)}</p>
            <div style="margin-top:16px">${ladderHtml(entry + 1, entry)}</div>
          </div>
          <div class="stats">
            ${stat(nExams, nExams === 1 ? 'entrance exam' : 'entrance exams')}
            ${c.schoolNote ? '' : stat(nInst, 'colleges listed')}
          </div>
        </div>
        <dl>
          <div><dt>About</dt><dd>${esc(c.about)}</dd></div>
          <div><dt>Eligibility</dt><dd>${esc(c.elig)}</dd></div>
          <div><dt>Career options</dt><dd>${esc(c.careers)}</dd></div>
        </dl>
      </article>
      <h2 class="section-title">What would you like to see?</h2>
      <div class="options">
        ${optionTile('exams', `#/course/${c.id}/exams`, 'Competitive exams', `${nExams} exam${nExams === 1 ? '' : 's'} with dates and links`)}
        ${optionTile('colleges', `#/course/${c.id}/colleges`, c.schoolNote ? 'Schools' : 'Colleges and universities', c.schoolNote ? 'Where to study this stream' : `${nInst} institutions across India`)}
        ${optionTile('near', `#/course/${c.id}/near`, c.schoolNote ? 'Schools near me' : 'Colleges near me', 'Choose your location')}
      </div>`;
  }

  function optionTile(icon, href, label, sub) {
    return `<a class="tile option" href="${href}">
      <span class="option__top"><span class="option__icon option__icon--${icon}">${svg(ICONS[icon], 20)}</span>${chevron}</span>
      <span class="tile__main"><span class="tile__title">${esc(label)}</span><span class="tile__sub">${esc(sub)}</span></span>${chevron}</a>`;
  }

  function renderExams(c) {
    setTitle('Exams · ' + c.name);
    const exams = E.examsFor(c);
    app.innerHTML = `${courseHeader(c, 'Competitive exams')}
      <p class="count">${exams.length} exam${exams.length === 1 ? '' : 's'} to know about</p>
      <div class="list">${exams.map(x => `
        <div class="item">
          <h3>${esc(x.name)}</h3>
          <p>${esc(x.full)}</p>
          <p><strong>Conducted by:</strong> ${esc(x.body)}</p>
          <div class="row">
            <span class="badge">${esc(x.level)}</span>
            ${x.when ? `<span class="badge">${esc(x.when)}</span>` : ''}
          </div>
          ${x.note ? `<div class="note">${esc(x.note)}</div>` : ''}
          <div class="row row--foot">${x.url
            ? `<a class="link" href="${esc(x.url)}" target="_blank" rel="noopener">Official website ${outIcon}</a>`
            : `<a class="link" href="https://www.google.com/search?q=${encodeURIComponent(x.name + ' official notification')}" target="_blank" rel="noopener">Search official notification ${outIcon}</a>`}</div>
        </div>`).join('')}
      </div>`;
  }

  function schoolNoteHtml(c) {
    return `<div class="note-box"><p>${esc(c.schoolNote)}</p>
      <a class="link" href="${mapsLink('CBSE schools near me')}" target="_blank" rel="noopener">Find schools near me on Google Maps ${outIcon}</a></div>`;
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
      <div class="row row--foot">
        <span class="badge">${esc(i.type)}</span>
        <a class="link" href="${mapsLink(i.name + ', ' + city.name + ', ' + city.state)}" target="_blank" rel="noopener">View on map ${outIcon}</a>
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

    app.innerHTML = `${courseHeader(c, 'Colleges and universities')}
      <div class="filters">
        <label class="field field--input field--compact"><span class="sr-only">Search</span><span class="field__control">${svg(ICONS.search, 16)}<input type="search" id="q" placeholder="Search name or city"></span></label>
        <label class="field field--compact"><span class="sr-only">State</span><span class="field__control"><select id="st"><option value="">All states</option>
          ${states.map(s => `<option${s === st ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select></span></label>
        <label class="field field--compact"><span class="sr-only">Type</span><span class="field__control"><select id="ty">
          <option value="">All types</option><option value="govt">Government</option><option value="private">Private / Deemed</option><option value="aided">Govt-aided</option></select></span></label>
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
      app.innerHTML = `${courseHeader(c, 'Schools near me')}${schoolNoteHtml(c)}`;
      return;
    }
    const loc = store.get(STORE_LOC, null);
    app.innerHTML = `${courseHeader(c, 'Colleges near me')}<div id="nearBody"></div>`;
    if (loc) showNearby(c, loc); else showLocationPicker(c);
  }

  function showLocationPicker(c) {
    const body = document.getElementById('nearBody');
    const states = E.states();
    body.innerHTML = `
      <div class="card">
        <div class="locate">
          <button class="btn" type="button" id="gpsBtn">${svg(ICONS.gps)}<span>Use my current location</span></button>
          <div class="or">or choose your city</div>
          <div class="pair">
            <label class="field"><span class="field__label">State or UT</span><span class="field__control">
              <select id="locState" class="is-empty"><option value="">Select state</option>
                ${states.map(s => `<option>${esc(s)}</option>`).join('')}</select></span></label>
            <label class="field"><span class="field__label">City</span><span class="field__control">
              <select id="locCity" class="is-empty" disabled><option value="">Select city</option></select></span></label>
          </div>
          <p class="hint">City not listed? Pick the nearest one. Distances are approximate</p>
        </div>
      </div>`;

    const stEl = document.getElementById('locState'), cityEl = document.getElementById('locCity');
    stEl.addEventListener('change', () => {
      stEl.classList.toggle('is-empty', !stEl.value);
      const cities = stEl.value ? E.citiesIn(stEl.value) : [];
      cityEl.innerHTML = '<option value="">Select city</option>' +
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
      if (!('geolocation' in navigator)) { toast('Location is not available on this device. Choose your city instead'); return; }
      const btn = e.currentTarget;
      btn.disabled = true; btn.lastElementChild.textContent = 'Finding your location…';
      navigator.geolocation.getCurrentPosition(pos => {
        const { latitude: lat, longitude: lng } = pos.coords;
        const near = E.nearestCity(lat, lng);
        const label = near && near.d < 60 ? `Near ${near.city.name}, ${near.city.state}` : 'Your current location';
        const loc = { lat, lng, label, source: 'gps' };
        store.set(STORE_LOC, loc);
        showNearby(c, loc);
      }, err => {
        btn.disabled = false; btn.lastElementChild.textContent = 'Use my current location';
        toast(err.code === 1 ? 'Location permission denied. Choose your city instead' : 'Could not get your location. Choose your city instead');
      }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 });
    });
  }

  function showNearby(c, loc) {
    const body = document.getElementById('nearBody');
    const radius = store.get(STORE_RADIUS, 250);
    const radii = [25, 50, 100, 250, 500, 0];
    body.innerHTML = `
      <div class="located">
        <div class="located__where">
          <span class="option__icon option__icon--near">${svg(ICONS.near, 20)}</span>
          <div><p class="hint">${loc.source === 'gps' ? 'Using your GPS location' : 'Selected location'}</p>
            <strong>${esc(loc.label)}</strong></div>
          <button class="btn btn--secondary btn--sm" type="button" id="changeLoc">Change</button>
        </div>
        <label class="field field--compact"><span class="sr-only">Distance</span><span class="field__control"><select id="radius">
          ${radii.map(r => `<option value="${r}"${r === radius ? ' selected' : ''}>${r ? 'Within ' + r + ' km' : 'Any distance'}</option>`).join('')}
        </select></span></label>
      </div>
      <p class="count" id="count"></p>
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
    app.innerHTML = '<div class="card"><p class="empty">This page does not exist. <a href="#/">Go to the start</a></p></div>';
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
