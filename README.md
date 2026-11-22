# AI职场待机模式 (AI Standby Mode)

**公司**：晋江市飞虹智科技企业管理有限公司  
**中心**：飞扬企源研发中心  
**负责人**：吴赐虹

---

## 项目概述

AI职场待机模式是一款面向 25-40 岁都市白领的职场心理健康助手，通过"工具+内容+社群"三位一体模式，帮助用户：
1. 夺回时间主权（工时管理）
2. 重建人际关系（沟通指南）
3. 找回工作意义（价值探索）

## 技术栈

| 层级 | 技术 |
|------|------|
| 小程序前端 | 微信小程序原生 |
| App 前端 | uni-app (Vue3) |
| 后端 | Spring Boot 3.2.5（Java 17 + MyBatis-Plus） |
| 数据库 | MySQL 8.0 + Redis 7.x |
| AI 服务 | 硅基流动 SiliconFlow（OpenAI 兼容接口，未配置 Key 时降级为演示模式） |
| 部署 | Docker / docker-compose / 阿里云 |

## 目录结构

```
WorkBreathe/
├── frontend/
│   └── miniprogram/          # 微信小程序（5 个页面 + 请求层）
├── backend/
│   └── spring-boot-server/   # Spring Boot 后端（Java 17）
│       ├── src/main/resources/sql/init.sql   # 建库建表 + 种子数据
│       └── Dockerfile
├── deploy/                   # 部署产物
│   ├── .env.example          # 环境变量模板
│   ├── nginx/default.conf    # HTTPS 反代配置
│   └── scripts/              # deploy / backup / healthcheck 脚本
├── docker-compose.yml        # 一键编排（mysql + redis + backend）
├── 部署文档.md
├── 本地运行说明书.md
├── API接口文档.md
├── 运维手册.md
└── README.md
```

## 快速开始

- **本地运行**：见 [本地运行说明书.md](本地运行说明书.md)
- **生产部署**：见 [部署文档.md](部署文档.md)
- **接口说明**：见 [API接口文档.md](API接口文档.md)
- **运维排障**：见 [运维手册.md](运维手册.md)

### 后端（本地）

```bash
cd backend/spring-boot-server
mvn -B package -DskipTests
mvn spring-boot:run
# 健康检查：http://localhost:8080/api/health
```

### 前端（小程序）

用微信开发者工具导入 `frontend/miniprogram`，将 `app.js` 的 `baseUrl` 改为 `http://localhost:8080` 联调。

---

## 开发里程碑

- **MVP（3 个月）**：小程序基础功能（工时 / 冥想 / 情绪 / AI 导师演示）
- **V1.0（6 个月）**：AI 导师真实接入 + 社群 + 付费
- **V2.0（12 个月）**：独立 App + 企业 EAP

---

**版本**：v0.1.0  
**日期**：2026-08-10
