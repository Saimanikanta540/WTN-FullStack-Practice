import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StudentList } from './student-list';

describe('StudentList (Exercise 5)', () => {
  let fixture: ComponentFixture<StudentList>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [StudentList] }).compileComponents();
    fixture = TestBed.createComponent(StudentList);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('displays accurate summary totals and all 5 students initially', () => {
    expect(el.querySelector('[data-testid="summary-total"]')?.textContent?.trim()).toBe('5');
    expect(el.querySelector('[data-testid="summary-active"]')?.textContent?.trim()).toBe('4');
    expect(el.querySelector('[data-testid="summary-depts"]')?.textContent?.trim()).toBe('3');
    expect(el.querySelector('[data-testid="summary-avg"]')?.textContent?.trim()).toBe('86.40');
    expect(el.querySelectorAll('tbody tr[data-testid^="student-row-"]').length).toBe(5);
  });

  it('filters by department (CSE=3, ECE=1, IT=1, EEE=empty)', async () => {
    const sel = el.querySelector('[data-testid="list-dept-select"]') as HTMLSelectElement;

    for (const [dept, expected] of [['CSE', 3], ['ECE', 1], ['IT', 1], ['EEE', 0]] as const) {
      sel.value = dept;
      sel.dispatchEvent(new Event('change'));
      await fixture.whenStable();
      fixture.detectChanges();
      expect(el.querySelectorAll('tbody tr[data-testid^="student-row-"]').length).toBe(expected);
    }
    expect(el.querySelector('[data-testid="list-empty-state"]')).not.toBeNull();
  });

  it('supports case-insensitive name search, ID search, status filter, combined filters, and reset', async () => {
    const search = el.querySelector('[data-testid="list-search-input"]') as HTMLInputElement;
    const dept = el.querySelector('[data-testid="list-dept-select"]') as HTMLSelectElement;
    const status = el.querySelector('[data-testid="list-status-select"]') as HTMLSelectElement;

    search.value = 'ananya';
    search.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelectorAll('tbody tr[data-testid^="student-row-"]').length).toBe(1);

    search.value = '102';
    search.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelectorAll('tbody tr[data-testid="student-row-102"]').length).toBe(1);

    search.value = '';
    search.dispatchEvent(new Event('input'));
    dept.value = 'CSE';
    dept.dispatchEvent(new Event('change'));
    status.value = 'inactive';
    status.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelectorAll('tbody tr[data-testid="student-row-103"]').length).toBe(1);

    (el.querySelector('[data-testid="list-reset-btn"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelectorAll('tbody tr[data-testid^="student-row-"]').length).toBe(5);
    expect(fixture.componentInstance.allStudents.length).toBe(5);
  });
});
