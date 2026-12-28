import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { FriendlyApiError, StudentService } from './student';
import { StudentDto } from '../models/student-api.model';

describe('StudentService (HttpClient)', () => {
  let service: StudentService;
  let httpMock: HttpTestingController;

  const sampleDto: StudentDto = {
    studentId: 1,
    studentName: 'Sai Manikanta',
    email: 'saimanikanta@example.com',
    marks: 85.5,
    department: { departmentId: 1, departmentName: 'Computer Science' },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(StudentService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('GET /api/students returns normalized StudentDto array', async () => {
    const promise = firstValueFrom(service.getStudents());
    const req = httpMock.expectOne('/api/students');
    expect(req.request.method).toBe('GET');
    req.flush([sampleDto]);

    const result = await promise;
    expect(result.length).toBe(1);
    expect(result[0].studentName).toBe('Sai Manikanta');
    expect(result[0].department?.departmentName).toBe('Computer Science');
  });

  it('GET /api/students/:id returns one student', async () => {
    const promise = firstValueFrom(service.getStudentById(1));
    const req = httpMock.expectOne('/api/students/1');
    expect(req.request.method).toBe('GET');
    req.flush(sampleDto);

    const result = await promise;
    expect(result.studentId).toBe(1);
  });

  it('POST /api/students sends trimmed payload without studentId and returns created DTO', async () => {
    const promise = firstValueFrom(
      service.addStudent({
        studentName: '  Kavya Nair  ',
        email: '  kavya@example.com ',
        marks: 91,
        department: { departmentId: 1 },
      }),
    );

    const req = httpMock.expectOne('/api/students');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      studentName: 'Kavya Nair',
      email: 'kavya@example.com',
      marks: 91,
      department: { departmentId: 1 },
    });
    req.flush({ ...sampleDto, studentId: 25, studentName: 'Kavya Nair', marks: 91 });

    const created = await promise;
    expect(created.studentId).toBe(25);
  });

  it('PUT /api/students/:id sends update payload and returns updated DTO', async () => {
    const promise = firstValueFrom(
      service.updateStudent(25, {
        studentName: 'Kavya Updated',
        email: 'kavya@example.com',
        marks: 96,
        department: { departmentId: 2 },
      }),
    );

    const req = httpMock.expectOne('/api/students/25');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.marks).toBe(96);
    req.flush({ ...sampleDto, studentId: 25, studentName: 'Kavya Updated', marks: 96 });

    const updated = await promise;
    expect(updated.marks).toBe(96);
  });

  it('DELETE /api/students/:id handles 204 No Content', async () => {
    const promise = firstValueFrom(service.deleteStudent(25));
    const req = httpMock.expectOne('/api/students/25');
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
    await promise;
  });

  it('maps 400 validation, 404 not found, 409 conflict, 500 server, and status 0 network errors', async () => {
    const runErr = async (
      status: number,
      body: unknown,
      isNetwork = false,
    ): Promise<FriendlyApiError> => {
      const p = firstValueFrom(service.getStudentById(99)).catch((e) => e as FriendlyApiError);
      const r = httpMock.expectOne('/api/students/99');
      if (isNetwork) {
        r.error(new ProgressEvent('error'), { status: 0, statusText: 'Unknown Error' });
      } else {
        r.flush(body as Record<string, unknown>, { status, statusText: 'Error' });
      }
      return (await p) as FriendlyApiError;
    };

    const e400 = await runErr(400, { fieldErrors: { email: 'Enter a valid email address' } });
    expect(e400.status).toBe(400);
    expect(e400.message).toContain('valid email');

    const e404 = await runErr(404, { message: 'Student not found with id: 99' });
    expect(e404.status).toBe(404);
    expect(e404.message).toContain('not found');

    const e409 = await runErr(409, { message: 'Student email already exists' });
    expect(e409.status).toBe(409);
    expect(e409.message).toContain('already exists');

    const e500 = await runErr(500, { message: 'Unexpected server error' });
    expect(e500.status).toBe(500);

    const e0 = await runErr(0, null, true);
    expect(e0.status).toBe(0);
    expect(e0.message).toContain('Unable to reach');
  });

  it('GET /api/departments returns department list', async () => {
    const promise = firstValueFrom(service.getDepartments());
    const req = httpMock.expectOne('/api/departments');
    expect(req.request.method).toBe('GET');
    req.flush([{ departmentId: 1, departmentName: 'Computer Science' }]);
    const depts = await promise;
    expect(depts[0].departmentName).toBe('Computer Science');
  });
});
