package com.workbreathe.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.workbreathe.entity.MeditationCourse;
import com.workbreathe.entity.MeditationRecord;
import com.workbreathe.mapper.MeditationCourseMapper;
import com.workbreathe.mapper.MeditationRecordMapper;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class MeditationService {

    private final MeditationCourseMapper courseMapper;
    private final MeditationRecordMapper recordMapper;

    public MeditationService(MeditationCourseMapper courseMapper, MeditationRecordMapper recordMapper) {
        this.courseMapper = courseMapper;
        this.recordMapper = recordMapper;
    }

    public List<MeditationCourse> getCourses(String category) {
        LambdaQueryWrapper<MeditationCourse> wrapper = new LambdaQueryWrapper<>();
        if (category != null) wrapper.eq(MeditationCourse::getCategory, category);
        wrapper.orderByDesc(MeditationCourse::getPlayCount);
        return courseMapper.selectList(wrapper);
    }

    public MeditationCourse getCourseDetail(Long id) {
        return courseMapper.selectById(id);
    }

    public MeditationRecord startMeditation(Long userId, Long courseId) {
        MeditationRecord record = new MeditationRecord();
        record.setUserId(userId);
        record.setCourseId(courseId);
        record.setDuration(0);
        record.setCompleted(false);
        record.setCreatedAt(LocalDateTime.now());
        recordMapper.insert(record);
        return record;
    }

    public MeditationRecord finishMeditation(Long userId, Long recordId, Integer duration) {
        MeditationRecord record = recordMapper.selectById(recordId);
        if (record == null || !record.getUserId().equals(userId)) return null;
        record.setDuration(duration);
        record.setCompleted(true);
        recordMapper.updateById(record);

        MeditationCourse course = courseMapper.selectById(record.getCourseId());
        if (course != null) {
            course.setPlayCount(course.getPlayCount() + 1);
            courseMapper.updateById(course);
        }
        return record;
    }
}
