-- AI职场待机模式 (AI Standby Mode) 数据库初始化脚本
-- 公司：晋江市飞虹智科技企业管理有限公司
-- 中心：飞扬企源研发中心
-- 负责人：吴赐虹

CREATE DATABASE IF NOT EXISTS workbreathe DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE workbreathe;

SET FOREIGN_KEY_CHECKS = 0;

-- 用户表
DROP TABLE IF EXISTS users;
CREATE TABLE users (
  id            BIGINT       PRIMARY KEY AUTO_INCREMENT,
  openid        VARCHAR(64)  UNIQUE,
  union_id      VARCHAR(64),
  nickname      VARCHAR(64),
  avatar        VARCHAR(512),
  phone         VARCHAR(20),
  gender        INT,
  age_range     VARCHAR(16),
  industry      VARCHAR(64),
  create_time   DATETIME,
  update_time   DATETIME,
  last_login_time DATETIME,
  deleted       TINYINT      DEFAULT 0
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '用户';

-- 工时记录表
DROP TABLE IF EXISTS work_records;
CREATE TABLE work_records (
  id                   BIGINT      PRIMARY KEY AUTO_INCREMENT,
  user_id              BIGINT      NOT NULL,
  start_time           DATETIME,
  end_time             DATETIME,
  duration_minutes     INT,
  record_type          VARCHAR(16),
  is_implicit_overtime TINYINT(1),
  note                 VARCHAR(512),
  created_at           DATETIME,
  deleted              TINYINT     DEFAULT 0
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '工时记录';

-- 冥想课程表
DROP TABLE IF EXISTS meditation_courses;
CREATE TABLE meditation_courses (
  id           BIGINT      PRIMARY KEY AUTO_INCREMENT,
  title        VARCHAR(128),
  description  VARCHAR(512),
  duration     INT,
  category     VARCHAR(32),
  scenario_tags VARCHAR(256),
  audio_url    VARCHAR(512),
  cover_image  VARCHAR(512),
  is_premium   TINYINT(1)  DEFAULT 0,
  play_count   INT         DEFAULT 0,
  created_at   DATETIME,
  updated_at   DATETIME,
  deleted      TINYINT     DEFAULT 0
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '冥想课程';

-- 冥想记录表
DROP TABLE IF EXISTS meditation_records;
CREATE TABLE meditation_records (
  id        BIGINT      PRIMARY KEY AUTO_INCREMENT,
  user_id   BIGINT      NOT NULL,
  course_id BIGINT,
  duration  INT,
  completed TINYINT(1)  DEFAULT 0,
  created_at DATETIME,
  deleted   TINYINT     DEFAULT 0
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '冥想记录';

-- 情绪记录表
DROP TABLE IF EXISTS mood_records;
CREATE TABLE mood_records (
  id           BIGINT      PRIMARY KEY AUTO_INCREMENT,
  user_id      BIGINT      NOT NULL,
  mood_score   INT,
  stress_level INT,
  energy_level INT,
  note         VARCHAR(512),
  tags         VARCHAR(256),
  created_at   DATETIME,
  deleted      TINYINT     DEFAULT 0
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '情绪记录';

SET FOREIGN_KEY_CHECKS = 1;

-- ===== 种子数据：冥想课程（MVP 演示用） =====
INSERT INTO meditation_courses (title, description, duration, category, scenario_tags, is_premium, play_count, created_at, updated_at)
VALUES
('3分钟深呼吸', '用最简短的深呼吸练习，快速平复会议前的紧张。', 3, '放松', '会议前,焦虑', 0, 128, NOW(), NOW()),
('下班断电仪式', '帮助你在下班后真正放下工作，重建生活边界。', 8, '边界', '加班,下班', 0, 96, NOW(), NOW()),
('通勤静心', '把拥挤的通勤变成属于自己的安静时刻。', 6, '通勤', '地铁,公交', 0, 74, NOW(), NOW()),
('被批评后自愈', '当众被否定后，如何用自我对话稳住情绪。', 10, '情绪', '被批评,委屈', 1, 53, NOW(), NOW()),
('深度睡眠引导', '循序渐进的身体扫描，带你进入安稳睡眠。', 15, '睡眠', '失眠,夜晚', 1, 41, NOW(), NOW());
