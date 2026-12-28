import { Component, inject } from '@angular/core';
import { StudentService } from '../../services/student';

@Component({
  selector: 'app-student-summary',
  imports: [],
  templateUrl: './student-summary.html',
  styleUrl: './student-summary.css',
})
export class StudentSummary {
  /** Modern Angular DI using inject(). Receives the exact same root StudentService instance. */
  readonly studentService = inject(StudentService);
}
