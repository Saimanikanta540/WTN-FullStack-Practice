package com.wtn.marksservice.client;

import com.wtn.marksservice.dto.StudentResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "student-service")
public interface StudentClient {

    @GetMapping("/students/{id}")
    ResponseEntity<StudentResponse> getStudentById(@PathVariable("id") Long id);
}
