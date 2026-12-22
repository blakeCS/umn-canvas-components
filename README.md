# UMN Course Components

Install or update in Tampermonkey:
https://raw.githubusercontent.com/blakeCS/umn-canvas-components/main/dist/umn-components.user.js

A Tampermonkey userscript for `canvas.umn.edu`. It adds a side panel to the Canvas rich content
editor that inserts the page components of *AI Foundations for PK-12 Educators* (course 611281):
35 components and 7 whole-page templates. Flip cards, drop-downs, tabs and Quick Checks use
CidiLabs DesignPLUS classes, so they work only where DesignPLUS is installed.

- `src/tokens.js`: version, course colors, panel settings (`BK.config`).
- `src/components.js`: the components and page templates. Markup is copied from the live course pages.
- `src/parts.js`, `src/form.js`, `src/edit.js`, `src/panel.js`: the panel engine, copied from the
  Blake Canvas Components project at version 0.14.1. Two changes were made to the copies:
  `panel.js` reads its title, color, tile table, group order and storage key prefix from `BK.config`,
  and `edit.js` reads a form field that shares its element with fixed words (the NOTICE label
  before a callout's text) when `BK.config.fixedText` is true.
- `./build.sh` writes `dist/umn-components.user.js`.
- `node test/render-check.js` renders every component and template and checks the output.
- `preview/panel-test.html` is a stand-in editor for testing without Canvas
  (`python3 -m http.server 8770 --bind 127.0.0.1`, then open `/preview/panel-test.html`).
  DesignPLUS does not load there.
