package com.workbreathe.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.workbreathe.entity.WorkRecord;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface WorkRecordMapper extends BaseMapper<WorkRecord> {
}
