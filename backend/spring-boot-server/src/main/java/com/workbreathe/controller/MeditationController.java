/*
 * AI职场待机模式 (AI Standby Mode)
 * 公司：晋江市飞虹智科技企业管理有限公司
 * 中心：飞扬企源研发中心
 * 负责人：吴赐虹
 */
package com.workbreathe.controller;

import com.workbreathe.common.Result;
import com.workbreathe.entity.MeditationCourse;
import com.workbreathe.entity.MeditationRecord;
import com.workbreathe.service.MeditationService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/meditation")
public class MeditationController extends BaseController {

    private final MeditationService meditationService;

    public MeditationController(MeditationService meditationService) {
        this.meditationService = meditationService;
    }

    @GetMapping("/courses")
    public Result<List<MeditationCourse>> courses(@RequestParam(required = false) String category) {
        return Result.success(meditationService.getCourses(category));
    }

    @GetMapping("/course/{id}")
    public Result<MeditationCourse> detail(@PathVariable Long id) {
        return Result.success(meditationService.getCourseDetail(id));
    }

    @PostMapping("/start")
    public Result<MeditationRecord> start(HttpServletRequest request, @RequestBody StartRequest body) {
        Long userId = getUserId(request);
        return Result.success(meditationService.startMeditation(userId, body.getCourseId()));
    }

    @PostMapping("/finish")
    public Result<MeditationRecord> finish(HttpServletRequest request, @RequestBody FinishRequest body) {
        Long userId = getUserId(request);
        return Result.success(meditationService.finishMeditation(userId, body.getRecordId(), body.getDuration()));
    }

    static class StartRequest {
        private Long courseId;
        public Long getCourseId() { return courseId; }
        public void setCourseId(Long courseId) { this.courseId = courseId; }
    }

    static class FinishRequest {
        private Long recordId;
        private Integer duration;
        public Long getRecordId() { return recordId; }
        public void setRecordId(Long recordId) { this.recordId = recordId; }
        public Integer getDuration() { return duration; }
        public void setDuration(Integer duration) { this.duration = duration; }
    }
}
