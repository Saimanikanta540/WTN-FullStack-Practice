import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChildComponent } from './child';
import { SAMPLE_STUDENTS } from '../../data/students';
import { Student } from '../../models/student.model';

describe('ChildComponent (@Input & @Output)', () => {
  let fixture: ComponentFixture<ChildComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ChildComponent] }).compileComponents();
    fixture = TestBed.createComponent(ChildComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('student', SAMPLE_STUDENTS[0]);
    fixture.componentRef.setInput('title', 'Custom Child Title');
    fixture.componentRef.setInput('selected', true);
    fixture.componentRef.setInput('showAcademicDetails', true);
    fixture.detectChanges();
  });

  it('renders required @Input student and primitive/boolean inputs', () => {
    expect(el.querySelector('[data-testid="child-title"]')?.textContent?.trim()).toBe('Custom Child Title');
    expect(el.querySelector('[data-testid="child-name"]')?.textContent?.trim()).toBe('Arjun Kumar');
    expect(el.querySelector('[data-testid="child-selected-flag"]')?.textContent?.trim()).toBe('true');
    expect(el.querySelector('[data-testid="child-academic-marks"]')).not.toBeNull();

    fixture.componentRef.setInput('student', SAMPLE_STUDENTS[1]);
    fixture.componentRef.setInput('showAcademicDetails', false);
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="child-name"]')?.textContent?.trim()).toBe('Priya Sharma');
    expect(el.querySelector('[data-testid="child-academic-marks"]')).toBeNull();
  });

  it('emits studentSelected via EventEmitter when button is clicked', () => {
    let emitted: Student | undefined;
    fixture.componentInstance.studentSelected.subscribe((s) => (emitted = s));

    (el.querySelector('[data-testid="child-select-btn"]') as HTMLButtonElement).click();
    expect(emitted?.studentId).toBe(101);
    expect(emitted?.studentName).toBe('Arjun Kumar');
  });
});
