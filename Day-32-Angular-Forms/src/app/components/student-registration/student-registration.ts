import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { DepartmentDto } from '../../models/student-api.model';
import { FriendlyApiError, StudentService } from '../../services/student';
import { StudentEditor, StudentEditorPayload } from '../student-editor/student-editor';

@Component({
  selector: 'app-student-registration',
  imports: [RouterLink, StudentEditor],
  templateUrl: './student-registration.html',
  styleUrl: './student-registration.css',
})
export class StudentRegistration implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly router = inject(Router);

  readonly departments = signal<DepartmentDto[]>([]);
  readonly saving = signal(false);
  readonly errorMessage = signal('');

  ngOnInit(): void {
    this.studentService.getDepartments().subscribe({
      next: (items) => this.departments.set(items),
      error: () => {
        // Department is optional; user can still submit student without linking a department.
        this.departments.set([]);
      },
    });
  }

  onSave(payload: StudentEditorPayload): void {
    if (this.saving()) return;
    this.saving.set(true);
    this.errorMessage.set('');

    this.studentService
      .addStudent({
        studentName: payload.studentName,
        email: payload.email,
        marks: payload.marks,
        department: payload.departmentId ? { departmentId: payload.departmentId } : null,
      })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (created) => {
          this.router.navigate(['/students', created.studentId], {
            state: {
              notice: `Student #${created.studentId} ${created.studentName} created in MySQL.`,
            },
          });
        },
        error: (err: FriendlyApiError) => {
          this.errorMessage.set(err.message);
        },
      });
  }

  onCancel(): void {
    this.router.navigate(['/students']);
  }
}
