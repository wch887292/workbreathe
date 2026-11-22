/*
 * AI职场待机模式 (AI Standby Mode)
 * 公司：晋江市飞虹智科技企业管理有限公司
 * 中心：飞扬企源研发中心
 * 负责人：吴赐虹
 */
package com.workbreathe.controller;

import com.workbreathe.common.Result;
import com.workbreathe.entity.MoodRecord;
import com.workbreathe.service.MoodService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mood")
public class MoodController extends BaseController {

    private final MoodService moodService;

    public MoodController(MoodService moodService) {
        this.moodService = moodService;
    }

    @PostMapping("/checkin")
    public Result<MoodRecord> checkIn(HttpServletRequest request, @RequestBody CheckInRequest body) {
        Long userId = getUserId(request);
        return Result.success(moodService.checkIn(
                userId, body.getMoodScore(), body.getStressLevel(),
                body.getEnergyLevel(), body.getNote(), body.getTags()));
    }

    @GetMapping("/records")
    public Result<List<MoodRecord>> records(HttpServletRequest request,
                                            @RequestParam(required = false) Integer days) {
        Long userId = getUserId(request);
        return Result.success(moodService.getRecords(userId, days));
    }

    static class CheckInRequest {
        private Integer moodScore;
        private Integer stressLevel;
        private Integer energyLevel;
        private String note;
        private String tags;

        public Integer getMoodScore() { return moodScore; }
        public void setMoodScore(Integer moodScore) { this.moodScore = moodScore; }
        public Integer getStressLevel() { return stressLevel; }
        public void setStressLevel(Integer stressLevel) { this.stressLevel = stressLevel; }
        public Integer getEnergyLevel() { return energyLevel; }
        public void setEnergyLevel(Integer energyLevel) { this.energyLevel = energyLevel; }
        public String getNote() { return note; }
        public void setNote(String note) { this.note = note; }
        public String getTags() { return tags; }
        public void setTags(String tags) { this.tags = tags; }
    }
}
