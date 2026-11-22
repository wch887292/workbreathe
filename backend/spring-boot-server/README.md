# 职场喘息 - Spring Boot后端

**公司**：晋江市飞虹智科技企业管理有限公司  
**中心**：飞扬企源研发中心  
**负责人**：吴赐虹

---

## 项目结构

```
spring-boot-server/
├── pom.xml
├── src/
│   ├── main/
│   │   ├── java/com/workbreathe/
│   │   │   ├── WorkBreatheApplication.java
│   │   │   ├── config/
│   │   │   │   ├── CorsConfig.java
│   │   │   │   ├── RedisConfig.java
│   │   │   │   └── MybatisPlusConfig.java
│   │   │   ├── controller/
│   │   │   │   ├── UserController.java
│   │   │   │   ├── WorkController.java
│   │   │   │   ├── MeditationController.java
│   │   │   │   ├── MoodController.java
│   │   │   │   └── AIController.java
│   │   │   ├── service/
│   │   │   │   ├── UserService.java
│   │   │   │   ├── WorkService.java
│   │   │   │   ├── MeditationService.java
│   │   │   │   ├── MoodService.java
│   │   │   │   └── AIService.java
│   │   │   ├── mapper/
│   │   │   │   ├── UserMapper.java
│   │   │   │   ├── WorkRecordMapper.java
│   │   │   │   ├── MeditationRecordMapper.java
│   │   │   │   └── MoodRecordMapper.java
│   │   │   ├── entity/
│   │   │   │   ├── User.java
│   │   │   │   ├── WorkRecord.java
│   │   │   │   ├── MeditationCourse.java
│   │   │   │   ├── MeditationRecord.java
│   │   │   │   └── MoodRecord.java
│   │   │   ├── dto/
│   │   │   │   ├── WechatLoginDTO.java
│   │   │   │   ├── WorkStartDTO.java
│   │   │   │   └── MoodCheckInDTO.java
│   │   │   ├── common/
│   │   │   │   ├── Result.java
│   │   │   │   └── ErrorCode.java
│   │   │   └── security/
│   │   │       ├── JwtUtil.java
│   │   │       └── AuthInterceptor.java
│   │   └── resources/
│   │       ├── application.yml
│   │       ├── application-dev.yml
│   │       └── sql/
│   │           └── init.sql
│   └── test/
│       └── java/com/workbreathe/
└── Dockerfile
```

## 技术栈

| 组件 | 版本 |
|------|------|
| Java | 17+ |
| Spring Boot | 3.2.x |
| MyBatis-Plus | 3.5.5 |
| MySQL | 8.0 |
| Redis | 7.x |
| JWT | jjwt 0.12.x |
| 阿里云OSS | latest |
| 通义千问 | latest |

## 快速开始

### 1. 配置环境变量

```bash
# .env 或 application-dev.yml
WECHAT_APPID=your_appid
WECHAT_APPSECRET=your_secret
REDIS_HOST=localhost
REDIS_PORT=6379
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_DATABASE=workbreathe
MYSQL_USERNAME=root
MYSQL_PASSWORD=your_password
ALIYUN_AI_API_KEY=your_api_key
```

### 2. 初始化数据库

```bash
mysql -u root -p workbreathe < src/main/resources/sql/init.sql
```

### 3. 启动服务

```bash
mvn spring-boot:run
```

服务默认运行在 `http://localhost:8080`

## API接口

| 模块 | 接口 | 方法 | 路径 |
|------|------|------|------|
| 用户 | 微信登录 | POST | /api/auth/wechat |
| 用户 | 获取用户信息 | GET | /api/user/profile |
| 工时 | 开始工作 | POST | /api/work/start |
| 工时 | 结束工作 | POST | /api/work/stop |
| 工时 | 获取记录 | GET | /api/work/records |
| 冥想 | 获取课程列表 | GET | /api/meditation/courses |
| 冥想 | 开始冥想 | POST | /api/meditation/start |
| 冥想 | 结束冥想 | POST | /api/meditation/finish |
| 情绪 | 提交打卡 | POST | /api/mood/checkin |
| 情绪 | 获取记录 | GET | /api/mood/records |
| AI | AI对话 | POST | /api/ai/chat |

## Docker部署

```bash
docker build -t workbreathe-backend .
docker run -p 8080:8080 workbreathe-backend
```

---

**版本**：v0.1.0  
**日期**：2026-08-10
