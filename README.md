# RoadRelay

Help for the first person at a crash. A no-install web app.

## 1. Theme and problem
**Theme:** Emergency Care that Saves Crash Victims.
The first person at a crash is often a passer-by who may not know the exact location, what to tell the
operator or what not to do to the injured.
**Road users protected:** injured two-wheeler riders, pedestrians and vehicle occupants, especially on rural roads and highways.

## 2. Solution overview
The bystander opens a link or QR code, calls 112/108, shares the location, answers five questions, follows
first-aid steps in English or Telugu, sees trauma-capable hospitals first in serious cases, and sends a short report by SMS or share.

## 3. How it works
Plain HTML, CSS and JavaScript. No server logic, database or AI model.

```text
Phone GPS + landmark + answers
    -> logic.js (fixed rules: advice steps, hospital ranking by trauma care and straight-line distance)
    -> screen (text.js: English / Telugu)
    -> report text -> SMS or share sheet (sent by the user)
```

| File | Purpose |
|---|---|
| index.html, style.css, app.js | Screen |
| logic.js | Ranking, advice selection, report text |
| text.js | English and Telugu text |
| hospitals.json | Hospital list (SAMPLE, fictional) |
| sw.js | Offline copy |
| tests/ | Automated tests |

## 4. Setup and run
Needs Python 3 and a modern browser.

```bash
python -m http.server 8000
```

Open http://localhost:8000. No build step, account or API key. Press **Use demo location** if there is no GPS.

Tests (Node 18 or newer):

```bash
node --test tests/*.test.js
```

On a phone: host the folder on any HTTPS static host, for example GitHub Pages (GPS and offline use need HTTPS).
QR poster: `pip install "qrcode[pil]"`, then `python make_poster.py <your url>`.

## 5. Data or components
- `hospitals.json`: four fictional hospitals for the demo. For real use, replace with a list verified by the district
  health office (`name`, `lat`, `lng`, `trauma`) and remove the sample warning in index.html and text.js.
- No third-party code or datasets in the app. The optional poster script uses the `qrcode` Python library.
- References: [St John Ambulance](https://www.sja.org.uk/first-aid-advice/traffic-collision/),
  [Highway Code first aid](https://www.gov.uk/guidance/the-highway-code/annex-7-first-aid-on-the-road),
  [Good Samaritan protection, MV Act s.134A](https://pib.gov.in/PressReleasePage.aspx?PRID=2211227).
- Built with AI assistance (Claude).

## 6. Results
- 7 of 7 automated logic tests pass.
- Scripted run in desktop Chromium at phone size: demo location, form, result, language switch, offline reload.

Where it fails or is unknown:
- Not tested on real phones, at a crash scene, at night, in rain or on rural roads. No accuracy or time-saved figure is claimed.
- It does not dispatch an ambulance or send anything by itself.
- Calls and SMS need mobile signal. Directions need internet.
- GPS accuracy varies. Distance is straight-line; bed availability is unknown.
- First-aid text and Telugu wording are not yet reviewed by a doctor or translator. Not medical advice.

## 7. Demo and pitch links
- Demo video: https://drive.google.com/file/d/1TMAHBfJ7o_V8SlbQvloZJLl-iVbTWdO6/view?usp=sharing


## 8. Team
| Member | Built |
|---|---|
| Shaik Althaf | [fill in] |
| [Member 2] | [fill in] |
| [Member 3] | [fill in] |
