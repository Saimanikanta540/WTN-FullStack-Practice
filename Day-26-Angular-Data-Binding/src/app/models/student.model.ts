export interface Student {
  studentId: number;
  studentName: string;
  department: string;
  email: string;
  marks: number;
  active: boolean;
}

export const INITIAL_STUDENT: Readonly<Student> = {
  studentId: 101,
  studentName: 'Arjun Kumar',
  department: 'CSE',
  email: 'arjun@example.com',
  marks: 92,
  active: true,
};

export const DEPARTMENT_OPTIONS: readonly string[] = [
  'CSE',
  'ECE',
  'IT',
  'EEE',
  'Mechanical',
  'Civil',
];
