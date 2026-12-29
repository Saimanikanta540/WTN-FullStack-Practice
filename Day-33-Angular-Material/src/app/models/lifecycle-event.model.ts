export type LifecycleHookName =
  | 'ngOnChanges'
  | 'ngOnInit'
  | 'ngDoCheck'
  | 'ngAfterContentInit'
  | 'ngAfterContentChecked'
  | 'ngAfterViewInit'
  | 'ngAfterViewChecked'
  | 'ngOnDestroy';

export interface LifecycleHookMeta {
  hook: LifecycleHookName;
  phase: 'Change Detection' | 'Initialization' | 'Content Projection' | 'View' | 'Destruction';
  frequency: string;
  purpose: string;
  typicalOrder: number;
}

export const LIFECYCLE_HOOKS_META: readonly LifecycleHookMeta[] = [
  {
    hook: 'ngOnChanges',
    phase: 'Change Detection',
    frequency: 'When bound inputs change',
    purpose: 'Track input property changes via SimpleChanges (previousValue, currentValue, firstChange).',
    typicalOrder: 1,
  },
  {
    hook: 'ngOnInit',
    phase: 'Initialization',
    frequency: 'Once per instance',
    purpose: 'Perform one-time component initialization and start owned resources.',
    typicalOrder: 2,
  },
  {
    hook: 'ngDoCheck',
    phase: 'Change Detection',
    frequency: 'During component checks',
    purpose: 'Run lightweight custom change detection checks beyond default reference checks.',
    typicalOrder: 3,
  },
  {
    hook: 'ngAfterContentInit',
    phase: 'Content Projection',
    frequency: 'Once per instance',
    purpose: 'Inspect projected content (<ng-content> / @ContentChild) after initialization.',
    typicalOrder: 4,
  },
  {
    hook: 'ngAfterContentChecked',
    phase: 'Content Projection',
    frequency: 'During content checks',
    purpose: 'Run after Angular checks projected content inside the component.',
    typicalOrder: 5,
  },
  {
    hook: 'ngAfterViewInit',
    phase: 'View',
    frequency: 'Once per instance',
    purpose: 'Inspect component view DOM and @ViewChild references once initialized.',
    typicalOrder: 6,
  },
  {
    hook: 'ngAfterViewChecked',
    phase: 'View',
    frequency: 'During view checks',
    purpose: 'Run after Angular finishes checking the component view and child views.',
    typicalOrder: 7,
  },
  {
    hook: 'ngOnDestroy',
    phase: 'Destruction',
    frequency: 'Once before destruction',
    purpose: 'Unsubscribe from RxJS streams, release timers, and prevent memory leaks.',
    typicalOrder: 8,
  },
];

export interface LifecycleEvent {
  id: number;
  instanceId: number;
  componentName: string;
  hook: LifecycleHookName;
  timestamp: string;
  isoTime: string;
  details: string;
}

export interface InputChangeRecord {
  id: number;
  instanceId: number;
  property: string;
  previousValue: string;
  currentValue: string;
  firstChange: boolean;
  timestamp: string;
}

export interface HookSummary {
  hook: LifecycleHookName;
  phase: LifecycleHookMeta['phase'];
  frequency: string;
  purpose: string;
  count: number;
  lastTimestamp: string;
}

export interface TimerCleanupRecord {
  instanceId: number;
  status: 'Running' | 'Cleaned up';
  startedAt: string;
  stoppedAt: string | null;
  elapsedSeconds: number;
  emissionsAfterDestroy: number;
}

export interface ProjectedContentInfo {
  instanceId: number;
  available: boolean;
  tagName: string;
  textPreview: string;
  capturedAt: string;
}

export interface ViewChildInfo {
  instanceId: number;
  available: boolean;
  tagName: string;
  textPreview: string;
  width: number;
  height: number;
  capturedAt: string;
}

export interface LifecycleSnapshot {
  events: LifecycleEvent[];
  inputChanges: InputChangeRecord[];
  hookSummaries: HookSummary[];
  initialSequence: LifecycleHookName[];
  initialSequenceInstanceId: number | null;
  totalRecorded: number;
  droppedCount: number;
  timerRecords: TimerCleanupRecord[];
  totalEmissionsAfterDestroy: number;
  projectedContent: ProjectedContentInfo | null;
  viewChildInfo: ViewChildInfo | null;
  studentListInitCount: number;
  studentListLastInitAt: string | null;
  lastSnapshotAt: string;
}

export function formatLifecycleTime(date: Date = new Date()): string {
  const pad = (n: number, len = 2) => String(n).padStart(len, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`;
}

export function summarizeChangeValue(value: unknown): string {
  if (value === undefined) return 'undefined';
  if (value === null) return 'null';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if ('studentId' in obj && 'studentName' in obj) {
      return `#${obj['studentId']} ${obj['studentName']} (${obj['department']}, ${obj['marks']} marks, ${obj['active'] ? 'Active' : 'Inactive'})`;
    }
    try {
      return JSON.stringify(value);
    } catch {
      return '[Object]';
    }
  }
  return String(value);
}

/**
 * Plain, non-reactive bounded recorder owned by LifecycleDashboard.
 * Intentionally NOT an Angular @Injectable service (per Day-29 scope).
 * Calling record() does not mutate template-bound state or trigger change detection,
 * preventing NG0100 errors and infinite checking-hook loops.
 */
export class LifecycleRecorder {
  readonly maxEntries: number;
  private nextEventId = 1;
  private nextChangeId = 1;
  private events: LifecycleEvent[] = [];
  private inputChanges: InputChangeRecord[] = [];
  private totalRecorded = 0;
  private droppedCount = 0;
  private hookStats = new Map<LifecycleHookName, { count: number; lastTimestamp: string }>();
  private initialSequence: LifecycleHookName[] = [];
  private initialSequenceInstanceId: number | null = null;
  private initialSequenceComplete = false;
  private timerRecords = new Map<number, TimerCleanupRecord>();
  private destroyedInstances = new Set<number>();
  private totalEmissionsAfterDestroy = 0;
  private projectedContent: ProjectedContentInfo | null = null;
  private viewChildInfo: ViewChildInfo | null = null;
  private studentListInitCount = 0;
  private studentListLastInitAt: string | null = null;

  constructor(maxEntries = 100) {
    this.maxEntries = maxEntries;
    for (const meta of LIFECYCLE_HOOKS_META) {
      this.hookStats.set(meta.hook, { count: 0, lastTimestamp: '—' });
    }
  }

  record(
    componentName: string,
    instanceId: number,
    hook: LifecycleHookName,
    details: string,
  ): LifecycleEvent {
    const now = new Date();
    const timestamp = formatLifecycleTime(now);
    const event: LifecycleEvent = {
      id: this.nextEventId++,
      instanceId,
      componentName,
      hook,
      timestamp,
      isoTime: now.toISOString(),
      details,
    };

    this.totalRecorded++;
    this.events.push(event);
    if (this.events.length > this.maxEntries) {
      this.events.shift();
      this.droppedCount++;
    }

    const stats = this.hookStats.get(hook);
    if (stats) {
      stats.count++;
      stats.lastTimestamp = timestamp;
    }

    if (componentName === 'LifecycleDemo') {
      if (hook === 'ngOnChanges' && !this.initialSequenceComplete && this.initialSequenceInstanceId !== instanceId) {
        this.initialSequenceInstanceId = instanceId;
        this.initialSequence = ['ngOnChanges'];
        this.initialSequenceComplete = false;
      } else if (hook === 'ngOnInit' && this.initialSequenceInstanceId === null) {
        this.initialSequenceInstanceId = instanceId;
        this.initialSequence = ['ngOnInit'];
        this.initialSequenceComplete = false;
      } else if (this.initialSequenceInstanceId === instanceId && !this.initialSequenceComplete) {
        this.initialSequence.push(hook);
        if (hook === 'ngAfterViewChecked') {
          this.initialSequenceComplete = true;
        }
      }
    }

    if (componentName === 'LifecycleStudentList' && hook === 'ngOnInit') {
      this.studentListInitCount++;
      this.studentListLastInitAt = timestamp;
    }

    return event;
  }

  recordInputChange(
    instanceId: number,
    property: string,
    previousValue: unknown,
    currentValue: unknown,
    firstChange: boolean,
  ): InputChangeRecord {
    const record: InputChangeRecord = {
      id: this.nextChangeId++,
      instanceId,
      property,
      previousValue: summarizeChangeValue(previousValue),
      currentValue: summarizeChangeValue(currentValue),
      firstChange,
      timestamp: formatLifecycleTime(),
    };
    this.inputChanges.unshift(record);
    if (this.inputChanges.length > this.maxEntries) {
      this.inputChanges.pop();
    }
    return record;
  }

  markTimerStarted(instanceId: number): void {
    this.timerRecords.set(instanceId, {
      instanceId,
      status: 'Running',
      startedAt: formatLifecycleTime(),
      stoppedAt: null,
      elapsedSeconds: 0,
      emissionsAfterDestroy: 0,
    });
  }

  markTimerTick(instanceId: number, elapsedSeconds: number): void {
    const existing = this.timerRecords.get(instanceId);
    if (this.destroyedInstances.has(instanceId)) {
      this.totalEmissionsAfterDestroy++;
      if (existing) {
        existing.emissionsAfterDestroy++;
      }
      return;
    }
    if (existing) {
      existing.elapsedSeconds = elapsedSeconds;
    }
  }

  markTimerDestroyed(instanceId: number, finalElapsedSeconds: number): void {
    this.destroyedInstances.add(instanceId);
    const existing = this.timerRecords.get(instanceId);
    if (existing) {
      existing.status = 'Cleaned up';
      existing.stoppedAt = formatLifecycleTime();
      existing.elapsedSeconds = finalElapsedSeconds;
    } else {
      this.timerRecords.set(instanceId, {
        instanceId,
        status: 'Cleaned up',
        startedAt: '—',
        stoppedAt: formatLifecycleTime(),
        elapsedSeconds: finalElapsedSeconds,
        emissionsAfterDestroy: 0,
      });
    }
  }

  resetInitialSequenceTracking(): void {
    this.initialSequenceInstanceId = null;
    this.initialSequence = [];
    this.initialSequenceComplete = false;
  }

  setProjectedContent(info: ProjectedContentInfo): void {
    this.projectedContent = info;
  }

  setViewChildInfo(info: ViewChildInfo): void {
    this.viewChildInfo = info;
  }

  clearLogs(): void {
    this.events = [];
    this.inputChanges = [];
    this.totalRecorded = 0;
    this.droppedCount = 0;
    this.initialSequence = [];
    this.initialSequenceInstanceId = null;
    this.initialSequenceComplete = false;
    for (const meta of LIFECYCLE_HOOKS_META) {
      this.hookStats.set(meta.hook, { count: 0, lastTimestamp: '—' });
    }
  }

  getEvents(): readonly LifecycleEvent[] {
    return this.events;
  }

  getSnapshot(): LifecycleSnapshot {
    const hookSummaries: HookSummary[] = LIFECYCLE_HOOKS_META.map((meta) => {
      const stats = this.hookStats.get(meta.hook);
      return {
        hook: meta.hook,
        phase: meta.phase,
        frequency: meta.frequency,
        purpose: meta.purpose,
        count: stats?.count ?? 0,
        lastTimestamp: stats?.lastTimestamp ?? '—',
      };
    });

    return {
      events: [...this.events].reverse(),
      inputChanges: [...this.inputChanges],
      hookSummaries,
      initialSequence: [...this.initialSequence],
      initialSequenceInstanceId: this.initialSequenceInstanceId,
      totalRecorded: this.totalRecorded,
      droppedCount: this.droppedCount,
      timerRecords: [...this.timerRecords.values()].map((record) => ({ ...record })).reverse(),
      totalEmissionsAfterDestroy: this.totalEmissionsAfterDestroy,
      projectedContent: this.projectedContent ? { ...this.projectedContent } : null,
      viewChildInfo: this.viewChildInfo ? { ...this.viewChildInfo } : null,
      studentListInitCount: this.studentListInitCount,
      studentListLastInitAt: this.studentListLastInitAt,
      lastSnapshotAt: formatLifecycleTime(),
    };
  }
}
