/*
 * CareerCounselling India — eligibility & distance engine (no DOM; also used by scripts/validate.js)
 */
(function (root) {
  'use strict';

  function create(DATA) {
    const { QUALIFICATIONS, LEVELS, COURSES, CITIES, INSTITUTIONS, EXAMS } = DATA;
    const FIELDS = ['cls', 'stream', 'grad', 'pg', 'phd'];
    const LEVEL_INDEX = {};
    LEVELS.forEach((l, i) => { LEVEL_INDEX[l.id] = i; });

    /** Build a normalised profile from raw dropdown values. */
    function profile(sel) {
      const raw = {};
      FIELDS.forEach(f => { raw[f] = (sel && sel[f]) || ''; });
      const q = Object.assign({ sel: raw }, raw);
      q.hasPhD = !!q.phd;
      q.hasPG = !!q.pg || q.hasPhD;
      q.hasGrad = !!q.grad || q.hasPG;
      q.has12 = q.cls === '12' || !!q.stream || q.hasGrad;
      q.has10 = q.cls === '10' || q.has12;
      return q;
    }

    function isEmpty(sel) {
      return !FIELDS.some(f => sel && sel[f]);
    }

    /** Levels that are the natural "next step" for what the user selected. */
    function primaryLevels(q) {
      const out = [];
      if (q.phd) out.push('afterPhD');
      if (q.pg) out.push('afterPG');
      if (q.grad) out.push('afterGrad');
      if (q.cls === '12' || q.stream) out.push('after12');
      if (q.cls === '10' && !q.has12) out.push('after10');
      return out;
    }

    /** Levels below the highest selected qualification (e.g. a graduate can still do a B.A.). */
    function lowerLevels(q) {
      const primary = primaryLevels(q);
      if (!primary.length) return [];
      const top = Math.min(...primary.map(l => LEVEL_INDEX[l]));
      return LEVELS.map(l => l.id).filter(id =>
        LEVEL_INDEX[id] > top && !primary.includes(id) && id !== 'after10');
    }

    function optionLabel(field, id) {
      const o = (QUALIFICATIONS[field] || []).find(x => x.id === id);
      return o ? (o.short || o.label) : id;
    }

    /**
     * Is a course open to this profile at this level?
     * Returns null (not eligible), {ok:true} or {ok:'maybe', via:[labels]} when the
     * level's key qualification was not selected but some choice of it would qualify.
     */
    function evaluate(course, q, levelId) {
      if (course.rule(q)) return { ok: true };
      const level = LEVELS.find(l => l.id === levelId);
      const field = level && level.field;
      if (!field || q[field] || field === 'cls') return null;
      const via = (QUALIFICATIONS[field] || [])
        .filter(o => course.rule(profile(Object.assign({}, q.sel, { [field]: o.id }))))
        .map(o => optionLabel(field, o.id));
      return via.length ? { ok: 'maybe', via } : null;
    }

    /**
     * Eligible courses, grouped by level (highest first).
     * @param sel   raw dropdown values
     * @param opts  { includeLower: boolean }
     */
    function eligibleCourses(sel, opts) {
      const q = profile(sel);
      const primary = primaryLevels(q);
      const levels = primary.concat(opts && opts.includeLower ? lowerLevels(q) : [])
        .sort((a, b) => LEVEL_INDEX[a] - LEVEL_INDEX[b]);
      const seen = new Set();
      const groups = [];
      levels.forEach(levelId => {
        const items = [];
        COURSES.forEach(c => {
          if (seen.has(c.id) || !c.levels.includes(levelId)) return;
          const res = evaluate(c, q, levelId);
          if (!res) return;
          seen.add(c.id);
          items.push({ course: c, maybe: res.ok === 'maybe', via: res.via || [] });
        });
        // definite matches first, then courses that "belong" to this level (e.g. MBA before CA for graduates)
        const rank = it => (it.maybe ? 2 : 0) + (it.course.levels[0] === levelId ? 0 : 1);
        items.sort((a, b) => rank(a) - rank(b));
        if (items.length) {
          const lv = LEVELS.find(l => l.id === levelId);
          groups.push({ level: levelId, title: lv.title, primary: primary.includes(levelId), items });
        }
      });
      return { profile: q, groups, hasLower: lowerLevels(q).length > 0 };
    }

    function course(id) { return COURSES.find(c => c.id === id) || null; }

    function examsFor(c) {
      return (c.exams || []).map(e => {
        const [id, note] = Array.isArray(e) ? e : [e, null];
        return EXAMS[id] ? Object.assign({}, EXAMS[id], { note }) : null;
      }).filter(Boolean);
    }

    function institutionsFor(c) {
      const tags = c.collegeTags || [c.id];
      return INSTITUTIONS
        .filter(i => i.courses.some(t => tags.includes(t)))
        .map(i => Object.assign({}, i, { cityInfo: CITIES[i.city] }));
    }

    /** Great-circle distance in km. */
    function distanceKm(lat1, lng1, lat2, lng2) {
      const R = 6371, toRad = d => d * Math.PI / 180;
      const dLat = toRad(lat2 - lat1), dLng = toRad(lng2 - lng1);
      const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
      return 2 * R * Math.asin(Math.sqrt(a));
    }

    function nearestCity(lat, lng) {
      let best = null;
      Object.values(CITIES).forEach(c => {
        const d = distanceKm(lat, lng, c.lat, c.lng);
        if (!best || d < best.d) best = { city: c, d };
      });
      return best;
    }

    /** Institutions for a course sorted by distance from a point. */
    function nearby(c, lat, lng) {
      return institutionsFor(c)
        .map(i => Object.assign(i, { km: distanceKm(lat, lng, i.cityInfo.lat, i.cityInfo.lng) }))
        .sort((a, b) => a.km - b.km || a.name.localeCompare(b.name));
    }

    function states() {
      return Array.from(new Set(Object.values(CITIES).map(c => c.state))).sort();
    }

    function citiesIn(state) {
      return Object.values(CITIES).filter(c => c.state === state)
        .sort((a, b) => a.name.localeCompare(b.name));
    }

    return {
      FIELDS, profile, isEmpty, primaryLevels, lowerLevels, evaluate, eligibleCourses,
      course, examsFor, institutionsFor, distanceKm, nearestCity, nearby, states, citiesIn, optionLabel
    };
  }

  root.CC_ENGINE = { create };
  if (typeof module !== 'undefined' && module.exports) module.exports = { create };
})(typeof globalThis !== 'undefined' ? globalThis : this);
