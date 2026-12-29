import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { finalize } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DepartmentDto, StudentDto } from '../../models/student-api.model';
import { STUDENT_NAME_PATTERN_STR } from '../../models/form-validation';
import { FriendlyApiError, StudentService } from '../../services/student';

interface TemplateStudentDraft {
  studentName: string;
  departmentId: string | number;
  email: string;
  marks: number | string | null;
}

@Component({
  selector: 'app-template-driven-form',
  imports: [
    FormsModule,
    RouterLink,
    RouterLinkActive,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
  ],
  templateUrl: './template-driven-form.html',
  styleUrl: './template-driven-form.css',
})
export class TemplateDrivenForm implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly namePattern = STUDENT_NAME_PATTERN_STR;

  readonly departments = signal<DepartmentDto[]>([]);
  readonly loadingDepartments = signal(true);
  readonly deptError = signal('');

  readonly submitting = signal(false);
  readonly apiError = signal('');
  readonly backendFieldErrors = signal<Record<string, string>>({});
  readonly createdStudent = signal<StudentDto | null>(null);

  student: TemplateStudentDraft = this.emptyDraft();

  ngOnInit(): void {
    this.loadDepartments();
  }

  private emptyDraft(): TemplateStudentDraft {
    return { studentName: '', departmentId: '', email: '', marks: null };
  }

  loadDepartments(): void {
    this.loadingDepartments.set(true);
    this.deptError.set('');
    this.studentService
      .getDepartments()
      .pipe(finalize(() => this.loadingDepartments.set(false)))
      .subscribe({
        next: (list) => this.departments.set(list),
        error: (err: FriendlyApiError) => {
          this.departments.set([]);
          this.deptError.set(err.message);
        },
      });
  }

  get isMarksOutOfRangeLow(): boolean {
    if (this.student.marks === null || this.student.marks === '') return false;
    const n = Number(this.student.marks);
    return Number.isFinite(n) && n < 0;
  }

  get isMarksOutOfRangeHigh(): boolean {
    if (this.student.marks === null || this.student.marks === '') return false;
    const n = Number(this.student.marks);
    return Number.isFinite(n) && n > 100;
  }

  get isWhitespaceName(): boolean {
    return (
      typeof this.student.studentName === 'string' &&
      this.student.studentName.length > 0 &&
      this.student.studentName.trim().length === 0
    );
  }

  get isTrimmedNameTooShort(): boolean {
    const trimmed = this.student.studentName.trim();
    return trimmed.length > 0 && trimmed.length < 3;
  }

  onSubmit(form: NgForm): void {
    if (this.submitting() || this.loadingDepartments() || this.departments().length === 0) {
      return;
    }

    this.apiError.set('');
    this.backendFieldErrors.set({});

    const marksMissing = this.student.marks === null || this.student.marks === '';
    const marksNum = marksMissing ? NaN : Number(this.student.marks);
    const invalidMarks =
      marksMissing || !Number.isFinite(marksNum) || marksNum < 0 || marksNum > 100;
    const deptId = Number(this.student.departmentId);
    const validDept =
      Number.isInteger(deptId) &&
      deptId > 0 &&
      this.departments().some((d) => d.departmentId === deptId);

    if (
      form.invalid ||
      this.isWhitespaceName ||
      this.isTrimmedNameTooShort ||
      invalidMarks ||
      !validDept
    ) {
      form.control.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.studentService
      .addStudent({
        studentName: this.student.studentName.trim(),
        email: this.student.email.trim(),
        marks: marksNum,
        department: { departmentId: deptId },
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
          form.resetForm(this.emptyDraft());
          this.student = this.emptyDraft();
        },
        error: (err: FriendlyApiError) => {
          this.apiError.set(err.message);
          this.backendFieldErrors.set(err.fieldErrors ?? {});
          this.snackBar.open('Student registration failed.', 'Close', { duration: 4000 });
        },
      });
  }

  resetForm(form: NgForm): void {
    if (this.submitting()) return;
    form.resetForm(this.emptyDraft());
    this.student = this.emptyDraft();
    this.apiError.set('');
    this.backendFieldErrors.set({});
    this.createdStudent.set(null);
  }

  cancel(): void {
    this.router.navigate(['/students']);
  }
}
