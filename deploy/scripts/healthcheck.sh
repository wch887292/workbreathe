#!/usr/bin/env bash
# 职场喘息 WorkBreathe - 健康检查脚本（可用于 cron 或监控探针）
# 用法：bash deploy/scripts/healthcheck.sh
set -uo pipefail
PORT="${SERVER_PORT:-8080}"
URL="http://localhost:${PORT}/api/health"

if curl -fsS "$URL" >/dev/null 2>&1; then
  echo "$(date '+%F %T') OK  backend healthy"
  exit 0
else
  echo "$(date '+%F %T') FAIL backend unreachable: $URL"
  exit 1
fi
