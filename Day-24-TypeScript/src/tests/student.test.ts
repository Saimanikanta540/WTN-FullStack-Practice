import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateGrade, isPassed } from '../02-fundamentals/conditions.js';
import { addMarks, calculateAverage, formatStudentName } from '../02-fundamentals/functions.js';
import { computeMarksStats } from '../02-fundamentals/arrays.js';
import { Student } from '../03-classes/Student.js';
import { Person } from '../04-inheritance/Person.js';
import { CollegeStudent } from '../04-inheritance/CollegeStudent.js';
import { ScholarshipStudent } from '../04-inheritance/ScholarshipStudent.js';
import {
  ManagedStudentRecord,
  formatStudentContract,
} from '../05-interfaces/interfaces.js';
import {
  calculateStudentStatistics,
  createSampleStudents,
  filterStudentsByDepartment,
  findStudentById,
  searchStudentsByName,
  sortStudentsByMarks,
} from '../06-student-management/studentManagement.js';

describe('Grading & Validation Boundaries', () => {
  const boundaries: Array<[number, string, boolean]> = [
    [0, 'F', false],
    [39, 'F', false],
    [39.9, 'F', false],
    [40, 'D', true],
    [59, 'D', true],
    [59.5, 'D', true],
    [60, 'C', true],
    [69, 'C', true],
    [69.9, 'C', true],
    [70, 'B', true],
    [79, 'B', true],
    [80, 'A', true],
    [89, 'A', true],
    [89.9, 'A', true],
    [90, 'A+', true],
    [100, 'A+', true],
  ];

  it('classifies all required numeric and decimal boundaries accurately', () => {
    for (const [marks, expectedGrade, expectedPass] of boundaries) {
      assert.equal(calculateGrade(marks), expectedGrade, `Grade mismatch for ${marks}`);
      assert.equal(isPassed(marks), expectedPass, `Pass mismatch for ${marks}`);
    }
  });

  it('rejects negative, >100, NaN, and Infinity marks', () => {
    for (const invalid of [-1, -0.01, 100.01, 101, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      assert.throws(() => calculateGrade(invalid), RangeError);
      assert.throws(() => isPassed(invalid), RangeError);
    }
  });

  it('handles empty arrays safely in functions and stats', () => {
    assert.equal(addMarks(), 0);
    assert.equal(calculateAverage([]), null);
    assert.equal(computeMarksStats([]), null);
    assert.equal(formatStudentName('Arjun', 'Kumar'), 'Student: Arjun Kumar');
    assert.equal(formatStudentName('Priya', undefined, 'Scholar'), 'Scholar: Priya');
  });
});

describe('Student Class', () => {
  it('constructs valid student and computes details, grade, and pass status', () => {
    const student = new Student(101, 'Arjun Kumar', 'CSE', 'arjun@example.com', 92);
    assert.equal(student.studentId, 101);
    assert.equal(student.studentName, 'Arjun Kumar');
    assert.equal(student.department, 'CSE');
    assert.equal(student.email, 'arjun@example.com');
    assert.equal(student.marks, 92);
    assert.equal(student.getGrade(), 'A+');
    assert.equal(student.isPassed(), true);
    assert.match(student.getDetails(), /Arjun Kumar/);
  });

  it('rejects invalid marks in constructor and preserves state on failed updateMarks', () => {
    assert.throws(() => new Student(101, 'Bad', 'CSE', 'bad@example.com', 150), RangeError);
    const student = new Student(105, 'Kiran Rao', 'CSE', 'kiran@example.com', 76);
    assert.throws(() => student.updateMarks(-5), RangeError);
    assert.throws(() => student.updateMarks(Number.NaN), RangeError);
    assert.equal(student.marks, 76);
    student.updateMarks(88);
    assert.equal(student.marks, 88);
    assert.equal(student.getGrade(), 'A');
  });
});

describe('Inheritance & Polymorphism', () => {
  it('overrides getDetails() across Person, CollegeStudent, and ScholarshipStudent', () => {
    const people: Person[] = [
      new Person('Dr. Meena Rao', 'meena@example.com'),
      new CollegeStudent('Rahul Varma', 'rahul@example.com', 103, 'CSE', 85),
      new ScholarshipStudent('Ananya Reddy', 'ananya@example.com', 104, 'IT', 91, 'Merit Grant', 50000),
    ];

    assert.match(people[0].getDetails(), /^Person ->/);
    assert.match(people[1].getDetails(), /^CollegeStudent ->/);
    assert.match(people[2].getDetails(), /^ScholarshipStudent ->.*Merit Grant/);
  });
});

describe('Interfaces', () => {
  it('supports interface typing and implementing classes', () => {
    const managed = new ManagedStudentRecord({
      studentId: 102,
      studentName: 'Priya Sharma',
      department: 'ECE',
      email: 'priya@example.com',
      marks: 88,
    });
    assert.equal(managed.computeGrade(), 'A');
    assert.equal(managed.hasPassed(), true);
    assert.match(formatStudentContract(managed), /102: Priya Sharma/);
  });
});

describe('Student Management (Exercise 6)', () => {
  it('returns exact expected statistics for the five sample students', () => {
    const students = createSampleStudents();
    const stats = calculateStudentStatistics(students);
    assert.equal(stats.totalStudents, 5);
    assert.equal(stats.departmentCount, 3);
    assert.equal(stats.averageMarks, 86.4);
    assert.equal(stats.highestMarks, 92);
    assert.equal(stats.highestStudentName, 'Arjun Kumar');
    assert.equal(stats.lowestMarks, 76);
    assert.equal(stats.lowestStudentName, 'Kiran Rao');
    assert.equal(stats.passedCount, 5);
    assert.equal(stats.failedCount, 0);
  });

  it('supports lookup, case-insensitive search, department filter, and non-mutating sort', () => {
    const students = createSampleStudents();
    const originalIds = students.map((s) => s.studentId);

    assert.equal(findStudentById(students, 103)?.studentName, 'Rahul Varma');
    assert.equal(findStudentById(students, 999), undefined);

    const searchMatches = searchStudentsByName(students, 'AN');
    assert.deepEqual(
      searchMatches.map((s) => s.studentName),
      ['Ananya Reddy', 'Kiran Rao'],
    );

    const cse = filterStudentsByDepartment(students, 'cse');
    assert.equal(cse.length, 3);

    const sortedDesc = sortStudentsByMarks(students, 'desc');
    assert.equal(sortedDesc[0].studentName, 'Arjun Kumar');
    assert.equal(sortedDesc[sortedDesc.length - 1].studentName, 'Kiran Rao');
    assert.deepEqual(students.map((s) => s.studentId), originalIds);
  });

  it('handles empty student list safely', () => {
    const stats = calculateStudentStatistics([]);
    assert.equal(stats.totalStudents, 0);
    assert.equal(stats.averageMarks, null);
    assert.equal(stats.highestMarks, null);
    assert.equal(stats.lowestMarks, null);
  });
});
