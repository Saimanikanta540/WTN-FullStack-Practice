import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface DeleteStudentDialogData {
  studentId: number;
  studentName: string;
}

@Component({
  selector: 'app-delete-student-dialog',
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  templateUrl: './delete-student-dialog.html',
  styleUrl: './delete-student-dialog.css',
})
export class DeleteStudentDialog {
  readonly dialogRef = inject(MatDialogRef<DeleteStudentDialog, boolean>);
  readonly data = inject<DeleteStudentDialogData>(MAT_DIALOG_DATA);

  cancel(): void {
    this.dialogRef.close(false);
  }

  confirm(): void {
    this.dialogRef.close(true);
  }
}
