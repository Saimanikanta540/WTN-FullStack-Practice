package com.wtn.monolith.marks;

import com.wtn.monolith.common.exception.ResourceNotFoundException;
import com.wtn.monolith.course.Course;
import com.wtn.monolith.course.CourseService;
import com.wtn.monolith.student.Student;
import com.wtn.monolith.student.StudentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.DoubleSummaryStatistics;
import java.util.List;

/**
 * Marks module service.
 * Module dependencies: depends on StudentService and CourseService.
 */
@Service
public class MarksService {

    private final MarksRepository marksRepository;
    private final StudentService studentService;
    private final CourseService courseService;

    public MarksService(MarksRepository marksRepository,
                        StudentService studentService,
                        CourseService courseService) {
        this.marksRepository = marksRepository;
        this.studentService = studentService;
        this.courseService = courseService;
    }

    @Transactional
    public Marks create(MarksRequest request) {
        Student student = studentService.findById(request.studentId());
        Course course = courseService.findById(request.courseId());
        String grade = calculateGrade(request.score());
        Marks marks = new Marks(null, student, course, request.examType().trim(), request.score(), grade);
        return marksRepository.save(marks);
    }

    @Transactional(readOnly = true)
    public List<Marks> findAll() {
        return marksRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Marks findById(Long id) {
        return marksRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Marks record not found with ID " + id));
    }

    @Transactional(readOnly = true)
    public List<Marks> findByStudentId(Long studentId) {
        studentService.findById(studentId);
        return marksRepository.findByStudent_StudentId(studentId);
    }

    @Transactional(readOnly = true)
    public List<Marks> findByCourseId(Long courseId) {
        courseService.findById(courseId);
        return marksRepository.findByCourse_CourseId(courseId);
    }

    @Transactional
    public Marks update(Long id, MarksRequest request) {
        Marks existing = findById(id);
        Student student = studentService.findById(request.studentId());
        Course course = courseService.findById(request.courseId());
        existing.setStudent(student);
        existing.setCourse(course);
        existing.setExamType(request.examType().trim());
        existing.setScore(request.score());
        existing.setGrade(calculateGrade(request.score()));
        return marksRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        marksRepository.delete(findById(id));
    }

    @Transactional(readOnly = true)
    public MarksSummary getStudentSummary(Long studentId) {
        Student student = studentService.findById(studentId);
        List<Marks> records = marksRepository.findByStudent_StudentId(studentId);
        if (records.isEmpty()) {
            return new MarksSummary(studentId, student.getStudentName(), 0, 0.0, 0.0, 0.0, 0.0, "N/A");
        }
        DoubleSummaryStatistics stats = records.stream()
                .mapToDouble(Marks::getScore)
                .summaryStatistics();
        double avg = Math.round(stats.getAverage() * 100.0) / 100.0;
        return new MarksSummary(
                studentId,
                student.getStudentName(),
                (int) stats.getCount(),
                stats.getSum(),
                avg,
                stats.getMax(),
                stats.getMin(),
                calculateGrade(avg)
        );
    }

    static String calculateGrade(double score) {
        if (score >= 90) return "A+";
        if (score >= 80) return "A";
        if (score >= 70) return "B";
        if (score >= 60) return "C";
        if (score >= 40) return "D";
        return "F";
    }
}
