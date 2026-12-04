#!/usr/bin/env node
/* Checks data integrity and eligibility rules. Run: npm run validate */
'use strict';
const assert = require('assert');
const DATA = require('../docs/js/data.js');
const E = require('../docs/js/engine.js').create(DATA);

const { COURSES, EXAMS, CITIES, INSTITUTIONS, LEVELS, QUALIFICATIONS } = DATA;
const errors = [];
const courseIds = new Set(COURSES.map(c => c.id));
const levelIds = new Set(LEVELS.map(l => l.id));

// ---- referential integrity ----
COURSES.forEach(c => {
  ['name', 'dur', 'about', 'elig', 'careers'].forEach(k => { if (!c[k]) errors.push(`course ${c.id}: missing ${k}`); });
  c.levels.forEach(l => { if (!levelIds.has(l)) errors.push(`course ${c.id}: unknown level ${l}`); });
  (c.exams || []).forEach(e => {
    const id = Array.isArray(e) ? e[0] : e;
    if (!EXAMS[id]) errors.push(`course ${c.id}: unknown exam ${id}`);
  });
  if (!c.schoolNote && E.institutionsFor(c).length === 0) errors.push(`course ${c.id}: no institutions`);
});
INSTITUTIONS.forEach(i => {
  if (!CITIES[i.city]) errors.push(`institution "${i.name}": unknown city ${i.city}`);
  i.courses.forEach(t => { if (!courseIds.has(t)) errors.push(`institution "${i.name}": unknown course ${t}`); });
});
const names = new Set();
INSTITUTIONS.forEach(i => { if (names.has(i.name)) errors.push(`duplicate institution ${i.name}`); names.add(i.name); });
Object.values(EXAMS).forEach(x => { if (x.url && !/^https:\/\//.test(x.url)) errors.push(`exam ${x.id}: url must be https`); });
Object.values(CITIES).forEach(c => {
  if (c.lat < 6 || c.lat > 37 || c.lng < 68 || c.lng > 98) errors.push(`city ${c.key}: coordinates outside India`);
});

// ---- eligibility expectations ----
const ids = sel => E.eligibleCourses(sel).groups.flatMap(g => g.items.filter(i => !i.maybe).map(i => i.course.id));
const has = (sel, id, msg) => { if (!ids(sel).includes(id)) errors.push(`expected ${id} for ${JSON.stringify(sel)} ${msg || ''}`); };
const hasNot = (sel, id) => { if (ids(sel).includes(id)) errors.push(`did not expect ${id} for ${JSON.stringify(sel)}`); };

has({ cls: '10' }, 'poly'); has({ cls: '10' }, 'c11sci'); hasNot({ cls: '10' }, 'btech');
has({ stream: 'PCM' }, 'btech'); has({ stream: 'PCM' }, 'barch'); hasNot({ stream: 'PCM' }, 'mbbs');
has({ stream: 'PCB' }, 'mbbs'); hasNot({ stream: 'PCB' }, 'btech');
has({ stream: 'PCMB' }, 'btech'); has({ stream: 'PCMB' }, 'mbbs');
has({ stream: 'ARTS' }, 'llb5'); has({ stream: 'ARTS' }, 'ba'); hasNot({ stream: 'ARTS' }, 'btech');
has({ stream: 'COM' }, 'ca'); has({ stream: 'COMM' }, 'bcom');
has({ grad: 'BCOM' }, 'mba'); has({ grad: 'BCOM' }, 'llb3'); has({ grad: 'BCOM' }, 'bed'); has({ grad: 'BCOM' }, 'mcom');
hasNot({ grad: 'BCOM' }, 'mtech'); hasNot({ grad: 'BCOM' }, 'mca');
has({ grad: 'BCOM', stream: 'COMM' }, 'mca', '(maths in 12th)');
has({ grad: 'BTECH' }, 'mtech'); has({ grad: 'MBBS' }, 'md_ms'); has({ grad: 'LLB' }, 'llm');
has({ pg: 'MSC' }, 'phd_sci'); has({ pg: 'MA' }, 'phd_hum'); has({ pg: 'MD_MS' }, 'dm_mch');
has({ phd: 'PHD_SCI' }, 'postdoc');
// screenshot scenario: a graduate sees B.Ed, LLB and MBA
['bed', 'llb3', 'mba'].forEach(id => has({ grad: 'BA' }, id));

// class 12 without a stream → stream-specific courses offered as "maybe"
const maybe = E.eligibleCourses({ cls: '12' }).groups[0].items.find(i => i.course.id === 'mbbs');
assert(maybe && maybe.maybe && maybe.via.includes('PCB'), 'MBBS should be a "maybe" for class 12 without stream');

// every qualification option unlocks at least one course
Object.entries(QUALIFICATIONS).forEach(([field, opts]) => opts.forEach(o => {
  if (!E.eligibleCourses({ [field]: o.id }).groups.length) errors.push(`${field}=${o.id} unlocks no courses`);
}));

// distance sanity: Delhi → Mumbai ≈ 1150 km
const d = E.distanceKm(CITIES.delhi.lat, CITIES.delhi.lng, CITIES.mumbai.lat, CITIES.mumbai.lng);
assert(d > 1100 && d < 1200, 'distance check ' + d);

if (errors.length) {
  console.error(errors.map(e => '✗ ' + e).join('\n'));
  process.exit(1);
}
console.log(`✓ ${COURSES.length} courses, ${Object.keys(EXAMS).length} exams, ${INSTITUTIONS.length} institutions, ${Object.keys(CITIES).length} cities — all checks passed`);
