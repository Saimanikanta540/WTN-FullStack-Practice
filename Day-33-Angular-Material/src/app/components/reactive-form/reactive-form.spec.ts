import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ReactiveForm } from './reactive-form';
import { routes } from '../../app.routes';

describe('ReactiveForm (Material)', () => {
  it('validates controls, supports Load Demo Values without submitting, and posts valid student', () => {
    TestBed.configureTestingModule({
      imports: [ReactiveForm],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    });
    const httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(ReactiveForm);
    const comp = fixture.componentInstance;
    fixture.detectChanges();
    httpMock.expectOne('/api/departments').flush([{ departmentId: 1, departmentName: 'Computer Science' }]);

    expect(comp.studentForm.invalid).toBe(true);
    comp.onSubmit();
    httpMock.expectNone('/api/students');

    comp.loadDemoValues();
    expect(comp.studentForm.valid).toBe(true);
    httpMock.expectNone('/api/students');

    comp.onSubmit();
    const req = httpMock.expectOne('/api/students');
    expect(req.request.method).toBe('POST');
    req.flush({ studentId: 61, studentName: 'Divya Menon', email: 'divya.material.day33@example.test', marks: 94, department: { departmentId: 1, departmentName: 'Computer Science' } });
    expect(comp.createdStudent()?.studentId).toBe(61);
    httpMock.verify();
  });
});
