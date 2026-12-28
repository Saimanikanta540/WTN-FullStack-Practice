import { TestBed } from '@angular/core/testing';
import { StudentService, StudentServiceError } from './student';
import { SAMPLE_STUDENTS } from '../data/students';
import { Student } from '../models/student.model';

describe('StudentService (Day 30)', () => {
  let service: StudentService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StudentService);
    service.resetStudents();
  });

  it('is created as a root singleton with 5 initial sample records', () => {
    const second = TestBed.inject(StudentService);
    expect(service).toBe(second);
    expect(service.instanceId).toBe(second.instanceId);
    expect(service.getStudents().length).toBe(5);
    expect(service.totalStudents()).toBe(5);
    expect(service.activeStudents()).toBe(4);
    expect(service.inactiveStudents()).toBe(1);
    expect(service.departmentCount()).toBe(3);
    expect(service.averageMarks()).toBe('86.40');
    expect(service.passedStudents()).toBe(5);
    expect(service.failedStudents()).toBe(0);
  });

  it('getStudents() and getStudentById() return defensive copies protecting internal state', () => {
    const list = service.getStudents();
    list[0].studentName = 'Mutated Outside';
    expect(service.getStudents()[0].studentName).toBe('Arjun Kumar');

    const one = service.getStudentById(101);
    expect(one?.studentName).toBe('Arjun Kumar');
    if (one) {
      one.marks = 10;
    }
    expect(service.getStudentById(101)?.marks).toBe(92);
    expect(service.getStudentById(999)).toBeUndefined();
    expect(service.getStudentById(-5)).toBeUndefined();
  });

  it('addStudent() validates, normalizes, and adds student 106 Sneha Reddy', () => {
    const sneha: Student = {
      studentId: 106,
      studentName: '  Sneha Reddy  ',
      department: 'IT',
      email: '  SNEHA@EXAMPLE.COM ',
      marks: 89,
      active: true,
      enrollmentDate: '2025-07-28',
      courseFee: 43000,
    };

    const created = service.addStudent(sneha);
    expect(created.studentId).toBe(106);
    expect(created.studentName).toBe('Sneha Reddy');
    expect(created.email).toBe('sneha@example.com');
    expect(service.totalStudents()).toBe(6);
    expect(service.activeStudents()).toBe(5);
    expect(service.getStudentById(106)?.studentName).toBe('Sneha Reddy');

    // Mutating returned object does not mutate service state
    created.marks = 0;
    expect(service.getStudentById(106)?.marks).toBe(89);
  });

  it('rejects duplicate ID, invalid name, email, marks, fee, department, and date without mutating state', () => {
    const base: Student = {
      studentId: 200,
      studentName: 'Test Student',
      department: 'CSE',
      email: 'test@example.com',
      marks: 80,
      active: true,
      enrollmentDate: '2025-07-28',
      courseFee: 40000,
    };

    const expectError = (fn: () => void, code: StudentServiceError['code']) => {
      try {
        fn();
        throw new Error(`Expected StudentServiceError(${code})`);
      } catch (err) {
        expect(err).toBeInstanceOf(StudentServiceError);
        expect((err as StudentServiceError).code).toBe(code);
      }
    };

    expectError(() => service.addStudent({ ...base, studentId: 101 }), 'DUPLICATE_ID');
    expectError(() => service.addStudent({ ...base, studentId: -1 }), 'INVALID_ID');
    expectError(() => service.addStudent({ ...base, studentName: '   ' }), 'INVALID_NAME');
    expectError(() => service.addStudent({ ...base, department: 'BIO' }), 'INVALID_DEPARTMENT');
    expectError(() => service.addStudent({ ...base, email: 'not-an-email' }), 'INVALID_EMAIL');
    expectError(() => service.addStudent({ ...base, marks: 105 }), 'INVALID_MARKS');
    expectError(() => service.addStudent({ ...base, marks: -2 }), 'INVALID_MARKS');
    expectError(() => service.addStudent({ ...base, courseFee: -100 }), 'INVALID_FEE');
    expectError(() => service.addStudent({ ...base, enrollmentDate: '2025-02-30' }), 'INVALID_DATE');
    expect(service.totalStudents()).toBe(5);
  });

  it('updateStudent() updates immutably, preserves studentId, and rejects missing ID', () => {
    const updated = service.updateStudent(101, {
      marks: 98,
      department: 'IT',
      ...({ studentId: 999 } as Partial<Student>),
    });
    expect(updated.studentId).toBe(101);
    expect(updated.marks).toBe(98);
    expect(updated.department).toBe('IT');
    expect(service.getStudentById(999)).toBeUndefined();
    expect(service.getStudentById(101)?.marks).toBe(98);
    // Original SAMPLE_STUDENTS remains untouched
    expect(SAMPLE_STUDENTS[0].marks).toBe(92);

    expect(() => service.updateStudent(999, { marks: 50 })).toThrow(StudentServiceError);
  });

  it('deleteStudent() removes matching record, handles missing ID, and clears selection if deleted', () => {
    service.selectStudent(101);
    expect(service.deleteStudent(999)).toBe(false);
    expect(service.deleteStudent(101)).toBe(true);
    expect(service.totalStudents()).toBe(4);
    expect(service.getStudentById(101)).toBeUndefined();
    expect(service.selectedStudentId()).toBeNull();
    expect(service.deleteStudent(101)).toBe(false);
  });

  it('handles empty collection safely in computed statistics and restores via resetStudents()', () => {
    for (const s of service.getStudents()) {
      service.deleteStudent(s.studentId);
    }
    expect(service.totalStudents()).toBe(0);
    expect(service.averageMarks()).toBe('0.00');
    expect(service.departmentCount()).toBe(0);
    expect(service.passedStudents()).toBe(0);
    expect(service.failedStudents()).toBe(0);

    service.resetStudents();
    expect(service.totalStudents()).toBe(5);
    expect(service.averageMarks()).toBe('86.40');
    expect(service.getStudentById(101)?.marks).toBe(92);
  });

  it('supports department filter and case-insensitive search helpers', () => {
    expect(service.getStudentsByDepartment('CSE').length).toBe(3);
    expect(service.getStudentsByDepartment('EEE').length).toBe(0);
    expect(service.searchStudents('priya').length).toBe(1);
    expect(service.searchStudents('104')[0]?.studentName).toBe('Ananya Reddy');
    expect(service.searchStudents('   ').length).toBe(5);
  });
});
