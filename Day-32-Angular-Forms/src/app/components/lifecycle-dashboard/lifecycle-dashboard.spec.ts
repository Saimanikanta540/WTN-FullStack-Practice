import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { LifecycleDashboard } from './lifecycle-dashboard';
import { LifecycleRecorder } from '../../models/lifecycle-event.model';

describe('LifecycleDashboard & LifecycleRecorder', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('keeps a bounded history of the latest 100 events and clears cleanly', () => {
    const recorder = new LifecycleRecorder(100);
    for (let i = 1; i <= 125; i++) {
      recorder.record('LifecycleDemo', 1, 'ngDoCheck', `Check #${i}`);
    }
    const snap = recorder.getSnapshot();
    expect(snap.events.length).toBe(100);
    expect(snap.totalRecorded).toBe(125);
    expect(snap.droppedCount).toBe(25);
    expect(snap.events[0].details).toBe('Check #125');

    recorder.clearLogs();
    const cleared = recorder.getSnapshot();
    expect(cleared.events.length).toBe(0);
    expect(cleared.totalRecorded).toBe(0);
    expect(cleared.droppedCount).toBe(0);
  });

  it('mounts, destroys, recreates LifecycleDemo and updates immutable inputs via DOM actions', async () => {
    vi.useFakeTimers();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    await TestBed.configureTestingModule({ imports: [LifecycleDashboard] }).compileComponents();
    const fixture = TestBed.createComponent(LifecycleDashboard);
    const comp = fixture.componentInstance;

    fixture.detectChanges();
    vi.advanceTimersByTime(50);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-lifecycle-demo')).not.toBeNull();
    expect(el.querySelector('app-lifecycle-student-list')).not.toBeNull();

    // Immutable title change via real DOM input + button click
    const titleInput = el.querySelector('[data-testid="input-title"]') as HTMLInputElement;
    titleInput.value = 'Updated Dashboard Title';
    titleInput.dispatchEvent(new Event('input'));
    (el.querySelector('[data-testid="btn-apply-title"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    vi.advanceTimersByTime(10);
    fixture.detectChanges();
    expect(comp.demoTitle).toBe('Updated Dashboard Title');

    // Immutable marks change via real DOM input + button click
    const prevRef = comp.selectedStudent;
    const marksInput = el.querySelector('[data-testid="input-marks"]') as HTMLInputElement;
    marksInput.value = '95';
    marksInput.dispatchEvent(new Event('input'));
    (el.querySelector('[data-testid="btn-apply-marks"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(comp.selectedStudent).not.toBe(prevRef);
    expect(comp.selectedStudent.marks).toBe(95);
    expect(prevRef.marks).toBe(92);

    // Destroy via DOM button
    (el.querySelector('[data-testid="btn-destroy-demo"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    vi.advanceTimersByTime(10);
    fixture.detectChanges();
    expect(el.querySelector('app-lifecycle-demo')).toBeNull();
    expect(el.querySelector('[data-testid="demo-destroyed-placeholder"]')).not.toBeNull();

    // Verify no emissions after destroy
    vi.advanceTimersByTime(3000);
    expect(comp.recorder.getSnapshot().totalEmissionsAfterDestroy).toBe(0);

    // Remount via DOM button
    (el.querySelector('[data-testid="btn-mount-demo"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    vi.advanceTimersByTime(50);
    fixture.detectChanges();
    expect(comp.demoInstanceId).toBe(2);
    expect(el.querySelector('app-lifecycle-demo')).not.toBeNull();

    // Clear logs via DOM button
    (el.querySelector('[data-testid="btn-clear-logs"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(comp.snapshot().totalRecorded).toBe(0);

    fixture.destroy();
  });

  it('recreates LifecycleStudentList via DOM buttons and increments ngOnInit execution count', async () => {
    vi.useFakeTimers();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    await TestBed.configureTestingModule({ imports: [LifecycleDashboard] }).compileComponents();
    const fixture = TestBed.createComponent(LifecycleDashboard);
    const comp = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    fixture.detectChanges();
    vi.advanceTimersByTime(50);
    expect(comp.recorder.getSnapshot().studentListInitCount).toBe(1);

    (el.querySelector('[data-testid="btn-destroy-list"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('app-lifecycle-student-list')).toBeNull();

    (el.querySelector('[data-testid="btn-create-list"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    vi.advanceTimersByTime(50);
    expect(comp.recorder.getSnapshot().studentListInitCount).toBe(2);

    fixture.destroy();
  });
});
