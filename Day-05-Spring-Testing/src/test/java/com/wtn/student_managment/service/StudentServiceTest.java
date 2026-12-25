package com.wtn.student_managment.service;

import com.wtn.student_managment.dto.StudentRequest;
import com.wtn.student_managment.exception.DuplicateStudentException;
import com.wtn.student_managment.exception.InvalidMarksException;
import com.wtn.student_managment.exception.StudentNotFoundException;
import com.wtn.student_managment.model.Address;
import com.wtn.student_managment.model.Course;
import com.wtn.student_managment.model.Department;
import com.wtn.student_managment.model.Student;
import com.wtn.student_managment.repository.CourseRepository;
import com.wtn.student_managment.repository.DepartmentRepository;
import com.wtn.student_managment.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private DepartmentRepository departmentRepository;

    @Mock
    private CourseRepository courseRepository;

    @InjectMocks
    private StudentService studentService;

    private Student sampleStudent;
    private StudentRequest sampleRequest;
    private Department sampleDepartment;
    private Course sampleCourse;

    @BeforeEach
    void setUp() {
        sampleDepartment = new Department();
        sampleDepartment.setDepartmentId(10L);
        sampleDepartment.setDepartmentName("CSE");

        sampleCourse = new Course();
        sampleCourse.setCourseId(20L);
        sampleCourse.setCourseName("Spring Boot");

        Address address = new Address();
        address.setAddressId(30L);
        address.setStreet("MG Road");
        address.setCity("Bengaluru");
        address.setState("KA");
        address.setPincode("560001");

        Set<Course> courses = new LinkedHashSet<>();
        courses.add(sampleCourse);

        sampleStudent = new Student(1L, "Asha", "asha@example.test", 88.0,
                address, sampleDepartment, courses);

        sampleRequest = new StudentRequest();
        sampleRequest.setStudentName("Asha");
        sampleRequest.setEmail("asha@example.test");
        sampleRequest.setMarks(88.0);
    }

    // ── Exercise 2.1: Student Creation ───────────────────────────────────────

    @Test
    @DisplayName("Create student saves and returns persisted student")
    void createStudent_savesAndReturnsStudent() {
        when(studentRepository.existsByEmailIgnoreCase("asha@example.test")).thenReturn(false);
        when(studentRepository.save(any(Student.class))).thenReturn(sampleStudent);

        Student result = studentService.createStudent(sampleRequest);

        assertNotNull(result);
        assertEquals(1L, result.getStudentId());
        assertEquals("Asha", result.getStudentName());
        assertEquals("asha@example.test", result.getEmail());
        assertEquals(88.0, result.getMarks());

        verify(studentRepository).existsByEmailIgnoreCase("asha@example.test");
        verify(studentRepository).save(any(Student.class));
    }

    @Test
    @DisplayName("Create student resolves address, department, and courses")
    void createStudent_resolvesRelationships() {
        Address inputAddress = new Address();
        inputAddress.setAddressId(999L);
        inputAddress.setStreet("MG Road");
        inputAddress.setCity("Bengaluru");
        inputAddress.setState("KA");
        inputAddress.setPincode("560001");

        Department deptRef = new Department();
        deptRef.setDepartmentId(10L);

        Course courseRef = new Course();
        courseRef.setCourseId(20L);

        sampleRequest.setAddress(inputAddress);
        sampleRequest.setDepartment(deptRef);
        sampleRequest.setCourses(Set.of(courseRef));

        when(studentRepository.existsByEmailIgnoreCase("asha@example.test")).thenReturn(false);
        when(departmentRepository.findById(10L)).thenReturn(Optional.of(sampleDepartment));
        when(courseRepository.findById(20L)).thenReturn(Optional.of(sampleCourse));
        when(studentRepository.save(any(Student.class))).thenAnswer(inv -> inv.getArgument(0));

        Student saved = studentService.createStudent(sampleRequest);

        assertNull(saved.getStudentId());
        assertNotNull(saved.getAddress());
        assertNull(saved.getAddress().getAddressId());
        assertEquals("Bengaluru", saved.getAddress().getCity());
        assertEquals(sampleDepartment, saved.getDepartment());
        assertTrue(saved.getCourses().contains(sampleCourse));

        verify(departmentRepository).findById(10L);
        verify(courseRepository).findById(20L);
        verify(studentRepository).save(any(Student.class));
    }

    @Test
    @DisplayName("Create student throws DuplicateStudentException when email already exists")
    void createStudent_throwsDuplicateStudentException_whenEmailExists() {
        when(studentRepository.existsByEmailIgnoreCase("asha@example.test")).thenReturn(true);

        assertThrows(DuplicateStudentException.class, () -> studentService.createStudent(sampleRequest));

        verify(studentRepository).existsByEmailIgnoreCase("asha@example.test");
        verify(studentRepository, never()).save(any(Student.class));
    }

    @Test
    @DisplayName("Create student throws InvalidMarksException for out-of-range marks")
    void createStudent_throwsInvalidMarksException_whenMarksInvalid() {
        for (Double invalid : new Double[]{null, -0.1, 100.1, 150.0, Double.NaN, Double.POSITIVE_INFINITY}) {
            sampleRequest.setMarks(invalid);
            assertThrows(InvalidMarksException.class, () -> studentService.createStudent(sampleRequest));
        }

        verifyNoInteractions(studentRepository);
    }

    // ── Exercise 2.2: Student Retrieval ──────────────────────────────────────

    @Test
    @DisplayName("Get student by ID returns student when found")
    void getStudentById_returnsStudent_whenFound() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(sampleStudent));

        Student result = studentService.getStudentById(1L);

        assertEquals(1L, result.getStudentId());
        assertEquals("Asha", result.getStudentName());
        assertEquals("asha@example.test", result.getEmail());

        verify(studentRepository).findById(1L);
    }

    @Test
    @DisplayName("Get all students returns full list")
    void getAllStudents_returnsList() {
        Student second = new Student(2L, "Ravi", "ravi@example.test", 76.0, null, null, null);
        when(studentRepository.findAll()).thenReturn(List.of(sampleStudent, second));

        List<Student> results = studentService.getAllStudents();

        assertEquals(2, results.size());
        assertEquals("Asha", results.get(0).getStudentName());
        assertEquals("Ravi", results.get(1).getStudentName());

        verify(studentRepository).findAll();
    }

    @Test
    @DisplayName("Query helpers delegate to repository methods")
    void queryMethods_delegateToRepository() {
        Pageable pageable = PageRequest.of(0, 5);
        Sort sort = Sort.by("studentName").ascending();
        Page<Student> page = new PageImpl<>(List.of(sampleStudent), pageable, 1);

        when(studentRepository.findByDepartment_DepartmentName("CSE")).thenReturn(List.of(sampleStudent));
        when(studentRepository.findByStudentName("Asha")).thenReturn(List.of(sampleStudent));
        when(studentRepository.findByMarksGreaterThan(80.0)).thenReturn(List.of(sampleStudent));
        when(studentRepository.findAll(pageable)).thenReturn(page);
        when(studentRepository.findAll(sort)).thenReturn(List.of(sampleStudent));

        assertEquals(1, studentService.getStudentsByDepartment("CSE").size());
        assertEquals(1, studentService.getStudentsByName("Asha").size());
        assertEquals(1, studentService.getStudentsByMarksGreaterThan(80.0).size());
        assertEquals(1, studentService.getStudentsPaginated(pageable).getTotalElements());
        assertEquals(1, studentService.getStudentsSorted(sort).size());

        verify(studentRepository).findByDepartment_DepartmentName("CSE");
        verify(studentRepository).findByStudentName("Asha");
        verify(studentRepository).findByMarksGreaterThan(80.0);
        verify(studentRepository).findAll(pageable);
        verify(studentRepository).findAll(sort);
    }

    // ── Exercise 2.3: Student Not Found ──────────────────────────────────────

    @Test
    @DisplayName("Get student by ID throws StudentNotFoundException when missing")
    void getStudentById_throwsStudentNotFoundException_whenMissing() {
        when(studentRepository.findById(99L)).thenReturn(Optional.empty());

        StudentNotFoundException ex = assertThrows(
                StudentNotFoundException.class, () -> studentService.getStudentById(99L));

        assertEquals("Student not found with ID 99", ex.getMessage());
        verify(studentRepository).findById(99L);
    }

    @Test
    @DisplayName("Update student throws StudentNotFoundException when missing")
    void updateStudent_throwsStudentNotFoundException_whenMissing() {
        when(studentRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(StudentNotFoundException.class,
                () -> studentService.updateStudent(99L, sampleRequest));

        verify(studentRepository).findById(99L);
        verify(studentRepository, never()).save(any(Student.class));
    }

    @Test
    @DisplayName("Delete student throws StudentNotFoundException when missing")
    void deleteStudent_throwsStudentNotFoundException_whenMissing() {
        when(studentRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(StudentNotFoundException.class, () -> studentService.deleteStudent(99L));

        verify(studentRepository).findById(99L);
        verify(studentRepository, never()).delete(any(Student.class));
    }

    // ── Update & Marks ───────────────────────────────────────────────────────

    @Test
    @DisplayName("Update student updates fields and saves")
    void updateStudent_updatesAndSaves() {
        sampleRequest.setStudentName("Asha Updated");
        sampleRequest.setMarks(95.0);

        when(studentRepository.findById(1L)).thenReturn(Optional.of(sampleStudent));
        when(studentRepository.existsByEmailIgnoreCaseAndStudentIdNot("asha@example.test", 1L))
                .thenReturn(false);
        when(studentRepository.save(any(Student.class))).thenAnswer(inv -> inv.getArgument(0));

        Student updated = studentService.updateStudent(1L, sampleRequest);

        assertEquals("Asha Updated", updated.getStudentName());
        assertEquals(95.0, updated.getMarks());

        verify(studentRepository).findById(1L);
        verify(studentRepository).existsByEmailIgnoreCaseAndStudentIdNot("asha@example.test", 1L);
        verify(studentRepository).save(sampleStudent);
    }

    @Test
    @DisplayName("Update student throws DuplicateStudentException when email belongs to another student")
    void updateStudent_throwsDuplicateStudentException_whenEmailUsedByAnother() {
        sampleRequest.setEmail("other@example.test");
        when(studentRepository.findById(1L)).thenReturn(Optional.of(sampleStudent));
        when(studentRepository.existsByEmailIgnoreCaseAndStudentIdNot("other@example.test", 1L))
                .thenReturn(true);

        assertThrows(DuplicateStudentException.class,
                () -> studentService.updateStudent(1L, sampleRequest));

        verify(studentRepository, never()).save(any(Student.class));
    }

    @Test
    @DisplayName("Update marks succeeds for valid value and rejects out-of-range value")
    void updateMarks_validatesRange() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(sampleStudent));

        Student updated = studentService.updateMarks(1L, 91.5);
        assertEquals(91.5, updated.getMarks());

        assertThrows(InvalidMarksException.class, () -> studentService.updateMarks(1L, 105.0));
        verify(studentRepository, times(2)).findById(1L);
    }

    // ── Exercise 2.4: Student Deletion ───────────────────────────────────────

    @Test
    @DisplayName("Delete student detaches shared relationships before deleting")
    void deleteStudent_detachesRelationshipsAndDeletes() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(sampleStudent));

        studentService.deleteStudent(1L);

        ArgumentCaptor<Student> captor = ArgumentCaptor.forClass(Student.class);
        verify(studentRepository).findById(1L);
        verify(studentRepository).delete(captor.capture());

        Student deleted = captor.getValue();
        assertTrue(deleted.getCourses().isEmpty());
        assertNull(deleted.getDepartment());
    }

    // ── Course Enrollment ────────────────────────────────────────────────────

    @Test
    @DisplayName("Enroll student in new course adds course and saves")
    void enrollStudentInCourse_addsNewCourse() {
        Course sql = new Course();
        sql.setCourseId(21L);
        sql.setCourseName("SQL");

        when(studentRepository.findById(1L)).thenReturn(Optional.of(sampleStudent));
        when(courseRepository.findById(21L)).thenReturn(Optional.of(sql));
        when(studentRepository.save(any(Student.class))).thenAnswer(inv -> inv.getArgument(0));

        Student result = studentService.enrollStudentInCourse(1L, 21L);

        assertEquals(2, result.getCourses().size());
        verify(studentRepository).save(sampleStudent);
    }

    @Test
    @DisplayName("Remove student from course detaches course and saves")
    void removeStudentFromCourse_removesCourse() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(sampleStudent));
        when(courseRepository.existsById(20L)).thenReturn(true);
        when(studentRepository.save(any(Student.class))).thenAnswer(inv -> inv.getArgument(0));

        Student result = studentService.removeStudentFromCourse(1L, 20L);

        assertTrue(result.getCourses().isEmpty());
        verify(courseRepository).existsById(20L);
        verify(studentRepository).save(sampleStudent);
    }
}
