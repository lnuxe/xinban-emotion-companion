#!/usr/bin/env bash
# 把构建产物发布到公开站点仓库（源码仓库保持私有）
# 用法：scripts/publish-site.sh ["提交信息"]
set -euo pipefail

SITE_REPO="${SITE_REPO:-https://github.com/lnuxe/xinban-emotion-companion-site.git}"
MSG="${1:-chore: 发布静态站点（构建产物）}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

echo "▸ 构建"
(cd "$ROOT" && pnpm build)

echo "▸ 同步 dist → $TMP"
cp -R "$ROOT/dist/." "$TMP/"
cp "$ROOT/dist/index.html" "$TMP/404.html"

echo "▸ 推送到站点仓库"
cd "$TMP"
git init -q -b main
git remote add origin "$SITE_REPO"
git add -A
git -c user.name=lnuxe -c user.email=lnuxe@users.noreply.github.com commit -qm "$MSG"
git push -f origin main

echo "✓ 已发布：https://lnuxe.github.io/xinban-emotion-companion-site/"
