import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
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
    } as unknown as import('@angular/forms').NgForm;

    fixture.componentInstance.onSubmit(fakeForm);
    const req = httpMock.expectOne('/api/students');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.marks).toBe(0);
    req.flush({ studentId: 60, studentName: 'Aarav Nair', email: 'aarav.mat@example.test', marks: 0, department: mockDepts[0] });
    expect(fixture.componentInstance.createdStudent()?.studentId).toBe(60);
  });
});
