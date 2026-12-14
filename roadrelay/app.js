(function () {
  const $ = id => document.getElementById(id);
  const QUESTIONS = [
    ['conscious', ['yes', 'no', 'unsure']], ['breathing', ['yes', 'no', 'unsure']],
    ['bleeding', ['yes', 'no', 'unsure']], ['helmet', ['yes', 'no']], ['danger', ['yes', 'no', 'unsure']]
  ];
  let lang = 'en', here = null, locKey = 'finding', hospitals = [], shown = false;
  const t = k => window.TEXT[lang][k];

  function el(tag, text) { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; return e; }

  function buildQuestions() {
    for (const [name, opts] of QUESTIONS) {
      const set = el('fieldset'), legend = el('legend'), row = el('div');
      legend.dataset.t = 'q_' + name; row.className = 'opts';
      for (const value of opts) {
        const label = el('label'), input = el('input'), span = el('span');
        input.type = 'radio'; input.name = name; input.value = value; input.required = true;
        span.dataset.t = value; label.append(input, span); row.append(label);
      }
      set.append(legend, row); $('questions').append(set);
    }
  }

  function translate() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
    $('lang').textContent = lang === 'en' ? 'తెలుగు' : 'English';
    showLocation(); if (shown) render();
  }

  function showLocation() {
    const acc = here && here.accuracy ? ` (±${Math.round(here.accuracy)} m)` : '';
    $('locStatus').textContent = t(locKey) + (here ? `: ${here.lat.toFixed(5)}, ${here.lng.toFixed(5)}${acc}` : '');
  }

  function setLocation(value, key) { here = value; locKey = key; showLocation(); if (shown) render(); }

  function locate() {
    setLocation(null, 'finding');
    if (!navigator.geolocation) return setLocation(null, 'noGps');
    navigator.geolocation.getCurrentPosition(
      p => { if (locKey !== 'demoOn') setLocation({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }, 'found'); },
      () => { if (locKey !== 'demoOn') setLocation(null, 'noGps'); },
      { enableHighAccuracy: true, timeout: 15000 });
  }

  const answers = () => Object.fromEntries(new FormData($('triage')));

  function updateReport() {
    let body = Logic.buildReport(answers(), here, $('landmark').value);
    if (locKey === 'demoOn') body = 'DEMO - NOT A REAL EMERGENCY\n' + body;
    $('report').textContent = body;
    $('sms').href = Logic.smsLink($('to').value, body);
  }

  function render() {
    const a = answers();
    $('advice').replaceChildren(...Logic.adviceKeys(a).map(k => el('li', t('a_' + k))));
    const list = here ? Logic.rankHospitals(here, hospitals, Logic.isSerious(a)).slice(0, 3) : [];
    $('hospitals').replaceChildren(...list.map(h => {
      const li = el('li'), link = el('a', t('directions'));
      link.href = `https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}`;
      li.append(el('strong', h.name), el('div', `${t(h.trauma ? 'trauma' : 'basic')} · ${h.km.toFixed(1)} ${t('straight')}`), link);
      return li;
    }));
    if (!here) $('hospitals').replaceChildren(el('li', t('noHosp')));
    updateReport();
  }

  buildQuestions();
  $('lang').onclick = () => { lang = lang === 'en' ? 'te' : 'en'; translate(); };
  $('retry').onclick = () => { locKey = 'finding'; locate(); };
  $('demo').onclick = () => setLocation({ lat: 14.4426, lng: 79.9865 }, 'demoOn');
  $('triage').onsubmit = e => { e.preventDefault(); shown = true; $('result').hidden = false; render(); $('result').scrollIntoView(); };
  $('triage').onchange = () => { if (shown) render(); };
  $('landmark').oninput = $('to').oninput = () => { if (shown) updateReport(); };
  $('share').onclick = async () => {
    const text = $('report').textContent;
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); $('share').textContent = t('copied'); }
    } catch (e) { /* user closed the share sheet or clipboard is blocked */ }
  };
  fetch('hospitals.json').then(r => r.json()).then(d => { hospitals = d; if (shown) render(); }).catch(() => {});
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  translate(); locate();
})();
