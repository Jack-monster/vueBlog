#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

host="${BLOG_SSH_HOST:-root@jasonzhang.net.cn}"
options=(-o BatchMode=yes -o StrictHostKeyChecking=yes -o ConnectTimeout=12)
id="$(date -u +%Y%m%dT%H%M%SZ)-$(openssl rand -hex 4)"
remote=/www/wwwroot/jason-blog-releases
case "${1:-deploy}" in
  deploy)
    npm run docs:check
    VITE_API_BASE_URL='' npm run docs:build
    dist=docs/.vuepress/dist
    for file in index.html projects/index.html about/index.html journal/{xian,covers}.webp; do
      test -s "$dist/$file" || { echo "缺少发布文件 $file"; exit 1; }
    done
    tmp=$(mktemp -d)
    trap 'rm -rf "$tmp"' EXIT
    COPYFILE_DISABLE=1 tar -czf "$tmp/site.tgz" --exclude='.DS_Store' -C "$dist" .
    digest=$(shasum -a 256 "$tmp/site.tgz" | cut -d' ' -f1)
    echo "准备发布 $id"
    scp "${options[@]}" "$tmp/site.tgz" "$host:$remote/$id.tgz"
    args=(deploy "$id" "$digest")
    ;;
  rollback)
    [[ "${2:-}" =~ ^[0-9]{8}T[0-9]{6}Z-[0-9a-f]{8}$ ]] || { echo "用法：npm run rollback -- 发布编号"; exit 1; }
    args=(rollback "$id" "$2")
    ;;
  *) echo "用法：npm run deploy 或 npm run rollback -- 发布编号"; exit 1 ;;
esac
ssh "${options[@]}" "$host" python3 - "${args[@]}" < scripts/publish
