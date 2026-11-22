/*
 * AI职场待机模式 (AI Standby Mode)
 * 公司：晋江市飞虹智科技企业管理有限公司
 * 中心：飞扬企源研发中心
 * 负责人：吴赐虹
 */
package com.workbreathe.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.workbreathe.common.BusinessException;
import com.workbreathe.common.ErrorCode;
import com.workbreathe.entity.User;
import com.workbreathe.mapper.UserMapper;
import com.workbreathe.security.JwtUtil;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Collections;
import java.time.LocalDateTime;

@Service
public class UserService {

    private final UserMapper userMapper;
    private final JwtUtil jwtUtil;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${wechat.appid:}")
    private String wechatAppid;

    @Value("${wechat.secret:}")
    private String wechatSecret;

    public UserService(UserMapper userMapper, JwtUtil jwtUtil) {
        this.userMapper = userMapper;
        this.jwtUtil = jwtUtil;
    }

    /**
     * 微信小程序登录：用 code 换取 openid。
     * 已配置微信 AppID/Secret 时调用官方 jscode2session；
     * 未配置（开发/联调）时回退到本地演示模式。
     */
    public String wechatLogin(String code) {
        boolean configured = wechatAppid != null && wechatSecret != null
                && !wechatAppid.isBlank() && !wechatSecret.isBlank()
                && !"your_appid".equals(wechatAppid) && !"your_secret".equals(wechatSecret);
        if (!configured) {
            return upsertUser("mock_openid_" + code, null, code);
        }
        String url = "https://api.weixin.qq.com/sns/jscode2session?appid=" + wechatAppid
                + "&secret=" + wechatSecret + "&js_code=" + code + "&grant_type=authorization_code";
        try {
            RestTemplate rest = new RestTemplate();
            String resp = rest.getForObject(url, String.class);
            JsonNode node = objectMapper.readTree(resp);
            if (node.has("errcode") && node.get("errcode").asInt() != 0) {
                throw new BusinessException(ErrorCode.INTERNAL_ERROR, "微信登录失败：" + node.get("errmsg").asText());
            }
            String openid = node.get("openid").asText();
            String unionId = node.has("unionid") ? node.get("unionid").asText() : null;
            return upsertUser(openid, unionId, code);
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            throw new BusinessException(ErrorCode.INTERNAL_ERROR, "微信登录异常：" + e.getMessage());
        }
    }

    /**
     * 手机号登录：用微信小程序获取手机号的 code 换取手机号。
     * 已配置微信 AppID/Secret 时调用官方接口获取手机号；
     * 未配置（开发/联调）时使用 phoneCode 作为 mock 手机号。
     */
    public String phoneLogin(String phoneCode) {
        boolean configured = wechatAppid != null && wechatSecret != null
                && !wechatAppid.isBlank() && !wechatSecret.isBlank()
                && !"your_appid".equals(wechatAppid) && !"your_secret".equals(wechatSecret);
        String phone;
        if (!configured) {
            // 演示模式：直接用 phoneCode 作为 mock 手机号
            phone = "mock_" + phoneCode;
        } else {
            try {
                RestTemplate rest = new RestTemplate();
                // 1. 获取 access_token
                String tokenUrl = "https://api.weixin.qq.com/cgi-bin/token?appid=" + wechatAppid
                        + "&secret=" + wechatSecret + "&grant_type=client_credential";
                String tokenResp = rest.getForObject(tokenUrl, String.class);
                JsonNode tokenNode = objectMapper.readTree(tokenResp);
                if (tokenNode.has("errcode") && tokenNode.get("errcode").asInt() != 0) {
                    throw new BusinessException(ErrorCode.INTERNAL_ERROR,
                            "获取微信 access_token 失败：" + tokenNode.get("errmsg").asText());
                }
                String accessToken = tokenNode.get("access_token").asText();

                // 2. 用 code 换取手机号
                String phoneUrl = "https://api.weixin.qq.com/wxa/business/getuserphonenumber?access_token=" + accessToken;
                String phoneResp = rest.postForObject(phoneUrl,
                        Collections.singletonMap("code", phoneCode), String.class);
                JsonNode phoneNode = objectMapper.readTree(phoneResp);
                int errcode = phoneNode.has("errcode") ? phoneNode.get("errcode").asInt() : -1;
                if (errcode != 0) {
                    throw new BusinessException(ErrorCode.INTERNAL_ERROR,
                            "获取微信手机号失败：" + phoneNode.path("errmsg").asText("未知错误"));
                }
                phone = phoneNode.get("phone_info").get("phoneNumber").asText();
            } catch (BusinessException e) {
                throw e;
            } catch (Exception e) {
                throw new BusinessException(ErrorCode.INTERNAL_ERROR, "手机号登录异常：" + e.getMessage());
            }
        }
        // 通过手机号查询或创建用户
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getPhone, phone);
        User user = userMapper.selectOne(wrapper);
        if (user == null) {
            user = new User();
            user.setPhone(phone);
            String suffix = phone.length() >= 4 ? phone.substring(phone.length() - 4) : phone;
            user.setNickname("手机用户" + suffix);
            user.setCreateTime(LocalDateTime.now());
            user.setLastLoginTime(LocalDateTime.now());
            userMapper.insert(user);
        } else {
            user.setLastLoginTime(LocalDateTime.now());
            userMapper.updateById(user);
        }
        return jwtUtil.generateToken(user.getId());
    }

    private String upsertUser(String openid, String unionId, String code) {
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getOpenid, openid);
        User user = userMapper.selectOne(wrapper);
        if (user == null) {
            user = new User();
            user.setOpenid(openid);
            if (unionId != null) user.setUnionId(unionId);
            user.setNickname("职场人" + code.substring(0, Math.min(4, code.length())));
            user.setCreateTime(LocalDateTime.now());
            user.setLastLoginTime(LocalDateTime.now());
            userMapper.insert(user);
        } else {
            user.setLastLoginTime(LocalDateTime.now());
            userMapper.updateById(user);
        }
        return jwtUtil.generateToken(user.getId());
    }

    public User getUserProfile(Long userId) {
        return userMapper.selectById(userId);
    }

    public void updateProfile(Long userId, String nickname, String avatar) {
        User user = userMapper.selectById(userId);
        if (nickname != null) user.setNickname(nickname);
        if (avatar != null) user.setAvatar(avatar);
        user.setUpdateTime(LocalDateTime.now());
        userMapper.updateById(user);
    }
}
