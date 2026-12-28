import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DEPARTMENT_OPTIONS, Student } from '../../models/student.model';

function emptyStudentDraft(): Student {
  return {
    studentId: 0,
    studentName: '',
    department: 'CSE',
    email: '',
    marks: 0,
    active: true,
    enrollmentDate: '2025-07-28',
    courseFee: 43000,
  };
}

@Component({
  selector: 'app-student-editor',
  imports: [FormsModule],
  templateUrl: './student-editor.html',
  styleUrl: './student-editor.css',
})
export class StudentEditor implements OnChanges {
  readonly departments = DEPARTMENT_OPTIONS;

  @Input() mode: 'add' | 'edit' = 'add';
  @Input() initialStudent: Student | null = null;
  @Input() errorMessage = '';

  @Output() save = new EventEmitter<Student>();
  @Output() cancel = new EventEmitter<void>();

  draft: Student = emptyStudentDraft();

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialStudent'] || changes['mode']) {
      if (this.mode === 'edit' && this.initialStudent) {
        // Always populate editor with a defensive copy — never bind to service-owned objects
        this.draft = { ...this.initialStudent };
      } else {
        this.draft = emptyStudentDraft();
      }
    }
  }

  onSubmit(): void {
    this.save.emit({
      ...this.draft,
      studentId: Number(this.draft.studentId),
      marks:
        this.draft.marks === null || (this.draft.marks as unknown) === ''
          ? ('' as unknown as number)
          : Number(this.draft.marks),
      courseFee:
        this.draft.courseFee === null || (this.draft.courseFee as unknown) === ''
          ? ('' as unknown as number)
          : Number(this.draft.courseFee),
    });
  }

  onClear(): void {
    if (this.mode === 'edit' && this.initialStudent) {
      this.draft = { ...this.initialStudent };
    } else {
      this.draft = emptyStudentDraft();
    }
  }

  onCancel(): void {
    this.cancel.emit();
  }
}
