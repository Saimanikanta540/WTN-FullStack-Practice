import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { StudentEditor } from './student-editor';

describe('StudentEditor', () => {
  it('validates fields locally and keeps studentId readonly in edit mode', async () => {
    await TestBed.configureTestingModule({ imports: [StudentEditor] }).compileComponents();
    const fixture = TestBed.createComponent(StudentEditor);
    fixture.componentRef.setInput('mode', 'edit');
    fixture.componentRef.setInput('initialStudent', {
      studentId: 7,
      studentName: 'Test User',
      email: 'test@example.com',
      marks: 88,
      department: { departmentId: 1, departmentName: 'Computer Science' },
    });
    fixture.componentRef.setInput('departments', [{ departmentId: 1, departmentName: 'Computer Science' }]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect((el.querySelector('[data-testid="editor-id"]') as HTMLInputElement).readOnly).toBe(true);

    const saveSpy = vi.fn();
    fixture.componentInstance.save.subscribe(saveSpy);
    fixture.componentInstance.onSubmit();
    expect(saveSpy).toHaveBeenCalledWith({
      studentName: 'Test User',
      email: 'test@example.com',
      marks: 88,
      departmentId: 1,
    });
  });
});
