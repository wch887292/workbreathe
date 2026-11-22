/*
 * AI职场待机模式 (AI Standby Mode)
 * 公司：晋江市飞虹智科技企业管理有限公司
 * 中心：飞扬企源研发中心
 * 负责人：吴赐虹
 */
package com.workbreathe.controller;

import com.workbreathe.common.Result;
import com.workbreathe.entity.User;
import com.workbreathe.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class UserController extends BaseController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/auth/wechat")
    public Result<String> wechatLogin(@RequestBody LoginRequest request) {
        String token = userService.wechatLogin(request.getCode());
        return Result.success(token);
    }

    @PostMapping("/auth/phone")
    public Result<String> phoneLogin(@RequestBody PhoneLoginRequest request) {
        String token = userService.phoneLogin(request.getCode());
        return Result.success(token);
    }

    @GetMapping("/user/profile")
    public Result<User> getProfile(HttpServletRequest request) {
        Long userId = getUserId(request);
        return Result.success(userService.getUserProfile(userId));
    }

    @PutMapping("/user/profile")
    public Result<Void> updateProfile(HttpServletRequest request, @RequestBody UpdateProfileRequest body) {
        Long userId = getUserId(request);
        userService.updateProfile(userId, body.getNickname(), body.getAvatar());
        return Result.success();
    }

    static class LoginRequest {
        private String code;
        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }
    }

    static class PhoneLoginRequest {
        private String code;
        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }
    }

    static class UpdateProfileRequest {
        private String nickname;
        private String avatar;
        public String getNickname() { return nickname; }
        public void setNickname(String nickname) { this.nickname = nickname; }
        public String getAvatar() { return avatar; }
        public void setAvatar(String avatar) { this.avatar = avatar; }
    }
}
