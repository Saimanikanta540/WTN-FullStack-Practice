import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-student-summary',
  imports: [],
  templateUrl: './student-summary.html',
  styleUrl: './student-summary.css',
})
export class StudentSummary {
  @Input() totalStudents = 0;
  @Input() departmentCount = 0;
  @Input() averageMarks = '0.00';
  @Input() passedStudents = 0;
  @Input() failedStudents = 0;
}
