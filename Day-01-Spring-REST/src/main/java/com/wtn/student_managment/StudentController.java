package com.wtn.student_managment;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;

@RestController
@RequestMapping("/students")
public class StudentController {
    private final Map<Long, Student> students = new LinkedHashMap<>();
    private final AtomicLong nextId = new AtomicLong(1);

    @GetMapping
    public List<Student> getAllStudents() {
        synchronized (students) {
            return new ArrayList<>(students.values());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudent(@PathVariable Long id) {
        synchronized (students) {
            Student student = students.get(id);
            return student == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(student);
        }
    }

    @PostMapping
    public ResponseEntity<?> createStudent(@RequestBody Student student) {
        synchronized (students) {
            long id;
            if (student.getStudentId() == null) {
                do {
                    id = nextId.getAndIncrement();
                } while (students.containsKey(id));
            } else {
                id = student.getStudentId();
            }

            if (students.containsKey(id)) {
                return ResponseEntity.status(HttpStatus.CONFLICT).build();
            }

            student.setStudentId(id);
            students.put(id, student);
            nextId.set(Math.max(nextId.get(), id + 1));
            return ResponseEntity.status(HttpStatus.CREATED).body(student);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Student> updateStudent(@PathVariable Long id, @RequestBody Student student) {
        synchronized (students) {
            if (!students.containsKey(id)) {
                return ResponseEntity.notFound().build();
            }
            student.setStudentId(id);
            students.put(id, student);
            return ResponseEntity.ok(student);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {
        synchronized (students) {
            return students.remove(id) == null
                    ? ResponseEntity.notFound().build()
                    : ResponseEntity.noContent().build();
        }
    }
}
