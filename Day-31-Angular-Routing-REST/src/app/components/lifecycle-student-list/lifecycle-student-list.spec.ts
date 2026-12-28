import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { LifecycleStudentList } from './lifecycle-student-list';
import { LifecycleRecorder } from '../../models/lifecycle-event.model';

describe('LifecycleStudentList', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads five fictional student records during ngOnInit and calculates summary values', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const recorder = new LifecycleRecorder(50);

    await TestBed.configureTestingModule({ imports: [LifecycleStudentList] }).compileComponents();
    const fixture = TestBed.createComponent(LifecycleStudentList);
    fixture.componentRef.setInput('instanceId', 1);
    fixture.componentRef.setInput('recorder', recorder);
    fixture.detectChanges();
    await fixture.whenStable();

    const comp = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    expect(comp.loaded).toBe(true);
    expect(comp.students.length).toBe(5);
    expect(comp.totalStudents).toBe(5);
    expect(comp.activeStudents).toBe(4);
    expect(comp.averageMarks).toBe('86.40');
    expect(el.querySelectorAll('[data-testid="init-student-row"]').length).toBe(5);
    expect(el.querySelector('[data-testid="list-total-count"]')?.textContent?.trim()).toBe('5');
    expect(el.querySelector('[data-testid="list-active-count"]')?.textContent?.trim()).toBe('4');
    expect(el.querySelector('[data-testid="list-avg-marks"]')?.textContent?.trim()).toBe('86.40');

    expect(recorder.getSnapshot().studentListInitCount).toBe(1);
    expect(logSpy).toHaveBeenCalledWith(
      expect.stringContaining('[LifecycleStudentList #1] ngOnInit'),
    );

    fixture.destroy();
    expect(recorder.getEvents().some((e) => e.hook === 'ngOnDestroy')).toBe(true);
  });

  it('creates independent copies of student records so mutations do not affect SAMPLE_STUDENTS', async () => {
    await TestBed.configureTestingModule({ imports: [LifecycleStudentList] }).compileComponents();
    const fixture1 = TestBed.createComponent(LifecycleStudentList);
    fixture1.detectChanges();
    fixture1.componentInstance.students[0].marks = 55;
    fixture1.destroy();

    const fixture2 = TestBed.createComponent(LifecycleStudentList);
    fixture2.detectChanges();
    expect(fixture2.componentInstance.students[0].marks).toBe(92);
    fixture2.destroy();
  });
});
