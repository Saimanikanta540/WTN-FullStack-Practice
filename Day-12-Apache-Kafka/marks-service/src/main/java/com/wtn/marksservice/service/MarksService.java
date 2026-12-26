package com.wtn.marksservice.service;

import com.wtn.marksservice.client.CourseClient;
import com.wtn.marksservice.client.StudentClient;
import com.wtn.marksservice.dto.CourseResponse;
import com.wtn.marksservice.dto.MarksDetailsResponse;
import com.wtn.marksservice.dto.MarksRequest;
import com.wtn.marksservice.dto.StudentResponse;
import com.wtn.marksservice.entity.Marks;
import com.wtn.marksservice.exception.InvalidMarksException;
import com.wtn.marksservice.exception.MarksNotFoundException;
import com.wtn.marksservice.exception.RemoteResourceNotFoundException;
import com.wtn.marksservice.exception.RemoteServiceUnavailableException;
import com.wtn.marksservice.repository.MarksRepository;
import feign.FeignException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Marks service validates studentId and courseId remotely via OpenFeign + Eureka + LoadBalancer
 * while storing only scalar IDs locally in marksdb (no cross-database FKs).
 */
@Service
public class MarksService {

    private static final Logger log = LoggerFactory.getLogger(MarksService.class);

    private final MarksRepository marksRepository;
    private final StudentClient studentClient;
    private final CourseClient courseClient;

    public MarksService(MarksRepository marksRepository,
                        StudentClient studentClient,
                        CourseClient courseClient) {
        this.marksRepository = marksRepository;
        this.studentClient = studentClient;
        this.courseClient = courseClient;
    }

    public record DetailsWithInstance(MarksDetailsResponse details, String studentInstance) {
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

    @Transactional(readOnly = true)
    public DetailsWithInstance getMarksDetails(Long id) {
        Marks entity = getMarksById(id);
        ResponseEntity<StudentResponse> studentResp = fetchStudent(entity.getStudentId());
        CourseResponse course = fetchCourse(entity.getCourseId());
        String instance = studentResp.getHeaders().getFirst("X-Service-Instance");
        if (instance != null) {
            log.info("[FEIGN student-service] marksId={} served by {}", id, instance);
        }
        MarksDetailsResponse details = new MarksDetailsResponse(
                entity.getMarksId(),
                studentResp.getBody(),
                course,
                entity.getMarks()
        );
        return new DetailsWithInstance(details, instance);
    }

    @Transactional
    public Marks createMarks(MarksRequest request) {
        validateMarks(request.marks());
        fetchStudent(request.studentId());
        fetchCourse(request.courseId());
        Marks entity = new Marks(null, request.studentId(), request.courseId(), request.marks());
        return marksRepository.save(entity);
    }

    @Transactional
    public Marks updateMarks(Long id, MarksRequest request) {
        Marks existing = getMarksById(id);
        validateMarks(request.marks());
        fetchStudent(request.studentId());
        fetchCourse(request.courseId());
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

    private ResponseEntity<StudentResponse> fetchStudent(Long studentId) {
        try {
            ResponseEntity<StudentResponse> response = studentClient.getStudentById(studentId);
            if (response == null || response.getBody() == null) {
                throw new RemoteResourceNotFoundException("Student not found with ID " + studentId);
            }
            return response;
        } catch (FeignException.NotFound ex) {
            throw new RemoteResourceNotFoundException("Student not found with ID " + studentId);
        } catch (FeignException.ServiceUnavailable ex) {
            throw new RemoteServiceUnavailableException("Student Service is currently unavailable");
        } catch (FeignException ex) {
            if (ex.status() <= 0) {
                throw new RemoteServiceUnavailableException("Student Service is currently unavailable");
            }
            throw ex;
        }
    }

    private CourseResponse fetchCourse(Long courseId) {
        try {
            ResponseEntity<CourseResponse> response = courseClient.getCourseById(courseId);
            if (response == null || response.getBody() == null) {
                throw new RemoteResourceNotFoundException("Course not found with ID " + courseId);
            }
            return response.getBody();
        } catch (FeignException.NotFound ex) {
            throw new RemoteResourceNotFoundException("Course not found with ID " + courseId);
        } catch (FeignException.ServiceUnavailable ex) {
            throw new RemoteServiceUnavailableException("Course Service is currently unavailable");
        } catch (FeignException ex) {
            if (ex.status() <= 0) {
                throw new RemoteServiceUnavailableException("Course Service is currently unavailable");
            }
            throw ex;
        }
    }

    private void validateMarks(Double marks) {
        if (marks == null || !Double.isFinite(marks) || marks < 0.0 || marks > 100.0) {
            throw new InvalidMarksException();
        }
    }
}
