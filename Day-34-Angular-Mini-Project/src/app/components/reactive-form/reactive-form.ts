import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { finalize } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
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
  selector: 'app-reactive-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    RouterLinkActive,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSnackBarModule,
  ],
  templateUrl: './reactive-form.html',
  styleUrl: './reactive-form.css',
})
export class ReactiveForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly studentService = inject(StudentService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly departments = signal<DepartmentDto[]>([]);
  readonly loadingDepartments = signal(true);
  readonly deptError = signal('');

  readonly submitting = signal(false);
  readonly submittedAttempt = signal(false);
  readonly apiError = signal('');
  readonly createdStudent = signal<StudentDto | null>(null);
  readonly formStatus = signal('INVALID');
  readonly valueChangeCount = signal(0);

  readonly studentForm = this.fb.group({
    studentName: this.fb.nonNullable.control('', [
      Validators.required,
      nonWhitespaceValidator(),
      trimmedPatternValidator(STUDENT_NAME_PATTERN),
    ]),
    departmentId: this.fb.control<number | null>(null, [
      Validators.required,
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
    this.studentForm.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.valueChangeCount.update((n) => n + 1));
    this.studentForm.statusChanges
      .pipe(takeUntilDestroyed())
      .subscribe((s) => this.formStatus.set(s));
  }

  ngOnInit(): void {
    this.loadDepartments();
  }

  loadDepartments(): void {
    this.loadingDepartments.set(true);
    this.deptError.set('');
    this.studentService
      .getDepartments()
      .pipe(finalize(() => this.loadingDepartments.set(false)))
      .subscribe({
        next: (list) => {
          this.departments.set(list);
          this.studentForm.controls.departmentId.updateValueAndValidity();
        },
        error: (err: FriendlyApiError) => {
          this.departments.set([]);
          this.deptError.set(err.message);
        },
      });
  }

  loadDemoValues(): void {
    const firstDeptId = this.departments()[0]?.departmentId ?? null;
    this.studentForm.setValue({
      studentName: 'Divya Menon',
      departmentId: firstDeptId,
      email: 'divya.material.day33@example.test',
      marks: 91,
    });
    this.studentForm.patchValue({ marks: 94 });
    this.studentForm.markAsDirty();
    this.studentForm.markAllAsTouched();
    this.apiError.set('');
  }

  onSubmit(): void {
    if (this.submitting() || this.loadingDepartments() || this.departments().length === 0) {
      return;
    }
    this.submittedAttempt.set(true);
    this.apiError.set('');

    if (this.studentForm.invalid) {
      this.studentForm.markAllAsTouched();
      return;
    }
    const raw = this.studentForm.getRawValue();
    if (raw.departmentId === null || raw.marks === null) {
      this.studentForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.studentService
      .addStudent({
        studentName: raw.studentName.trim(),
        email: raw.email.trim(),
        marks: Number(raw.marks),
        department: { departmentId: Number(raw.departmentId) },
      })
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: (created) => {
          this.createdStudent.set(created);
          this.snackBar.open(
            `Student #${created.studentId} registered successfully.`,
            'Close',
            { duration: 3500 },
          );
          this.resetInternal();
        },
        error: (err: FriendlyApiError) => {
          this.apiError.set(err.message);
          this.snackBar.open('Student registration failed.', 'Close', { duration: 4000 });
        },
      });
  }

  resetForm(): void {
    if (this.submitting()) return;
    this.createdStudent.set(null);
    this.resetInternal();
  }

  private resetInternal(): void {
    this.studentForm.reset({
      studentName: '',
      departmentId: null,
      email: '',
      marks: null,
    });
    this.submittedAttempt.set(false);
    this.apiError.set('');
  }

  cancel(): void {
    this.router.navigate(['/students']);
  }
}
