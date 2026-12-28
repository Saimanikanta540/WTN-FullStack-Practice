import { assertValidMarks } from '../02-fundamentals/conditions.js';
import { Person } from './Person.js';

export class CollegeStudent extends Person {
  public readonly studentId: number;
  protected department: string;
  protected marks: number;

  constructor(
    name: string,
    email: string,
    studentId: number,
    department: string,
    marks: number,
  ) {
    super(name, email);
    assertValidMarks(marks);
    this.studentId = studentId;
    this.department = department.trim();
    this.marks = marks;
  }

  public override getDetails(): string {
    return `CollegeStudent -> ID: ${this.studentId} | Name: ${this.name} | Dept: ${this.department} | Email: ${this.email} | Marks: ${this.marks}`;
  }
}
