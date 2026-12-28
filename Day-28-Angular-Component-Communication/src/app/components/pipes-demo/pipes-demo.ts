import { Component } from '@angular/core';
import {
  CurrencyPipe,
  DatePipe,
  DecimalPipe,
  LowerCasePipe,
  SlicePipe,
  UpperCasePipe,
} from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SAMPLE_STUDENTS } from '../../data/students';

@Component({
  selector: 'app-pipes-demo',
  imports: [
    FormsModule,
    UpperCasePipe,
    LowerCasePipe,
    DatePipe,
    CurrencyPipe,
    DecimalPipe,
    SlicePipe,
  ],
  templateUrl: './pipes-demo.html',
  styleUrl: './pipes-demo.css',
})
export class PipesDemo {
  pipeName = 'Arjun Kumar';
  pipeDate = '2025-07-15';
  pipeFee = 45000;
  pipeDecimal = SAMPLE_STUDENTS.reduce((sum, s) => sum + s.marks, 0) / SAMPLE_STUDENTS.length;
}
