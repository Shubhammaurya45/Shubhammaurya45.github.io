# Shubham Maurya — Portfolio v2.0

A retro-arcade **"game dev quest log"** portfolio: a sticky HUD with an XP scroll bar, a
playable canvas mini-game (**DEV RUNNER**), filterable project dossiers, a live dev log
with stats and an activity heatmap, and a character-sheet loadout.

No frameworks, no build step, no npm, no Node. Hand-written HTML, CSS and vanilla JS.

---

## Open it

**Option A — double-click `index.html`.** Everything works straight from disk
(relative paths, no server required).

**Option B — local preview server (PowerShell only):**

```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1
# → http://127.0.0.1:4173/
```

Use a localhost server if you want the Clipboard API ("Copy email") without the
legacy fallback. `serve.ps1` serves only this folder, on loopback, and stops with `Ctrl+C`.

---

## What's on the page

| Section | What it does |
| --- | --- |
| **Hero + DEV RUNNER** | Playable auto-runner. `Space` / `↑` / `W` / click / tap to jump (hold for a higher jump on keyboard; taps always give a full jump). Bugs are obstacles, cyan gems are +25 XP. Best score is saved in this browser. |
| **LOADOUT** | Character sheet, skill tree, and four "special moves" — the systems behind the projects. *(First section after the hero.)* |
| **QUESTS** | Cards generated from `data.js`; filter by platform/status; **Open dossier** shows overview, what was built, screenshots or system diagrams, tech, links, and prev/next navigation. |
| **DEV LOG** | Stats (total, active days, streak, latest), 30-week activity heatmap, type filters, timeline. **Log progress** opens owner mode: entries save to `localStorage`, appear instantly, can be deleted, and **Export data.js** downloads a complete replacement data file. |
| **GAMEPLAY** | Serial gameplay frames (horizontally scrollable strip) plus the full Human vs Orcs gameplay clip. The video has a scrub bar to skip through it; the strip has a horizontal scrollbar to scroll the frames. |
| **CONTACT** | Email, phone, GitHub, LinkedIn, itch.io and resume, with copy buttons. |
| **Extras** | Konami code (`↑↑↓↓←→←→ B A`) for confetti, scroll-reveal, active nav highlighting, mobile menu, `prefers-reduced-motion` support. |

---

## Files

```
Portfolio/
├── index.html                  # all markup (static loadout + contact, JS-rendered quests/log)
├── serve.ps1                   # optional zero-dependency local preview server
├── README.md
└── assets/
    ├── css/style.css           # entire design system, responsive + reduced-motion
    ├── js/
    │   ├── data.js             # ← CONTENT LIVES HERE (projects, dev log, meta)
    │   └── main.js             # rendering, dialog, owner mode, game, easter egg
    ├── fonts/                  # Space Grotesk, Inter, JetBrains Mono, Press Start 2P (woff2, OFL)
    ├── img/                    # project covers/screenshots, gameplay frames + poster, custom SVG key art + diagrams, avatar
    ├── video/                  # real gameplay clips (e.g. human-vs-orcs-gameplay.mp4)
    └── resume/ShubhamMaurya_Resume.pdf
```

All code is original. The old multi-page site is kept untouched in `../Portfolio-Classic`.

---

## Add a dev-log entry

### Fastest: owner mode in the browser

1. Open the site → **DEV LOG** → **＋ Log progress**.
2. Fill in date, type, project, headline, what happened, optional link → **Save entry**.
3. The entry appears in the timeline with a `LOCAL` badge, and stats/heatmap update.
   It lives in `localStorage` under `sm_portfolio_devlog_v1` — only in that browser.
4. When you're ready to publish, click **Export data.js**. A file named `data.js` downloads.
5. Replace `assets/js/data.js` with the downloaded file, commit and push.
   (The export contains *all* committed entries plus your local ones, formatted and sorted.)

Local entries can be removed with the **Delete** button on the card. Deleting does not
affect entries that live in `data.js`.

After you replace `data.js` with the export, reload the page: the published entries take
over automatically and any matching browser copies are ignored (so nothing shows up twice).
You can still delete the leftover browser copies from the timeline if you like.

### Direct: edit `assets/js/data.js`

Add an object at the top of the `"devLog"` array (newest first; the site sorts by date anyway):

```js
{
  "id": "log-2027-01-04-temple-quest",
  "date": "2027-01-04",
  "type": "feature",              // release | feature | fix | learning (from "logTypes")
  "project": "Temple Quest",      // free text; matches the dropdown options in the form
  "title": "Added slide mechanic and new obstacle set",
  "body": "Two or three honest sentences about what changed and why.",
  "refs": [
    { "label": "Commit on GitHub", "url": "https://github.com/Shubhammaurya45/Temple_Quest/commit/…" }
  ]
}
```

Rules the owner form enforces (keep direct edits within them): valid `YYYY-MM-DD` date not
in the future, title 3–80 chars, body 10–420 chars, refs optional `http(s)` URLs.

---

## Add or edit a project

Projects live in the `"projects"` array of `data.js`. Copy an existing object and change:

- `id` (unique slug), `num` (`"04"`), `title`, `tagline`, `blurb`, `state`/`stateLabel`,
  `platform`, `filters`, `accent` (hex), `cover`/`coverAlt`, `tags`, `primaryLink`.
- `details`: `role`, `platform`, `engine`, `status`, `overview[]`, `built[]`
  (`{ title, text }`), `gallery[]` (`{ src, alt, caption, wide? }`), `tech[]`,
  `links[]` (`{ label, url, primary? }`), optional `controls[]`, `diagramNote`, `coverNote`.

Filter chips in `index.html` use `data-filter="…"`; add one whose value matches a project's
`filters` entry (e.g. `"web"`) to create a new filter. `logTypes` drives the log type chips
and labels.

Images: drop files in `assets/img/` and reference them relatively (`assets/img/…`).
Covers look best at 16:10 (1200 × 960 or so).

---

## DEV RUNNER

- Canvas is 960 × 520 internal, scales to its container; the CSS overlays (`Start` / `Game over`)
  are real buttons, not drawn on canvas.
- Jump input: `Space`, `↑`, `W`, mouse click, or touch. Speed ramps from 400 to 780 over ~48 s.
- Best score: `localStorage["sm_devrunner_best_v1"]`. Mute: `localStorage["sm_devrunner_mute_v1"]`
  (sound is a few WebAudio blips, no audio files).
- Uses `requestAnimationFrame`, pauses spawning when the tab is hidden, and respects
  reduced motion for CSS effects (the game itself stays playable).

---

## Publish (GitHub Pages)

Target: `https://github.com/Shubhammaurya45/Shubhammaurya45.github.io.git`
→ live at `https://shubhammaurya45.github.io/`.

> The `gh` CLI on this machine is **not logged in**. Authenticate first
> (`gh auth login`) or push with Git Credentials Manager / GitHub Desktop.
> The account's `…github.io` URL currently returns 404, so confirm the repo exists and
> Pages is enabled (repo **Settings → Pages → Deploy from a branch → `main` / root**).

**Safe route (keeps the remote's history):**

```powershell
git clone https://github.com/Shubhammaurya45/Shubhammaurya45.github.io.git C:\Users\shubh\Documents\github-pages-temp
# copy the new site over the clone (replace old files):
#   index.html, assets\  —  from C:\Users\shubh\Documents\Portfolio
cd C:\Users\shubh\Documents\github-pages-temp
git add -A
git commit -m "Portfolio v2.0 — playable retro arcade portfolio"
git push origin main
```

**Fresh-start route (overwrites remote history — only if the repo has nothing you need to keep):**

```powershell
cd C:\Users\shubh\Documents\Portfolio
git init -b main
git add .
git commit -m "Portfolio v2.0 — playable retro arcade portfolio"
git remote add origin https://github.com/Shubhammaurya45/Shubhammaurya45.github.io.git
git push -u origin main --force
```

After the first deploy, double-check:
`https://shubhammaurya45.github.io/assets/resume/ShubhamMaurya_Resume.pdf` opens, the OG image
URL in `<head>` resolves, and the dev log "Log progress" flow still works over HTTPS.

The Open Graph URL/image in `index.html` assume the site lives at
`https://shubhammaurya45.github.io/`. If you publish under a project path instead, update
those two `<meta>` tags.

---

## Notes

- **Fonts** (all SIL Open Font License): Space Grotesk, Inter, JetBrains Mono, Press Start 2P.
  Only a few weights are used; files are local woff2 builds.
- **Art honesty:** screenshots are from the real builds. The Human vs Orcs cover and both
  system diagrams are original illustrations redrawn for this portfolio — this is stated in
  the dossier itself.
- **Browser support:** current Chrome, Edge, Firefox and Safari. Uses `<dialog>`,
  `IntersectionObserver`, CSS custom properties and `color-mix()`; without JS the page shows
  a clear note in the quests area and the static loadout/contact content.
- **Accessibility:** skip link, focus-visible rings, labelled controls, dialog focus
  management and restore, `aria-pressed` on filters, keyboard-playable game, reduced-motion
  fallbacks.
