# smart-home-gamification-web (public NFC landing page + study questionnaire)

Static page for the NFC fallback in the chore game. A participant taps an NFC
tag, the phone opens `https://wannesdetollenaere.github.io/smart-home-gamification-web/?c=<id>`,
this page shows the chore and jumps to Home Assistant on the test Wi-Fi
(`<HA_BASE>/local/chore.html?c=<id>`), and that HA page registers the chore.

**This repo holds no secrets.** The webhook id lives only in Home Assistant
(`HomeAssistant/www/chore.html` and `automation_chore_nfc.yaml` in the private
thesis repo). Never copy those files here.

| File | What it is |
| --- | --- |
| `index.html` | The page (no build step, no CDN, no trackers). Without `?c=` it lists the tag URLs. |
| `config.js` | **The only file you edit:** `HA_BASE`, the site URL and the chore list. |
| `style.css` | Cozy pastel look. All colours are CSS variables in `:root`; they are the project palette (STYLE.md in the thesis repo). |

## When Home Assistant's IP changes

Edit `HA_BASE` in `config.js`, commit, push. The tags stay the same.
GitHub Pages caches files for about 10 minutes, so phones that opened the page
recently may need a reload.

## Publishing with GitHub Pages (do this yourself, when you decide to)

1. The public repository is `smart-home-gamification-web` (Pages on a free
   account needs a public repo). If you rename it, update `SITE_BASE` in
   `config.js`; the tag URLs become
   `https://wannesdetollenaere.github.io/<repo>/?c=<id>`.
2. Push `index.html`, `config.js`, `style.css` and this `README.md` to the
   root of the `main` branch.
3. Repo **Settings > Pages > Build and deployment**: Source = *Deploy from a
   branch*, Branch = `main`, folder = `/ (root)`. Save.
4. Wait 1-2 minutes, then open
   `https://wannesdetollenaere.github.io/smart-home-gamification-web/`. You should see the list
   of tag URLs. Open one with `?c=dishwasher` on a phone on the test Wi-Fi.
5. Leave "Enforce HTTPS" on (default).

## Writing the NFC tags

- Tags: any NFC Forum Type 2 tag (NTAG213 is plenty: the longest URL is about
  60 characters). One tag per chore.
- App: **NFC Tools** (Android and iOS, free).
  1. Open the page without `?c=` to see every URL, or build it as
     `https://wannesdetollenaere.github.io/smart-home-gamification-web/?c=<id>`.
  2. NFC Tools > **Write** > **Add a record** > **URL / URI** > paste the URL.
  3. **Write** > hold the phone on the tag until it confirms.
  4. **Read** the tag back and check the URL. Then tap it with a second phone
     and check that the right chore name appears.
- Label each tag (sticker or marker) with its chore.
- Optional: lock the tag so nobody can overwrite it (NFC Tools > Other >
  **Lock tag**). **Locking is permanent**: only lock once the URL is final.
  Because `HA_BASE` lives in `config.js`, an IP change never needs a rewrite.

### Phone behaviour

- **Android:** NFC must be on and the screen unlocked. The tag opens in the
  *default browser* (Samsung phones may use Samsung Internet instead of Chrome).
- **iPhone (XS and newer):** background tag reading shows a banner; the
  participant must tap the banner, then Safari opens. The screen must be on and
  unlocked, and NFC does not read while the camera is open.
- The phone must be on the **test Wi-Fi**; on mobile data the HA step fails.

## Adding or removing a chore

The chore list exists once per side. Change all four together:

1. `config.js` here (`CHORES`).
2. `HomeAssistant/input_buttons.yaml` (the helper).
3. `HomeAssistant/automation_chore_nfc.yaml` (`allowed_chores`).
4. `HomeAssistant/www/chore.html` (`CHORES`).

Ids: lowercase letters, digits and `_` only. `HomeAssistant/test/run_test.py`
checks that the four lists match.

## Questionnaire (`survey/`)

`https://wannesdetollenaere.github.io/smart-home-gamification-web/survey/` is the study questionnaire
(UES-SF, PXI, IMI competence, room-game connection, two open questions) and the background form. The
wording is in `survey/items.js` (from the experiment design, A4 section 1.3).

- **Researcher, once per laptop:** open the page, "Setup and saved answers", paste the Supabase project URL and
  the publishable key, "Save and test". They are stored in that browser only, never in this repo.
  The database side is `Database/supabase_questionnaire.sql` in the private thesis repo (run it once).
- **Per participant:** type the participant number (P01...), pick the form, "Start and hand over".
  The participant never sees the version (A/B); join it in the analysis through the participant number.
- **Backup:** every finished form is saved in the browser first, then uploaded through the insert-only
  function `submit_questionnaire()`. Failed uploads retry every minute and on "Upload waiting answers".
  "Download CSV / JSON" exports the local copy (items, scale scores with the reversed items applied).
- A reload during a form resumes it; leaving the page asks first.
