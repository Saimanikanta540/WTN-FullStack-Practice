package com.wtn.marksservice.service;

import com.wtn.marksservice.dto.MarksRequest;
import com.wtn.marksservice.entity.Marks;
import com.wtn.marksservice.exception.InvalidMarksException;
import com.wtn.marksservice.exception.MarksNotFoundException;
import com.wtn.marksservice.repository.MarksRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Marks service stores scalar studentId and courseId values locally in marksdb.
 * Service-to-service verification against student-service and course-service
 * is intentionally deferred to Day 09.
 */
@Service
public class MarksService {

    private final MarksRepository marksRepository;

    public MarksService(MarksRepository marksRepository) {
        this.marksRepository = marksRepository;
    }

    @Transactional(readOnly = true)
    public List<Marks> getAllMarks() {
        return marksRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Marks getMarksById(Long id) {
        return marksRepository.findById(id)
                .orElseThrow(() -> new MarksNotFoundException(id));
    }

    @Transactional(readOnly = true)
    public List<Marks> getMarksByStudentId(Long studentId) {
        return marksRepository.findByStudentId(studentId);
    }

    @Transactional(readOnly = true)
    public List<Marks> getMarksByCourseId(Long courseId) {
        return marksRepository.findByCourseId(courseId);
    }

    @Transactional
    public Marks createMarks(MarksRequest request) {
        validateMarks(request.marks());
        Marks entity = new Marks(null, request.studentId(), request.courseId(), request.marks());
        return marksRepository.save(entity);
    }

    @Transactional
    public Marks updateMarks(Long id, MarksRequest request) {
        Marks existing = getMarksById(id);
        validateMarks(request.marks());
        existing.setStudentId(request.studentId());
        existing.setCourseId(request.courseId());
        existing.setMarks(request.marks());
        return marksRepository.save(existing);
    }

    @Transactional
    public void deleteMarks(Long id) {
        Marks existing = getMarksById(id);
        marksRepository.delete(existing);
        marksRepository.flush();
    }

    private void validateMarks(Double marks) {
        if (marks == null || !Double.isFinite(marks) || marks < 0.0 || marks > 100.0) {
            throw new InvalidMarksException();
        }
    }
}
