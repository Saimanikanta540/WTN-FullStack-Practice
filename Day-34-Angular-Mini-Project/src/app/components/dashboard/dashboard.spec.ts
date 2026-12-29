import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Dashboard } from './dashboard';
import { routes } from '../../app.routes';
import { provideEduManageIcons } from '../../utils/material-icons';

describe('Dashboard (Angular Material)', () => {
  it('loads real students, computes stats/distribution, and handles error + retry', () => {
    TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideEduManageIcons(),
      ],
    });
    const httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(Dashboard);
    const el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    expect(el.querySelector('[data-testid="dash-loading"]')).not.toBeNull();
    httpMock.expectOne('/api/students').flush([
      { studentId: 1, studentName: 'Sai', email: 's@example.com', marks: 90, department: { departmentId: 1, departmentName: 'Computer Science' } },
      { studentId: 2, studentName: 'Anu', email: 'a@example.com', marks: 30, department: { departmentId: 2, departmentName: 'Electronics' } },
    ]);
    fixture.detectChanges();

    expect(el.querySelector('[data-testid="dash-total"]')?.textContent?.trim()).toBe('2');
    expect(el.querySelector('[data-testid="dash-depts"]')?.textContent?.trim()).toBe('2');
    expect(el.querySelector('[data-testid="dash-avg"]')?.textContent?.trim()).toBe('60.00');
    expect(el.querySelector('[data-testid="dash-passed"]')?.textContent?.trim()).toBe('1');
    expect(el.querySelector('[data-testid="dash-failed"]')?.textContent?.trim()).toBe('1');
    expect(el.querySelector('[data-testid="dash-dept-distribution"]')?.textContent).toContain('Computer Science');

    // Error + retry
    (el.querySelector('[data-testid="dash-refresh-btn"]') as HTMLButtonElement).click();
    httpMock.expectOne('/api/students').error(new ProgressEvent('error'), { status: 0 });
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="dash-error"]')).not.toBeNull();

    (el.querySelector('[data-testid="dash-retry-btn"]') as HTMLButtonElement).click();
    httpMock.expectOne('/api/students').flush([]);
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="dash-total"]')?.textContent?.trim()).toBe('0');
    httpMock.verify();
  });
});
