package com.workbreathe.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("meditation_courses")
public class MeditationCourse {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String title;
    private String description;
    private Integer duration;
    private String category;
    private String scenarioTags;
    private String audioUrl;
    private String coverImage;
    private Boolean isPremium;
    private Integer playCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    @TableLogic
    private Integer deleted;
}
