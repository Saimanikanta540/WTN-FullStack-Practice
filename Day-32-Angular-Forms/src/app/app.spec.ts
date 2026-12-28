import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { App } from './app';

describe('App Routing (Day 32)', () => {
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => httpMock.verify());

  it('redirects /add-student to /forms/template-driven and routes all Day-32 pages', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/add-student');
    expect(router.url).toBe('/forms/template-driven');
    httpMock.expectOne('/api/departments').flush([]);
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(harness.fixture.nativeElement.querySelector('[data-testid="template-driven-page"]')).not.toBeNull();

    await harness.navigateByUrl('/forms/reactive');
    httpMock.expectOne('/api/departments').flush([]);
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(harness.fixture.nativeElement.querySelector('[data-testid="reactive-form-page"]')).not.toBeNull();

    await harness.navigateByUrl('/forms/comparison');
    harness.detectChanges();
    expect(harness.fixture.nativeElement.querySelector('[data-testid="forms-comparison-page"]')).not.toBeNull();

    await harness.navigateByUrl('/learning');
    harness.detectChanges();
    expect(harness.fixture.nativeElement.querySelector('[data-testid="learning-page"]')).not.toBeNull();

    await harness.navigateByUrl('/unknown-route');
    harness.detectChanges();
    expect(harness.fixture.nativeElement.querySelector('[data-testid="not-found-page"]')).not.toBeNull();
  });
});
