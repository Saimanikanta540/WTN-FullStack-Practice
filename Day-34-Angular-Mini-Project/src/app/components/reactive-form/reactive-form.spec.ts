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
    req.flush({
      studentId: 61,
      studentName: 'Divya Menon',
      email: 'divya.material.day33@example.test',
      marks: 94,
      department: { departmentId: 1, departmentName: 'Computer Science' },
    });
    expect(comp.createdStudent()?.studentId).toBe(61);
    httpMock.verify();
  });

  it('rejects whitespace-only names and invalid departments, accepts 0 marks, prevents duplicate submit, and preserves values on API failure', () => {
    TestBed.configureTestingModule({
      imports: [ReactiveForm],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    });
    const httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(ReactiveForm);
    const comp = fixture.componentInstance;
    fixture.detectChanges();
    httpMock.expectOne('/api/departments').flush([{ departmentId: 1, departmentName: 'Computer Science' }]);

    // Whitespace-only name & unknown department ID
    comp.studentForm.setValue({
      studentName: '   ',
      departmentId: 999,
      email: 'zero.marks@example.test',
      marks: 0,
    });
    expect(comp.studentForm.controls.studentName.hasError('required')).toBe(true);
    expect(comp.studentForm.controls.departmentId.hasError('invalidDepartment')).toBe(true);
    expect(comp.studentForm.controls.marks.valid).toBe(true);
    comp.onSubmit();
    httpMock.expectNone('/api/students');

    // Valid values with marks = 0
    comp.studentForm.setValue({
      studentName: 'Nisha Rao',
      departmentId: 1,
      email: 'nisha.zero@example.test',
      marks: 0,
    });
    expect(comp.studentForm.valid).toBe(true);

    // Duplicate submit guard: second click while in-flight emits no second POST
    comp.onSubmit();
    comp.onSubmit();
    const req = httpMock.expectOne('/api/students');
    expect(req.request.body.marks).toBe(0);

    // Backend 409/400 preserves user input values for correction
    req.flush(
      { message: 'Email is already registered', fieldErrors: { email: 'Email is already registered' } },
      { status: 409, statusText: 'Conflict' },
    );
    expect(comp.apiError()).toContain('already registered');
    expect(comp.studentForm.controls.studentName.value).toBe('Nisha Rao');
    expect(comp.studentForm.controls.email.value).toBe('nisha.zero@example.test');
    expect(comp.studentForm.controls.marks.value).toBe(0);
    httpMock.verify();
  });
});
