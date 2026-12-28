import { Routes } from '@angular/router';
import { Home } from './components/home/home';
import { StudentManagement } from './components/student-management/student-management';
import { StudentDetails } from './components/student-details/student-details';
import { StudentEdit } from './components/student-edit/student-edit';
import { TemplateDrivenForm } from './components/template-driven-form/template-driven-form';
import { ReactiveForm } from './components/reactive-form/reactive-form';
import { FormsComparison } from './components/forms-comparison/forms-comparison';
import { NotFound } from './components/not-found/not-found';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'home',
    component: Home,
    title: 'Home — EduManage Angular',
  },
  {
    path: 'students',
    component: StudentManagement,
    title: 'Students — EduManage Angular',
  },
  {
    path: 'students/:id/edit',
    component: StudentEdit,
    title: 'Edit Student (Reactive) — EduManage Angular',
  },
  {
    path: 'students/:id',
    component: StudentDetails,
    title: 'Student Details — EduManage Angular',
  },
  {
    path: 'add-student',
    redirectTo: 'forms/template-driven',
    pathMatch: 'full',
  },
  {
    path: 'forms/template-driven',
    component: TemplateDrivenForm,
    title: 'Template-Driven Form — EduManage Angular',
  },
  {
    path: 'forms/reactive',
    component: ReactiveForm,
    title: 'Reactive Form — EduManage Angular',
  },
  {
    path: 'forms/comparison',
    component: FormsComparison,
    title: 'Forms Comparison — EduManage Angular',
  },
  {
    path: 'learning',
    loadComponent: () =>
      import('./components/learning/learning').then((m) => m.Learning),
    title: 'Learning Lab — EduManage Angular',
  },
  {
    path: '**',
    component: NotFound,
    title: '404 Not Found — EduManage Angular',
  },
];
