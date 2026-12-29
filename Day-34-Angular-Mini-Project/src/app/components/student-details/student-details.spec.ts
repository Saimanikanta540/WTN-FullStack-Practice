import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { provideEduManageIcons } from '../../utils/material-icons';

describe('StudentDetails (Dynamic Route)', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideEduManageIcons(),
      ],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('handles invalid ID without sending an HTTP request', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/students/abc');
    httpMock.expectNone('/api/students/abc');
    expect(harness.routeNativeElement?.querySelector('[data-testid="details-invalid-id"]')).not.toBeNull();
  });

  it('handles 404 missing student ID', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/students/999');
    httpMock.expectOne('/api/students/999').flush(
      { message: 'Student not found with id: 999' },
      { status: 404, statusText: 'Not Found' },
    );
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[data-testid="details-error"]')?.textContent).toContain('not found');
  });

  it('switches reactively between different student IDs', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/students/1');
    httpMock.expectOne('/api/students/1').flush({
      studentId: 1,
      studentName: 'First Student',
      email: 'one@example.com',
      marks: 80,
      department: null,
    });
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[data-testid="details-student-name"]')?.textContent?.trim()).toBe('First Student');

    await harness.navigateByUrl('/students/2');
    httpMock.expectOne('/api/students/2').flush({
      studentId: 2,
      studentName: 'Second Student',
      email: 'two@example.com',
      marks: 95,
      department: { departmentId: 1, departmentName: 'Computer Science' },
    });
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[data-testid="details-student-name"]')?.textContent?.trim()).toBe('Second Student');
  });
});
