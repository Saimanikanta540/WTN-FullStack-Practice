import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Home } from './home';
import { routes } from '../../app.routes';

describe('Home', () => {
  it('shows Connected only after a genuine GET /api/students succeeds', async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    const httpMock = TestBed.inject(HttpTestingController);
    const f = TestBed.createComponent(Home);
    f.detectChanges();
    httpMock.expectOne('/api/students').flush([
      { studentId: 1, studentName: 'A', email: 'a@example.com', marks: 80, department: null },
    ]);
    f.detectChanges();
    expect(f.nativeElement.querySelector('[data-testid="home-status-badge"]')?.textContent?.trim()).toBe('Connected');
    httpMock.verify();
  });
});
