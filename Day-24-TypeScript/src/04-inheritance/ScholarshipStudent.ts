import { CollegeStudent } from './CollegeStudent.js';

export class ScholarshipStudent extends CollegeStudent {
  public scholarshipName: string;
  public scholarshipAmount: number;

  constructor(
    name: string,
    email: string,
    studentId: number,
    department: string,
    marks: number,
    scholarshipName: string,
    scholarshipAmount: number,
  ) {
    super(name, email, studentId, department, marks);
    if (scholarshipAmount < 0 || !Number.isFinite(scholarshipAmount)) {
      throw new RangeError('scholarshipAmount must be a non-negative finite number.');
    }
    this.scholarshipName = scholarshipName.trim();
    this.scholarshipAmount = scholarshipAmount;
  }

  public override getDetails(): string {
    return `ScholarshipStudent -> ID: ${this.studentId} | Name: ${this.name} | Dept: ${this.department} | Marks: ${this.marks} | Scholarship: ${this.scholarshipName} (INR ${this.scholarshipAmount})`;
  }
}
