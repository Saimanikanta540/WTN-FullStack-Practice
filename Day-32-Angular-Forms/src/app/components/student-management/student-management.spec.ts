import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { StudentManagement } from './student-management';
import { routes } from '../../app.routes';

describe('StudentManagement (REST API)', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentManagement],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('shows loading state, renders fetched students, computes stats, filters, and handles delete confirmation', async () => {
    const fixture = TestBed.createComponent(StudentManagement);
    const el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    expect(el.querySelector('[data-testid="students-loading"]')).not.toBeNull();

    const req = httpMock.expectOne('/api/students');
    req.flush([
      {
        studentId: 1,
        studentName: 'Sai Manikanta',
        email: 'sai@example.com',
        marks: 90,
        department: { departmentId: 1, departmentName: 'Computer Science' },
      },
      {
        studentId: 2,
        studentName: 'Anusha Reddy',
        email: 'anusha@example.com',
        marks: 35,
        department: { departmentId: 2, departmentName: 'Electronics' },
      },
    ]);
    fixture.detectChanges();

    expect(el.querySelectorAll('tbody tr[data-testid^="student-row-"]').length).toBe(2);
    expect(el.querySelector('[data-testid="summary-total"]')?.textContent?.trim()).toBe('2');
    expect(el.querySelector('[data-testid="summary-passed"]')?.textContent?.trim()).toBe('1');
    expect(el.querySelector('[data-testid="summary-failed"]')?.textContent?.trim()).toBe('1');

    // Filter to Electronics -> 1 row
    const deptSel = el.querySelector('[data-testid="select-dept-filter"]') as HTMLSelectElement;
    deptSel.value = 'Electronics';
    deptSel.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelectorAll('tbody tr[data-testid^="student-row-"]').length).toBe(1);

    // Delete confirmation & cancel (sends NO DELETE request)
    (el.querySelector('[data-testid="btn-delete-2"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="delete-confirmation"]')).not.toBeNull();
    (el.querySelector('[data-testid="btn-cancel-delete"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    httpMock.expectNone('/api/students/2');

    // Confirm delete sends DELETE and refreshes list
    (el.querySelector('[data-testid="btn-delete-2"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    (el.querySelector('[data-testid="btn-confirm-delete"]') as HTMLButtonElement).click();
    const delReq = httpMock.expectOne('/api/students/2');
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null, { status: 204, statusText: 'No Content' });
    httpMock.expectOne('/api/students').flush([
      {
        studentId: 1,
        studentName: 'Sai Manikanta',
        email: 'sai@example.com',
        marks: 90,
        department: { departmentId: 1, departmentName: 'Computer Science' },
      },
    ]);
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="mgmt-success"]')?.textContent).toContain('Deleted student #2');
  });

  it('displays error message and Retry recovers cleanly', () => {
    const fixture = TestBed.createComponent(StudentManagement);
    const el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    httpMock.expectOne('/api/students').error(new ProgressEvent('error'), { status: 0 });
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="mgmt-error"]')).not.toBeNull();

    (el.querySelector('[data-testid="btn-retry-students"]') as HTMLButtonElement).click();
    httpMock.expectOne('/api/students').flush([]);
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="db-empty-state"]')).not.toBeNull();
  });
});
