import { Component } from '@angular/core';
import { NgClass, NgStyle } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SAMPLE_STUDENTS } from '../../data/students';
import { DEPARTMENT_OPTIONS, Student, getMarksBarColor } from '../../models/student.model';

@Component({
  selector: 'app-directives-demo',
  imports: [FormsModule, NgClass, NgStyle],
  templateUrl: './directives-demo.html',
  styleUrl: './directives-demo.css',
})
export class DirectivesDemo {
  readonly departments = DEPARTMENT_OPTIONS;
  readonly sampleList: readonly Student[] = SAMPLE_STUDENTS.slice(0, 3);

  showIfBlock = true;
  showForItems = true;
  selectedSwitchDept = 'CSE';
  demoActive = true;
  demoMarks = 92;

  get isDemoMarksValid(): boolean {
    return typeof this.demoMarks === 'number' && Number.isFinite(this.demoMarks) && this.demoMarks >= 0 && this.demoMarks <= 100;
  }

  get safeDemoMarks(): number {
    return this.isDemoMarksValid ? this.demoMarks : 0;
  }

  get marksColor(): string {
    return getMarksBarColor(this.demoMarks);
  }

  get performanceLabel(): string {
    if (!this.isDemoMarksValid) return 'Invalid';
    if (this.demoMarks >= 90) return 'Distinction (Green)';
    if (this.demoMarks >= 75) return 'Merit (Blue)';
    if (this.demoMarks >= 40) return 'Pass (Amber)';
    return 'Fail (Red)';
  }

  toggleIfBlock(): void {
    this.showIfBlock = !this.showIfBlock;
  }

  toggleForItems(): void {
    this.showForItems = !this.showForItems;
  }

  toggleDemoActive(): void {
    this.demoActive = !this.demoActive;
  }
}
