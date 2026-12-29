import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { StudentDto, getDepartmentLabel, getPassStatus } from '../../models/student-api.model';
import { calculateStudentGrade } from '../../models/student.model';
import { FriendlyApiError, StudentService } from '../../services/student';

interface DeptDistribution {
  name: string;
  count: number;
  percent: number;
}

@Component({
  selector: 'app-dashboard',
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private readonly studentService = inject(StudentService);

  readonly students = signal<StudentDto[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');

  readonly totalStudents = computed(() => this.students().length);
  readonly totalDepartments = computed(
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
    return (list.reduce((acc, s) => acc + s.marks, 0) / list.length).toFixed(2);
  });
  readonly passedStudents = computed(() => this.students().filter((s) => s.marks >= 40).length);
  readonly failedStudents = computed(() => this.students().filter((s) => s.marks < 40).length);
  readonly passRate = computed(() => {
    const total = this.totalStudents();
    if (total === 0) return 0;
    return Math.round((this.passedStudents() / total) * 100);
  });

  readonly departmentDistribution = computed<DeptDistribution[]>(() => {
    const list = this.students();
    const total = list.length;
    const map = new Map<string, number>();
    for (const s of list) {
      const label = getDepartmentLabel(s);
      map.set(label, (map.get(label) ?? 0) + 1);
    }
    return [...map.entries()]
      .map(([name, count]) => ({
        name,
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  });

  readonly recentStudents = computed<StudentDto[]>(() =>
    [...this.students()].sort((a, b) => b.studentId - a.studentId).slice(0, 5),
  );

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.studentService
      .getStudents()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (rows) => this.students.set(rows),
        error: (err: FriendlyApiError) => this.errorMessage.set(err.message),
      });
  }

  getDepartmentLabel(s: StudentDto): string {
    return getDepartmentLabel(s);
  }

  getGrade(marks: number): string {
    return calculateStudentGrade(marks);
  }

  getResult(marks: number): 'PASS' | 'FAIL' {
    return getPassStatus(marks);
  }
}
