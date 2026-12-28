import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { routes } from '../../app.routes';
import { StudentEdit } from './student-edit';

describe('StudentEdit (Reactive Form)', () => {
  it('loads record, populates via patchValue, supports Reset Changes, Cancel without PUT, and PUT update', async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    const httpMock = TestBed.inject(HttpTestingController);
    const router = TestBed.inject(Router);
    const harness = await RouterTestingHarness.create();

    const comp = await harness.navigateByUrl('/students/1/edit', StudentEdit);
    httpMock.expectOne('/api/students/1').flush({
      studentId: 1,
      studentName: 'Sai Manikanta',
      email: 'sai@example.com',
      marks: 85.5,
      department: { departmentId: 1, departmentName: 'Computer Science' },
    });
    httpMock.expectOne('/api/departments').flush([{ departmentId: 1, departmentName: 'Computer Science' }]);
    harness.detectChanges();

    expect(comp.editForm.controls.studentName.value).toBe('Sai Manikanta');
    comp.editForm.controls.marks.setValue(99);
    comp.resetChanges();
    expect(comp.editForm.controls.marks.value).toBe(85.5);

    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    comp.onCancel();
    expect(navSpy).toHaveBeenCalledWith(['/students', 1]);
    httpMock.expectNone('/api/students/1');

    comp.editForm.controls.marks.setValue(95);
    comp.onSubmit();
    const putReq = httpMock.expectOne('/api/students/1');
    expect(putReq.request.method).toBe('PUT');
    expect(putReq.request.body.marks).toBe(95);
    putReq.flush({
      studentId: 1,
      studentName: 'Sai Manikanta',
      email: 'sai@example.com',
      marks: 95,
      department: { departmentId: 1, departmentName: 'Computer Science' },
    });
    httpMock.verify();
  });
});
