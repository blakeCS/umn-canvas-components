#!/bin/sh
# Joins the source files into one Tampermonkey script: dist/umn-components.user.js
set -e
cd "$(dirname "$0")"
mkdir -p dist
VERSION=$(sed -n "s/.*BK.version = '\(.*\)';.*/\1/p" src/tokens.js)
OUT=dist/umn-components.user.js
cat > "$OUT" <<HEAD
// ==UserScript==
// @name         UMN Course Components
// @namespace    umn-course-components
// @version      $VERSION
// @description  Side panel that inserts the AI Foundations course components, built on DesignPLUS, into the Canvas editor.
// @match        https://canvas.umn.edu/*
// @grant        unsafeWindow
// @run-at       document-idle
// @updateURL    https://raw.githubusercontent.com/blakeCS/umn-canvas-components/main/dist/umn-components.user.js
// @downloadURL  https://raw.githubusercontent.com/blakeCS/umn-canvas-components/main/dist/umn-components.user.js
// @noframes
// ==/UserScript==

HEAD
cat src/tokens.js src/parts.js src/components.js src/form.js src/edit.js src/panel.js >> "$OUT"
echo "Built $OUT (version $VERSION)"
