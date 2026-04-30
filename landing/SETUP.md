# QuickTake Landing Setup

## Local Test

```bash
cd landing
python3 -m http.server 8000
```

Open <http://localhost:8000>.

## Before Publishing

- Confirm there is no link to a missing local DMG.
- Confirm repository links point to <https://github.com/Boblebol/QuickTake>.
- Confirm the footer links to <https://alexandre-enouf.fr>.
- Confirm the displayed version matches the app metadata.
- If a GitHub Release exists, link to the release asset.
- If no GitHub Release exists, keep the call to action on source code.

## Static Hosting

The landing page is plain HTML, CSS and JavaScript. It can be served from any
static host by using `landing/` as the publish directory.

For GitHub Pages, configure the repository to publish the `landing/` directory
or copy these files into the configured Pages source.
