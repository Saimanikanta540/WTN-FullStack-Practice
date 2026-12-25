package com.wtn.student_managment.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

import java.util.LinkedHashSet;
import java.util.Set;

@Schema(name = "Student", description = "Student entity with address, department, and enrolled courses")
@Entity
@Table(name = "students")
public class Student {

    @Schema(description = "Auto-generated student ID", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long studentId;

    @Schema(description = "Student full name", example = "Anika Rao")
    private String studentName;

    @Schema(description = "Student email address", example = "anika@example.test")
    private String email;

    @Schema(description = "Marks obtained (0 to 100)", example = "88.5")
    private Double marks;

    @Schema(description = "Student's home address (one-to-one)")
    @OneToOne(cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @JoinColumn(name = "address_id", unique = true)
    private Address address;

    @Schema(description = "Assigned department (many-to-one)")
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "department_id")
    private Department department;

    @Schema(description = "Enrolled courses (many-to-many)")
    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
            name = "student_courses",
            joinColumns = @JoinColumn(name = "student_id"),
            inverseJoinColumns = @JoinColumn(name = "course_id")
    )
    private Set<Course> courses = new LinkedHashSet<>();

    public Student() {
    }

    public Student(Long studentId, String studentName, String email, Double marks,
                   Address address, Department department, Set<Course> courses) {
        this.studentId = studentId;
        this.studentName = studentName;
        this.email = email;
        this.marks = marks;
        this.address = address;
        this.department = department;
        if (courses != null) {
            this.courses = courses;
        }
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Double getMarks() {
        return marks;
    }

    public void setMarks(Double marks) {
        this.marks = marks;
    }

    public Address getAddress() {
        return address;
    }

    public void setAddress(Address address) {
        this.address = address;
    }

    public Department getDepartment() {
        return department;
    }

    public void setDepartment(Department department) {
        this.department = department;
    }

    public Set<Course> getCourses() {
        return courses;
    }

    public void setCourses(Set<Course> courses) {
        this.courses = (courses != null) ? courses : new LinkedHashSet<>();
    }
}
