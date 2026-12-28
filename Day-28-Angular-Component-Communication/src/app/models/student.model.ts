export interface Student {
  studentId: number;
  studentName: string;
  department: string;
  email: string;
  marks: number;
  active: boolean;
  enrollmentDate: string;
  courseFee: number;
}

export const DEPARTMENT_OPTIONS: readonly string[] = [
  'CSE',
  'ECE',
  'IT',
  'EEE',
  'Mechanical',
  'Civil',
];

export const INITIAL_STUDENT: Readonly<Student> = {
  studentId: 101,
  studentName: 'Arjun Kumar',
  department: 'CSE',
  email: 'arjun@example.com',
  marks: 92,
  active: true,
  enrollmentDate: '2025-07-15',
  courseFee: 45000,
};

export function calculateStudentGrade(marks: number): string {
  if (typeof marks !== 'number' || !Number.isFinite(marks) || marks < 0 || marks > 100) {
    return 'Invalid';
  }
  if (marks >= 90) return 'A+';
  if (marks >= 80) return 'A';
  if (marks >= 70) return 'B';
  if (marks >= 60) return 'C';
  if (marks >= 40) return 'D';
  return 'F';
}

export function getMarksBarColor(marks: number): string {
  if (typeof marks !== 'number' || !Number.isFinite(marks) || marks < 0 || marks > 100) {
    return '#94a3b8';
  }
  if (marks >= 90) return '#15803d';
  if (marks >= 75) return '#2563eb';
  if (marks >= 40) return '#d97706';
  return '#dc2626';
}
