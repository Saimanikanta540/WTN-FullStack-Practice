export interface DepartmentDto {
  departmentId: number;
  departmentName: string;
}

export interface StudentDto {
  studentId: number;
  studentName: string;
  email: string;
  marks: number;
  department: DepartmentDto | null;
}

export interface CreateStudentRequest {
  studentName: string;
  email: string;
  marks: number;
  department?: { departmentId: number } | null;
}

export interface UpdateStudentRequest {
  studentName: string;
  email: string;
  marks: number;
  department?: { departmentId: number } | null;
}

export interface ApiErrorBody {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  path?: string;
  fieldErrors?: Record<string, string>;
}

export function getDepartmentLabel(student: StudentDto | null | undefined): string {
  return student?.department?.departmentName?.trim() || 'Unassigned';
}

export function getPassStatus(marks: number): 'PASS' | 'FAIL' {
  return marks >= 40 ? 'PASS' : 'FAIL';
}
