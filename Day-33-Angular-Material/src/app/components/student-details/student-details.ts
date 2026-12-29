import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, finalize, of, switchMap } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  StudentDto,
  getDepartmentLabel,
  getPassStatus,
} from '../../models/student-api.model';
import { calculateStudentGrade, getMarksBarColor } from '../../models/student.model';
import { FriendlyApiError, StudentService } from '../../services/student';
import { DeleteStudentDialog } from '../delete-student-dialog/delete-student-dialog';

@Component({
  selector: 'app-student-details',
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './student-details.html',
  styleUrl: './student-details.css',
})
export class StudentDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly studentService = inject(StudentService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly student = signal<StudentDto | null>(null);
  readonly loading = signal(true);
  readonly deleting = signal(false);
  readonly invalidId = signal(false);
  readonly errorStatus = signal<number | null>(null);
  readonly errorMessage = signal('');
  readonly currentId = signal<number | null>(null);

  constructor() {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const rawId = params.get('id') ?? '';
          this.student.set(null);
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

  openDeleteDialog(): void {
    const target = this.student();
    if (!target || this.deleting()) return;

    const ref = this.dialog.open(DeleteStudentDialog, {
      data: {
        studentId: target.studentId,
        studentName: target.studentName,
      },
      width: '420px',
      maxWidth: 'calc(100vw - 32px)',
    });

    ref.afterClosed().subscribe((confirmed) => {
      if (confirmed === true) {
        this.deleting.set(true);
        this.studentService
          .deleteStudent(target.studentId)
          .pipe(finalize(() => this.deleting.set(false)))
          .subscribe({
            next: () => {
              this.snackBar.open(
                `Student #${target.studentId} deleted successfully.`,
                'Close',
                { duration: 3500 },
              );
              this.router.navigate(['/students']);
            },
            error: (err: FriendlyApiError) => {
              this.errorStatus.set(err.status);
              this.errorMessage.set(err.message);
            },
          });
      }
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
