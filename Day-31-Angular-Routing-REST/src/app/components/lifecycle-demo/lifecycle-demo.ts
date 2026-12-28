import {
  AfterContentChecked,
  AfterContentInit,
  AfterViewChecked,
  AfterViewInit,
  Component,
  ContentChild,
  DoCheck,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
  ViewChild,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription, interval } from 'rxjs';
import {
  Student,
  calculateStudentGrade,
  getMarksBarColor,
} from '../../models/student.model';
import {
  LifecycleHookName,
  LifecycleRecorder,
  formatLifecycleTime,
} from '../../models/lifecycle-event.model';

@Component({
  selector: 'app-lifecycle-demo',
  imports: [CommonModule],
  templateUrl: './lifecycle-demo.html',
  styleUrl: './lifecycle-demo.css',
})
export class LifecycleDemo
  implements
    OnChanges,
    OnInit,
    DoCheck,
    AfterContentInit,
    AfterContentChecked,
    AfterViewInit,
    AfterViewChecked,
    OnDestroy
{
  @Input({ required: true }) student!: Student;
  @Input() title = 'Lifecycle Demonstration';
  @Input() showAcademicDetails = true;
  @Input() instanceId = 1;
  @Input() recorder?: LifecycleRecorder;

  @ContentChild('projectedNote', { read: ElementRef })
  projectedNoteRef?: ElementRef<HTMLElement>;

  @ViewChild('studentView')
  studentViewRef?: ElementRef<HTMLDivElement>;

  readonly elapsedSeconds = signal(0);
  readonly timerRunning = signal(false);
  readonly resourceStatus = signal<'Initializing' | 'Active (RxJS interval)' | 'Cleaned up'>(
    'Initializing',
  );

  private timerSubscription?: Subscription;

  constructor() {
    console.log(
      '[LifecycleDemo] constructor invoked (not an Angular lifecycle hook; @Input bindings are not yet initialized)',
    );
  }

  private emitHook(hook: LifecycleHookName, details: string): void {
    console.log(`[LifecycleDemo #${this.instanceId}] ${hook} — ${details}`);
    this.recorder?.record('LifecycleDemo', this.instanceId, hook, details);
  }

  ngOnChanges(changes: SimpleChanges): void {
    const summaryParts: string[] = [];
    for (const propertyName of Object.keys(changes)) {
      const change = changes[propertyName];
      summaryParts.push(`${propertyName}(first=${change.firstChange})`);
      console.log(`[LifecycleDemo #${this.instanceId}] ngOnChanges`, {
        property: propertyName,
        previousValue: change.previousValue,
        currentValue: change.currentValue,
        firstChange: change.firstChange,
      });

      if (propertyName !== 'recorder') {
        this.recorder?.recordInputChange(
          this.instanceId,
          propertyName,
          change.previousValue,
          change.currentValue,
          change.firstChange,
        );
      }
    }

    this.recorder?.record(
      'LifecycleDemo',
      this.instanceId,
      'ngOnChanges',
      `Changed: ${summaryParts.join(', ')}`,
    );
  }

  ngOnInit(): void {
    this.timerRunning.set(true);
    this.resourceStatus.set('Active (RxJS interval)');
    this.recorder?.markTimerStarted(this.instanceId);

    this.timerSubscription = interval(1000).subscribe(() => {
      const nextSeconds = this.elapsedSeconds() + 1;
      this.elapsedSeconds.set(nextSeconds);
      this.recorder?.markTimerTick(this.instanceId, nextSeconds);
      console.log(`[LifecycleDemo #${this.instanceId}] timer tick -> ${nextSeconds}s`);
    });

    this.emitHook(
      'ngOnInit',
      `Initialized for #${this.student.studentId} ${this.student.studentName}; RxJS interval(1000) started`,
    );
  }

  ngDoCheck(): void {
    this.emitHook(
      'ngDoCheck',
      `Change detection check executed for "${this.title}" (no state mutation)`,
    );
  }

  ngAfterContentInit(): void {
    const el = this.projectedNoteRef?.nativeElement;
    const tagName = el ? el.tagName.toLowerCase() : 'none';
    const textPreview = el?.textContent?.trim() ?? 'No projected #projectedNote found';

    this.recorder?.setProjectedContent({
      instanceId: this.instanceId,
      available: Boolean(el),
      tagName,
      textPreview,
      capturedAt: formatLifecycleTime(),
    });

    this.emitHook(
      'ngAfterContentInit',
      el
        ? `Projected <${tagName}> ready: "${textPreview.slice(0, 56)}"`
        : 'Projected content initialized (no #projectedNote ref)',
    );
  }

  ngAfterContentChecked(): void {
    const available = Boolean(this.projectedNoteRef?.nativeElement);
    this.emitHook(
      'ngAfterContentChecked',
      `Projected content checked (ref available: ${available})`,
    );
  }

  ngAfterViewInit(): void {
    const el = this.studentViewRef?.nativeElement;
    const rect = el?.getBoundingClientRect();
    const tagName = el ? el.tagName.toLowerCase() : 'none';
    const textPreview = el?.textContent?.trim() ?? '';

    this.recorder?.setViewChildInfo({
      instanceId: this.instanceId,
      available: Boolean(el),
      tagName,
      textPreview: textPreview.slice(0, 80),
      width: rect ? Math.round(rect.width) : 0,
      height: rect ? Math.round(rect.height) : 0,
      capturedAt: formatLifecycleTime(),
    });

    this.emitHook(
      'ngAfterViewInit',
      el
        ? `ViewChild #studentView ready (<${tagName}> ${Math.round(rect?.width ?? 0)}x${Math.round(rect?.height ?? 0)}px)`
        : 'View initialized (no #studentView ref)',
    );
  }

  ngAfterViewChecked(): void {
    const available = Boolean(this.studentViewRef?.nativeElement);
    this.emitHook(
      'ngAfterViewChecked',
      `Component view checked (#studentView available: ${available})`,
    );
  }

  ngOnDestroy(): void {
    const finalSeconds = this.elapsedSeconds();
    this.timerSubscription?.unsubscribe();
    this.timerSubscription = undefined;
    this.timerRunning.set(false);
    this.resourceStatus.set('Cleaned up');
    this.recorder?.markTimerDestroyed(this.instanceId, finalSeconds);

    this.emitHook(
      'ngOnDestroy',
      `RxJS timer subscription unsubscribed cleanly at ${finalSeconds}s`,
    );
  }

  get grade(): string {
    return calculateStudentGrade(this.student.marks);
  }

  get barColor(): string {
    return getMarksBarColor(this.student.marks);
  }

  get initials(): string {
    return this.student.studentName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }
}
