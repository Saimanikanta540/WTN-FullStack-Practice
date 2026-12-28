import { Routes } from '@angular/router';
import { Home } from './components/home/home';
import { StudentManagement } from './components/student-management/student-management';
import { StudentDetails } from './components/student-details/student-details';
import { StudentRegistration } from './components/student-registration/student-registration';
import { StudentEdit } from './components/student-edit/student-edit';
import { Learning } from './components/learning/learning';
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
    title: 'Edit Student — EduManage Angular',
  },
  {
    path: 'students/:id',
    component: StudentDetails,
    title: 'Student Details — EduManage Angular',
  },
  {
    path: 'add-student',
    component: StudentRegistration,
    title: 'Add Student — EduManage Angular',
  },
  {
    path: 'learning',
    component: Learning,
    title: 'Learning Lab — EduManage Angular',
  },
  {
    path: '**',
    component: NotFound,
    title: '404 Not Found — EduManage Angular',
  },
];
