import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import {
  StudentDto,
  getDepartmentLabel,
  getPassStatus,
} from '../../models/student-api.model';
import { calculateStudentGrade, getMarksBarColor } from '../../models/student.model';
import { FriendlyApiError, StudentService } from '../../services/student';
import { StudentSummary } from '../student-summary/student-summary';

@Component({
  selector: 'app-student-management',
  imports: [CommonModule, FormsModule, RouterLink, StudentSummary],
  templateUrl: './student-management.html',
  styleUrl: './student-management.css',
})
export class StudentManagement implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly router = inject(Router);

  readonly students = signal<StudentDto[]>([]);
  readonly loading = signal(true);
  readonly deleting = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly pendingDelete = signal<StudentDto | null>(null);

  readonly searchQuery = signal('');
  readonly departmentFilter = signal('ALL');

  readonly departmentOptions = computed<string[]>(() => {
    const names = new Set<string>();
    for (const s of this.students()) {
      names.add(getDepartmentLabel(s));
    }
    return [...names].sort();
  });

  readonly filteredStudents = computed<StudentDto[]>(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const dept = this.departmentFilter();
    return this.students().filter((s) => {
      if (dept !== 'ALL' && getDepartmentLabel(s) !== dept) {
        return false;
      }
      if (query) {
        return (
          s.studentName.toLowerCase().includes(query) ||
          String(s.studentId).includes(query) ||
          s.email.toLowerCase().includes(query)
        );
      }
      return true;
    });
  });

  readonly totalStudents = computed(() => this.students().length);
  readonly departmentCount = computed(
    () =>
      new Set(
        this.students()
          .map((s) => s.department?.departmentName)
          .filter((name): name is string => Boolean(name && name.trim())),
      ).size,
  );
  readonly averageMarks = computed(() => {
    const list = this.students();
    if (list.length === 0) return '0.00';
    return (list.reduce((sum, s) => sum + s.marks, 0) / list.length).toFixed(2);
  });
  readonly passedStudents = computed(() => this.students().filter((s) => s.marks >= 40).length);
  readonly failedStudents = computed(() => this.students().filter((s) => s.marks < 40).length);

  ngOnInit(): void {
    const state = this.router.lastSuccessfulNavigation()?.extras?.state as
      | { notice?: string }
      | undefined;
    if (state?.notice) {
      this.successMessage.set(state.notice);
    }
    this.loadStudents();
  }

  loadStudents(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.studentService
      .getStudents()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (list) => {
          this.students.set(list);
        },
        error: (err: FriendlyApiError) => {
          this.errorMessage.set(err.message);
        },
      });
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.departmentFilter.set('ALL');
  }

  requestDelete(student: StudentDto): void {
    this.pendingDelete.set(student);
  }

  cancelDelete(): void {
    if (this.deleting()) return;
    this.pendingDelete.set(null);
  }

  confirmDelete(): void {
    const target = this.pendingDelete();
    if (!target || this.deleting()) {
      return;
    }
    this.deleting.set(true);
    this.errorMessage.set('');
    this.studentService
      .deleteStudent(target.studentId)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.pendingDelete.set(null);
          this.successMessage.set(
            `Deleted student #${target.studentId} ${target.studentName} from MySQL.`,
          );
          this.loadStudents();
        },
        error: (err: FriendlyApiError) => {
          this.errorMessage.set(err.message);
          this.pendingDelete.set(null);
        },
      });
  }

  getDepartmentLabel(student: StudentDto): string {
    return getDepartmentLabel(student);
  }

  getGrade(marks: number): string {
    return calculateStudentGrade(marks);
  }

  getBarColor(marks: number): string {
    return getMarksBarColor(marks);
  }

  getPassStatus(marks: number): 'PASS' | 'FAIL' {
    return getPassStatus(marks);
  }
}
