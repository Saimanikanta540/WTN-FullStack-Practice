import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, finalize, of, switchMap } from 'rxjs';
import {
  StudentDto,
  getDepartmentLabel,
  getPassStatus,
} from '../../models/student-api.model';
import { calculateStudentGrade, getMarksBarColor } from '../../models/student.model';
import { FriendlyApiError, StudentService } from '../../services/student';

@Component({
  selector: 'app-student-details',
  imports: [CommonModule, RouterLink],
  templateUrl: './student-details.html',
  styleUrl: './student-details.css',
})
export class StudentDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly studentService = inject(StudentService);

  readonly student = signal<StudentDto | null>(null);
  readonly loading = signal(true);
  readonly deleting = signal(false);
  readonly confirmDeleteOpen = signal(false);
  readonly invalidId = signal(false);
  readonly errorStatus = signal<number | null>(null);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly currentId = signal<number | null>(null);

  constructor() {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const rawId = params.get('id') ?? '';
          this.student.set(null);
          this.confirmDeleteOpen.set(false);
          this.errorMessage.set('');
          this.errorStatus.set(null);
          this.invalidId.set(false);

          if (!/^\d+$/.test(rawId) || Number(rawId) <= 0) {
            this.currentId.set(null);
            this.invalidId.set(true);
            this.loading.set(false);
            return of(null);
          }

          const id = Number(rawId);
          this.currentId.set(id);
          this.loading.set(true);

          return this.studentService.getStudentById(id).pipe(
            catchError((err: FriendlyApiError) => {
              this.errorStatus.set(err.status);
              this.errorMessage.set(err.message);
              return of(null);
            }),
            finalize(() => this.loading.set(false)),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((dto) => {
        if (dto) {
          this.student.set(dto);
        }
      });
  }

  ngOnInit(): void {
    const state = this.router.lastSuccessfulNavigation()?.extras?.state as
      | { notice?: string }
      | undefined;
    if (state?.notice) {
      this.successMessage.set(state.notice);
    }
  }

  retry(): void {
    const id = this.currentId();
    if (!id) return;
    this.loading.set(true);
    this.errorMessage.set('');
    this.errorStatus.set(null);
    this.studentService
      .getStudentById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (dto) => this.student.set(dto),
        error: (err: FriendlyApiError) => {
          this.errorStatus.set(err.status);
          this.errorMessage.set(err.message);
        },
      });
  }

  deleteStudent(): void {
    const target = this.student();
    if (!target || this.deleting()) return;
    this.deleting.set(true);
    this.studentService
      .deleteStudent(target.studentId)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.router.navigate(['/students'], {
            state: {
              notice: `Student #${target.studentId} ${target.studentName} deleted from MySQL.`,
            },
          });
        },
        error: (err: FriendlyApiError) => {
          this.confirmDeleteOpen.set(false);
          this.errorStatus.set(err.status);
          this.errorMessage.set(err.message);
        },
      });
  }

  getDepartmentLabel(s: StudentDto): string {
    return getDepartmentLabel(s);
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
