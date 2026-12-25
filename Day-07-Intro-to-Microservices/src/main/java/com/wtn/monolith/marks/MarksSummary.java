package com.wtn.monolith.marks;

public record MarksSummary(
        Long studentId,
        String studentName,
        int subjectsCount,
        double totalScore,
        double averageScore,
        double highestScore,
        double lowestScore,
        String overallGrade
) {
}
