import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  Student,
  calculateStudentGrade,
  getMarksBarColor,
} from '../../models/student.model';
import { SAMPLE_STUDENTS } from '../../data/students';
import {
  LifecycleRecorder,
  formatLifecycleTime,
} from '../../models/lifecycle-event.model';

@Component({
  selector: 'app-lifecycle-student-list',
  imports: [CommonModule],
  templateUrl: './lifecycle-student-list.html',
  styleUrl: './lifecycle-student-list.css',
})
export class LifecycleStudentList implements OnInit, OnDestroy {
  @Input() instanceId = 1;
  @Input() recorder?: LifecycleRecorder;

  students: Student[] = [];
  loaded = false;
  initializedAt = '—';

  ngOnInit(): void {
    this.students = SAMPLE_STUDENTS.map((student) => ({ ...student }));
    this.loaded = true;
    this.initializedAt = formatLifecycleTime();

    const details = `Student records loaded: ${this.students.length} (active: ${this.activeStudents}, avg: ${this.averageMarks})`;
    console.log(`[LifecycleStudentList #${this.instanceId}] ngOnInit — ${details}`);
    this.recorder?.record('LifecycleStudentList', this.instanceId, 'ngOnInit', details);
  }

  ngOnDestroy(): void {
    const details = `Student list instance #${this.instanceId} destroyed (${this.students.length} records released)`;
    console.log(`[LifecycleStudentList #${this.instanceId}] ngOnDestroy — ${details}`);
    this.recorder?.record('LifecycleStudentList', this.instanceId, 'ngOnDestroy', details);
  }

  get totalStudents(): number {
    return this.students.length;
  }

  get activeStudents(): number {
    return this.students.filter((student) => student.active).length;
  }

  get averageMarks(): string {
    if (this.students.length === 0) {
      return '0.00';
    }
    const sum = this.students.reduce((acc, student) => acc + student.marks, 0);
    return (sum / this.students.length).toFixed(2);
  }

  getGrade(marks: number): string {
    return calculateStudentGrade(marks);
  }

  getBarColor(marks: number): string {
    return getMarksBarColor(marks);
  }
}
