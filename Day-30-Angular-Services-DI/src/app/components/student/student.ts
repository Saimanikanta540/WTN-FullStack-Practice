import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DEPARTMENT_OPTIONS, Student } from '../../models/student.model';
import { StudentService, StudentServiceError } from '../../services/student';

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

  clickCounter = 0;
  showAcademicDetails = true;
  latestInputEvent = 'None yet';
  latestDepartmentEvent = 'None yet';
  actionMessage = '';
  lastAction = 'Bound to root StudentService';
  serviceError = '';

  /**
   * Classic Constructor Dependency Injection demonstration.
   * StudentComponent no longer owns its own student collection — it reads and
   * updates the shared StudentService singleton.
   */
  constructor(readonly studentService: StudentService) {}

  get student(): Student {
    return (
      this.studentService.selectedStudent() ??
      this.studentService.students()[0] ?? {
        studentId: 0,
        studentName: 'No Student Available',
        department: 'CSE',
        email: 'none@example.com',
        marks: 0,
        active: false,
        enrollmentDate: '2025-07-15',
        courseFee: 0,
      }
    );
  }

  get hasStudent(): boolean {
    return this.studentService.totalStudents() > 0 && this.student.studentId > 0;
  }

  get isMarksValid(): boolean {
    const m = this.student.marks;
    return typeof m === 'number' && Number.isFinite(m) && m >= 0 && m <= 100;
  }

  get safeProgressValue(): number {
    return this.isMarksValid ? this.student.marks : 0;
  }

  get displayMarks(): string {
    return this.isMarksValid ? `${this.student.marks}` : 'Invalid';
  }

  get grade(): string {
    if (!this.isMarksValid) return 'Invalid';
    const m = this.student.marks;
    if (m >= 90) return 'A+';
    if (m >= 80) return 'A';
    if (m >= 70) return 'B';
    if (m >= 60) return 'C';
    if (m >= this.passThreshold) return 'D';
    return 'F';
  }

  get resultStatus(): string {
    if (!this.isMarksValid) return 'Invalid Marks';
    return this.student.marks >= this.passThreshold ? 'PASS' : 'FAIL';
  }

  get marksErrorMessage(): string {
    return this.serviceError;
  }

  get activeLabel(): string {
    return this.student.active ? 'Active' : 'Inactive';
  }

  get actionButtonTitle(): string {
    return this.student.active
      ? `View academic details for ${this.student.studentName}`
      : 'Action disabled because student status is Inactive';
  }

  updateName(value: string): void {
    this.updateField({ studentName: value }, `Updated name to "${value}"`);
  }

  updateEmail(value: string): void {
    this.updateField({ email: value }, `Updated email to "${value}"`);
  }

  updateDepartment(value: string): void {
    this.latestDepartmentEvent = value || '(none)';
    this.updateField({ department: value }, `Department change event: ${this.latestDepartmentEvent}`);
  }

  updateMarks(value: unknown): void {
    if (value === null || value === undefined || String(value).trim() === '') {
      this.serviceError = 'Marks are required. Enter a number between 0 and 100.';
      return;
    }
    const numeric = Number(value);
    if (!Number.isFinite(numeric) || numeric < 0 || numeric > 100) {
      this.serviceError = 'Marks must be between 0 and 100.';
      return;
    }
    this.updateField({ marks: numeric }, `Updated marks to ${numeric}`);
  }

  updateActive(checked: boolean): void {
    if (!checked) {
      this.actionMessage = '';
    }
    this.updateField({ active: checked }, `Student status changed to ${checked ? 'Active' : 'Inactive'}`);
  }

  private updateField(updates: Partial<Omit<Student, 'studentId'>>, note: string): void {
    if (!this.hasStudent) {
      return;
    }
    try {
      this.studentService.updateStudent(this.student.studentId, updates);
      this.serviceError = '';
      this.lastAction = note;
    } catch (err) {
      this.serviceError =
        err instanceof StudentServiceError ? err.message : 'Update rejected by StudentService.';
    }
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
    this.updateActive(!this.student.active);
  }

  toggleAcademicDetails(): void {
    this.showAcademicDetails = !this.showAcademicDetails;
    this.lastAction = this.showAcademicDetails
      ? 'Academic details shown'
      : 'Academic details hidden';
  }

  viewAcademicDetails(): void {
    if (!this.student.active || !this.hasStudent) {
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
  }

  resetProfile(): void {
    this.studentService.resetStudents();
    this.clickCounter = 0;
    this.showAcademicDetails = true;
    this.latestInputEvent = 'None yet';
    this.latestDepartmentEvent = 'None yet';
    this.actionMessage = '';
    this.serviceError = '';
    this.lastAction = 'StudentService reset to original 5 sample records';
  }
}
