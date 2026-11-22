/*
 * AI职场待机模式 (AI Standby Mode)
 * 公司：晋江市飞虹智科技企业管理有限公司
 * 中心：飞扬企源研发中心
 * 负责人：吴赐虹
 */
package com.workbreathe.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * AI 导师服务。
 * 未配置通义千问 API Key 时降级为演示回复，便于本地联调；
 * 配置后可在下方 TODO 处接入 dashscope-sdk-java 的 Generation 调用。
 */
@Service
public class AIService {

    @Value("${ali-ai.api-key:}")
    private String apiKey;

    public String chat(Long userId, String message) {
        if (apiKey == null || apiKey.isBlank() || "your_api_key".equals(apiKey)) {
            return "（演示模式）已收到你的消息：" + message
                    + "。配置通义千问 API Key 后，我将提供专业的心理陪伴与建议。";
        }
        // TODO: 接入通义千问
        // Generation gen = new Generation();
        // Message userMsg = Message.builder().role(Role.USER.getValue()).content(message).build();
        // GenerationParam param = GenerationParam.builder()
        //         .model("qwen-turbo").messages(Collections.singletonList(userMsg)).build();
        // return gen.call(param).getOutput().getText();
        return "（待接入）已收到你的消息：" + message;
    }
}
