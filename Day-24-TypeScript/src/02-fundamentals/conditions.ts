export const MIN_MARKS = 0;
export const MAX_MARKS = 100;
export const PASS_MARK = 40;

export type Grade = 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';

export function assertValidMarks(marks: number): void {
  if (typeof marks !== 'number' || !Number.isFinite(marks)) {
    throw new RangeError(`Marks must be a finite number. Received: ${String(marks)}`);
  }
  if (marks < MIN_MARKS || marks > MAX_MARKS) {
    throw new RangeError(`Marks must be between ${MIN_MARKS} and ${MAX_MARKS}. Received: ${marks}`);
  }
}

export function isPassed(marks: number): boolean {
  assertValidMarks(marks);
  return marks >= PASS_MARK;
}

/**
 * Decimal-safe grading rules:
 *  90–100: A+
 *  80–<90: A
 *  70–<80: B
 *  60–<70: C
 *  40–<60: D
 *   0–<40: F
 */
export function calculateGrade(marks: number): Grade {
  assertValidMarks(marks);
  if (marks >= 90) {
    return 'A+';
  } else if (marks >= 80) {
    return 'A';
  } else if (marks >= 70) {
    return 'B';
  } else if (marks >= 60) {
    return 'C';
  } else if (marks >= PASS_MARK) {
    return 'D';
  } else {
    return 'F';
  }
}

export function getGradeRemarks(grade: Grade): string {
  switch (grade) {
    case 'A+':
      return 'Outstanding Distinction';
    case 'A':
      return 'First Class with Distinction';
    case 'B':
      return 'First Class';
    case 'C':
      return 'Second Class';
    case 'D':
      return 'Pass';
    case 'F':
      return 'Needs Improvement';
  }
}

export function runConditionsDemo(): void {
  const sampleScores: number[] = [95.5, 89.9, 75, 60, 40, 39.5, 0];

  console.log('--- Conditions & Grading Rules ---');
  for (const score of sampleScores) {
    const grade = calculateGrade(score);
    const passed = isPassed(score);
    const statusLabel = passed ? 'PASS' : 'FAIL'; // ternary operator
    const honors = passed && score >= 85 ? ' [Honors]' : ''; // logical AND operator
    console.log(
      `Marks: ${String(score).padStart(4)} -> Grade: ${grade.padEnd(2)} | ${statusLabel} | ${getGradeRemarks(grade)}${honors}`,
    );
  }
}

if (process.argv[1]?.endsWith('conditions.js')) {
  runConditionsDemo();
}
