@echo off
REM 职场喘息 WorkBreathe 本地启动脚本
REM 公司：晋江市飞虹智科技企业管理有限公司
REM 中心：飞扬企源研发中心
REM 负责人：吴赐虹
REM 用法：在 backend\spring-boot-server 目录下双击或命令行执行
REM 说明：使用 local profile（H2 文件库，无需安装 MySQL）；--server.port=8080 覆盖
REM       部分运行环境注入的 SERVER__PORT=0（会导致随机端口）。
java -jar target/workbreathe-server.jar --spring.profiles.active=local --server.port=8080
