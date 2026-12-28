import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StudentComponent } from './student';
import { StudentService } from '../../services/student';

describe('StudentComponent (Day 30 Constructor DI)', () => {
  let fixture: ComponentFixture<StudentComponent>;
  let component: StudentComponent;
  let service: StudentService;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentComponent],
    }).compileComponents();

    service = TestBed.inject(StudentService);
    service.resetStudents();

    fixture = TestBed.createComponent(StudentComponent);
    component = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('receives root StudentService via constructor injection and renders selected student', () => {
    expect(component.studentService).toBe(service);
    expect(el.querySelector('[data-testid="student-service-id"]')?.textContent?.trim()).toBe(service.instanceId);
    expect(el.querySelector('[data-testid="profile-name"]')?.textContent?.trim()).toBe('Arjun Kumar');
    expect(el.querySelector('[data-testid="profile-id"]')?.textContent?.trim()).toBe('101');
    expect(el.querySelector('[data-testid="profile-dept"]')?.textContent?.trim()).toBe('CSE');
    expect(el.querySelector('[data-testid="academic-grade"]')?.textContent?.trim()).toBe('A+');
  });

  it('updates StudentService when editing fields and reflects invalid marks without corrupting state', async () => {
    const marksInput = el.querySelector('[data-testid="input-marks"]') as HTMLInputElement;
    marksInput.value = '75';
    marksInput.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(service.getStudentById(101)?.marks).toBe(75);
    expect(component.grade).toBe('B');

    marksInput.value = '150';
    marksInput.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(service.getStudentById(101)?.marks).toBe(75); // preserved!
    expect(el.querySelector('[data-testid="marks-error"]')).not.toBeNull();
  });

  it('toggles status through StudentService and disables View Academic Details button', () => {
    (el.querySelector('[data-testid="toggle-status-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(service.getStudentById(101)?.active).toBe(false);
    expect((el.querySelector('[data-testid="view-academic-btn"]') as HTMLButtonElement).disabled).toBe(true);
    expect(el.querySelector('[data-testid="profile-status-badge"]')?.textContent?.trim()).toBe('Inactive');
  });

  it('handles click counter, visibility toggle, and event probe independently', () => {
    (el.querySelector('[data-testid="increment-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="counter-value"]')?.textContent?.trim()).toBe('1');

    (el.querySelector('[data-testid="reset-counter-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="counter-value"]')?.textContent?.trim()).toBe('0');

    const probe = el.querySelector('[data-testid="event-input-probe"]') as HTMLInputElement;
    probe.value = 'Hello DI';
    probe.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="latest-input-event"]')?.textContent?.trim()).toBe('Hello DI');

    (el.querySelector('[data-testid="toggle-details-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="academic-hidden-banner"]')).not.toBeNull();
  });

  it('resets shared StudentService records via Reset Profile button', async () => {
    service.updateStudent(101, { studentName: 'Modified Name', marks: 55 });
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="profile-name"]')?.textContent?.trim()).toBe('Modified Name');

    (el.querySelector('[data-testid="reset-profile-btn"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(service.getStudentById(101)?.studentName).toBe('Arjun Kumar');
    expect(service.getStudentById(101)?.marks).toBe(92);
  });
});
