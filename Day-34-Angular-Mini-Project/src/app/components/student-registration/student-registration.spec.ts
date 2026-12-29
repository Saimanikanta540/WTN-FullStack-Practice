import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { StudentRegistration } from './student-registration';
import { routes } from '../../app.routes';

describe('StudentRegistration (/add-student)', () => {
  it('loads departments, submits POST /api/students once while pending, and navigates to details', async () => {
    await TestBed.configureTestingModule({
      imports: [StudentRegistration],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    const httpMock = TestBed.inject(HttpTestingController);
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    const fixture = TestBed.createComponent(StudentRegistration);
    fixture.detectChanges();
    httpMock.expectOne('/api/departments').flush([{ departmentId: 1, departmentName: 'Computer Science' }]);
    fixture.detectChanges();

    fixture.componentInstance.onSave({
      studentName: 'Kavya Nair',
      email: 'kavya@example.com',
      marks: 91,
      departmentId: 1,
    });
    // Second call while pending must be ignored
    fixture.componentInstance.onSave({
      studentName: 'Kavya Nair',
      email: 'kavya@example.com',
      marks: 91,
      departmentId: 1,
    });

    const postReq = httpMock.expectOne('/api/students');
    expect(postReq.request.method).toBe('POST');
    postReq.flush({
      studentId: 42,
      studentName: 'Kavya Nair',
      email: 'kavya@example.com',
      marks: 91,
      department: { departmentId: 1, departmentName: 'Computer Science' },
    });

    expect(navSpy).toHaveBeenCalledWith(['/students', 42], expect.any(Object));
    httpMock.verify();
  });
});
