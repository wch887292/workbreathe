#!/usr/bin/env bash
# 职场喘息 WorkBreathe - 数据库备份脚本
# 用法：bash deploy/scripts/backup.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"
source "deploy/.env"

BACKUP_DIR="deploy/backups"
mkdir -p "$BACKUP_DIR"
FILE="$BACKUP_DIR/workbreathe-$(date +%Y%m%d-%H%M%S).sql"

echo "==> 备份 MySQL 数据库 ${MYSQL_DATABASE} 到 $FILE"
docker compose --env-file deploy/.env exec -T mysql \
  mysqldump -u"${MYSQL_USERNAME}" -p"${MYSQL_PASSWORD}" "${MYSQL_DATABASE}" > "$FILE"

echo "==> 完成。文件大小：$(du -h "$FILE" | cut -f1)"
echo "==> 仅保留最近 30 个备份"
ls -1t "$BACKUP_DIR"/*.sql 2>/dev/null | tail -n +31 | xargs -r rm -f
