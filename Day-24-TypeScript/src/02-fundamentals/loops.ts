export interface LoopStudent {
  studentId: number;
  studentName: string;
  department: string;
  marks: number;
}

export function runLoopsDemo(): void {
  const students: LoopStudent[] = [
    { studentId: 101, studentName: 'Arjun Kumar', department: 'CSE', marks: 92 },
    { studentId: 102, studentName: 'Priya Sharma', department: 'ECE', marks: 88 },
    { studentId: 103, studentName: 'Rahul Varma', department: 'CSE', marks: 85 },
  ];

  console.log('--- Loops ---');

  // 1. for loop
  let sumFor = 0;
  for (let i = 0; i < students.length; i++) {
    sumFor += students[i].marks;
  }
  console.log(`for loop total marks: ${sumFor}`);

  // 2. while loop
  let idx = 0;
  const namesWhile: string[] = [];
  while (idx < students.length) {
    namesWhile.push(students[idx].studentName);
    idx++;
  }
  console.log(`while loop names: ${namesWhile.join(' | ')}`);

  // 3. do-while loop (runs at least once)
  let count = 0;
  do {
    count++;
  } while (count < students.length);
  console.log(`do-while loop iterations: ${count}`);

  // 4. for...of iterates VALUES (preferred for arrays)
  const deptValues: string[] = [];
  for (const student of students) {
    deptValues.push(`${student.studentName} (${student.department})`);
  }
  console.log(`for...of (values): ${deptValues.join(', ')}`);

  // 5. for...in iterates KEYS (preferred for object properties, not array elements)
  const firstStudent = students[0];
  const propertyPairs: string[] = [];
  for (const key in firstStudent) {
    if (Object.prototype.hasOwnProperty.call(firstStudent, key)) {
      const typedKey = key as keyof LoopStudent;
      propertyPairs.push(`${typedKey}=${String(firstStudent[typedKey])}`);
    }
  }
  console.log(`for...in (object keys): ${propertyPairs.join(', ')}`);

  // 6. forEach()
  const summaryLines: string[] = [];
  students.forEach((student, index) => {
    summaryLines.push(`${index + 1}. ${student.studentName}: ${student.marks}`);
  });
  console.log(`forEach(): ${summaryLines.join(' | ')}`);
}

if (process.argv[1]?.endsWith('loops.js')) {
  runLoopsDemo();
}
