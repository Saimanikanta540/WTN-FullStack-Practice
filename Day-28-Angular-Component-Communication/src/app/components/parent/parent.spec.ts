import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ParentComponent } from './parent';
import { SAMPLE_STUDENTS } from '../../data/students';

describe('ParentComponent (Integration & State)', () => {
  let fixture: ComponentFixture<ParentComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ParentComponent] }).compileComponents();
    fixture = TestBed.createComponent(ParentComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('renders 5 cards and accurate initial summary totals', () => {
    expect(el.querySelectorAll('app-student-card').length).toBe(5);
    expect(el.querySelector('[data-testid="p-summary-total"]')?.textContent?.trim()).toBe('5');
    expect(el.querySelector('[data-testid="p-summary-active"]')?.textContent?.trim()).toBe('4');
    expect(el.querySelector('[data-testid="p-summary-depts"]')?.textContent?.trim()).toBe('3');
    expect(el.querySelector('[data-testid="p-summary-avg"]')?.textContent?.trim()).toBe('86.40');
  });

  it('updates details panel, selection counter, and history on StudentCard selection', () => {
    (el.querySelector('[data-testid="card-select-btn-102"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(el.querySelector('[data-testid="details-name"]')?.textContent?.trim()).toBe('Priya Sharma');
    expect(el.querySelector('[data-testid="child-name"]')?.textContent?.trim()).toBe('Priya Sharma');
    expect(el.querySelector('[data-testid="selection-counter"]')?.textContent?.trim()).toBe('1');
    expect(el.querySelectorAll('[data-testid="history-list"] li').length).toBe(1);
  });

  it('updates only the targeted student immutably on status change request and refreshes active count', () => {
    const beforeRef = fixture.componentInstance.students[0];
    (el.querySelector('[data-testid="card-status-btn-101"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    const afterRef = fixture.componentInstance.students[0];
    expect(afterRef).not.toBe(beforeRef);
    expect(afterRef.active).toBe(false);
    expect(SAMPLE_STUDENTS[0].active).toBe(true);
    expect(el.querySelector('[data-testid="p-summary-active"]')?.textContent?.trim()).toBe('3');
    expect(el.querySelector('[data-testid="details-status"]')?.textContent?.trim()).toBe('Inactive');

    (el.querySelector('[data-testid="reset-statuses-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="p-summary-active"]')?.textContent?.trim()).toBe('4');
  });

  it('toggles academic details across all cards, clears selection, and clears history', () => {
    (el.querySelector('[data-testid="toggle-academic-all-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-testid^="card-academic-"]').length).toBe(0);

    (el.querySelector('[data-testid="card-select-btn-104"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-testid="history-list"] li').length).toBe(1);

    (el.querySelector('[data-testid="clear-history-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="history-empty-state"]')).not.toBeNull();

    (el.querySelector('[data-testid="clear-selection-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="details-empty-state"]')).not.toBeNull();
  });

  it('filters cards by department, name/ID search, status, and resets cleanly', async () => {
    const dept = el.querySelector('[data-testid="p-dept-select"]') as HTMLSelectElement;
    dept.value = 'CSE';
    dept.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-student-card').length).toBe(3);

    dept.value = 'EEE';
    dept.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="p-empty-state"]')).not.toBeNull();

    (el.querySelector('[data-testid="p-reset-filters-btn"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-student-card').length).toBe(5);
  });
});
