import { Injectable, computed, signal } from '@angular/core';
import {
  DEPARTMENT_OPTIONS,
  Student,
  calculateStudentGrade,
} from '../models/student.model';
import { SAMPLE_STUDENTS } from '../data/students';

export type StudentServiceErrorCode =
  | 'INVALID_ID'
  | 'DUPLICATE_ID'
  | 'NOT_FOUND'
  | 'INVALID_NAME'
  | 'INVALID_DEPARTMENT'
  | 'INVALID_EMAIL'
  | 'INVALID_MARKS'
  | 'INVALID_FEE'
  | 'INVALID_DATE'
  | 'INVALID_STATUS';

export class StudentServiceError extends Error {
  readonly code: StudentServiceErrorCode;

  constructor(code: StudentServiceErrorCode, message: string) {
    super(message);
    this.name = 'StudentServiceError';
    this.code = code;
  }
}

export const PASS_THRESHOLD = 40;
const BASIC_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

let nextServiceInstanceId = 1;

function cloneStudent(student: Student): Student {
  return { ...student };
}

function isValidDateString(value: string): boolean {
  const trimmed = value.trim();
  const isoMatch = ISO_DATE_PATTERN.exec(trimmed);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }
  const parsed = Date.parse(trimmed);
  return Number.isFinite(parsed);
}

@Injectable({
  providedIn: 'root',
})
export class StudentService {
  readonly instanceId = `ROOT-SVC-${nextServiceInstanceId++}`;

  private readonly studentsState = signal<readonly Student[]>(
    SAMPLE_STUDENTS.map(cloneStudent),
  );

  private readonly selectedStudentIdState = signal<number | null>(
    SAMPLE_STUDENTS[0]?.studentId ?? null,
  );

  readonly lastOperation = signal<string>(
    'Initialized StudentService with 5 fictional sample records.',
  );

  /** Read-only reactive snapshot of all students (defensive copies). */
  readonly students = computed<readonly Student[]>(() =>
    this.studentsState().map(cloneStudent),
  );

  readonly selectedStudentId = this.selectedStudentIdState.asReadonly();

  readonly selectedStudent = computed<Student | undefined>(() => {
    const id = this.selectedStudentIdState();
    if (id === null) {
      return undefined;
    }
    const found = this.studentsState().find((s) => s.studentId === id);
    return found ? cloneStudent(found) : undefined;
  });

  readonly totalStudents = computed<number>(() => this.studentsState().length);

  readonly activeStudents = computed<number>(
    () => this.studentsState().filter((s) => s.active).length,
  );

  readonly inactiveStudents = computed<number>(
    () => this.studentsState().filter((s) => !s.active).length,
  );

  readonly departmentCount = computed<number>(
    () => new Set(this.studentsState().map((s) => s.department)).size,
  );

  readonly averageMarks = computed<string>(() => {
    const list = this.studentsState();
    if (list.length === 0) {
      return '0.00';
    }
    const sum = list.reduce((acc, s) => acc + s.marks, 0);
    return (sum / list.length).toFixed(2);
  });

  readonly passedStudents = computed<number>(
    () => this.studentsState().filter((s) => s.marks >= PASS_THRESHOLD).length,
  );

  readonly failedStudents = computed<number>(
    () => this.studentsState().filter((s) => s.marks < PASS_THRESHOLD).length,
  );

  /** Retrieve defensive copies of all current student records. */
  getStudents(): Student[] {
    return this.studentsState().map(cloneStudent);
  }

  /** Retrieve a defensive copy of one student by ID, or undefined when missing. */
  getStudentById(id: number): Student | undefined {
    if (!Number.isInteger(id) || id <= 0) {
      return undefined;
    }
    const found = this.studentsState().find((student) => student.studentId === id);
    return found ? cloneStudent(found) : undefined;
  }

  /** Validate, normalize, and immutably add a new student record. */
  addStudent(student: Student): Student {
    const normalized = this.normalizeAndValidate(student);

    if (this.studentsState().some((existing) => existing.studentId === normalized.studentId)) {
      throw new StudentServiceError(
        'DUPLICATE_ID',
        `Student ID ${normalized.studentId} already exists. Student IDs must be unique.`,
      );
    }

    this.studentsState.update((current) => [...current, normalized]);
    this.selectedStudentIdState.set(normalized.studentId);
    this.lastOperation.set(
      `Added student #${normalized.studentId} ${normalized.studentName} (${normalized.department}, ${normalized.marks} marks).`,
    );
    return cloneStudent(normalized);
  }

  /** Immutably update an existing student while preserving the original studentId. */
  updateStudent(
    id: number,
    updates: Partial<Omit<Student, 'studentId'>>,
  ): Student {
    if (!Number.isInteger(id) || id <= 0) {
      throw new StudentServiceError(
        'INVALID_ID',
        'Student ID must be a positive integer.',
      );
    }

    const index = this.studentsState().findIndex((s) => s.studentId === id);
    if (index === -1) {
      throw new StudentServiceError(
        'NOT_FOUND',
        `Student with ID ${id} was not found.`,
      );
    }

    const existing = this.studentsState()[index];
    const safeUpdates = { ...updates } as Partial<Student>;
    // Never allow callers to alter the immutable studentId
    delete safeUpdates.studentId;

    const merged: Student = {
      ...existing,
      ...safeUpdates,
      studentId: existing.studentId,
    };

    const normalized = this.normalizeAndValidate(merged);

    this.studentsState.update((current) =>
      current.map((student) => (student.studentId === id ? normalized : student)),
    );
    this.lastOperation.set(
      `Updated student #${normalized.studentId} ${normalized.studentName} (${normalized.department}, ${normalized.marks} marks, Grade ${calculateStudentGrade(normalized.marks)}).`,
    );
    return cloneStudent(normalized);
  }

  /** Delete one student by ID. Returns true when deleted, false when missing. */
  deleteStudent(id: number): boolean {
    if (!Number.isInteger(id) || id <= 0) {
      return false;
    }

    const target = this.studentsState().find((s) => s.studentId === id);
    if (!target) {
      return false;
    }

    this.studentsState.update((current) =>
      current.filter((student) => student.studentId !== id),
    );

    if (this.selectedStudentIdState() === id) {
      this.selectedStudentIdState.set(null);
    }

    this.lastOperation.set(
      `Deleted student #${target.studentId} ${target.studentName}. Remaining records: ${this.studentsState().length}.`,
    );
    return true;
  }

  /** Restore independent copies of the original 5 fictional sample students. */
  resetStudents(): void {
    this.studentsState.set(SAMPLE_STUDENTS.map(cloneStudent));
    this.selectedStudentIdState.set(SAMPLE_STUDENTS[0]?.studentId ?? null);
    this.lastOperation.set('Sample student data reset to the original 5 records.');
  }

  /** Select a student by ID for shared viewing across components. */
  selectStudent(id: number | null): boolean {
    if (id === null) {
      this.selectedStudentIdState.set(null);
      return true;
    }
    const exists = this.studentsState().some((s) => s.studentId === id);
    if (!exists) {
      return false;
    }
    this.selectedStudentIdState.set(id);
    return true;
  }

  getStudentsByDepartment(department: string): Student[] {
    const target = department.trim().toLowerCase();
    return this.studentsState()
      .filter((s) => s.department.toLowerCase() === target)
      .map(cloneStudent);
  }

  searchStudents(query: string): Student[] {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return this.getStudents();
    }
    return this.studentsState()
      .filter(
        (s) =>
          s.studentName.toLowerCase().includes(normalized) ||
          String(s.studentId).includes(normalized) ||
          s.department.toLowerCase().includes(normalized),
      )
      .map(cloneStudent);
  }

  private normalizeAndValidate(student: Student): Student {
    const id = Number(student.studentId);
    if (!Number.isInteger(id) || id <= 0) {
      throw new StudentServiceError(
        'INVALID_ID',
        'Student ID must be a positive whole number.',
      );
    }

    const name = typeof student.studentName === 'string' ? student.studentName.trim() : '';
    if (!name) {
      throw new StudentServiceError('INVALID_NAME', 'Student name is required.');
    }

    const department =
      typeof student.department === 'string' ? student.department.trim() : '';
    if (!DEPARTMENT_OPTIONS.includes(department)) {
      throw new StudentServiceError(
        'INVALID_DEPARTMENT',
        `Department must be one of: ${DEPARTMENT_OPTIONS.join(', ')}.`,
      );
    }

    const email = typeof student.email === 'string' ? student.email.trim().toLowerCase() : '';
    if (!BASIC_EMAIL_PATTERN.test(email)) {
      throw new StudentServiceError(
        'INVALID_EMAIL',
        'Enter a valid email address (for example: name@example.com).',
      );
    }

    const rawMarks = student.marks;
    if (
      rawMarks === null ||
      rawMarks === undefined ||
      (typeof rawMarks === 'string' && String(rawMarks).trim() === '')
    ) {
      throw new StudentServiceError(
        'INVALID_MARKS',
        'Marks are required and must be between 0 and 100.',
      );
    }
    const marks = Number(rawMarks);
    if (!Number.isFinite(marks) || marks < 0 || marks > 100) {
      throw new StudentServiceError(
        'INVALID_MARKS',
        'Marks must be a finite number between 0 and 100.',
      );
    }

    const rawFee = student.courseFee;
    if (
      rawFee === null ||
      rawFee === undefined ||
      (typeof rawFee === 'string' && String(rawFee).trim() === '')
    ) {
      throw new StudentServiceError(
        'INVALID_FEE',
        'Course fee is required and must be non-negative.',
      );
    }
    const courseFee = Number(rawFee);
    if (!Number.isFinite(courseFee) || courseFee < 0) {
      throw new StudentServiceError(
        'INVALID_FEE',
        'Course fee must be a finite non-negative amount.',
      );
    }

    const enrollmentDate =
      typeof student.enrollmentDate === 'string' ? student.enrollmentDate.trim() : '';
    if (!enrollmentDate || !isValidDateString(enrollmentDate)) {
      throw new StudentServiceError(
        'INVALID_DATE',
        'Enrollment date must be a valid date (YYYY-MM-DD).',
      );
    }

    if (typeof student.active !== 'boolean') {
      throw new StudentServiceError(
        'INVALID_STATUS',
        'Active status must be a boolean value.',
      );
    }

    return {
      studentId: id,
      studentName: name,
      department,
      email,
      marks: Math.round(marks * 100) / 100,
      active: student.active,
      enrollmentDate,
      courseFee: Math.round(courseFee * 100) / 100,
    };
  }
}
