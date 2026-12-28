import { assertValidMarks, calculateGrade, isPassed, type Grade } from './conditions.js';

// Function declaration with rest parameters
export function addMarks(...scores: number[]): number {
  if (scores.length === 0) {
    return 0;
  }
  return scores.reduce((total, score) => {
    assertValidMarks(score);
    return total + score;
  }, 0);
}

// Function declaration returning nullable average for empty arrays
export function calculateAverage(scores: readonly number[]): number | null {
  if (scores.length === 0) {
    return null;
  }
  const total = addMarks(...scores);
  return Number((total / scores.length).toFixed(2));
}

// Arrow function with optional parameter and default parameter
export const formatStudentName = (
  firstName: string,
  lastName?: string,
  prefix: string = 'Student',
): string => {
  const full = lastName ? `${firstName.trim()} ${lastName.trim()}` : firstName.trim();
  return `${prefix}: ${full}`;
};

// void return type helper
export function logStudentResult(name: string, marks: number): void {
  const grade: Grade = calculateGrade(marks);
  const outcome = isPassed(marks) ? 'PASS' : 'FAIL';
  console.log(`${name} -> Marks: ${marks}, Grade: ${grade}, Status: ${outcome}`);
}

export { calculateGrade, isPassed };

export function runFunctionsDemo(): void {
  const scores: number[] = [92, 88, 85, 91, 76];
  const total = addMarks(...scores);
  const avg = calculateAverage(scores);

  console.log('--- Functions ---');
  console.log(formatStudentName('Arjun', 'Kumar'));
  console.log(formatStudentName('Priya', undefined, 'Scholar'));
  console.log(`addMarks(92, 88, 85, 91, 76) = ${total}`);
  console.log(`calculateAverage(...) = ${avg}`);
  console.log(`calculateAverage([]) = ${calculateAverage([])}`);
  logStudentResult('Ananya Reddy', 91);
  logStudentResult('Sample Fail Case', 35);
}

if (process.argv[1]?.endsWith('functions.js')) {
  runFunctionsDemo();
}
