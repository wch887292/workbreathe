/*
 * AI职场待机模式 (AI Standby Mode)
 * 公司：晋江市虹启智信息咨询工作室
 * 中心：飞扬研发中心
 * 负责人：吴赐虹
 */
package com.workbreathe.common;

import lombok.Getter;

@Getter
public class BusinessException extends RuntimeException {

    private final int code;

    public BusinessException(int code, String message) {
        super(message);
        this.code = code;
    }

    public BusinessException(ErrorCode errorCode) {
        this(errorCode.getCode(), errorCode.getMessage());
    }

    public BusinessException(ErrorCode errorCode, String message) {
        this(errorCode.getCode(), message);
    }
}
