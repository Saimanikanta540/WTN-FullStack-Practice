import { Student } from './Student.js';

export function runStudentClassDemo(): void {
  const s1 = new Student(101, 'Arjun Kumar', 'CSE', 'arjun@example.com', 92);
  const s2 = new Student(102, 'Priya Sharma', 'ECE', 'priya@example.com', 88);
  const s3 = new Student(105, 'Kiran Rao', 'CSE', 'kiran@example.com', 38);

  console.log('--- Student Class Demo ---');
  s1.displayDetails();
  s2.displayDetails();
  s3.displayDetails();

  console.log('\nUpdating Kiran Rao marks from 38 to 76...');
  s3.updateMarks(76);
  s3.displayDetails();

  try {
    s3.updateMarks(120);
  } catch (err) {
    console.log(`Rejected invalid update (120): ${(err as Error).message}`);
    console.log(`State preserved — Kiran Rao marks still: ${s3.marks}`);
  }
}

if (process.argv[1]?.endsWith('student-demo.js')) {
  runStudentClassDemo();
}
