#!/bin/sh
# Push this folder to the GitHub repo and turn on GitHub Pages.
# Usage: sh deploy.sh [owner/repo]   (default: tnfhzl93-boop/freelance-rate-calculator)
set -e
REPO="${1:-tnfhzl93-boop/freelance-rate-calculator}"
cd "$(dirname "$0")"

if [ ! -d .git ]; then
  git init -q
  git symbolic-ref HEAD refs/heads/main
  git config user.name "tnfhzl93-boop"
  git config user.email "tnfhzl93-boop@users.noreply.github.com"
  git add -A
  git commit -q -m "Freelance hourly rate calculator: single-file GitHub Pages site"
fi

git remote remove origin 2>/dev/null || true
git remote add origin "https://github.com/${REPO}.git"
git push -u origin main

# Enable Pages from the main branch root (legacy build, no Actions needed).
gh api -X POST "repos/${REPO}/pages" -f 'source[branch]=main' -f 'source[path]=/' 2>&1 || \
  gh api -X PUT "repos/${REPO}/pages" -f 'source[branch]=main' -f 'source[path]=/' 2>&1 || true

echo "--- pages state ---"
gh api "repos/${REPO}/pages" --jq '{url,status,html_url,source}' 2>&1 || true
