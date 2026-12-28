import { Component, inject } from '@angular/core';
import { StudentService } from '../../services/student';

@Component({
  selector: 'app-di-demo',
  imports: [],
  templateUrl: './di-demo.html',
  styleUrl: './di-demo.css',
})
export class DiDemo {
  /** Uses inject() — shares the exact same root StudentService singleton. */
  readonly studentService = inject(StudentService);
}
