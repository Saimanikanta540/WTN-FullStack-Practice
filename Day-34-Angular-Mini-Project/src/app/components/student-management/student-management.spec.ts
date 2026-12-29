import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { StudentManagement } from './student-management';
import { routes } from '../../app.routes';
import { provideEduManageIcons } from '../../utils/material-icons';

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

  it('paginates at default size 5, filters by search/dept/result, resets page, sorts numerically, and clears filters', async () => {
    const fixture = TestBed.createComponent(StudentManagement);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    httpMock.expectOne('/api/students').flush(rows);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(comp.totalStudents()).toBe(6);
    expect(comp.filteredCount()).toBe(6);
    expect(fixture.nativeElement.querySelectorAll('tr.mat-mdc-row').length).toBe(5);
    expect(comp.dataSource.paginator!.length).toBe(6);

    // Move to page 2 and verify filter resets paginator to page 0
    comp.dataSource.paginator!.nextPage();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(comp.dataSource.paginator!.pageIndex).toBe(1);
    comp.onResultChange('FAIL');
    fixture.detectChanges();
    expect(comp.dataSource.paginator!.pageIndex).toBe(0);
    expect(comp.filteredCount()).toBe(1);
    expect(comp.dataSource.filteredData[0].studentName).toBe('Arjun');

    // Combined search + department filter
    comp.clearFilters();
    comp.onDepartmentChange('CSE');
    comp.onSearchChange('meera');
    fixture.detectChanges();
    expect(comp.filteredCount()).toBe(1);
    expect(comp.dataSource.filteredData[0].studentName).toBe('Meera');

    // Empty filtered result
    comp.onSearchChange('nonexistent-student-xyz');
    fixture.detectChanges();
    expect(comp.filteredCount()).toBe(0);

    // Clear filters -> 6
    comp.clearFilters();
    fixture.detectChanges();
    expect(comp.filteredCount()).toBe(6);

    // Numeric marks & department sorting accessors
    expect(comp.dataSource.sortingDataAccessor(rows[5], 'marks')).toBe(95);
    expect(comp.dataSource.sortingDataAccessor(rows[0], 'department')).toBe('cse');
  }, 15000);

  it('clamps paginator back when deleting the last record on the final page', async () => {
    const fixture = TestBed.createComponent(StudentManagement);
    const comp = fixture.componentInstance;
    const dialog = fixture.debugElement.injector.get(MatDialog);
    fixture.detectChanges();
    httpMock.expectOne('/api/students').flush(rows); // 6 rows -> 2 pages (size 5)
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(comp.dataSource.paginator!.length).toBe(6);
    comp.dataSource.paginator!.nextPage();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(comp.dataSource.paginator!.pageIndex).toBe(1);

    vi.spyOn(dialog, 'open').mockReturnValue({ afterClosed: () => of(true) } as ReturnType<MatDialog['open']>);
    comp.openDeleteDialog(rows[5]);
    httpMock.expectOne('/api/students/6').flush(null, { status: 204, statusText: 'No Content' });
    httpMock.expectOne('/api/students').flush(rows.slice(0, 5)); // Now 5 rows -> only page 0 valid
    fixture.detectChanges();
    await fixture.whenStable();

    expect(comp.dataSource.paginator!.pageIndex).toBe(0);
    expect(comp.totalStudents()).toBe(5);
  }, 15000);

  it('calls DELETE only when MatDialog confirms deletion and keeps record on failed DELETE', () => {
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

    // Escape / backdrop dismiss returns undefined -> no DELETE request
    openSpy.mockReturnValue({ afterClosed: () => of(undefined) } as ReturnType<MatDialog['open']>);
    comp.openDeleteDialog(rows[1]);
    httpMock.expectNone('/api/students/2');

    // Confirm with failed DELETE -> shows error and keeps existing records
    openSpy.mockReturnValue({ afterClosed: () => of(true) } as ReturnType<MatDialog['open']>);
    comp.openDeleteDialog(rows[1]);
    const failReq = httpMock.expectOne('/api/students/2');
    failReq.flush({ message: 'Delete blocked' }, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();
    expect(comp.errorMessage()).toContain('Delete blocked');
    expect(comp.totalStudents()).toBe(2);

    // Confirm with 204 -> DELETE sent + list refreshed
    comp.openDeleteDialog(rows[1]);
    const delReq = httpMock.expectOne('/api/students/2');
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null, { status: 204, statusText: 'No Content' });
    httpMock.expectOne('/api/students').flush([rows[0]]);
    fixture.detectChanges();
    expect(comp.totalStudents()).toBe(1);
  }, 15000);
});
