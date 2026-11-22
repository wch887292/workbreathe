package com.workbreathe;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.mybatis.spring.annotation.MapperScan;

@SpringBootApplication
@MapperScan("com.workbreathe.mapper")
public class WorkBreatheApplication {
    public static void main(String[] args) {
        SpringApplication.run(WorkBreatheApplication.class, args);
    }
}
