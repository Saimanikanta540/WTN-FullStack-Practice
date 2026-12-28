import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, finalize, forkJoin, of, switchMap } from 'rxjs';
import { DepartmentDto, StudentDto } from '../../models/student-api.model';
import { FriendlyApiError, StudentService } from '../../services/student';
import { StudentEditor, StudentEditorPayload } from '../student-editor/student-editor';

@Component({
  selector: 'app-student-edit',
  imports: [RouterLink, StudentEditor],
  templateUrl: './student-edit.html',
  styleUrl: './student-edit.css',
})
export class StudentEdit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly studentService = inject(StudentService);

  readonly student = signal<StudentDto | null>(null);
  readonly departments = signal<DepartmentDto[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly invalidId = signal(false);
  readonly errorMessage = signal('');
  readonly studentId = signal<number | null>(null);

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
          this.student.set(result.student);
          this.departments.set(result.departments);
        }
      });
  }

  onSave(payload: StudentEditorPayload): void {
    const id = this.studentId();
    if (!id || this.saving()) return;
    this.saving.set(true);
    this.errorMessage.set('');

    this.studentService
      .updateStudent(id, {
        studentName: payload.studentName,
        email: payload.email,
        marks: payload.marks,
        department: payload.departmentId ? { departmentId: payload.departmentId } : null,
      })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (updated) => {
          this.router.navigate(['/students', updated.studentId], {
            state: {
              notice: `Student #${updated.studentId} ${updated.studentName} updated in MySQL.`,
            },
          });
        },
        error: (err: FriendlyApiError) => {
          this.errorMessage.set(err.message);
        },
      });
  }

  onCancel(): void {
    const id = this.studentId();
    if (id) {
      this.router.navigate(['/students', id]);
    } else {
      this.router.navigate(['/students']);
    }
  }
}
