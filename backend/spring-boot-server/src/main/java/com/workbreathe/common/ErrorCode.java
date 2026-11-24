/*
 * AI职场待机模式 (AI Standby Mode)
 * 公司：晋江市虹启智信息咨询工作室
 * 中心：飞扬研发中心
 * 负责人：吴赐虹
 */
package com.workbreathe.common;

import lombok.Getter;

@Getter
public enum ErrorCode {

    SUCCESS(0, "success"),
    UNAUTHORIZED(401, "未登录或登录已过期"),
    BAD_REQUEST(400, "请求参数错误"),
    FORBIDDEN(403, "无访问权限"),
    NOT_FOUND(404, "资源不存在"),
    INTERNAL_ERROR(500, "服务器内部错误");

    private final int code;
    private final String message;

    ErrorCode(int code, String message) {
        this.code = code;
        this.message = message;
    }
}
