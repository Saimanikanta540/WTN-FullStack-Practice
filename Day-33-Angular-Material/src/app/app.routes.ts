import { Routes } from '@angular/router';
import { Dashboard } from './components/dashboard/dashboard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    component: Dashboard,
    title: 'Dashboard — EduManage Material',
  },
  {
    path: 'home',
    loadComponent: () => import('./components/home/home').then((m) => m.Home),
    title: 'Home — EduManage Material',
  },
  {
    path: 'students',
    loadComponent: () =>
      import('./components/student-management/student-management').then(
        (m) => m.StudentManagement,
      ),
    title: 'Students — EduManage Material',
  },
  {
    path: 'students/:id/edit',
    loadComponent: () =>
      import('./components/student-edit/student-edit').then((m) => m.StudentEdit),
    title: 'Edit Student — EduManage Material',
  },
  {
    path: 'students/:id',
    loadComponent: () =>
      import('./components/student-details/student-details').then(
        (m) => m.StudentDetails,
      ),
    title: 'Student Details — EduManage Material',
  },
  {
    path: 'add-student',
    redirectTo: 'forms/reactive',
    pathMatch: 'full',
  },
  {
    path: 'forms/template-driven',
    loadComponent: () =>
      import('./components/template-driven-form/template-driven-form').then(
        (m) => m.TemplateDrivenForm,
      ),
    title: 'Template-Driven Form — EduManage Material',
  },
  {
    path: 'forms/reactive',
    loadComponent: () =>
      import('./components/reactive-form/reactive-form').then((m) => m.ReactiveForm),
    title: 'Reactive Form — EduManage Material',
  },
  {
    path: 'forms/comparison',
    loadComponent: () =>
      import('./components/forms-comparison/forms-comparison').then(
        (m) => m.FormsComparison,
      ),
    title: 'Forms Comparison — EduManage Material',
  },
  {
    path: 'learning',
    loadComponent: () =>
      import('./components/learning/learning').then((m) => m.Learning),
    title: 'Learning Archive — EduManage Material',
  },
  {
    path: '**',
    loadComponent: () =>
      import('./components/not-found/not-found').then((m) => m.NotFound),
    title: '404 Not Found — EduManage Material',
  },
];
