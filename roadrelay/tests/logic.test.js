const test = require('node:test');
const assert = require('node:assert');
const L = require('../logic.js');
const hospitals = require('../hospitals.json');
const here = { lat: 14.4426, lng: 79.9865 };
const ok = { count: '1', conscious: 'yes', breathing: 'yes', bleeding: 'no', helmet: 'no', danger: 'no' };

test('distance: one degree of latitude is about 111 km', () => {
  assert.ok(Math.abs(L.distanceKm({ lat: 0, lng: 0 }, { lat: 1, lng: 0 }) - 111.2) < 0.5);
});
test('minor case: nearest first', () => {
  assert.strictEqual(L.rankHospitals(here, hospitals, false)[0].name, 'SAMPLE Clinic B');
});
test('serious case: trauma care first', () => {
  const r = L.rankHospitals(here, hospitals, true);
  assert.ok(r[0].trauma && r[1].trauma);
});
test('unsure counts as serious', () => {
  assert.strictEqual(L.isSerious(ok), false);
  assert.strictEqual(L.isSerious({ ...ok, breathing: 'unsure' }), true);
});
test('not breathing gives CPR, not the side position', () => {
  const k = L.adviceKeys({ ...ok, conscious: 'no', breathing: 'no' });
  assert.ok(k.includes('cpr') && !k.includes('unconscious'));
});
test('report works without GPS', () => {
  assert.match(L.buildReport(ok, null, 'km 12'), /GPS not available\nLandmark: km 12/);
});
test('sms link strips junk and encodes the message', () => {
  assert.strictEqual(L.smsLink('+91 98-7', 'a b&c'), 'sms:+91987?&body=a%20b%26c');
});
