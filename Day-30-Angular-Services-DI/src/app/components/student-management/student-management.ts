import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  DEPARTMENT_OPTIONS,
  Student,
  calculateStudentGrade,
  getMarksBarColor,
} from '../../models/student.model';
import {
  StudentService,
  StudentServiceError,
} from '../../services/student';
import { StudentEditor } from '../student-editor/student-editor';

@Component({
  selector: 'app-student-management',
  imports: [CommonModule, FormsModule, StudentEditor],
  templateUrl: './student-management.html',
  styleUrl: './student-management.css',
})
export class StudentManagement {
  /** Modern Angular DI using inject(). Shares the exact same root StudentService singleton. */
  readonly studentService = inject(StudentService);
  readonly departments = DEPARTMENT_OPTIONS;

  searchQuery = '';
  departmentFilter = 'ALL';
  statusFilter: 'ALL' | 'ACTIVE' | 'INACTIVE' = 'ALL';

  lookupIdInput = '101';
  lookupResult: Student | null = null;
  lookupMessage = '';
  lookupKind: 'none' | 'found' | 'missing' | 'invalid' = 'none';

  editorMode: 'closed' | 'add' | 'edit' = 'closed';
  editingStudent: Student | null = null;
  editorError = '';

  pendingDelete: Student | null = null;

  feedbackMessage = '';
  feedbackType: 'success' | 'error' | 'info' = 'info';

  get filteredStudents(): Student[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.studentService.students().filter((student) => {
      if (this.departmentFilter !== 'ALL' && student.department !== this.departmentFilter) {
        return false;
      }
      if (this.statusFilter === 'ACTIVE' && !student.active) {
        return false;
      }
      if (this.statusFilter === 'INACTIVE' && student.active) {
        return false;
      }
      if (query) {
        const matchesName = student.studentName.toLowerCase().includes(query);
        const matchesId = String(student.studentId).includes(query);
        const matchesDept = student.department.toLowerCase().includes(query);
        return matchesName || matchesId || matchesDept;
      }
      return true;
    }) as Student[];
  }

  get selectedStudent(): Student | undefined {
    return this.studentService.selectedStudent();
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.departmentFilter = 'ALL';
    this.statusFilter = 'ALL';
    this.setFeedback('Filters cleared.', 'info');
  }

  lookupStudent(): void {
    const trimmed = String(this.lookupIdInput ?? '').trim();
    if (!trimmed || !/^\d+$/.test(trimmed) || Number(trimmed) <= 0) {
      this.lookupResult = null;
      this.lookupKind = 'invalid';
      this.lookupMessage = 'Enter a valid positive integer Student ID (for example: 101).';
      return;
    }

    const id = Number(trimmed);
    const found = this.studentService.getStudentById(id);
    if (!found) {
      this.lookupResult = null;
      this.lookupKind = 'missing';
      this.lookupMessage = `Student with ID ${id} was not found (getStudentById(${id}) returned undefined).`;
      return;
    }

    this.lookupResult = found;
    this.lookupKind = 'found';
    this.lookupMessage = `Found #${found.studentId} ${found.studentName} (${found.department}, ${found.marks} marks).`;
    this.studentService.selectStudent(found.studentId);
  }

  openAddEditor(): void {
    this.pendingDelete = null;
    this.editorError = '';
    this.editingStudent = null;
    this.editorMode = 'add';
  }

  openEditEditor(student: Student): void {
    this.pendingDelete = null;
    this.editorError = '';
    // Pass a defensive copy so the editor never binds to service state directly
    this.editingStudent = { ...student };
    this.editorMode = 'edit';
  }

  closeEditor(): void {
    this.editorMode = 'closed';
    this.editingStudent = null;
    this.editorError = '';
  }

  onSaveStudent(student: Student): void {
    try {
      if (this.editorMode === 'add') {
        const created = this.studentService.addStudent(student);
        this.setFeedback(
          `Student #${created.studentId} ${created.studentName} created successfully.`,
          'success',
        );
      } else if (this.editorMode === 'edit' && this.editingStudent) {
        const { studentId: _ignored, ...updates } = student;
        const updated = this.studentService.updateStudent(
          this.editingStudent.studentId,
          updates,
        );
        if (this.lookupResult?.studentId === updated.studentId) {
          this.lookupResult = updated;
        }
        this.setFeedback(
          `Student #${updated.studentId} ${updated.studentName} updated successfully.`,
          'success',
        );
      }
      this.closeEditor();
    } catch (err) {
      if (err instanceof StudentServiceError) {
        this.editorError = err.message;
      } else {
        this.editorError = 'Unable to save student record. Verify all fields.';
      }
    }
  }

  viewStudent(student: Student): void {
    this.studentService.selectStudent(student.studentId);
    this.setFeedback(
      `Viewing #${student.studentId} ${student.studentName} across details and StudentComponent.`,
      'info',
    );
  }

  toggleStatus(student: Student): void {
    try {
      const updated = this.studentService.updateStudent(student.studentId, {
        active: !student.active,
      });
      if (this.lookupResult?.studentId === updated.studentId) {
        this.lookupResult = updated;
      }
      this.setFeedback(
        `Updated #${updated.studentId} ${updated.studentName} status to ${updated.active ? 'Active' : 'Inactive'}.`,
        'success',
      );
    } catch (err) {
      this.setFeedback(
        err instanceof StudentServiceError ? err.message : 'Status update failed.',
        'error',
      );
    }
  }

  requestDelete(student: Student): void {
    this.editorMode = 'closed';
    this.pendingDelete = { ...student };
  }

  cancelDelete(): void {
    if (this.pendingDelete) {
      this.setFeedback(
        `Deletion cancelled for #${this.pendingDelete.studentId} ${this.pendingDelete.studentName}. No data changed.`,
        'info',
      );
    }
    this.pendingDelete = null;
  }

  confirmDelete(): void {
    if (!this.pendingDelete) {
      return;
    }
    const target = this.pendingDelete;
    const deleted = this.studentService.deleteStudent(target.studentId);
    this.pendingDelete = null;

    if (deleted) {
      if (this.lookupResult?.studentId === target.studentId) {
        this.lookupResult = null;
        this.lookupKind = 'missing';
        this.lookupMessage = `Student ID ${target.studentId} was deleted.`;
      }
      this.setFeedback(
        `Student #${target.studentId} ${target.studentName} deleted successfully.`,
        'success',
      );
    } else {
      this.setFeedback(
        `Student ID ${target.studentId} was already removed.`,
        'error',
      );
    }
  }

  resetSampleData(): void {
    this.studentService.resetStudents();
    this.closeEditor();
    this.pendingDelete = null;
    this.searchQuery = '';
    this.departmentFilter = 'ALL';
    this.statusFilter = 'ALL';
    this.lookupResult = null;
    this.lookupKind = 'none';
    this.lookupMessage = '';
    this.setFeedback('Sample student data reset to the original 5 records.', 'info');
  }

  getGrade(marks: number): string {
    return calculateStudentGrade(marks);
  }

  getBarColor(marks: number): string {
    return getMarksBarColor(marks);
  }

  private setFeedback(message: string, type: 'success' | 'error' | 'info'): void {
    this.feedbackMessage = message;
    this.feedbackType = type;
  }
}
