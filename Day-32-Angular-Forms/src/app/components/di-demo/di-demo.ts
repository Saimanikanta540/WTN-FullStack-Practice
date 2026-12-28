import { Component, inject } from '@angular/core';
import { DemoStudentService } from '../../services/demo-student';

@Component({
  selector: 'app-di-demo',
  imports: [],
  templateUrl: './di-demo.html',
  styleUrl: './di-demo.css',
})
export class DiDemo {
  /** Uses inject() — shares the exact same root StudentService singleton. */
  readonly studentService = inject(DemoStudentService);
}
