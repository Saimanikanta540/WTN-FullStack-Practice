import { Component } from '@angular/core';
import { CurrencyPipe, DatePipe, DecimalPipe, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SAMPLE_STUDENTS } from '../../data/students';
import {
  DEPARTMENT_OPTIONS,
  Student,
  calculateStudentGrade,
} from '../../models/student.model';
import { ChildComponent } from '../child/child';
import { StudentCard } from '../student-card/student-card';

export interface CommunicationEvent {
  id: number;
  source: string;
  eventType: string;
  studentId: number;
  studentName: string;
  detail: string;
  timestamp: string;
}

const MAX_HISTORY_ENTRIES = 20;

@Component({
  selector: 'app-parent',
  imports: [FormsModule, NgClass, DatePipe, CurrencyPipe, DecimalPipe, ChildComponent, StudentCard],
  templateUrl: './parent.html',
  styleUrl: './parent.css',
})
export class ParentComponent {
  readonly departmentOptions: readonly string[] = ['All Departments', ...DEPARTMENT_OPTIONS];

  // Parent owns a mutable shallow clone of the sample records (never mutates SAMPLE_STUDENTS)
  students: Student[] = SAMPLE_STUDENTS.map((s) => ({ ...s }));
  // Store selectedStudentId instead of object reference to prevent stale data after status updates
  selectedStudentId: number | null = 101;
  selectedDepartment = 'All Departments';
  searchQuery = '';
  statusFilter: 'all' | 'active' | 'inactive' = 'all';
  showAcademicDetails = true;
  selectionCount = 0;
  latestEventSummary = 'No child event emitted yet.';
  history: CommunicationEvent[] = [];

  private nextEventId = 1;

  get selectedStudent(): Student | null {
    if (this.selectedStudentId === null) {
      return null;
    }
    return this.students.find((s) => s.studentId === this.selectedStudentId) ?? null;
  }

  get filteredStudents(): Student[] {
    const q = this.searchQuery.trim().toLowerCase();
    return this.students.filter((student) => {
      const deptMatch =
        this.selectedDepartment === 'All Departments' ||
        student.department === this.selectedDepartment;
      const statusMatch =
        this.statusFilter === 'all' ||
        (this.statusFilter === 'active' && student.active) ||
        (this.statusFilter === 'inactive' && !student.active);
      const searchMatch =
        !q ||
        student.studentName.toLowerCase().includes(q) ||
        String(student.studentId).includes(q);
      return deptMatch && statusMatch && searchMatch;
    });
  }

  get isSelectedHiddenByFilter(): boolean {
    if (this.selectedStudentId === null) return false;
    return !this.filteredStudents.some((s) => s.studentId === this.selectedStudentId);
  }

  get totalStudents(): number {
    return this.students.length;
  }

  get activeStudents(): number {
    return this.students.filter((s) => s.active).length;
  }

  get departmentCount(): number {
    return new Set(this.students.map((s) => s.department)).size;
  }

  get averageMarks(): number {
    if (this.students.length === 0) return 0;
    return this.students.reduce((sum, s) => sum + s.marks, 0) / this.students.length;
  }

  get selectedGrade(): string {
    return this.selectedStudent ? calculateStudentGrade(this.selectedStudent.marks) : '—';
  }

  onParentSelectorChange(rawId: string | number): void {
    const id = Number(rawId);
    const target = this.students.find((s) => s.studentId === id);
    if (!target) return;
    this.selectedStudentId = id;
    this.latestEventSummary = `Parent changed @Input student to ${target.studentName} (ID ${target.studentId}).`;
  }

  onStudentSelected(student: Student, source: 'ChildComponent' | 'StudentCard' = 'StudentCard'): void {
    this.selectedStudentId = student.studentId;
    this.selectionCount += 1;
    const detail = `Selected ${student.studentName} (ID ${student.studentId})`;
    this.latestEventSummary = `${source} emitted studentSelected -> ${detail}`;
    this.recordEvent(source, 'studentSelected', student, detail);
  }

  onStatusChangeRequested(studentId: number): void {
    let updatedStudent: Student | null = null;
    // Immutable array update — creates a fresh object for the toggled student only
    this.students = this.students.map((student) => {
      if (student.studentId !== studentId) {
        return student;
      }
      updatedStudent = { ...student, active: !student.active };
      return updatedStudent;
    });

    if (updatedStudent) {
      const s: Student = updatedStudent;
      const label = s.active ? 'Active' : 'Inactive';
      const detail = `Status updated to ${label} (immutable parent update)`;
      this.latestEventSummary = `StudentCard emitted statusChangeRequested(${s.studentId}) -> ${detail}`;
      this.recordEvent('StudentCard', 'statusChangeRequested', s, detail);
    }
  }

  toggleAcademicDetails(): void {
    this.showAcademicDetails = !this.showAcademicDetails;
  }

  clearSelection(): void {
    this.selectedStudentId = null;
  }

  resetFilters(): void {
    this.selectedDepartment = 'All Departments';
    this.searchQuery = '';
    this.statusFilter = 'all';
  }

  resetStudentStatuses(): void {
    this.students = SAMPLE_STUDENTS.map((s) => ({ ...s }));
    this.latestEventSummary = 'Parent reset all student statuses to original sample values.';
  }

  clearHistory(): void {
    this.history = [];
    this.latestEventSummary = 'Communication history cleared.';
  }

  private recordEvent(
    source: string,
    eventType: string,
    student: Student,
    detail: string,
  ): void {
    const entry: CommunicationEvent = {
      id: this.nextEventId++,
      source,
      eventType,
      studentId: student.studentId,
      studentName: student.studentName,
      detail,
      timestamp: new Date().toLocaleTimeString(),
    };
    this.history = [entry, ...this.history].slice(0, MAX_HISTORY_ENTRIES);
  }
}
