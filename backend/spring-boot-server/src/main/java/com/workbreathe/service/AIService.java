/*
 * AI职场待机模式 (AI Standby Mode)
 * 公司：晋江市飞虹智科技企业管理有限公司
 * 中心：飞扬企源研发中心
 * 负责人：吴赐虹
 */
package com.workbreathe.service;

import com.workbreathe.common.AiChatResponse;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * AI 导师服务。
 * 通过硅基流动（SiliconFlow，兼容 OpenAI 协议）大模型提供职场情绪陪伴。
 * 未配置 SILICONFLOW_API_KEY 时降级为演示回复，便于本地联调。
 */
@Service
public class AIService {

    private static final Logger log = LoggerFactory.getLogger(AIService.class);

    private static final int MAX_MESSAGE_LENGTH = 2000;

    private static final String DEMO_REPLY =
            "我收到你的消息了，先别急着扛，给自己喘口气。"
            + "配置 SILICONFLOW_API_KEY 后，我将提供更具体的职场陪伴与建议。";

    private static final String FALLBACK_REPLY =
            "我这边暂时有点忙，请稍后再试。如果情绪很强烈，可以拨打 400-161-9995 获得帮助。";

    private static final String SYSTEM_PROMPT =
            "你是\"职场待机模式\"的 AI 导师，面向 25-40 岁职场人，提供情绪陪伴与可行动的小步骤。"
            + "语气温和、简洁、不说教。明确告知你提供的是情绪陪伴而非医疗诊断。"
            + "若用户表达自伤、自杀等高危倾向，请立即引导其拨打 400-161-9995 或 010-82951332 寻求专业帮助。";

    @Value("${ai.siliconflow.api-key:}")
    private String apiKey;

    @Value("${ai.siliconflow.base-url:https://api.siliconflow.cn/v1}")
    private String baseUrl;

    @Value("${ai.siliconflow.model:Qwen/Qwen2.5-7B-Instruct}")
    private String model;

    private RestTemplate restTemplate;

    @PostConstruct
    public void init() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000);
        factory.setReadTimeout(20000);
        this.restTemplate = new RestTemplate(factory);
    }

    /**
     * 与 AI 导师进行一次对话。
     *
     * @param userId  用户 ID（当前用于上下文留档，不参与模型调用）
     * @param message 用户输入文本
     * @return 统一响应体，reply 字段为 AI 回复文本
     */
    public AiChatResponse chat(Long userId, String message) {
        if (apiKey == null || apiKey.isBlank() || "your_api_key".equals(apiKey)) {
            return new AiChatResponse(DEMO_REPLY);
        }

        String userContent = message == null ? "" : message;
        if (userContent.length() > MAX_MESSAGE_LENGTH) {
            userContent = userContent.substring(0, MAX_MESSAGE_LENGTH);
        }

        try {
            String url = baseUrl + "/chat/completions";

            List<Map<String, String>> messages = new ArrayList<>();
            Map<String, String> systemMsg = new HashMap<>();
            systemMsg.put("role", "system");
            systemMsg.put("content", SYSTEM_PROMPT);
            Map<String, String> userMsg = new HashMap<>();
            userMsg.put("role", "user");
            userMsg.put("content", userContent);
            messages.add(systemMsg);
            messages.add(userMsg);

            Map<String, Object> body = new HashMap<>();
            body.put("model", model);
            body.put("messages", messages);
            body.put("stream", false);
            body.put("max_tokens", 512);
            body.put("temperature", 0.7);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

            ResponseEntity<Map> resp =
                    restTemplate.exchange(url, HttpMethod.POST, entity, Map.class);

            String reply = extractReply(resp.getBody());
            if (reply == null || reply.isBlank()) {
                log.warn("[AIService] 硅基流动返回空回复, userId={}", userId);
                return new AiChatResponse(FALLBACK_REPLY);
            }
            return new AiChatResponse(reply);
        } catch (Exception e) {
            log.warn("[AIService] 调用硅基流动失败, userId={}, 原因={}", userId, e.getMessage());
            return new AiChatResponse(FALLBACK_REPLY);
        }
    }

    @SuppressWarnings("unchecked")
    private String extractReply(Map<String, Object> responseBody) {
        if (responseBody == null) {
            return null;
        }
        Object choicesObj = responseBody.get("choices");
        if (!(choicesObj instanceof List) || ((List<?>) choicesObj).isEmpty()) {
            return null;
        }
        Map<String, Object> firstChoice = (Map<String, Object>) ((List<?>) choicesObj).get(0);
        if (firstChoice == null) {
            return null;
        }
        Object messageObj = firstChoice.get("message");
        if (!(messageObj instanceof Map)) {
            return null;
        }
        Object contentObj = ((Map<String, Object>) messageObj).get("content");
        return contentObj instanceof String ? (String) contentObj : null;
    }
}
