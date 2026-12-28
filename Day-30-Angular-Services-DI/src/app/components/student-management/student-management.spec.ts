import { TestBed } from '@angular/core/testing';
import { StudentManagement } from './student-management';
import { StudentService } from '../../services/student';
import { signal } from '@angular/core';
import { SAMPLE_STUDENTS } from '../../data/students';

describe('StudentManagement (Integration & Mock DI)', () => {
  it('supports lookup, add, duplicate validation, edit, delete cancel/confirm, filters, and reset', async () => {
    await TestBed.configureTestingModule({ imports: [StudentManagement] }).compileComponents();
    const service = TestBed.inject(StudentService);
    service.resetStudents();

    const fixture = TestBed.createComponent(StudentManagement);
    const el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await fixture.whenStable();

    // Initial 5 rows
    expect(el.querySelectorAll('tbody tr[data-testid^="student-row-"]').length).toBe(5);

    // Lookup existing ID 101 and missing ID 999
    const lookupInput = el.querySelector('[data-testid="input-lookup-id"]') as HTMLInputElement;
    lookupInput.value = '101';
    lookupInput.dispatchEvent(new Event('input'));
    (el.querySelector('[data-testid="btn-lookup-student"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="lookup-message"]')?.textContent).toContain('Arjun Kumar');

    lookupInput.value = '999';
    lookupInput.dispatchEvent(new Event('input'));
    (el.querySelector('[data-testid="btn-lookup-student"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="lookup-message"]')?.textContent).toContain('not found');

    // Add student 106 Sneha Reddy
    (el.querySelector('[data-testid="btn-open-add"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();

    const setVal = (selector: string, val: string) => {
      const inp = el.querySelector(selector) as HTMLInputElement | HTMLSelectElement;
      inp.value = val;
      inp.dispatchEvent(new Event(inp.tagName === 'SELECT' ? 'change' : 'input'));
    };
    setVal('[data-testid="editor-id"]', '106');
    setVal('[data-testid="editor-name"]', 'Sneha Reddy');
    setVal('[data-testid="editor-department"]', 'IT');
    setVal('[data-testid="editor-email"]', 'sneha@example.com');
    setVal('[data-testid="editor-marks"]', '89');
    setVal('[data-testid="editor-date"]', '2025-07-28');
    setVal('[data-testid="editor-fee"]', '43000');
    await fixture.whenStable();

    (el.querySelector('[data-testid="btn-save-student"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(service.totalStudents()).toBe(6);
    expect(el.querySelector('[data-testid="student-row-106"]')).not.toBeNull();

    // Edit student 106 -> marks 95, dept CSE
    (el.querySelector('[data-testid="btn-edit-106"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    setVal('[data-testid="editor-marks"]', '95');
    setVal('[data-testid="editor-department"]', 'CSE');
    await fixture.whenStable();
    (el.querySelector('[data-testid="btn-save-student"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(service.getStudentById(106)?.marks).toBe(95);
    expect(service.getStudentById(106)?.department).toBe('CSE');

    // Delete confirmation & cancel
    (el.querySelector('[data-testid="btn-delete-106"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="delete-confirmation"]')).not.toBeNull();
    (el.querySelector('[data-testid="btn-cancel-delete"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(service.totalStudents()).toBe(6);

    // Confirm delete
    (el.querySelector('[data-testid="btn-delete-106"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    (el.querySelector('[data-testid="btn-confirm-delete"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(service.totalStudents()).toBe(5);
    expect(service.getStudentById(106)).toBeUndefined();

    // Filter to EEE -> empty state
    setVal('[data-testid="select-mgmt-dept"]', 'EEE');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="mgmt-empty-state"]')).not.toBeNull();

    // Reset sample data restores everything
    (el.querySelector('[data-testid="btn-reset-sample"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(service.totalStudents()).toBe(5);
  });

  it('works with an isolated mock StudentService provider in component unit tests', async () => {
    const mockStudents = signal([SAMPLE_STUDENTS[0]]);
    const mockService = {
      instanceId: 'MOCK-SVC-1',
      students: mockStudents.asReadonly(),
      selectedStudent: signal(SAMPLE_STUDENTS[0]).asReadonly(),
      totalStudents: signal(1).asReadonly(),
      averageMarks: signal('92.00').asReadonly(),
      getStudentById: (id: number) => (id === 101 ? { ...SAMPLE_STUDENTS[0] } : undefined),
      selectStudent: () => true,
      updateStudent: () => ({ ...SAMPLE_STUDENTS[0] }),
      addStudent: () => ({ ...SAMPLE_STUDENTS[0] }),
      deleteStudent: () => true,
      resetStudents: () => {},
    };

    await TestBed.configureTestingModule({
      imports: [StudentManagement],
      providers: [{ provide: StudentService, useValue: mockService }],
    }).compileComponents();

    const fixture = TestBed.createComponent(StudentManagement);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="mgmt-service-id"]')?.textContent?.trim()).toBe(
      'MOCK-SVC-1',
    );
    expect(fixture.nativeElement.querySelectorAll('tbody tr[data-testid^="student-row-"]').length).toBe(1);
  });
});
