# 职场喘息 WorkBreathe · API 接口文档

> 公司：晋江市飞虹智科技企业管理有限公司
> 中心：飞扬企源研发中心
> 负责人：吴赐虹

## 约定

- Base URL：`http://localhost:8080`（本地）/ `https://api.workbreathe.cn`（生产）
- 统一前缀：`/api`
- 鉴权：除「公开」接口外，请求头需带 `Authorization: Bearer <token>`
- 响应信封：
  ```json
  { "code": 0, "message": "success", "data": {}, "timestamp": 1690000000000 }
  ```
  `code === 0` 表示成功；非 0 为业务错误（如 `401` 未登录、`400` 参数错误、`500` 内部错误）。
- 时间格式：`yyyy-MM-ddTHH:mm:ss`（ISO-8601，LocalDateTime 序列化）

---

## 1. 认证

### POST `/api/auth/wechat`  _（公开）_
用微信 `wx.login` 拿到的 `code` 换取 token。

请求体：
```json
{ "code": "081abc..." }
```
响应 `data`：`"eyJhbGci...（JWT 字符串）"`

> 未配置微信 AppID/Secret 时自动走演示模式，返回基于 `mock_openid_<code>` 的 token。

---

## 2. 用户

### GET `/api/user/profile`  _（鉴权）_
返回当前用户对象（User）。

### PUT `/api/user/profile`  _（鉴权）_
更新昵称/头像。
```json
{ "nickname": "小明", "avatar": "https://..." }
```

---

## 3. 工时记录

### POST `/api/work/start`  _（鉴权）_
开始计时，返回新建的 `WorkRecord`（含 `id`、`startTime`）。

### POST `/api/work/stop`  _（鉴权）_
结束计时。
```json
{ "recordId": 12 }
```
响应 `data`：`WorkRecord`（自动计算 `durationMinutes`，并标记 `isImplicitOvertime`：开始时间 ≥20:00 或 <08:00 视为隐性加班）。

### GET `/api/work/records`  _（鉴权）_
查询工时列表。
- Query：`start`（可选，ISO 时间）、`end`（可选）
- 响应 `data`：`WorkRecord[]`（按开始时间倒序）

---

## 4. 冥想

### GET `/api/meditation/courses`  _（公开）_
冥想课程列表。
- Query：`category`（可选，如 `放松`/`边界`/`通勤`/`情绪`/`睡眠`）
- 响应 `data`：`MeditationCourse[]`（按播放量倒序）

### GET `/api/meditation/course/{id}`  _（公开）_
课程详情。响应 `data`：`MeditationCourse`。

### POST `/api/meditation/start`  _（鉴权）_
开始一次冥想。
```json
{ "courseId": 3 }
```
响应 `data`：`MeditationRecord`（含 `id`）。

### POST `/api/meditation/finish`  _（鉴权）_
结束冥想并累加课程播放量。
```json
{ "recordId": 7, "duration": 180 }
```

---

## 5. 情绪打卡

### POST `/api/mood/checkin`  _（鉴权）_
提交一次情绪记录。
```json
{
  "moodScore": 4, "stressLevel": 3, "energyLevel": 5,
  "note": "今天还行", "tags": "会议前,焦虑"
}
```
字段均为可选；`moodScore`/`stressLevel`/`energyLevel` 建议 1–5。

### GET `/api/mood/records`  _（鉴权）_
查询情绪记录。
- Query：`days`（可选，最近 N 天；不传返回全部）
- 响应 `data`：`MoodRecord[]`

---

## 6. AI 导师

### POST `/api/ai/chat`  _（鉴权）_
与 AI 导师对话。
```json
{ "message": "今天被领导当众批评了，很难受" }
```
响应 `data`：文本回复。
> 未配置 `ALIYUN_AI_API_KEY` 时返回演示文案；配置后为通义千问真实回复（见 `AIService` 接入说明）。

---

## 7. 健康检查

### GET `/api/health`  _（公开）_
```json
{ "code": 0, "data": { "status": "UP", "time": "2026-08-10T13:00:00", "service": "workbreathe-server" } }
```

---

## 实体字段速查

- **User**：id, openid, unionId, nickname, avatar, phone, gender, ageRange, industry, createTime, updateTime, lastLoginTime
- **WorkRecord**：id, userId, startTime, endTime, durationMinutes, recordType, isImplicitOvertime, note, createdAt
- **MeditationCourse**：id, title, description, duration, category, scenarioTags, audioUrl, coverImage, isPremium, playCount
- **MeditationRecord**：id, userId, courseId, duration, completed, createdAt
- **MoodRecord**：id, userId, moodScore, stressLevel, energyLevel, note, tags, createdAt
