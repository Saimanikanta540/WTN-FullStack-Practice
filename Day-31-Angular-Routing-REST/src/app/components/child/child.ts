import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgClass, NgStyle } from '@angular/common';
import {
  Student,
  calculateStudentGrade,
  getMarksBarColor,
} from '../../models/student.model';

@Component({
  selector: 'app-child',
  imports: [NgClass, NgStyle],
  templateUrl: './child.html',
  styleUrl: './child.css',
})
export class ChildComponent {
  @Input({ required: true }) student!: Student;
  @Input() title = 'Child Component View';
  @Input() selected = false;
  @Input() showAcademicDetails = true;

  @Output() studentSelected = new EventEmitter<Student>();

  get grade(): string {
    return calculateStudentGrade(this.student.marks);
  }

  get marksColor(): string {
    return getMarksBarColor(this.student.marks);
  }

  selectStudent(): void {
    this.studentSelected.emit(this.student);
  }
}
