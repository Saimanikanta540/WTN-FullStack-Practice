import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { StudentEditor } from './student-editor';
import { SAMPLE_STUDENTS } from '../../data/students';

describe('StudentEditor', () => {
  it('populates a defensive copy in edit mode with read-only student ID', async () => {
    await TestBed.configureTestingModule({ imports: [StudentEditor] }).compileComponents();
    const fixture = TestBed.createComponent(StudentEditor);
    const original = { ...SAMPLE_STUDENTS[0] };

    fixture.componentRef.setInput('mode', 'edit');
    fixture.componentRef.setInput('initialStudent', original);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const idInput = fixture.nativeElement.querySelector('[data-testid="editor-id"]') as HTMLInputElement;
    expect(idInput.readOnly).toBe(true);
    expect(fixture.componentInstance.draft).not.toBe(original);

    const cancelSpy = vi.fn();
    fixture.componentInstance.cancel.subscribe(cancelSpy);
    (fixture.nativeElement.querySelector('[data-testid="btn-cancel-editor"]') as HTMLButtonElement).click();
    expect(cancelSpy).toHaveBeenCalledTimes(1);
  });
});
