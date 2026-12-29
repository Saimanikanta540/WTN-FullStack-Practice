import { AfterViewInit, Component, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Student } from '../../models/student.model';
import { SAMPLE_STUDENTS } from '../../data/students';
import {
  LIFECYCLE_HOOKS_META,
  LifecycleEvent,
  LifecycleHookName,
  LifecycleRecorder,
  LifecycleSnapshot,
} from '../../models/lifecycle-event.model';
import { LifecycleDemo } from '../lifecycle-demo/lifecycle-demo';
import { LifecycleStudentList } from '../lifecycle-student-list/lifecycle-student-list';

@Component({
  selector: 'app-lifecycle-dashboard',
  imports: [CommonModule, FormsModule, LifecycleDemo, LifecycleStudentList],
  templateUrl: './lifecycle-dashboard.html',
  styleUrl: './lifecycle-dashboard.css',
})
export class LifecycleDashboard implements AfterViewInit, OnDestroy {
  readonly recorder = new LifecycleRecorder(100);
  readonly hooksMeta = LIFECYCLE_HOOKS_META;
  readonly hookOptions: readonly LifecycleHookName[] = LIFECYCLE_HOOKS_META.map((m) => m.hook);
  readonly students: readonly Student[] = SAMPLE_STUDENTS;

  demoMounted = true;
  demoInstanceId = 1;
  listMounted = true;
  listInstanceId = 1;

  selectedStudentId = SAMPLE_STUDENTS[0].studentId;
  selectedStudent: Student = { ...SAMPLE_STUDENTS[0] };
  demoTitle = 'Student Lifecycle Monitor';
  draftTitle = 'Student Lifecycle Monitor';
  draftMarks = SAMPLE_STUDENTS[0].marks;
  marksError = '';
  showAcademicDetails = true;

  hookFilter: 'ALL' | LifecycleHookName = 'ALL';
  displayPaused = false;
  lastActionNote = 'Initial mount active — observing all 8 Angular lifecycle hooks.';

  readonly snapshot = signal<LifecycleSnapshot>(this.recorder.getSnapshot());
  private refreshTimer?: ReturnType<typeof setTimeout>;
  private pendingRecreationTimer?: ReturnType<typeof setTimeout>;

  ngAfterViewInit(): void {
    this.scheduleSnapshotRefresh();
  }

  ngOnDestroy(): void {
    if (this.refreshTimer !== undefined) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = undefined;
    }
    if (this.pendingRecreationTimer !== undefined) {
      clearTimeout(this.pendingRecreationTimer);
      this.pendingRecreationTimer = undefined;
    }
  }

  private scheduleSnapshotRefresh(): void {
    if (this.displayPaused) {
      return;
    }
    if (this.refreshTimer !== undefined) {
      clearTimeout(this.refreshTimer);
    }
    this.refreshTimer = setTimeout(() => {
      this.refreshTimer = undefined;
      this.snapshot.set(this.recorder.getSnapshot());
    }, 0);
  }

  refreshSnapshot(): void {
    this.snapshot.set(this.recorder.getSnapshot());
    this.lastActionNote = 'Event monitor snapshot refreshed from the bounded recorder.';
  }

  mountDemo(): void {
    if (this.demoMounted) {
      return;
    }
    this.demoInstanceId++;
    this.recorder.resetInitialSequenceTracking();
    this.demoMounted = true;
    this.lastActionNote = `Mounted fresh LifecycleDemo instance #${this.demoInstanceId}.`;
    this.scheduleSnapshotRefresh();
  }

  destroyDemo(): void {
    if (!this.demoMounted) {
      return;
    }
    const destroyedId = this.demoInstanceId;
    this.demoMounted = false;
    this.lastActionNote = `Destroyed LifecycleDemo instance #${destroyedId} via @if — ngOnDestroy() cleaned up RxJS timer.`;
    this.scheduleSnapshotRefresh();
  }

  recreateDemo(): void {
    if (!this.demoMounted) {
      this.mountDemo();
      return;
    }
    const previousId = this.demoInstanceId;
    this.demoMounted = false;
    this.lastActionNote = `Destroying LifecycleDemo #${previousId} and creating a fresh instance...`;
    this.scheduleSnapshotRefresh();

    if (this.pendingRecreationTimer !== undefined) {
      clearTimeout(this.pendingRecreationTimer);
    }
    this.pendingRecreationTimer = setTimeout(() => {
      this.pendingRecreationTimer = undefined;
      this.demoInstanceId++;
      this.recorder.resetInitialSequenceTracking();
      this.demoMounted = true;
      this.lastActionNote = `Recreated LifecycleDemo as fresh instance #${this.demoInstanceId} (previous #${previousId} cleaned up).`;
      this.scheduleSnapshotRefresh();
    }, 20);
  }

  mountStudentList(): void {
    if (this.listMounted) {
      return;
    }
    this.listInstanceId++;
    this.listMounted = true;
    this.lastActionNote = `Created LifecycleStudentList instance #${this.listInstanceId} — ngOnInit() reloads 5 records.`;
    this.scheduleSnapshotRefresh();
  }

  destroyStudentList(): void {
    if (!this.listMounted) {
      return;
    }
    const destroyedId = this.listInstanceId;
    this.listMounted = false;
    this.lastActionNote = `Destroyed LifecycleStudentList instance #${destroyedId} via @if.`;
    this.scheduleSnapshotRefresh();
  }

  recreateStudentList(): void {
    if (!this.listMounted) {
      this.mountStudentList();
      return;
    }
    const previousId = this.listInstanceId;
    this.listMounted = false;
    this.scheduleSnapshotRefresh();

    setTimeout(() => {
      this.listInstanceId++;
      this.listMounted = true;
      this.lastActionNote = `Recreated LifecycleStudentList as instance #${this.listInstanceId} (previous #${previousId} destroyed).`;
      this.scheduleSnapshotRefresh();
    }, 20);
  }

  onSelectStudent(studentIdValue: string | number): void {
    const id = Number(studentIdValue);
    const match = this.students.find((s) => s.studentId === id);
    if (!match) {
      return;
    }
    this.selectedStudentId = match.studentId;
    this.selectedStudent = { ...match };
    this.draftMarks = match.marks;
    this.marksError = '';
    this.lastActionNote = `Selected #${match.studentId} ${match.studentName} using a new immutable object reference (triggers ngOnChanges).`;
    this.scheduleSnapshotRefresh();
  }

  applyTitle(): void {
    const cleaned = this.draftTitle.trim();
    if (!cleaned) {
      return;
    }
    this.demoTitle = cleaned;
    this.draftTitle = cleaned;
    this.lastActionNote = `Updated [title] input to "${cleaned}" (triggers ngOnChanges).`;
    this.scheduleSnapshotRefresh();
  }

  applyMarks(): void {
    const numeric = Number(this.draftMarks);
    if (this.draftMarks === null || this.draftMarks === ('' as unknown as number) || !Number.isFinite(numeric)) {
      this.marksError = 'Enter a numeric mark between 0 and 100.';
      return;
    }
    if (numeric < 0 || numeric > 100) {
      this.marksError = 'Marks must be between 0 and 100.';
      return;
    }
    this.marksError = '';
    this.selectedStudent = {
      ...this.selectedStudent,
      marks: Math.round(numeric * 100) / 100,
    };
    this.lastActionNote = `Immutably updated student.marks to ${this.selectedStudent.marks} (new object reference triggers ngOnChanges).`;
    this.scheduleSnapshotRefresh();
  }

  toggleAcademicDetails(): void {
    this.showAcademicDetails = !this.showAcademicDetails;
    this.lastActionNote = `Toggled [showAcademicDetails] to ${this.showAcademicDetails} (triggers ngOnChanges).`;
    this.scheduleSnapshotRefresh();
  }

  toggleStudentActive(): void {
    const nextActive = !this.selectedStudent.active;
    this.selectedStudent = {
      ...this.selectedStudent,
      active: nextActive,
    };
    this.lastActionNote = `Immutably toggled student.active to ${nextActive} (new object reference triggers ngOnChanges).`;
    this.scheduleSnapshotRefresh();
  }

  togglePauseDisplay(): void {
    this.displayPaused = !this.displayPaused;
    if (!this.displayPaused) {
      this.snapshot.set(this.recorder.getSnapshot());
      this.lastActionNote = 'Event monitor display resumed and synchronized.';
    } else {
      this.lastActionNote = 'Event monitor display paused (console.log and recorder continue in background).';
    }
  }

  clearLogs(): void {
    this.recorder.clearLogs();
    this.snapshot.set(this.recorder.getSnapshot());
    this.lastActionNote = 'Lifecycle event logs and input change history cleared.';
  }

  get filteredEvents(): LifecycleEvent[] {
    const events = this.snapshot().events;
    if (this.hookFilter === 'ALL') {
      return events;
    }
    return events.filter((event) => event.hook === this.hookFilter);
  }

  getPhaseClass(phase: string): string {
    switch (phase) {
      case 'Change Detection':
        return 'd29-phase--changes';
      case 'Initialization':
        return 'd29-phase--init';
      case 'Content Projection':
        return 'd29-phase--content';
      case 'View':
        return 'd29-phase--view';
      case 'Destruction':
        return 'd29-phase--destroy';
      default:
        return 'd29-phase--check';
    }
  }

  getHookLogClass(hook: LifecycleHookName): string {
    if (hook === 'ngOnDestroy') return 'd29-log-hook--destroy';
    if (hook === 'ngOnInit' || hook === 'ngAfterContentInit' || hook === 'ngAfterViewInit') {
      return 'd29-log-hook--init';
    }
    if (hook === 'ngOnChanges') return 'd29-log-hook--changes';
    return '';
  }

  get destroyedCount(): number {
    return this.snapshot().timerRecords.filter((t) => t.status === 'Cleaned up').length;
  }
}
