import { Component } from '@angular/core';
import { Student } from '../../models/student.model';

@Component({
  selector: 'app-student',
  imports: [],
  templateUrl: './student.html',
  styleUrl: './student.css',
})
export class StudentComponent {
  readonly student: Student = {
    studentId: 101,
    studentName: 'Arjun Kumar',
    department: 'CSE',
    email: 'arjun@example.com',
    marks: 92,
  };
}
