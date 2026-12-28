import { Component, signal } from '@angular/core';
import { DiDemo } from '../di-demo/di-demo';
import { StudentComponent } from '../student/student';
import { ParentComponent } from '../parent/parent';
import { StudentList } from '../student-list/student-list';
import { DirectivesDemo } from '../directives-demo/directives-demo';
import { PipesDemo } from '../pipes-demo/pipes-demo';
import { LifecycleDashboard } from '../lifecycle-dashboard/lifecycle-dashboard';

@Component({
  selector: 'app-learning',
  imports: [
    DiDemo,
    StudentComponent,
    ParentComponent,
    StudentList,
    DirectivesDemo,
    PipesDemo,
    LifecycleDashboard,
  ],
  templateUrl: './learning.html',
  styleUrl: './learning.css',
})
export class Learning {
  readonly showLifecycleArchive = signal(false);

  toggleLifecycleArchive(): void {
    this.showLifecycleArchive.update((v) => !v);
  }
}
