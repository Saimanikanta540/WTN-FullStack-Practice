import { TestBed } from '@angular/core/testing';
import { StudentSummary } from './student-summary';
import { StudentService } from '../../services/student';

describe('StudentSummary', () => {
  it('renders reactive summary values and updates automatically on service changes and empty state', async () => {
    await TestBed.configureTestingModule({ imports: [StudentSummary] }).compileComponents();
    const service = TestBed.inject(StudentService);
    service.resetStudents();

    const fixture = TestBed.createComponent(StudentSummary);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('[data-testid="summary-total"]')?.textContent?.trim()).toBe('5');
    expect(el.querySelector('[data-testid="summary-active"]')?.textContent?.trim()).toBe('4');
    expect(el.querySelector('[data-testid="summary-inactive"]')?.textContent?.trim()).toBe('1');
    expect(el.querySelector('[data-testid="summary-departments"]')?.textContent?.trim()).toBe('3');
    expect(el.querySelector('[data-testid="summary-average"]')?.textContent?.trim()).toBe('86.40');
    expect(el.querySelector('[data-testid="summary-passed"]')?.textContent?.trim()).toBe('5');
    expect(el.querySelector('[data-testid="summary-failed"]')?.textContent?.trim()).toBe('0');

    // Add student with failing marks -> reactive update without manual refresh
    service.addStudent({
      studentId: 106,
      studentName: 'Sneha Reddy',
      department: 'EEE',
      email: 'sneha@example.com',
      marks: 32,
      active: false,
      enrollmentDate: '2025-07-28',
      courseFee: 41000,
    });
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="summary-total"]')?.textContent?.trim()).toBe('6');
    expect(el.querySelector('[data-testid="summary-departments"]')?.textContent?.trim()).toBe('4');
    expect(el.querySelector('[data-testid="summary-failed"]')?.textContent?.trim()).toBe('1');

    // Empty collection -> no NaN / division by zero
    for (const s of service.getStudents()) {
      service.deleteStudent(s.studentId);
    }
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="summary-total"]')?.textContent?.trim()).toBe('0');
    expect(el.querySelector('[data-testid="summary-average"]')?.textContent?.trim()).toBe('0.00');
  });
});
