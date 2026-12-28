import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StudentCard } from './student-card';
import { SAMPLE_STUDENTS } from '../../data/students';
import { Student } from '../../models/student.model';

describe('StudentCard (Reusable @Input / @Output)', () => {
  let fixture: ComponentFixture<StudentCard>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [StudentCard] }).compileComponents();
    fixture = TestBed.createComponent(StudentCard);
    el = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('student', SAMPLE_STUDENTS[0]);
    fixture.componentRef.setInput('selected', false);
    fixture.componentRef.setInput('showAcademicDetails', true);
    fixture.detectChanges();
  });

  it('applies selected styling and toggles academic details via @Input', () => {
    expect(el.querySelector('[data-testid="card-selected-pill"]')).toBeNull();
    fixture.componentRef.setInput('selected', true);
    fixture.componentRef.setInput('showAcademicDetails', false);
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="card-selected-pill"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="card-academic-101"]')).toBeNull();
  });

  it('emits studentSelected and statusChangeRequested without mutating input', () => {
    let selected: Student | undefined;
    let statusId: number | undefined;
    fixture.componentInstance.studentSelected.subscribe((s) => (selected = s));
    fixture.componentInstance.statusChangeRequested.subscribe((id) => (statusId = id));

    (el.querySelector('[data-testid="card-select-btn-101"]') as HTMLButtonElement).click();
    (el.querySelector('[data-testid="card-status-btn-101"]') as HTMLButtonElement).click();

    expect(selected?.studentId).toBe(101);
    expect(statusId).toBe(101);
    expect(SAMPLE_STUDENTS[0].active).toBe(true);
  });
});
