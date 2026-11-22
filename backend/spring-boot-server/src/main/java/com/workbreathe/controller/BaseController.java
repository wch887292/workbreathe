/*
 * AI职场待机模式 (AI Standby Mode)
 * 公司：晋江市飞虹智科技企业管理有限公司
 * 中心：飞扬企源研发中心
 * 负责人：吴赐虹
 */
package com.workbreathe.controller;

import com.workbreathe.common.BusinessException;
import com.workbreathe.common.ErrorCode;
import jakarta.servlet.http.HttpServletRequest;

/**
 * 控制器基类：从 AuthInterceptor 写入的 request attribute 中解析当前用户 ID，
 * 避免每个 Controller 重复解析 Authorization 头。
 */
public abstract class BaseController {

    protected Long getUserId(HttpServletRequest request) {
        Object userId = request.getAttribute("userId");
        if (userId == null) {
            throw new BusinessException(ErrorCode.UNAUTHORIZED);
        }
        return (Long) userId;
    }
}
