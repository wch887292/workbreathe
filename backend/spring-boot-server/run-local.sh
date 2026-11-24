#!/usr/bin/env bash
# 职场喘息 WorkBreathe 本地启动脚本
# 公司：晋江市虹启智信息咨询工作室
# 中心：飞扬研发中心
# 负责人：吴赐虹
# 用法：在 backend/spring-boot-server 目录下执行 ./run-local.sh
# 说明：local profile（H2 文件库，无需 MySQL）；--server.port=8080 覆盖随机端口。
set -e
cd "$(dirname "$0")"
exec java -jar target/workbreathe-server.jar --spring.profiles.active=local --server.port=8080
