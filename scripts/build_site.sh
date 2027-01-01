#!/bin/sh
# Copy only what the app needs into dist/ (used as the Cloudflare Pages build).
set -eu
cd "$(dirname "$0")/.."
rm -rf dist
mkdir -p dist/trips
cp index.html settings.html version.js manifest.webmanifest sw.js _headers dist/
cp -R icons dist/
cp trips/trips.js dist/trips/
for d in trips/*/; do
  mkdir -p "dist/$d"
  cp "$d/index.html" "dist/$d"
done
