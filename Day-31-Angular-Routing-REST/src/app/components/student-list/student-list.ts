import { Component } from '@angular/core';
import { CurrencyPipe, DatePipe, DecimalPipe, NgClass, NgStyle } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SAMPLE_STUDENTS } from '../../data/students';
import {
  DEPARTMENT_OPTIONS,
  Student,
  calculateStudentGrade,
  getMarksBarColor,
} from '../../models/student.model';

@Component({
  selector: 'app-student-list',
  imports: [FormsModule, NgClass, NgStyle, DatePipe, CurrencyPipe, DecimalPipe],
  templateUrl: './student-list.html',
  styleUrl: './student-list.css',
})
export class StudentList {
  readonly allStudents: readonly Student[] = SAMPLE_STUDENTS;
  readonly departmentOptions: readonly string[] = ['All Departments', ...DEPARTMENT_OPTIONS];

  selectedDepartment = 'All Departments';
  searchQuery = '';
  statusFilter: 'all' | 'active' | 'inactive' = 'all';

  get totalStudents(): number {
    return this.allStudents.length;
  }

  get activeStudents(): number {
    return this.allStudents.filter((s) => s.active).length;
  }

  get departmentCount(): number {
    return new Set(this.allStudents.map((s) => s.department)).size;
  }

  get averageMarks(): number {
    if (this.allStudents.length === 0) return 0;
    const sum = this.allStudents.reduce((acc, s) => acc + s.marks, 0);
    return sum / this.allStudents.length;
  }

  get filteredStudents(): Student[] {
    const q = this.searchQuery.trim().toLowerCase();
    return this.allStudents.filter((student) => {
      const deptMatch =
        this.selectedDepartment === 'All Departments' ||
        student.department === this.selectedDepartment;
      const statusMatch =
        this.statusFilter === 'all' ||
        (this.statusFilter === 'active' && student.active) ||
        (this.statusFilter === 'inactive' && !student.active);
      const searchMatch =
        !q ||
        student.studentName.toLowerCase().includes(q) ||
        String(student.studentId).includes(q);
      return deptMatch && statusMatch && searchMatch;
    });
  }

  getGrade(marks: number): string {
    return calculateStudentGrade(marks);
  }

  getMarksColor(marks: number): string {
    return getMarksBarColor(marks);
  }

  getDeptClass(dept: string): string {
    if (dept === 'CSE') return 'dept-cse';
    if (dept === 'ECE') return 'dept-ece';
    if (dept === 'IT') return 'dept-it';
    return 'dept-other';
  }

  resetFilters(): void {
    this.selectedDepartment = 'All Departments';
    this.searchQuery = '';
    this.statusFilter = 'all';
  }
}
