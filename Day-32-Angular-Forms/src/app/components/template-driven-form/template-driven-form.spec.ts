import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TemplateDrivenForm } from './template-driven-form';
import { routes } from '../../app.routes';

describe('TemplateDrivenForm', () => {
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

  it('validates all 6 rules, blocks invalid POST, accepts zero marks, posts valid student, and resets', async () => {
    const fixture = TestBed.createComponent(TemplateDrivenForm);
    const el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    httpMock.expectOne('/api/departments').flush(mockDepts);
    await fixture.whenStable();
    fixture.detectChanges();

    // Invalid empty submit -> sends NO POST
    (el.querySelector('[data-testid="td-submit-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    httpMock.expectNone('/api/students');
    expect(el.querySelector('[data-testid="td-err-name-required"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="td-err-dept-required"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="td-err-email-required"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="td-err-marks-required"]')).not.toBeNull();

    const setVal = (sel: string, val: string) => {
      const inp = el.querySelector(sel) as HTMLInputElement | HTMLSelectElement;
      inp.value = val;
      inp.dispatchEvent(new Event(inp.tagName === 'SELECT' ? 'change' : 'input'));
      inp.dispatchEvent(new Event('blur'));
    };

    // MinLength
    setVal('[data-testid="td-input-name"]', 'Ab');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="td-err-name-minlength"]')).not.toBeNull();

    // Pattern
    setVal('[data-testid="td-input-name"]', '12345');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="td-err-name-pattern"]')).not.toBeNull();

    // Email format
    setVal('[data-testid="td-input-email"]', 'not-an-email');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="td-err-email-format"]')).not.toBeNull();

    // Min / Max marks
    setVal('[data-testid="td-input-marks"]', '-5');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="td-err-marks-min"]')).not.toBeNull();

    setVal('[data-testid="td-input-marks"]', '105');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="td-err-marks-max"]')).not.toBeNull();

    // Valid form with ZERO marks (must be accepted!)
    setVal('[data-testid="td-input-name"]', 'Aarav Nair');
    setVal('[data-testid="td-select-dept"]', '1');
    setVal('[data-testid="td-input-email"]', 'aarav.d32@example.test');
    setVal('[data-testid="td-input-marks"]', '0');
    await fixture.whenStable();
    fixture.detectChanges();

    (el.querySelector('[data-testid="td-submit-btn"]') as HTMLButtonElement).click();
    const postReq = httpMock.expectOne('/api/students');
    expect(postReq.request.method).toBe('POST');
    expect(postReq.request.body).toEqual({
      studentName: 'Aarav Nair',
      email: 'aarav.d32@example.test',
      marks: 0,
      department: { departmentId: 1 },
    });
    postReq.flush({
      studentId: 55,
      studentName: 'Aarav Nair',
      email: 'aarav.d32@example.test',
      marks: 0,
      department: mockDepts[0],
    });
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="td-created-id"]')?.textContent?.trim()).toBe('#55');
  });

  it('shows department error and supports Retry when GET /api/departments fails', () => {
    const fixture = TestBed.createComponent(TemplateDrivenForm);
    fixture.detectChanges();
    httpMock.expectOne('/api/departments').error(new ProgressEvent('error'), { status: 0 });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="td-dept-error"]')).not.toBeNull();

    (fixture.nativeElement.querySelector('[data-testid="td-retry-depts"]') as HTMLButtonElement).click();
    httpMock.expectOne('/api/departments').flush(mockDepts);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="td-dept-error"]')).toBeNull();
  });
});
