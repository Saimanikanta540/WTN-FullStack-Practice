package com.wtn.student_managment.service;

import com.wtn.student_managment.exception.*;
import com.wtn.student_managment.dto.StudentRequest;
import com.wtn.student_managment.model.Address;
import com.wtn.student_managment.model.Course;
import com.wtn.student_managment.model.Department;
import com.wtn.student_managment.model.Student;
import com.wtn.student_managment.repository.CourseRepository;
import com.wtn.student_managment.repository.DepartmentRepository;
import com.wtn.student_managment.repository.StudentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final DepartmentRepository departmentRepository;
    private final CourseRepository courseRepository;

    public StudentService(StudentRepository studentRepository,
                          DepartmentRepository departmentRepository,
                          CourseRepository courseRepository) {
        this.studentRepository = studentRepository;
        this.departmentRepository = departmentRepository;
        this.courseRepository = courseRepository;
    }

    @Transactional(readOnly = true)
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Student getStudentById(Long id) {
        return studentRepository.findById(id).orElseThrow(() -> new StudentNotFoundException(id));
    }

    @Transactional
    public Student createStudent(StudentRequest request) {
        validateMarks(request.getMarks());
        if (studentRepository.existsByEmailIgnoreCase(request.getEmail())) {
            throw new DuplicateStudentException();
        }
        Student student = new Student();
        student.setStudentId(null);
        student.setStudentName(request.getStudentName());
        student.setEmail(request.getEmail());
        student.setMarks(request.getMarks());

        if (request.getAddress() != null) {
            student.setAddress(copyNewAddress(request.getAddress()));
        }

        if (request.getDepartment() != null) {
            student.setDepartment(resolveDepartment(request.getDepartment()));
        }

        if (request.getCourses() != null) {
            student.setCourses(resolveCourses(request.getCourses()));
        }

        return studentRepository.save(student);
    }

    @Transactional
    public Student updateStudent(Long id, StudentRequest request) {
        Student existingStudent = getStudentById(id);
        validateMarks(request.getMarks());
        if (studentRepository.existsByEmailIgnoreCaseAndStudentIdNot(request.getEmail(), id)) {
            throw new DuplicateStudentException();
        }
        existingStudent.setStudentName(request.getStudentName());
        existingStudent.setEmail(request.getEmail());
        existingStudent.setMarks(request.getMarks());

        if (request.getAddress() != null) {
            Address incomingAddress = request.getAddress();
            if (existingStudent.getAddress() == null) {
                existingStudent.setAddress(copyNewAddress(incomingAddress));
            } else {
                Address existingAddress = existingStudent.getAddress();
                existingAddress.setStreet(incomingAddress.getStreet());
                existingAddress.setCity(incomingAddress.getCity());
                existingAddress.setState(incomingAddress.getState());
                existingAddress.setPincode(incomingAddress.getPincode());
            }
        }

        if (request.getDepartment() != null) {
            existingStudent.setDepartment(resolveDepartment(request.getDepartment()));
        }

        if (request.getCourses() != null) {
            existingStudent.setCourses(resolveCourses(request.getCourses()));
        }

        return studentRepository.save(existingStudent);
    }

    private void validateMarks(Double marks) {
        if (marks == null || !Double.isFinite(marks) || marks < 0 || marks > 100) {
            throw new InvalidMarksException();
        }
    }

    @Transactional
    public Student updateMarks(Long id, Double marks) {
        Student student = getStudentById(id);
        validateMarks(marks);
        student.setMarks(marks);
        return student;
    }

    @Transactional
    public void deleteStudent(Long id) {
        Student student = getStudentById(id);
        // Detach shared relationships before deleting the student; exclusively owned address cascades.
        student.getCourses().clear();
        student.setDepartment(null);
        studentRepository.delete(student);
    }

    @Transactional(readOnly = true)
    public List<Student> getStudentsByDepartment(String department) {
        return studentRepository.findByDepartment_DepartmentName(department);
    }

    @Transactional(readOnly = true)
    public List<Student> getStudentsByName(String studentName) {
        return studentRepository.findByStudentName(studentName);
    }

    @Transactional(readOnly = true)
    public List<Student> getStudentsByMarksGreaterThan(Double marks) {
        return studentRepository.findByMarksGreaterThan(marks);
    }

    @Transactional(readOnly = true)
    public Page<Student> getStudentsPaginated(Pageable pageable) {
        return studentRepository.findAll(pageable);
    }

    @Transactional(readOnly = true)
    public List<Student> getStudentsSorted(Sort sort) {
        return studentRepository.findAll(sort);
    }

    @Transactional(readOnly = true)
    public List<Student> getStudentsWithMinMarks(Double minMarks) {
        return studentRepository.findStudentsWithMinMarks(minMarks);
    }

    @Transactional(readOnly = true)
    public List<Student> getStudentsByDepartmentAndMinMarks(String departmentName, Double minMarks) {
        return studentRepository.findStudentsByDepartmentAndMinMarks(departmentName, minMarks);
    }

    @Transactional(readOnly = true)
    public List<Student> getStudentsByCourseName(String courseName) {
        return studentRepository.findStudentsByCourseName(courseName);
    }

    @Transactional(readOnly = true)
    public Optional<Address> getStudentAddress(Long studentId) {
        return Optional.ofNullable(getStudentById(studentId).getAddress());
    }

    @Transactional(readOnly = true)
    public Set<Course> getStudentCourses(Long studentId) {
        return new LinkedHashSet<>(getStudentById(studentId).getCourses());
    }

    @Transactional
    public Student enrollStudentInCourse(Long studentId, Long courseId) {
        Student student = getStudentById(studentId);
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Course not found with id: " + courseId));

        boolean alreadyEnrolled = student.getCourses().stream()
                .anyMatch(existing -> courseId.equals(existing.getCourseId()));
        if (!alreadyEnrolled) {
            student.getCourses().add(course);
            return studentRepository.save(student);
        }
        return student;
    }

    @Transactional
    public Student removeStudentFromCourse(Long studentId, Long courseId) {
        Student student = getStudentById(studentId);
        if (!courseRepository.existsById(courseId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Course not found with id: " + courseId);
        }

        student.getCourses().removeIf(course -> courseId.equals(course.getCourseId()));
        return studentRepository.save(student);
    }

    private Address copyNewAddress(Address source) {
        Address address = new Address();
        address.setAddressId(null);
        address.setStreet(source.getStreet());
        address.setCity(source.getCity());
        address.setState(source.getState());
        address.setPincode(source.getPincode());
        return address;
    }

    private Department resolveDepartment(Department departmentRef) {
        if (departmentRef.getDepartmentId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "department.departmentId is required to link an existing department");
        }
        Long departmentId = departmentRef.getDepartmentId();
        return departmentRepository.findById(departmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Department not found with id: " + departmentId));
    }

    private Set<Course> resolveCourses(Set<Course> courseRefs) {
        Set<Course> resolvedCourses = new LinkedHashSet<>();
        Set<Long> seenIds = new HashSet<>();

        for (Course courseRef : courseRefs) {
            if (courseRef == null || courseRef.getCourseId() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Each course must include an existing courseId");
            }
            Long courseId = courseRef.getCourseId();
            if (seenIds.add(courseId)) {
                Course course = courseRepository.findById(courseId)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                                "Course not found with id: " + courseId));
                resolvedCourses.add(course);
            }
        }
        return resolvedCourses;
    }
}
