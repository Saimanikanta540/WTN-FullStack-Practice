package com.wtn.marksservice.dto;

public record MarksDetailsResponse(
        Long marksId,
        StudentResponse student,
        CourseResponse course,
        Double marks
) {
}
