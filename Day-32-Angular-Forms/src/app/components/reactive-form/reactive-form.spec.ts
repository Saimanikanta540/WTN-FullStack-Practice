import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ReactiveForm } from './reactive-form';
import { routes } from '../../app.routes';

describe('ReactiveForm', () => {
  let httpMock: HttpTestingController;
  const mockDepts = [{ departmentId: 1, departmentName: 'Computer Science' }];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReactiveForm],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('validates all controls, supports setValue/patchValue/valueChanges/statusChanges/reset, and submits POST', () => {
    const fixture = TestBed.createComponent(ReactiveForm);
    const comp = fixture.componentInstance;
    fixture.detectChanges();
    httpMock.expectOne('/api/departments').flush(mockDepts);

    expect(comp.studentForm.invalid).toBe(true);
    comp.onSubmit();
    httpMock.expectNone('/api/students');
    expect(comp.studentForm.controls.studentName.touched).toBe(true);

    // Invalid checks
    comp.studentForm.controls.studentName.setValue('  ');
    expect(comp.studentForm.controls.studentName.errors?.['required']).toBe(true);

    comp.studentForm.controls.studentName.setValue('ab');
    expect(comp.studentForm.controls.studentName.errors?.['minlength']).toBeTruthy();

    comp.studentForm.controls.studentName.setValue('999');
    expect(comp.studentForm.controls.studentName.errors?.['pattern']).toBe(true);

    comp.studentForm.controls.email.setValue('bad');
    expect(comp.studentForm.controls.email.errors?.['email']).toBe(true);

    comp.studentForm.controls.marks.setValue(-1);
    expect(comp.studentForm.controls.marks.errors?.['min']).toBeTruthy();

    comp.studentForm.controls.marks.setValue(101);
    expect(comp.studentForm.controls.marks.errors?.['max']).toBeTruthy();

    // Load Demo Values exercises setValue + patchValue without submitting
    comp.loadDemoValues();
    expect(comp.studentForm.valid).toBe(true);
    expect(comp.valueChangeCount()).toBeGreaterThan(0);
    expect(comp.formStatus()).toBe('VALID');
    httpMock.expectNone('/api/students');

    // Submit valid + ignore duplicate while pending
    comp.onSubmit();
    comp.onSubmit();
    const req = httpMock.expectOne('/api/students');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.marks).toBe(92);
    req.flush({
      studentId: 77,
      studentName: 'Meera Krishnan',
      email: 'meera.demo.day32@example.test',
      marks: 92,
      department: mockDepts[0],
    });
    fixture.detectChanges();
    expect(comp.createdStudent()?.studentId).toBe(77);
    expect(comp.studentForm.pristine).toBe(true);
  });

  it('preserves user values on backend 409 duplicate email error', () => {
    const fixture = TestBed.createComponent(ReactiveForm);
    const comp = fixture.componentInstance;
    fixture.detectChanges();
    httpMock.expectOne('/api/departments').flush(mockDepts);

    comp.loadDemoValues();
    comp.onSubmit();
    httpMock.expectOne('/api/students').flush(
      { message: 'Email is already registered' },
      { status: 409, statusText: 'Conflict' },
    );
    fixture.detectChanges();

    expect(comp.apiError()).toContain('already registered');
    expect(comp.studentForm.controls.email.value).toBe('meera.demo.day32@example.test');
  });
});
