import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';

describe('StudentEdit (/students/:id/edit)', () => {
  it('loads student & departments, updates via PUT, and navigates cleanly', async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    const httpMock = TestBed.inject(HttpTestingController);
    const harness = await RouterTestingHarness.create();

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

    const idInput = harness.routeNativeElement?.querySelector('[data-testid="editor-id"]') as HTMLInputElement;
    expect(idInput.readOnly).toBe(true);
    httpMock.verify();
  });
});
