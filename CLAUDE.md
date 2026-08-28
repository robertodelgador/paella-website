# Paella calculator — paella.indelrue.com

A static, dependency-free site: an ingredient calculator that scales a paella
recipe by number of diners. No build step, no package manager, no framework.
Open `index.html` in a browser and it works.

## Layout

| Path | What it is |
|---|---|
| `index.html` | The whole page. Spanish (`lang="es"`). |
| `css/style.css` | All styling. Design tokens are the `:root` custom properties at the top. |
| `js/calculator.js` | All logic. Recomputes every field on each keystroke via `calculate()`. |
| `genealogy/` | **Unrelated pre-built app.** See the warning below. |
| `.github/workflows/` | `deploy.yml` publishes; `verify.yml` checks pull requests. |
| `.cpanel.yml` | Manual fallback deploy. Not the primary path — see below. |

## Previewing

There is nothing to install.

```bash
python3 -m http.server 5500
# then open http://localhost:5500
```

Opening `index.html` directly via `file://` also works, since nothing is
fetched over the network except Google Fonts and Analytics.

## How changes reach the live site

```
branch -> pull request -> verify.yml goes green -> merge to main -> deploy.yml -> FTPS -> paella.indelrue.com
```

Work on a branch and open a pull request. **Never commit directly to `main`** —
a push to `main` publishes to production immediately, with no review step.

`deploy.yml` needs three repository secrets: `FTP_SERVER`, `FTP_USERNAME`,
`FTP_PASSWORD`. If a deploy fails with `530 Login authentication failed`, those
credentials are stale — rotate the FTP account in cPanel and update the secrets.
The workflow checks all three are present before it tries to connect, so a
missing secret gives a clear error rather than an FTP stack trace.

`.cpanel.yml` is a second, independent mechanism: cPanel's own Git Version
Control pulls the repo server-side. It is kept as a manual fallback for when
FTP credentials break. It does **not** run automatically. If you change which
files get deployed, update both files or they will drift apart.

## Conventions

- Spanish for all user-facing copy; English for code, comments, and commits.
- Recipe quantities are per-person ratios in `calculate()`, written as
  `grams/100 * personas`. Keep that form — it makes the per-person rate legible.
- No dependencies. Adding a framework or build step would mean rewriting the
  deploy pipeline, so don't do it casually.

## Known issues

Carried over from a review; none are fixed yet.

- **Default state shows a warning.** `personas` defaults to 5 but `caldo`
  defaults to 6 L, which is the right stock for ~27 people. So
  `agua_adicional` renders as a negative number in red on first paint.
- **The two salt rows disagree by ~4x.** `sal_oz_peso` assumes 1.5 g per
  teaspoon; coarse salt is 5–6 g. Needs the original recipe to settle.
- **`ML_PER_OZ_FLUIDA` is misnamed** — it holds fluid ounces *per litre*
  (33.814), not ml per fluid ounce (29.57). The arithmetic is correct; only the
  name is wrong. Do not "fix" the value.
- **Dimension inputs accept nonsense.** `parseFloat(x) || default` means `0`
  silently becomes the default and negatives pass through, producing a
  confident but wrong volume.
- **Accessibility.** `#personas` has no label; the settings labels lack `for`;
  results update with no `aria-live`; `--olive` on cream is 4.28:1, under AA.

## The genealogy/ folder

A separate application, committed as a **minified production bundle with no
source**. It cannot be rebuilt or meaningfully edited from this repo — only
replaced wholesale. It is `lang="en"` inside an otherwise Spanish site and was
added "for testing". Do not attempt to patch its bundled JS or CSS.
