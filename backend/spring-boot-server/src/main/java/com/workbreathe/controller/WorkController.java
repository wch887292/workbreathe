/*
 * AI职场待机模式 (AI Standby Mode)
 * 公司：晋江市飞虹智科技企业管理有限公司
 * 中心：飞扬企源研发中心
 * 负责人：吴赐虹
 */
package com.workbreathe.controller;

import com.workbreathe.common.Result;
import com.workbreathe.entity.WorkRecord;
import com.workbreathe.service.WorkService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/work")
public class WorkController extends BaseController {

    private final WorkService workService;

    public WorkController(WorkService workService) {
        this.workService = workService;
    }

    @PostMapping("/start")
    public Result<WorkRecord> start(HttpServletRequest request) {
        Long userId = getUserId(request);
        return Result.success(workService.startWork(userId));
    }

    @PostMapping("/stop")
    public Result<WorkRecord> stop(HttpServletRequest request, @RequestBody StopRequest body) {
        Long userId = getUserId(request);
        return Result.success(workService.stopWork(userId, body.getRecordId()));
    }

    @GetMapping("/records")
    public Result<List<WorkRecord>> records(HttpServletRequest request,
                                             @RequestParam(required = false) String start,
                                             @RequestParam(required = false) String end) {
        Long userId = getUserId(request);
        LocalDateTime s = start != null ? LocalDateTime.parse(start) : null;
        LocalDateTime e = end != null ? LocalDateTime.parse(end) : null;
        return Result.success(workService.getRecords(userId, s, e));
    }

    static class StopRequest {
        private Long recordId;
        public Long getRecordId() { return recordId; }
        public void setRecordId(Long recordId) { this.recordId = recordId; }
    }
}
