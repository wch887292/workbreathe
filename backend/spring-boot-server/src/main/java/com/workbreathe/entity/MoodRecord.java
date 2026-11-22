package com.workbreathe.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("mood_records")
public class MoodRecord {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private Integer moodScore;
    private Integer stressLevel;
    private Integer energyLevel;
    private String note;
    private String tags;
    private LocalDateTime createdAt;
    @TableLogic
    private Integer deleted;
}
