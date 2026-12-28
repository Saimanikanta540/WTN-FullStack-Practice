import { TestBed } from '@angular/core/testing';
import { StudentSummary } from './student-summary';

describe('StudentSummary', () => {
  it('displays backend-supported summary statistics from inputs', async () => {
    await TestBed.configureTestingModule({ imports: [StudentSummary] }).compileComponents();
    const fixture = TestBed.createComponent(StudentSummary);
    fixture.componentRef.setInput('totalStudents', 12);
    fixture.componentRef.setInput('departmentCount', 4);
    fixture.componentRef.setInput('averageMarks', '78.25');
    fixture.componentRef.setInput('passedStudents', 10);
    fixture.componentRef.setInput('failedStudents', 2);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="summary-total"]')?.textContent?.trim()).toBe('12');
    expect(el.querySelector('[data-testid="summary-departments"]')?.textContent?.trim()).toBe('4');
    expect(el.querySelector('[data-testid="summary-average"]')?.textContent?.trim()).toBe('78.25');
    expect(el.querySelector('[data-testid="summary-passed"]')?.textContent?.trim()).toBe('10');
    expect(el.querySelector('[data-testid="summary-failed"]')?.textContent?.trim()).toBe('2');
  });
});
