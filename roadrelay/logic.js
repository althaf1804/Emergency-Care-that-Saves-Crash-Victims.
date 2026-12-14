// Pure functions, shared by the app (browser) and the tests (Node).
(function (root) {
  function distanceKm(a, b) {
    const rad = d => d * Math.PI / 180;
    const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 +
      Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(h));
  }

  // Serious cases: trauma-capable hospitals first, then by straight-line distance.
  function rankHospitals(here, hospitals, serious) {
    return hospitals
      .map(h => ({ ...h, km: distanceKm(here, h) }))
      .sort((x, y) => (serious ? Number(y.trauma) - Number(x.trauma) : 0) || x.km - y.km);
  }

  function isSerious(t) {
    return t.conscious !== 'yes' || t.breathing !== 'yes' || t.bleeding !== 'no';
  }

  // Returns advice keys in the order the bystander should act on them.
  function adviceKeys(t) {
    const keys = [t.danger === 'no' ? 'safe' : 'danger', 'call'];
    if (t.breathing === 'no') keys.push('cpr');
    else if (t.breathing === 'unsure') keys.push('check');
    if (t.bleeding !== 'no') keys.push('bleed');
    if (t.conscious !== 'yes' && t.breathing === 'yes') keys.push('unconscious');
    keys.push('still');
    if (t.helmet === 'yes') keys.push('helmet');
    keys.push('nofood', 'stay');
    return keys;
  }

  function mapsLink(here) {
    return `https://maps.google.com/?q=${here.lat.toFixed(5)},${here.lng.toFixed(5)}`;
  }

  // Report is always in English so that any responder can read it.
  function buildReport(t, here, landmark) {
    const lines = [
      'ROAD CRASH - HELP NEEDED',
      `Injured: ${t.count}`,
      `Conscious: ${t.conscious}. Breathing: ${t.breathing}. Heavy bleeding: ${t.bleeding}.`,
      `Fire/traffic danger: ${t.danger}.`
    ];
    if (here) {
      const acc = here.accuracy ? ` (within ${Math.round(here.accuracy)} m)` : '';
      lines.push(`Location: ${mapsLink(here)}${acc}`);
    } else {
      lines.push('Location: GPS not available');
    }
    if (landmark && landmark.trim()) lines.push(`Landmark: ${landmark.trim()}`);
    return lines.join('\n');
  }

  function smsLink(number, body) {
    const to = String(number || '').replace(/[^\d+]/g, '');
    return `sms:${to}?&body=${encodeURIComponent(body)}`;
  }

  const api = { distanceKm, rankHospitals, isSerious, adviceKeys, mapsLink, buildReport, smsLink };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Logic = api;
})(this);
