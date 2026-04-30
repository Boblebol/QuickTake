# Local Testing - QuickTake Landing

## Start A Local Server

```bash
cd landing
python3 -m http.server 8000
```

Open <http://localhost:8000>.

## Checklist

- Navigation links scroll to the expected sections.
- The primary CTA opens <https://github.com/Boblebol/QuickTake>.
- No link points to a missing `QuickTake-*.dmg` file while no release exists.
- Footer resources include GitHub, portfolio and MIT license links.
- The page remains usable at 320px, 768px and desktop widths.
- Browser console has no JavaScript errors.
