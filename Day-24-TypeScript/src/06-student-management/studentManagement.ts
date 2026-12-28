import { Student } from '../03-classes/Student.js';

export function createSampleStudents(): Student[] {
  return [
    new Student(101, 'Arjun Kumar', 'CSE', 'arjun@example.com', 92),
    new Student(102, 'Priya Sharma', 'ECE', 'priya@example.com', 88),
    new Student(103, 'Rahul Varma', 'CSE', 'rahul@example.com', 85),
    new Student(104, 'Ananya Reddy', 'IT', 'ananya@example.com', 91),
    new Student(105, 'Kiran Rao', 'CSE', 'kiran@example.com', 76),
  ];
}

export function findStudentById(students: readonly Student[], studentId: number): Student | undefined {
  return students.find((student) => student.studentId === studentId);
}

export function searchStudentsByName(students: readonly Student[], query: string): Student[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return [...students];
  }
  return students.filter((student) =>
    student.studentName.toLowerCase().includes(normalized),
  );
}

export function filterStudentsByDepartment(
  students: readonly Student[],
  department: string,
): Student[] {
  const normalized = department.trim().toLowerCase();
  if (!normalized) {
    return [...students];
  }
  return students.filter((student) => student.department.toLowerCase() === normalized);
}

export function sortStudentsByMarks(
  students: readonly Student[],
  direction: 'asc' | 'desc' = 'desc',
): Student[] {
  // Non-mutating sort using shallow copy
  return [...students].sort((a, b) =>
    direction === 'asc' ? a.marks - b.marks : b.marks - a.marks,
  );
}

export interface StudentStatistics {
  totalStudents: number;
  departmentCount: number;
  averageMarks: number | null;
  highestMarks: number | null;
  highestStudentName: string | null;
  lowestMarks: number | null;
  lowestStudentName: string | null;
  passedCount: number;
  failedCount: number;
}

export function calculateStudentStatistics(students: readonly Student[]): StudentStatistics {
  if (students.length === 0) {
    return {
      totalStudents: 0,
      departmentCount: 0,
      averageMarks: null,
      highestMarks: null,
      highestStudentName: null,
      lowestMarks: null,
      lowestStudentName: null,
      passedCount: 0,
      failedCount: 0,
    };
  }

  const departments = new Set(students.map((s) => s.department));
  const totalMarks = students.reduce((sum, s) => sum + s.marks, 0);
  const highest = students.reduce((best, curr) => (curr.marks > best.marks ? curr : best));
  const lowest = students.reduce((min, curr) => (curr.marks < min.marks ? curr : min));
  const passedCount = students.filter((s) => s.isPassed()).length;

  return {
    totalStudents: students.length,
    departmentCount: departments.size,
    averageMarks: Number((totalMarks / students.length).toFixed(2)),
    highestMarks: highest.marks,
    highestStudentName: highest.studentName,
    lowestMarks: lowest.marks,
    lowestStudentName: lowest.studentName,
    passedCount,
    failedCount: students.length - passedCount,
  };
}

export function displayAllStudents(students: readonly Student[]): void {
  console.table(students.map((student) => student.toTableRow()));
}

export function runStudentManagementDemo(): void {
  const students: Student[] = createSampleStudents();

  console.log('--- All Students (console.table) ---');
  displayAllStudents(students);

  console.log('--- Search & Filter ---');
  const found = findStudentById(students, 103);
  console.log('Find ID 103:', found ? found.getDetails() : 'Not found');
  console.log('Find ID 999:', findStudentById(students, 999) ?? 'Not found');
  console.log(
    'Search name "an":',
    searchStudentsByName(students, 'an').map((s) => s.studentName).join(', '),
  );
  console.log(
    'Filter dept "CSE":',
    filterStudentsByDepartment(students, 'CSE').map((s) => s.studentName).join(', '),
  );
  console.log(
    'Sorted by marks (desc, non-mutating):',
    sortStudentsByMarks(students, 'desc').map((s) => `${s.studentName} (${s.marks})`).join(', '),
  );
  console.log(
    'Original order preserved:',
    students.map((s) => s.studentId).join(', '),
  );

  console.log('\n--- Student Statistics ---');
  const stats = calculateStudentStatistics(students);
  console.log(`Total students: ${stats.totalStudents}`);
  console.log(`Departments: ${stats.departmentCount}`);
  console.log(`Average marks: ${stats.averageMarks}`);
  console.log(`Highest marks: ${stats.highestMarks} (${stats.highestStudentName})`);
  console.log(`Lowest marks: ${stats.lowestMarks} (${stats.lowestStudentName})`);
  console.log(`Passed: ${stats.passedCount}`);
  console.log(`Failed: ${stats.failedCount}`);
}

if (process.argv[1]?.endsWith('studentManagement.js')) {
  runStudentManagementDemo();
}
