import { Component, signal } from '@angular/core';
import { Header } from './components/header/header';
import { Home } from './components/home/home';
import { StudentSummary } from './components/student-summary/student-summary';
import { StudentManagement } from './components/student-management/student-management';
import { DiDemo } from './components/di-demo/di-demo';
import { StudentComponent } from './components/student/student';
import { ParentComponent } from './components/parent/parent';
import { StudentList } from './components/student-list/student-list';
import { DirectivesDemo } from './components/directives-demo/directives-demo';
import { PipesDemo } from './components/pipes-demo/pipes-demo';
import { LifecycleDashboard } from './components/lifecycle-dashboard/lifecycle-dashboard';
import { Footer } from './components/footer/footer';

@Component({
  selector: 'app-root',
  imports: [
    Header,
    Home,
    StudentSummary,
    StudentManagement,
    DiDemo,
    StudentComponent,
    ParentComponent,
    StudentList,
    DirectivesDemo,
    PipesDemo,
    LifecycleDashboard,
    Footer,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = 'EduManage Angular — Services & Dependency Injection';
  readonly showLifecycleArchive = signal(false);

  toggleLifecycleArchive(): void {
    this.showLifecycleArchive.update((value) => !value);
  }
}
