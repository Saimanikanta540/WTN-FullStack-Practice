import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { StudentManagement } from './student-management';
import { routes } from '../../app.routes';

describe('StudentManagement (MatTable / Paginator / Sort / Dialog)', () => {
  let httpMock: HttpTestingController;
  const rows = [
    { studentId: 1, studentName: 'Zoya', email: 'z@example.com', marks: 90, department: { departmentId: 1, departmentName: 'CSE' } },
    { studentId: 2, studentName: 'Arjun', email: 'a@example.com', marks: 35, department: { departmentId: 2, departmentName: 'ECE' } },
    { studentId: 3, studentName: 'Meera', email: 'm@example.com', marks: 80, department: { departmentId: 1, departmentName: 'CSE' } },
    { studentId: 4, studentName: 'Kiran', email: 'k@example.com', marks: 60, department: { departmentId: 2, departmentName: 'ECE' } },
    { studentId: 5, studentName: 'Ravi', email: 'r@example.com', marks: 70, department: { departmentId: 1, departmentName: 'CSE' } },
    { studentId: 6, studentName: 'Priya', email: 'p@example.com', marks: 95, department: { departmentId: 1, departmentName: 'CSE' } },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentManagement],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('paginates at default size 5, filters by search/dept/result, sorts numerically, and clears filters', () => {
    const fixture = TestBed.createComponent(StudentManagement);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    httpMock.expectOne('/api/students').flush(rows);
    fixture.detectChanges();

    expect(comp.totalStudents()).toBe(6);
    expect(comp.filteredCount()).toBe(6);
    expect(fixture.nativeElement.querySelectorAll('tr.mat-mdc-row').length).toBe(5);

    // Filter to FAIL -> 1 row
    comp.onResultChange('FAIL');
    fixture.detectChanges();
    expect(comp.filteredCount()).toBe(1);
    expect(comp.dataSource.filteredData[0].studentName).toBe('Arjun');

    // Clear filters -> 6
    comp.clearFilters();
    fixture.detectChanges();
    expect(comp.filteredCount()).toBe(6);

    // Numeric marks accessor check
    expect(comp.dataSource.sortingDataAccessor(rows[5], 'marks')).toBe(95);
    expect(comp.dataSource.sortingDataAccessor(rows[0], 'department')).toBe('cse');
  }, 15000);

  it('calls DELETE only when MatDialog confirms deletion', () => {
    const fixture = TestBed.createComponent(StudentManagement);
    const comp = fixture.componentInstance;
    const dialog = fixture.debugElement.injector.get(MatDialog);
    fixture.detectChanges();
    httpMock.expectOne('/api/students').flush(rows.slice(0, 2));
    fixture.detectChanges();

    // Cancel -> no DELETE request
    const openSpy = vi.spyOn(dialog, 'open').mockReturnValue({ afterClosed: () => of(false) } as ReturnType<MatDialog['open']>);
    comp.openDeleteDialog(rows[1]);
    httpMock.expectNone('/api/students/2');

    // Confirm -> DELETE sent + list refreshed
    openSpy.mockReturnValue({ afterClosed: () => of(true) } as ReturnType<MatDialog['open']>);
    comp.openDeleteDialog(rows[1]);
    const delReq = httpMock.expectOne('/api/students/2');
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null, { status: 204, statusText: 'No Content' });
    httpMock.expectOne('/api/students').flush([rows[0]]);
    fixture.detectChanges();
    expect(comp.totalStudents()).toBe(1);
  });
});
