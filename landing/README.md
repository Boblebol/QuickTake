# QuickTake Landing Page

Static landing page for the QuickTake macOS app.

The page currently points visitors to the source repository because no signed,
notarized or packaged public DMG release exists yet.

## Files

```text
landing/
├── index.html
├── styles.css
├── script.js
├── favicon.svg
├── logo.svg
├── logo-full.svg
└── logo-with-text.svg
```

## Local Preview

```bash
cd landing
python3 -m http.server 8000
```

Open <http://localhost:8000>.

## Links To Keep Current

- Source repository: <https://github.com/Boblebol/QuickTake>
- Portfolio: <https://alexandre-enouf.fr>
- License: `../LICENSE`

When a release exists, update `index.html` to link to the matching GitHub
Release instead of a local DMG file.

## Publication Checklist

- The page does not link to a missing DMG.
- GitHub links point to `https://github.com/Boblebol/QuickTake`.
- The footer links to `https://alexandre-enouf.fr`.
- The version shown in the page matches `package.json` and `src-tauri/tauri.conf.json`.
- Installation copy clearly says whether builds are signed or unsigned.
