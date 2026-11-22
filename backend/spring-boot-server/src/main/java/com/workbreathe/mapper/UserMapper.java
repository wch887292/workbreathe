package com.workbreathe.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.workbreathe.entity.User;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface UserMapper extends BaseMapper<User> {
}
