import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { vi } from 'vitest';
import { DeleteStudentDialog } from './delete-student-dialog';
import { provideEduManageIcons } from '../../utils/material-icons';

describe('DeleteStudentDialog', () => {
  it('displays student details and closes with false on Cancel and true on Confirm', () => {
    const closeSpy = vi.fn();
    TestBed.configureTestingModule({
      imports: [DeleteStudentDialog],
      providers: [
        provideEduManageIcons(),
        { provide: MatDialogRef, useValue: { close: closeSpy } },
        { provide: MAT_DIALOG_DATA, useValue: { studentId: 42, studentName: 'Kavya Nair' } },
      ],
    });
    const fixture = TestBed.createComponent(DeleteStudentDialog);
    const el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    expect(el.querySelector('[data-testid="dialog-student-name"]')?.textContent?.trim()).toBe('Kavya Nair');
    expect(el.querySelector('[data-testid="dialog-student-id"]')?.textContent?.trim()).toBe('#42');

    (el.querySelector('[data-testid="btn-dialog-cancel"]') as HTMLButtonElement).click();
    expect(closeSpy).toHaveBeenCalledWith(false);

    (el.querySelector('[data-testid="btn-dialog-confirm"]') as HTMLButtonElement).click();
    expect(closeSpy).toHaveBeenCalledWith(true);
  });
});
