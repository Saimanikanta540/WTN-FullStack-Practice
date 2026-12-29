import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, finalize, forkJoin, of, switchMap } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DepartmentDto, StudentDto } from '../../models/student-api.model';
import {
  STUDENT_NAME_PATTERN,
  allowedDepartmentValidator,
  nonWhitespaceValidator,
  trimmedPatternValidator,
} from '../../models/form-validation';
import { FriendlyApiError, StudentService } from '../../services/student';

@Component({
  selector: 'app-student-edit',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
  ],
  templateUrl: './student-edit.html',
  styleUrl: './student-edit.css',
})
export class StudentEdit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly studentService = inject(StudentService);
  private readonly snackBar = inject(MatSnackBar);

  readonly student = signal<StudentDto | null>(null);
  readonly departments = signal<DepartmentDto[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly invalidId = signal(false);
  readonly errorMessage = signal('');
  readonly studentId = signal<number | null>(null);

  readonly editForm = this.fb.group({
    studentName: this.fb.nonNullable.control('', [
      Validators.required,
      nonWhitespaceValidator(),
      trimmedPatternValidator(STUDENT_NAME_PATTERN),
    ]),
    departmentId: this.fb.control<number | null>(null, [
      allowedDepartmentValidator(() => this.departments()),
    ]),
    email: this.fb.nonNullable.control('', [
      Validators.required,
      Validators.email,
    ]),
    marks: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(0),
      Validators.max(100),
    ]),
  });

  constructor() {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const rawId = params.get('id') ?? '';
          this.student.set(null);
          this.errorMessage.set('');
          this.invalidId.set(false);

          if (!/^\d+$/.test(rawId) || Number(rawId) <= 0) {
            this.studentId.set(null);
            this.invalidId.set(true);
            this.loading.set(false);
            return of(null);
          }

          const id = Number(rawId);
          this.studentId.set(id);
          this.loading.set(true);

          return forkJoin({
            student: this.studentService.getStudentById(id),
            departments: this.studentService.getDepartments().pipe(catchError(() => of([]))),
          }).pipe(
            catchError((err: FriendlyApiError) => {
              this.errorMessage.set(err.message);
              return of(null);
            }),
            finalize(() => this.loading.set(false)),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((result) => {
        if (result) {
          this.departments.set(result.departments);
          this.student.set(result.student);
          this.patchFromOriginal(result.student);
        }
      });
  }

  private patchFromOriginal(dto: StudentDto): void {
    this.editForm.patchValue({
      studentName: dto.studentName,
      departmentId: dto.department?.departmentId ?? null,
      email: dto.email,
      marks: dto.marks,
    });
    this.editForm.markAsPristine();
    this.editForm.markAsUntouched();
    this.errorMessage.set('');
  }

  resetChanges(): void {
    const original = this.student();
    if (!original || this.saving()) return;
    this.patchFromOriginal(original);
  }

  onSubmit(): void {
    const id = this.studentId();
    if (!id || this.saving()) return;
    this.errorMessage.set('');

    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }
    const raw = this.editForm.getRawValue();
    if (raw.marks === null) return;

    this.saving.set(true);
    this.studentService
      .updateStudent(id, {
        studentName: raw.studentName.trim(),
        email: raw.email.trim(),
        marks: Number(raw.marks),
        department: raw.departmentId ? { departmentId: Number(raw.departmentId) } : null,
      })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (updated) => {
          this.snackBar.open(
            `Student #${updated.studentId} updated successfully.`,
            'Close',
            { duration: 3500 },
          );
          this.router.navigate(['/students', updated.studentId]);
        },
        error: (err: FriendlyApiError) => {
          this.errorMessage.set(err.message);
        },
      });
  }

  onCancel(): void {
    const id = this.studentId();
    this.router.navigate(id ? ['/students', id] : ['/students']);
  }
}
