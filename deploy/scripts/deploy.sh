#!/usr/bin/env bash
# 职场喘息 WorkBreathe - 一键部署脚本
# 公司：晋江市飞虹智科技企业管理有限公司 | 飞扬企源研发中心 | 吴赐虹
#
# 前置：已安装 Docker 与 docker compose；已准备 deploy/.env
# 用法：bash deploy/scripts/deploy.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

ENV_FILE="deploy/.env"
if [ ! -f "$ENV_FILE" ]; then
  echo "❌ 未找到 $ENV_FILE，请先 cp deploy/.env.example deploy/.env 并填写配置"
  exit 1
fi

echo "==> [1/3] 构建并启动服务（可能耗时数分钟以下载依赖）"
docker compose --env-file "$ENV_FILE" up -d --build

echo "==> [2/3] 等待 backend 健康就绪"
for i in $(seq 1 20); do
  if curl -fsS "http://localhost:${SERVER_PORT:-8080}/api/health" >/dev/null 2>&1; then
    echo "    backend 已就绪 ✅"
    break
  fi
  echo "    等待中... ($i/20)"
  sleep 5
done

echo "==> [3/3] 部署完成。查看日志：docker compose --env-file $ENV_FILE logs -f backend"
curl -fsS "http://localhost:${SERVER_PORT:-8080}/api/health" >/dev/null 2>&1 \
  && echo "✅ 健康检查通过" || echo "⚠️ 健康检查未通过，请检查日志"
