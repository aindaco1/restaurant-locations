#!/bin/sh
# Keep Pages builds self-contained. Refresh from the reviewed Platform commit.
set -eu
cd "$(dirname "$0")/.."
platform=${DUSTWAVE_PLATFORM:-../dust-wave-platform}
revision=9ff538c5c4067430036b713b6b414fda131a1822
src="$revision:packages/admin-shell/src"
git -C "$platform" cat-file -e "$src/appearance-browser.js"
git -C "$platform" cat-file -e "$src/appearance.css"
git -C "$platform" show "$src/appearance-browser.js" > assets/js/theme.js
git -C "$platform" show "$src/appearance.css" > assets/partials/_theme-toggle.scss
