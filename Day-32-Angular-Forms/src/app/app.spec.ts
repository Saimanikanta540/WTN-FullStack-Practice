import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { App } from './app';

describe('App Routing (Day 31)', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('renders Header, RouterOutlet, and Footer shell', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-header')).not.toBeNull();
    expect(el.querySelector('router-outlet')).not.toBeNull();
    expect(el.querySelector('app-footer')).not.toBeNull();
  });

  it('redirects root path to /home and verifies live connectivity', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/');
    httpMock.expectOne('/api/students').flush([]);
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[data-testid="home-component"]')).not.toBeNull();
  });

  it('navigates to /students, /add-student, /students/:id, /students/:id/edit, /learning, and wildcard 404', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/students');
    httpMock.expectOne('/api/students').flush([]);
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[data-testid="student-management"]')).not.toBeNull();

    await harness.navigateByUrl('/add-student');
    httpMock.expectOne('/api/departments').flush([]);
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[data-testid="student-registration"]')).not.toBeNull();

    await harness.navigateByUrl('/students/1');
    httpMock.expectOne('/api/students/1').flush({
      studentId: 1,
      studentName: 'Sai Manikanta',
      email: 'sai@example.com',
      marks: 85.5,
      department: { departmentId: 1, departmentName: 'Computer Science' },
    });
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[data-testid="details-student-name"]')?.textContent?.trim()).toBe('Sai Manikanta');

    await harness.navigateByUrl('/students/1/edit');
    httpMock.expectOne('/api/students/1').flush({
      studentId: 1,
      studentName: 'Sai Manikanta',
      email: 'sai@example.com',
      marks: 85.5,
      department: { departmentId: 1, departmentName: 'Computer Science' },
    });
    httpMock.expectOne('/api/departments').flush([{ departmentId: 1, departmentName: 'Computer Science' }]);
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[data-testid="student-edit"]')).not.toBeNull();

    await harness.navigateByUrl('/learning');
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[data-testid="learning-page"]')).not.toBeNull();

    await harness.navigateByUrl('/does-not-exist');
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[data-testid="not-found-page"]')).not.toBeNull();
  });
});
