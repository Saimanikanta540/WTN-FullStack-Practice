import { PASS_MARK } from './conditions.js';

export interface SimpleStudentRecord {
  studentId: number;
  studentName: string;
  marks: number;
}

export interface MarksStats {
  count: number;
  total: number;
  average: number;
  highest: number;
  lowest: number;
  passedCount: number;
}

export function computeMarksStats(marksList: readonly number[]): MarksStats | null {
  if (marksList.length === 0) {
    return null;
  }
  const total = marksList.reduce((acc, score) => acc + score, 0);
  const highest = Math.max(...marksList);
  const lowest = Math.min(...marksList);
  const passedCount = marksList.filter((score) => score >= PASS_MARK).length;

  return {
    count: marksList.length,
    total,
    average: Number((total / marksList.length).toFixed(2)),
    highest,
    lowest,
    passedCount,
  };
}

export function runArraysDemo(): void {
  const names: string[] = ['Arjun Kumar', 'Priya Sharma', 'Rahul Varma'];
  names.push('Ananya Reddy');

  const marks: number[] = [92, 88, 85, 91, 76];
  const bonusPoints: Array<number> = [2, 1, 3, 2, 4];

  const records: SimpleStudentRecord[] = [
    { studentId: 101, studentName: 'Arjun Kumar', marks: 92 },
    { studentId: 102, studentName: 'Priya Sharma', marks: 88 },
    { studentId: 103, studentName: 'Rahul Varma', marks: 85 },
    { studentId: 104, studentName: 'Ananya Reddy', marks: 91 },
    { studentId: 105, studentName: 'Kiran Rao', marks: 76 },
  ];

  // Readonly array (cannot call push/pop on it)
  const lockedDepartments: readonly string[] = ['CSE', 'ECE', 'IT'];

  // Tuple [studentId, studentName, marks]
  const topStudentTuple: [number, string, number] = [101, 'Arjun Kumar', 92];

  const uppercaseNames = names.map((name) => name.toUpperCase());
  const distinctions = records.filter((student) => student.marks >= 90);
  const foundStudent = records.find((student) => student.studentId === 103);
  const stats = computeMarksStats(marks);

  console.log('--- Arrays & Tuples ---');
  console.log('Student names (after push):', uppercaseNames.join(', '));
  console.log('Bonus points (Array<number>):', bonusPoints.join(', '));
  console.log('Readonly departments:', lockedDepartments.join(', '));
  console.log('Top student tuple:', topStudentTuple);
  console.log('Distinction students (>=90):', distinctions.map((s) => `${s.studentName} (${s.marks})`).join(', '));
  console.log('Found student ID 103:', foundStudent ? foundStudent.studentName : 'Not found');
  if (stats) {
    console.log(
      `Stats -> Total: ${stats.total}, Average: ${stats.average}, Highest: ${stats.highest}, Lowest: ${stats.lowest}, Passed: ${stats.passedCount}`,
    );
  }
}

if (process.argv[1]?.endsWith('arrays.js')) {
  runArraysDemo();
}
