import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DepartmentDto, StudentDto } from '../../models/student-api.model';

export interface StudentEditorPayload {
  studentName: string;
  email: string;
  marks: number;
  departmentId: number | null;
}

@Component({
  selector: 'app-student-editor',
  imports: [FormsModule],
  templateUrl: './student-editor.html',
  styleUrl: './student-editor.css',
})
export class StudentEditor implements OnChanges {
  @Input() mode: 'add' | 'edit' = 'add';
  @Input() initialStudent: StudentDto | null = null;
  @Input() departments: readonly DepartmentDto[] = [];
  @Input() errorMessage = '';
  @Input() saving = false;

  @Output() save = new EventEmitter<StudentEditorPayload>();
  @Output() cancel = new EventEmitter<void>();

  studentIdDisplay = '';
  studentName = '';
  email = '';
  marks: string | number = '';
  departmentId: string | number = '';
  localError = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialStudent'] || changes['mode']) {
      this.resetDraft();
    }
  }

  private resetDraft(): void {
    if (this.mode === 'edit' && this.initialStudent) {
      this.studentIdDisplay = String(this.initialStudent.studentId);
      this.studentName = this.initialStudent.studentName;
      this.email = this.initialStudent.email;
      this.marks = this.initialStudent.marks;
      this.departmentId = this.initialStudent.department?.departmentId ?? '';
    } else {
      this.studentIdDisplay = '';
      this.studentName = '';
      this.email = '';
      this.marks = '';
      this.departmentId = '';
    }
    this.localError = '';
  }

  onSubmit(): void {
    if (this.saving) {
      return;
    }

    const trimmedName = this.studentName.trim();
    const trimmedEmail = this.email.trim();
    if (!trimmedName) {
      this.localError = 'Student name is required.';
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      this.localError = 'Enter a valid email address.';
      return;
    }
    if (this.marks === null || this.marks === undefined || String(this.marks).trim() === '') {
      this.localError = 'Marks are required (0–100).';
      return;
    }
    const numericMarks = Number(this.marks);
    if (!Number.isFinite(numericMarks) || numericMarks < 0 || numericMarks > 100) {
      this.localError = 'Marks must be a number between 0 and 100.';
      return;
    }

    this.localError = '';
    const deptVal = String(this.departmentId ?? '').trim();
    this.save.emit({
      studentName: trimmedName,
      email: trimmedEmail,
      marks: numericMarks,
      departmentId: deptVal ? Number(deptVal) : null,
    });
  }

  onClear(): void {
    if (this.saving) return;
    this.resetDraft();
  }

  onCancel(): void {
    if (this.saving) return;
    this.cancel.emit();
  }
}
