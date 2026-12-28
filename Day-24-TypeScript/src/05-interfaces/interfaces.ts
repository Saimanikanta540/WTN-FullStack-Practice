import { calculateGrade, isPassed, type Grade } from '../02-fundamentals/conditions.js';

export interface IStudent {
  readonly studentId: number;
  studentName: string;
  department: string;
  email: string;
  marks: number;
}

export interface IAcademicRecord extends IStudent {
  grade: Grade;
  remarks?: string; // optional property
}

export interface IScholarshipStudent extends IStudent {
  scholarshipName: string;
  scholarshipAmount: number;
}

export interface IStudentOperations {
  getSummary(): string;
  hasPassed(): boolean;
  computeGrade(): Grade;
}

export class ManagedStudentRecord implements IStudent, IStudentOperations {
  public readonly studentId: number;
  public studentName: string;
  public department: string;
  public email: string;
  public marks: number;

  constructor(data: IStudent) {
    this.studentId = data.studentId;
    this.studentName = data.studentName;
    this.department = data.department;
    this.email = data.email;
    this.marks = data.marks;
  }

  public computeGrade(): Grade {
    return calculateGrade(this.marks);
  }

  public hasPassed(): boolean {
    return isPassed(this.marks);
  }

  public getSummary(): string {
    return `[#${this.studentId}] ${this.studentName} (${this.department}) -> ${this.marks} (${this.computeGrade()})`;
  }
}

export function formatStudentContract(student: IStudent): string {
  return `${student.studentId}: ${student.studentName} — ${student.department} (${student.marks}%)`;
}

export function runInterfacesDemo(): void {
  const plainRecord: IAcademicRecord = {
    studentId: 101,
    studentName: 'Arjun Kumar',
    department: 'CSE',
    email: 'arjun@example.com',
    marks: 92,
    grade: calculateGrade(92),
    remarks: 'Top scorer',
  };

  const scholar: IScholarshipStudent = {
    studentId: 104,
    studentName: 'Ananya Reddy',
    department: 'IT',
    email: 'ananya@example.com',
    marks: 91,
    scholarshipName: 'WTN Merit Grant',
    scholarshipAmount: 40000,
  };

  const managed = new ManagedStudentRecord({
    studentId: 102,
    studentName: 'Priya Sharma',
    department: 'ECE',
    email: 'priya@example.com',
    marks: 88,
  });

  console.log('--- Interfaces ---');
  console.log('IAcademicRecord:', formatStudentContract(plainRecord), `| Grade: ${plainRecord.grade} | Remarks: ${plainRecord.remarks}`);
  console.log('IScholarshipStudent:', formatStudentContract(scholar), `| Scholarship: ${scholar.scholarshipName}`);
  console.log('ManagedStudentRecord (implements IStudent, IStudentOperations):', managed.getSummary());
  console.log('Passed:', managed.hasPassed());
  console.log('Note: TypeScript interfaces are erased during compilation and do not exist at JS runtime.');
}

if (process.argv[1]?.endsWith('interfaces.js')) {
  runInterfacesDemo();
}
