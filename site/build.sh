#!/usr/bin/env bash
# Assembles the GitHub Pages site in _site/: the landing page, the screenshots and app
# icon, and the widget's own UI under demo/, which runs on synthetic data in a browser.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf _site
mkdir -p _site/demo _site/images
cp site/index.html site/site.css site/tokens.css site/base.css _site/
cp docs/images/*.png _site/images/
cp src-tauri/icons/128x128.png _site/images/icon.png
cp ui/index.html ui/main.js ui/series.js ui/theme.js ui/style.css _site/demo/
echo "Site built in _site/"
