import { Injectable, computed, signal } from '@angular/core';
import { Student } from '../models/student.model';
import { SAMPLE_STUDENTS } from '../data/students';

let nextDemoId = 1;

/**
 * Isolated in-memory demo service retained solely for the /learning archive
 * (Days 26–30 demonstrations). Never interacts with MySQL or the Spring Boot API.
 */
@Injectable({
  providedIn: 'root',
})
export class DemoStudentService {
  readonly instanceId = `DEMO-SVC-${nextDemoId++}`;

  private readonly studentsState = signal<readonly Student[]>(
    SAMPLE_STUDENTS.map((s) => ({ ...s })),
  );

  private readonly selectedStudentIdState = signal<number | null>(
    SAMPLE_STUDENTS[0]?.studentId ?? null,
  );

  readonly lastOperation = signal<string>(
    'Initialized isolated in-memory DemoStudentService (Learning Lab only).',
  );

  readonly students = computed<readonly Student[]>(() =>
    this.studentsState().map((s) => ({ ...s })),
  );

  readonly selectedStudentId = this.selectedStudentIdState.asReadonly();

  readonly selectedStudent = computed<Student | undefined>(() => {
    const id = this.selectedStudentIdState();
    if (id === null) return undefined;
    const found = this.studentsState().find((s) => s.studentId === id);
    return found ? { ...found } : undefined;
  });

  readonly totalStudents = computed(() => this.studentsState().length);
  readonly activeStudents = computed(() => this.studentsState().filter((s) => s.active).length);

  updateStudent(id: number, updates: Partial<Omit<Student, 'studentId'>>): Student {
    const existing = this.studentsState().find((s) => s.studentId === id);
    if (!existing) {
      throw new Error(`Demo student ${id} not found`);
    }
    const merged: Student = { ...existing, ...updates, studentId: id };
    this.studentsState.update((list) =>
      list.map((s) => (s.studentId === id ? merged : s)),
    );
    this.lastOperation.set(`Updated demo student #${id} (in-memory only).`);
    return { ...merged };
  }

  resetStudents(): void {
    this.studentsState.set(SAMPLE_STUDENTS.map((s) => ({ ...s })));
    this.selectedStudentIdState.set(SAMPLE_STUDENTS[0]?.studentId ?? null);
    this.lastOperation.set('DemoStudentService reset to 5 fictional records.');
  }
}
