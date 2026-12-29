import { TestBed } from '@angular/core/testing';
import { DiDemo } from './di-demo';
import { StudentComponent } from '../student/student';
import { DemoStudentService } from '../../services/demo-student';

describe('DiDemo & DemoStudentService (Learning Archive)', () => {
  it('shares the isolated DemoStudentService instance without touching the REST StudentService', async () => {
    await TestBed.configureTestingModule({
      imports: [DiDemo, StudentComponent],
    }).compileComponents();

    const demoService = TestBed.inject(DemoStudentService);
    demoService.resetStudents();

    const diFixture = TestBed.createComponent(DiDemo);
    const scFixture = TestBed.createComponent(StudentComponent);
    diFixture.detectChanges();
    scFixture.detectChanges();

    expect(diFixture.componentInstance.studentService).toBe(demoService);
    expect(scFixture.componentInstance.studentService).toBe(demoService);
    expect(diFixture.nativeElement.querySelector('[data-testid="di-total-count"]')?.textContent?.trim()).toBe('5');
  });
});
