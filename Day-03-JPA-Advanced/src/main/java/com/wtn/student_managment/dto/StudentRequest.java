package com.wtn.student_managment.dto;

import com.wtn.student_managment.model.Address;
import com.wtn.student_managment.model.Course;
import com.wtn.student_managment.model.Department;

import java.util.Set;

/**
 * Minimal request DTO so omitted fields (such as courses during PUT) remain null
 * and do not accidentally overwrite existing relationships with an empty set.
 */
public class StudentRequest {

    private String studentName;
    private String email;
    private Double marks;
    private Address address;
    private Department department;
    private Set<Course> courses;

    public StudentRequest() {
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
        this.courses = courses;
    }
}
