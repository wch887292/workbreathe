/*
 * AI职场待机模式 (AI Standby Mode)
 * 公司：晋江市飞虹智科技企业管理有限公司
 * 中心：飞扬企源研发中心
 * 负责人：吴赐虹
 */
package com.workbreathe.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.workbreathe.entity.MoodRecord;
import com.workbreathe.mapper.MoodRecordMapper;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class MoodService {

    private final MoodRecordMapper moodRecordMapper;

    public MoodService(MoodRecordMapper moodRecordMapper) {
        this.moodRecordMapper = moodRecordMapper;
    }

    public MoodRecord checkIn(Long userId, Integer moodScore, Integer stressLevel,
                              Integer energyLevel, String note, String tags) {
        MoodRecord record = new MoodRecord();
        record.setUserId(userId);
        record.setMoodScore(moodScore);
        record.setStressLevel(stressLevel);
        record.setEnergyLevel(energyLevel);
        record.setNote(note);
        record.setTags(tags);
        record.setCreatedAt(LocalDateTime.now());
        moodRecordMapper.insert(record);
        return record;
    }

    public List<MoodRecord> getRecords(Long userId, Integer days) {
        LambdaQueryWrapper<MoodRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MoodRecord::getUserId, userId);
        if (days != null && days > 0) {
            wrapper.ge(MoodRecord::getCreatedAt, LocalDateTime.now().minusDays(days));
        }
        wrapper.orderByDesc(MoodRecord::getCreatedAt);
        return moodRecordMapper.selectList(wrapper);
    }
}
