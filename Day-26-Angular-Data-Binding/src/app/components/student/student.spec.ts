import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StudentComponent } from './student';

describe('StudentComponent (Day 26 Data Binding)', () => {
  let fixture: ComponentFixture<StudentComponent>;
  let component: StudentComponent;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(StudentComponent);
    component = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('displays initial student data via interpolation', () => {
    expect(el.querySelector('[data-testid="profile-name"]')?.textContent?.trim()).toBe('Arjun Kumar');
    expect(el.querySelector('[data-testid="profile-id"]')?.textContent?.trim()).toBe('101');
    expect(el.querySelector('[data-testid="profile-dept"]')?.textContent?.trim()).toBe('CSE');
    expect(el.querySelector('[data-testid="profile-email"]')?.textContent?.trim()).toBe('arjun@example.com');
    expect(el.querySelector('[data-testid="academic-grade"]')?.textContent?.trim()).toBe('A+');
    expect(el.querySelector('[data-testid="academic-result"]')?.textContent?.trim()).toBe('PASS');
  });

  it('binds avatar src/alt, readonly value, progress, and button disabled property', () => {
    const img = el.querySelector('[data-testid="student-avatar"]') as HTMLImageElement;
    expect(img.getAttribute('src')).toBe('student-avatar.svg');
    expect(img.getAttribute('alt')).toBe('Arjun Kumar');

    const ro = el.querySelector('[data-testid="readonly-name-input"]') as HTMLInputElement;
    expect(ro.value).toBe('Arjun Kumar');

    const progress = el.querySelector('[data-testid="marks-progress"]') as HTMLProgressElement;
    expect(progress.value).toBe(92);

    const actionBtn = el.querySelector('[data-testid="view-academic-btn"]') as HTMLButtonElement;
    expect(actionBtn.disabled).toBe(false);
    actionBtn.click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="action-message"]')?.textContent).toContain('Confirmed: Arjun Kumar');
  });

  it('disables View Academic Details button when student becomes inactive', () => {
    const toggleBtn = el.querySelector('[data-testid="toggle-status-btn"]') as HTMLButtonElement;
    toggleBtn.click();
    fixture.detectChanges();

    expect(component.student.active).toBe(false);
    expect((el.querySelector('[data-testid="view-academic-btn"]') as HTMLButtonElement).disabled).toBe(true);
    expect(el.querySelector('[data-testid="profile-status-badge"]')?.textContent?.trim()).toBe('Inactive');
  });

  it('handles click counter increment, reset, and academic details visibility toggle', () => {
    const incBtn = el.querySelector('[data-testid="increment-btn"]') as HTMLButtonElement;
    incBtn.click();
    incBtn.click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="counter-value"]')?.textContent?.trim()).toBe('2');

    (el.querySelector('[data-testid="reset-counter-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="counter-value"]')?.textContent?.trim()).toBe('0');

    (el.querySelector('[data-testid="toggle-details-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="academic-details-card"]')).toBeNull();
    expect(el.querySelector('[data-testid="academic-hidden-banner"]')).not.toBeNull();
  });

  it('handles (input) event probe and (change) department event', () => {
    const probe = el.querySelector('[data-testid="event-input-probe"]') as HTMLInputElement;
    probe.value = 'Hello Angular';
    probe.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="latest-input-event"]')?.textContent?.trim()).toBe('Hello Angular');

    const deptSelect = el.querySelector('[data-testid="select-department"]') as HTMLSelectElement;
    deptSelect.value = 'ECE';
    deptSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="latest-dept-event"]')?.textContent?.trim()).toBe('ECE');
  });

  it('supports two-way ngModel updates for name, email, department, marks, and active checkbox', async () => {
    const nameInput = el.querySelector('[data-testid="input-name"]') as HTMLInputElement;
    nameInput.value = 'Priya Sharma';
    nameInput.dispatchEvent(new Event('input'));

    const emailInput = el.querySelector('[data-testid="input-email"]') as HTMLInputElement;
    emailInput.value = 'priya@example.com';
    emailInput.dispatchEvent(new Event('input'));

    const deptSelect = el.querySelector('[data-testid="select-department"]') as HTMLSelectElement;
    deptSelect.value = 'IT';
    deptSelect.dispatchEvent(new Event('change'));

    const activeCb = el.querySelector('[data-testid="checkbox-active"]') as HTMLInputElement;
    activeCb.checked = false;
    activeCb.dispatchEvent(new Event('change'));

    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.student.studentName).toBe('Priya Sharma');
    expect(component.student.email).toBe('priya@example.com');
    expect(component.student.department).toBe('IT');
    expect(component.student.active).toBe(false);
    expect(el.querySelector('[data-testid="profile-name"]')?.textContent?.trim()).toBe('Priya Sharma');
  });

  it('calculates grades, pass/fail boundaries, and handles invalid marks safely', async () => {
    const marksInput = el.querySelector('[data-testid="input-marks"]') as HTMLInputElement;

    marksInput.value = '75';
    marksInput.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(component.grade).toBe('B');
    expect(component.resultStatus).toBe('PASS');

    marksInput.value = '40';
    marksInput.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(component.grade).toBe('D');
    expect(component.resultStatus).toBe('PASS');

    marksInput.value = '35';
    marksInput.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(component.grade).toBe('F');
    expect(component.resultStatus).toBe('FAIL');

    marksInput.value = '150';
    marksInput.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(component.grade).toBe('Invalid');
    expect(component.resultStatus).toBe('Invalid Marks');
    expect(el.querySelector('[data-testid="marks-error"]')).not.toBeNull();
    expect(component.safeProgressValue).toBe(0);
  });

  it('resets profile to a fresh copy of INITIAL_STUDENT and syncs inputs', async () => {
    const nameInput = el.querySelector('[data-testid="input-name"]') as HTMLInputElement;
    nameInput.value = 'Changed Name';
    nameInput.dispatchEvent(new Event('input'));
    const marksInput = el.querySelector('[data-testid="input-marks"]') as HTMLInputElement;
    marksInput.value = '45';
    marksInput.dispatchEvent(new Event('input'));
    (el.querySelector('[data-testid="increment-btn"]') as HTMLButtonElement).click();
    (el.querySelector('[data-testid="toggle-details-btn"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    fixture.detectChanges();

    (el.querySelector('[data-testid="reset-profile-btn"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.student.studentName).toBe('Arjun Kumar');
    expect(component.student.marks).toBe(92);
    expect(component.clickCounter).toBe(0);
    expect(component.showAcademicDetails).toBe(true);
    expect(nameInput.value).toBe('Arjun Kumar');
  });
});
