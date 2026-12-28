import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgClass, NgStyle } from '@angular/common';
import {
  Student,
  calculateStudentGrade,
  getMarksBarColor,
} from '../../models/student.model';

@Component({
  selector: 'app-student-card',
  imports: [NgClass, NgStyle],
  templateUrl: './student-card.html',
  styleUrl: './student-card.css',
})
export class StudentCard {
  @Input({ required: true }) student!: Student;
  @Input() selected = false;
  @Input() showAcademicDetails = true;

  @Output() studentSelected = new EventEmitter<Student>();
  @Output() statusChangeRequested = new EventEmitter<number>();

  get initials(): string {
    return this.student.studentName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ?? '')
      .join('')
      .toUpperCase();
  }

  get grade(): string {
    return calculateStudentGrade(this.student.marks);
  }

  get marksColor(): string {
    return getMarksBarColor(this.student.marks);
  }

  get deptClass(): string {
    if (this.student.department === 'CSE') return 'dept-cse';
    if (this.student.department === 'ECE') return 'dept-ece';
    if (this.student.department === 'IT') return 'dept-it';
    return 'dept-other';
  }

  onSelect(): void {
    this.studentSelected.emit(this.student);
  }

  onRequestStatusChange(): void {
    this.statusChangeRequested.emit(this.student.studentId);
  }
}
