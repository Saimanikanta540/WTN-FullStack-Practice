import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DEPARTMENT_OPTIONS, INITIAL_STUDENT, Student } from '../../models/student.model';

@Component({
  selector: 'app-student',
  imports: [FormsModule],
  templateUrl: './student.html',
  styleUrl: './student.css',
})
export class StudentComponent {
  readonly profileImage = 'student-avatar.svg';
  readonly departments = DEPARTMENT_OPTIONS;
  readonly passThreshold = 40;

  student: Student = { ...INITIAL_STUDENT };
  clickCounter = 0;
  showAcademicDetails = true;
  latestInputEvent = 'None yet';
  latestDepartmentEvent = 'None yet';
  actionMessage = '';
  lastAction = 'Initial profile loaded';

  get isMarksValid(): boolean {
    const m = this.student.marks;
    return typeof m === 'number' && Number.isFinite(m) && m >= 0 && m <= 100;
  }

  get safeProgressValue(): number {
    if (!this.isMarksValid) {
      return 0;
    }
    return this.student.marks;
  }

  get displayMarks(): string {
    return this.isMarksValid ? `${this.student.marks}` : 'Invalid';
  }

  get grade(): string {
    if (!this.isMarksValid) {
      return 'Invalid';
    }
    const m = this.student.marks;
    if (m >= 90) return 'A+';
    if (m >= 80) return 'A';
    if (m >= 70) return 'B';
    if (m >= 60) return 'C';
    if (m >= this.passThreshold) return 'D';
    return 'F';
  }

  get resultStatus(): string {
    if (!this.isMarksValid) {
      return 'Invalid Marks';
    }
    return this.student.marks >= this.passThreshold ? 'PASS' : 'FAIL';
  }

  get marksErrorMessage(): string {
    const m = this.student.marks;
    if (m === null || m === undefined || (typeof m === 'string' && String(m).trim() === '')) {
      return 'Marks are required. Enter a number between 0 and 100.';
    }
    if (typeof m !== 'number' || !Number.isFinite(m)) {
      return 'Enter a valid numeric marks value (0–100).';
    }
    if (m < 0 || m > 100) {
      return 'Marks must be between 0 and 100.';
    }
    return '';
  }

  get activeLabel(): string {
    return this.student.active ? 'Active' : 'Inactive';
  }

  get actionButtonTitle(): string {
    return this.student.active
      ? `View academic details for ${this.student.studentName}`
      : 'Action disabled because student status is Inactive';
  }

  incrementCounter(): void {
    this.clickCounter += 1;
    this.lastAction = `Counter incremented to ${this.clickCounter}`;
  }

  resetCounter(): void {
    this.clickCounter = 0;
    this.lastAction = 'Counter reset to 0';
  }

  toggleStatus(): void {
    this.student.active = !this.student.active;
    if (!this.student.active) {
      this.actionMessage = '';
    }
    this.lastAction = `Student status changed to ${this.activeLabel}`;
  }

  toggleAcademicDetails(): void {
    this.showAcademicDetails = !this.showAcademicDetails;
    this.lastAction = this.showAcademicDetails
      ? 'Academic details shown'
      : 'Academic details hidden';
  }

  viewAcademicDetails(): void {
    if (!this.student.active) {
      return;
    }
    this.showAcademicDetails = true;
    this.actionMessage = `Confirmed: ${this.student.studentName} (${this.student.department}) — Marks: ${this.displayMarks}, Grade: ${this.grade}, Result: ${this.resultStatus}.`;
    this.lastAction = 'Viewed academic details';
  }

  onInputChange(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    const val = target?.value ?? '';
    this.latestInputEvent = val.trim() ? val : '(empty input)';
    this.lastAction = `Input event received: "${this.latestInputEvent}"`;
  }

  onDepartmentChange(event: Event): void {
    const target = event.target as HTMLSelectElement | null;
    const val = target?.value ?? '';
    this.latestDepartmentEvent = val || '(none)';
    this.lastAction = `Department change event: ${this.latestDepartmentEvent}`;
  }

  resetProfile(): void {
    this.student = { ...INITIAL_STUDENT };
    this.clickCounter = 0;
    this.showAcademicDetails = true;
    this.latestInputEvent = 'None yet';
    this.latestDepartmentEvent = 'None yet';
    this.actionMessage = '';
    this.lastAction = 'Profile reset to original values';
  }
}
