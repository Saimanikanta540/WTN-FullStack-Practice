import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { NgForm } from '@angular/forms';
import { TemplateDrivenForm } from './template-driven-form';
import { routes } from '../../app.routes';

describe('TemplateDrivenForm (Material)', () => {
  let httpMock: HttpTestingController;
  const mockDepts = [{ departmentId: 1, departmentName: 'Computer Science' }];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TemplateDrivenForm],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('loads departments, blocks invalid submit, and posts valid student via MatFormField', async () => {
    const fixture = TestBed.createComponent(TemplateDrivenForm);
    fixture.detectChanges();
    httpMock.expectOne('/api/departments').flush(mockDepts);
    await fixture.whenStable();
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('[data-testid="td-submit-btn"]') as HTMLButtonElement).click();
    httpMock.expectNone('/api/students');

    fixture.componentInstance.student = {
      studentName: 'Aarav Nair',
      departmentId: 1,
      email: 'aarav.mat@example.test',
      marks: 0,
    };
    const fakeForm = {
      invalid: false,
      control: { markAllAsTouched: () => {} },
      resetForm: () => {},
    } as unknown as NgForm;

    fixture.componentInstance.onSubmit(fakeForm);
    const req = httpMock.expectOne('/api/students');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.marks).toBe(0);
    req.flush({
      studentId: 60,
      studentName: 'Aarav Nair',
      email: 'aarav.mat@example.test',
      marks: 0,
      department: mockDepts[0],
    });
    expect(fixture.componentInstance.createdStudent()?.studentId).toBe(60);
  });

  it('blocks whitespace-only name, guards duplicate submit, and preserves input on backend error', () => {
    const fixture = TestBed.createComponent(TemplateDrivenForm);
    const comp = fixture.componentInstance;
    fixture.detectChanges();
    httpMock.expectOne('/api/departments').flush(mockDepts);

    const fakeForm = {
      invalid: false,
      control: { markAllAsTouched: vi.fn() },
      resetForm: vi.fn(),
    } as unknown as NgForm;

    // Whitespace name blocked
    comp.student = { studentName: '   ', departmentId: 1, email: 'ws@example.test', marks: 75 };
    comp.onSubmit(fakeForm);
    httpMock.expectNone('/api/students');

    // Valid submit with backend 400 fieldErrors -> preserves input & prevents duplicate in-flight POST
    comp.student = { studentName: 'Kiran Patel', departmentId: 1, email: 'kiran@example.test', marks: 80 };
    comp.onSubmit(fakeForm);
    comp.onSubmit(fakeForm);
    const req = httpMock.expectOne('/api/students');
    req.flush(
      { message: 'Validation failed', fieldErrors: { email: 'Enter a valid email address' } },
      { status: 400, statusText: 'Bad Request' },
    );

    expect(comp.backendFieldErrors()['email']).toBe('Enter a valid email address');
    expect(comp.student.studentName).toBe('Kiran Patel');
    expect(comp.student.marks).toBe(80);
  });
});
