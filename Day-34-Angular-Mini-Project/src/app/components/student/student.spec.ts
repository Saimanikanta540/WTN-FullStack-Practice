import { TestBed } from '@angular/core/testing';
import { StudentComponent } from './student';
import { DemoStudentService } from '../../services/demo-student';

describe('StudentComponent (Isolated Learning Archive)', () => {
  it('consumes DemoStudentService via constructor DI and updates in-memory state', async () => {
    await TestBed.configureTestingModule({ imports: [StudentComponent] }).compileComponents();
    const demo = TestBed.inject(DemoStudentService);
    demo.resetStudents();

    const fixture = TestBed.createComponent(StudentComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.componentInstance.studentService).toBe(demo);
    expect(fixture.nativeElement.querySelector('[data-testid="profile-name"]')?.textContent?.trim()).toBe('Arjun Kumar');

    (fixture.nativeElement.querySelector('[data-testid="toggle-status-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(demo.selectedStudent()?.active).toBe(false);
  });
});
