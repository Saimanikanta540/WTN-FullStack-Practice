import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';
import {
  ApiErrorBody,
  CreateStudentRequest,
  DepartmentDto,
  StudentDto,
  UpdateStudentRequest,
} from '../models/student-api.model';

export interface FriendlyApiError {
  status: number;
  message: string;
  fieldErrors?: Record<string, string>;
}

export function mapHttpError(err: unknown): FriendlyApiError {
  if (!(err instanceof HttpErrorResponse)) {
    return { status: -1, message: 'An unexpected client error occurred.' };
  }

  const body = (err.error && typeof err.error === 'object' ? err.error : {}) as ApiErrorBody;

  if (err.status === 0) {
    return {
      status: 0,
      message: 'Unable to reach the Spring Boot backend at /api. Verify MySQL and the backend server are running.',
    };
  }
  if (err.status === 400) {
    const fieldDetails = body.fieldErrors
      ? Object.values(body.fieldErrors).join(' · ')
      : '';
    return {
      status: 400,
      message: fieldDetails || body.message || 'Invalid student request data. Check all fields and try again.',
      fieldErrors: body.fieldErrors,
    };
  }
  if (err.status === 401) {
    return { status: 401, message: 'Authentication is required to access student records.' };
  }
  if (err.status === 403) {
    return { status: 403, message: 'You do not have permission to perform this action.' };
  }
  if (err.status === 404) {
    return {
      status: 404,
      message: body.message || 'The requested student record was not found.',
    };
  }
  if (err.status === 409) {
    return {
      status: 409,
      message: body.message || 'A student with this email address already exists.',
    };
  }
  return {
    status: err.status || 500,
    message: body.message || 'Server error while communicating with the Student API.',
  };
}

function normalizeStudent(raw: StudentDto): StudentDto {
  return {
    studentId: Number(raw.studentId),
    studentName: raw.studentName ?? '',
    email: raw.email ?? '',
    marks: typeof raw.marks === 'number' ? raw.marks : Number(raw.marks ?? 0),
    department: raw.department
      ? {
          departmentId: Number(raw.department.departmentId),
          departmentName: raw.department.departmentName ?? '',
        }
      : null,
  };
}

@Injectable({
  providedIn: 'root',
})
export class StudentService {
  private readonly http = inject(HttpClient);
  private readonly studentsUrl = '/api/students';
  private readonly departmentsUrl = '/api/departments';

  getStudents(): Observable<StudentDto[]> {
    return this.http.get<StudentDto[]>(this.studentsUrl).pipe(
      map((items) => (Array.isArray(items) ? items.map(normalizeStudent) : [])),
      catchError((err) => throwError(() => mapHttpError(err))),
    );
  }

  getStudentById(id: number): Observable<StudentDto> {
    return this.http.get<StudentDto>(`${this.studentsUrl}/${id}`).pipe(
      map(normalizeStudent),
      catchError((err) => throwError(() => mapHttpError(err))),
    );
  }

  addStudent(student: CreateStudentRequest): Observable<StudentDto> {
    const payload: CreateStudentRequest = {
      studentName: student.studentName.trim(),
      email: student.email.trim(),
      marks: Number(student.marks),
      ...(student.department !== undefined ? { department: student.department } : {}),
    };
    return this.http.post<StudentDto>(this.studentsUrl, payload).pipe(
      map(normalizeStudent),
      catchError((err) => throwError(() => mapHttpError(err))),
    );
  }

  updateStudent(id: number, student: UpdateStudentRequest): Observable<StudentDto> {
    const payload: UpdateStudentRequest = {
      studentName: student.studentName.trim(),
      email: student.email.trim(),
      marks: Number(student.marks),
      ...(student.department !== undefined ? { department: student.department } : {}),
    };
    return this.http.put<StudentDto>(`${this.studentsUrl}/${id}`, payload).pipe(
      map(normalizeStudent),
      catchError((err) => throwError(() => mapHttpError(err))),
    );
  }

  deleteStudent(id: number): Observable<void> {
    return this.http.delete<void>(`${this.studentsUrl}/${id}`).pipe(
      catchError((err) => throwError(() => mapHttpError(err))),
    );
  }

  getDepartments(): Observable<DepartmentDto[]> {
    return this.http.get<DepartmentDto[]>(this.departmentsUrl).pipe(
      map((items) =>
        Array.isArray(items)
          ? items.map((d) => ({
              departmentId: Number(d.departmentId),
              departmentName: d.departmentName ?? '',
            }))
          : [],
      ),
      catchError((err) => throwError(() => mapHttpError(err))),
    );
  }
}
