import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { LifecycleDemo } from './lifecycle-demo';
import { SAMPLE_STUDENTS } from '../../data/students';
import { Student } from '../../models/student.model';
import { LifecycleRecorder } from '../../models/lifecycle-event.model';

@Component({
  selector: 'app-test-lifecycle-host',
  imports: [LifecycleDemo],
  template: `
    @if (mounted()) {
      <app-lifecycle-demo
        [student]="student"
        [title]="title"
        [showAcademicDetails]="showAcademicDetails"
        [instanceId]="instanceId()"
        [recorder]="recorder">
        <p #projectedNote data-testid="host-projected-note">
          Projected content for {{ student.studentName }}
        </p>
      </app-lifecycle-demo>
    }
  `,
})
class TestLifecycleHost {
  readonly mounted = signal(true);
  student: Student = { ...SAMPLE_STUDENTS[0] };
  title = 'Initial Lifecycle Title';
  showAcademicDetails = true;
  readonly instanceId = signal(1);
  recorder = new LifecycleRecorder(100);
}

describe('LifecycleDemo (All 8 Lifecycle Hooks)', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('executes initial hooks in the documented Angular order with content projection and ViewChild', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    await TestBed.configureTestingModule({ imports: [TestLifecycleHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestLifecycleHost);
    const host = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenStable();

    const snap = host.recorder.getSnapshot();
    expect(snap.initialSequence).toEqual([
      'ngOnChanges',
      'ngOnInit',
      'ngDoCheck',
      'ngAfterContentInit',
      'ngAfterContentChecked',
      'ngAfterViewInit',
      'ngAfterViewChecked',
    ]);

    expect(snap.projectedContent?.available).toBe(true);
    expect(snap.projectedContent?.tagName).toBe('p');
    expect(snap.projectedContent?.textPreview).toContain('Arjun Kumar');

    expect(snap.viewChildInfo?.available).toBe(true);
    expect(snap.viewChildInfo?.tagName).toBe('div');

    expect(snap.inputChanges.some((c) => c.property === 'student' && c.firstChange)).toBe(true);
    expect(snap.inputChanges.some((c) => c.property === 'title' && c.firstChange)).toBe(true);

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="host-projected-note"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="demo-student-view"]')).not.toBeNull();

    fixture.destroy();
  });

  it('tracks immutable input changes via ngOnChanges with previous, current, and firstChange=false', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    await TestBed.configureTestingModule({ imports: [LifecycleDemo] }).compileComponents();
    const fixture = TestBed.createComponent(LifecycleDemo);
    const recorder = new LifecycleRecorder(100);

    fixture.componentRef.setInput('recorder', recorder);
    fixture.componentRef.setInput('instanceId', 1);
    fixture.componentRef.setInput('student', { ...SAMPLE_STUDENTS[0] });
    fixture.componentRef.setInput('title', 'First Title');
    fixture.componentRef.setInput('showAcademicDetails', true);
    fixture.detectChanges();

    const updatedStudent: Student = { ...SAMPLE_STUDENTS[1], marks: 95 };
    fixture.componentRef.setInput('student', updatedStudent);
    fixture.componentRef.setInput('title', 'Updated Title');
    fixture.componentRef.setInput('showAcademicDetails', false);
    fixture.detectChanges();

    const changes = recorder.getSnapshot().inputChanges;
    const studentChange = changes.find((c) => c.property === 'student' && !c.firstChange);
    const titleChange = changes.find((c) => c.property === 'title' && !c.firstChange);
    const academicChange = changes.find((c) => c.property === 'showAcademicDetails' && !c.firstChange);

    expect(studentChange?.previousValue).toContain('Arjun Kumar');
    expect(studentChange?.currentValue).toContain('Priya Sharma');
    expect(studentChange?.currentValue).toContain('95');
    expect(titleChange?.previousValue).toBe('"First Title"');
    expect(titleChange?.currentValue).toBe('"Updated Title"');
    expect(academicChange?.previousValue).toBe('true');
    expect(academicChange?.currentValue).toBe('false');

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="demo-academic-hidden"]')).not.toBeNull();

    fixture.destroy();
  });

  it('starts an RxJS interval timer in ngOnInit, updates elapsed seconds, and cleans up in ngOnDestroy', async () => {
    vi.useFakeTimers();
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await TestBed.configureTestingModule({ imports: [LifecycleDemo] }).compileComponents();
    const fixture = TestBed.createComponent(LifecycleDemo);
    const recorder = new LifecycleRecorder(100);

    fixture.componentRef.setInput('recorder', recorder);
    fixture.componentRef.setInput('instanceId', 7);
    fixture.componentRef.setInput('student', { ...SAMPLE_STUDENTS[0] });
    fixture.detectChanges();

    expect(fixture.componentInstance.elapsedSeconds()).toBe(0);
    expect(fixture.componentInstance.timerRunning()).toBe(true);

    vi.advanceTimersByTime(3000);
    fixture.detectChanges();
    expect(fixture.componentInstance.elapsedSeconds()).toBe(3);

    const tickCallsBeforeDestroy = logSpy.mock.calls.filter((args) =>
      String(args[0]).includes('timer tick'),
    ).length;
    expect(tickCallsBeforeDestroy).toBe(3);

    fixture.destroy();

    const snapAfterDestroy = recorder.getSnapshot();
    const timerRecord = snapAfterDestroy.timerRecords.find((r) => r.instanceId === 7);
    expect(timerRecord?.status).toBe('Cleaned up');
    expect(timerRecord?.elapsedSeconds).toBe(3);
    expect(snapAfterDestroy.events.some((e) => e.hook === 'ngOnDestroy' && e.instanceId === 7)).toBe(true);

    // Advance timers after destroy — must emit ZERO additional ticks
    vi.advanceTimersByTime(5000);
    const tickCallsAfterDestroy = logSpy.mock.calls.filter((args) =>
      String(args[0]).includes('timer tick'),
    ).length;
    expect(tickCallsAfterDestroy).toBe(3);
    expect(recorder.getSnapshot().totalEmissionsAfterDestroy).toBe(0);
  });

  it('supports clean destruction and fresh recreation via @if in host component', async () => {
    vi.useFakeTimers();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    await TestBed.configureTestingModule({ imports: [TestLifecycleHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestLifecycleHost);
    const host = fixture.componentInstance;
    fixture.detectChanges();

    vi.advanceTimersByTime(2000);
    fixture.detectChanges();

    host.mounted.set(false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-lifecycle-demo')).toBeNull();
    expect(host.recorder.getSnapshot().timerRecords.find((r) => r.instanceId === 1)?.status).toBe(
      'Cleaned up',
    );

    vi.advanceTimersByTime(3000);
    expect(host.recorder.getSnapshot().totalEmissionsAfterDestroy).toBe(0);

    host.instanceId.set(2);
    host.mounted.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-lifecycle-demo')).not.toBeNull();
    expect(host.recorder.getSnapshot().timerRecords.find((r) => r.instanceId === 2)?.status).toBe(
      'Running',
    );

    fixture.destroy();
  });
});
