import { assertValidMarks, calculateGrade, isPassed, type Grade } from '../02-fundamentals/conditions.js';

export class Student {
  public readonly studentId: number;
  public studentName: string;
  protected _department: string;
  private _email: string;
  private _marks: number;

  constructor(
    studentId: number,
    studentName: string,
    department: string,
    email: string,
    marks: number,
  ) {
    if (!Number.isInteger(studentId) || studentId <= 0) {
      throw new RangeError(`studentId must be a positive integer. Received: ${studentId}`);
    }
    if (!studentName.trim()) {
      throw new Error('studentName cannot be empty.');
    }
    if (!department.trim()) {
      throw new Error('department cannot be empty.');
    }
    if (!email.trim()) {
      throw new Error('email cannot be empty.');
    }
    assertValidMarks(marks);

    this.studentId = studentId;
    this.studentName = studentName.trim();
    this._department = department.trim();
    this._email = email.trim();
    this._marks = marks;
  }

  public get department(): string {
    return this._department;
  }

  public get email(): string {
    return this._email;
  }

  public get marks(): number {
    return this._marks;
  }

  public getDetails(): string {
    return `ID: ${this.studentId} | Name: ${this.studentName} | Dept: ${this._department} | Email: ${this._email} | Marks: ${this._marks} | Grade: ${this.getGrade()} | Status: ${this.isPassed() ? 'PASS' : 'FAIL'}`;
  }

  public displayDetails(): void {
    console.log(this.getDetails());
  }

  public getGrade(): Grade {
    return calculateGrade(this._marks);
  }

  public isPassed(): boolean {
    return isPassed(this._marks);
  }

  public updateMarks(newMarks: number): void {
    // Validate BEFORE mutating internal state so invalid values cannot corrupt the object
    assertValidMarks(newMarks);
    this._marks = newMarks;
  }

  public toTableRow(): {
    studentId: number;
    studentName: string;
    department: string;
    email: string;
    marks: number;
    grade: Grade;
    status: string;
  } {
    return {
      studentId: this.studentId,
      studentName: this.studentName,
      department: this._department,
      email: this._email,
      marks: this._marks,
      grade: this.getGrade(),
      status: this.isPassed() ? 'PASS' : 'FAIL',
    };
  }
}
