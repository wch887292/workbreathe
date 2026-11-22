package com.workbreathe.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.workbreathe.entity.WorkRecord;
import com.workbreathe.mapper.WorkRecordMapper;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class WorkService {

    private final WorkRecordMapper workRecordMapper;

    public WorkService(WorkRecordMapper workRecordMapper) {
        this.workRecordMapper = workRecordMapper;
    }

    public WorkRecord startWork(Long userId) {
        WorkRecord record = new WorkRecord();
        record.setUserId(userId);
        record.setStartTime(LocalDateTime.now());
        record.setRecordType("work");
        record.setCreatedAt(LocalDateTime.now());
        workRecordMapper.insert(record);
        return record;
    }

    public WorkRecord stopWork(Long userId, Long recordId) {
        WorkRecord record = workRecordMapper.selectById(recordId);
        if (record == null || !record.getUserId().equals(userId)) {
            return null;
        }
        record.setEndTime(LocalDateTime.now());
        long minutes = java.time.Duration.between(record.getStartTime(), record.getEndTime()).toMinutes();
        record.setDurationMinutes((int) minutes);
        record.setIsImplicitOvertime(isImplicitOvertime(record.getStartTime()));
        workRecordMapper.updateById(record);
        return record;
    }

    public java.util.List<WorkRecord> getRecords(Long userId, LocalDateTime start, LocalDateTime end) {
        LambdaQueryWrapper<WorkRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(WorkRecord::getUserId, userId);
        if (start != null) wrapper.ge(WorkRecord::getStartTime, start);
        if (end != null) wrapper.le(WorkRecord::getStartTime, end);
        wrapper.orderByDesc(WorkRecord::getStartTime);
        return workRecordMapper.selectList(wrapper);
    }

    private Boolean isImplicitOvertime(LocalDateTime startTime) {
        int hour = startTime.getHour();
        return hour >= 20 || hour < 8;
    }
}
