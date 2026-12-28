import { TestBed } from '@angular/core/testing';
import { DiDemo } from './di-demo';
import { StudentComponent } from '../student/student';
import { StudentManagement } from '../student-management/student-management';
import { StudentSummary } from '../student-summary/student-summary';
import { StudentService } from '../../services/student';

describe('DiDemo & Shared Root Service Injection', () => {
  it('injects the exact same root StudentService instance into all four active components', async () => {
    await TestBed.configureTestingModule({
      imports: [DiDemo, StudentComponent, StudentManagement, StudentSummary],
    }).compileComponents();

    const rootService = TestBed.inject(StudentService);
    rootService.resetStudents();

    const diFixture = TestBed.createComponent(DiDemo);
    const studentFixture = TestBed.createComponent(StudentComponent);
    const mgmtFixture = TestBed.createComponent(StudentManagement);
    const summaryFixture = TestBed.createComponent(StudentSummary);

    diFixture.detectChanges();
    studentFixture.detectChanges();
    mgmtFixture.detectChanges();
    summaryFixture.detectChanges();

    expect(diFixture.componentInstance.studentService).toBe(rootService);
    expect(studentFixture.componentInstance.studentService).toBe(rootService);
    expect(mgmtFixture.componentInstance.studentService).toBe(rootService);
    expect(summaryFixture.componentInstance.studentService).toBe(rootService);

    expect(diFixture.nativeElement.querySelector('[data-testid="di-service-id"]')?.textContent?.trim()).toBe(
      rootService.instanceId,
    );
    expect(studentFixture.nativeElement.querySelector('[data-testid="student-service-id"]')?.textContent?.trim()).toBe(
      rootService.instanceId,
    );

    // Mutate through service -> DiDemo and StudentSummary reflect immediately
    rootService.addStudent({
      studentId: 106,
      studentName: 'Sneha Reddy',
      department: 'IT',
      email: 'sneha@example.com',
      marks: 89,
      active: true,
      enrollmentDate: '2025-07-28',
      courseFee: 43000,
    });
    diFixture.detectChanges();
    summaryFixture.detectChanges();

    expect(diFixture.nativeElement.querySelector('[data-testid="di-total-count"]')?.textContent?.trim()).toBe('6');
    expect(summaryFixture.nativeElement.querySelector('[data-testid="summary-total"]')?.textContent?.trim()).toBe('6');
  });
});
