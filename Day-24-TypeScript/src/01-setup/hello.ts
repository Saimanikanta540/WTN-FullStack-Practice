export function runHelloDemo(): void {
  const greeting: string = 'Welcome to TypeScript';
  const session: string = 'WTN Day 24';
  const studentName: string = 'Arjun Kumar';
  const studentId: number = 101;

  console.log(greeting);
  console.log(session);
  console.log(`Student Name: ${studentName}`);
  console.log(`Student ID: ${studentId}`);
  console.log(`Runtime Node.js Version: ${process.version}`);
  console.log(
    'Note: TypeScript checks types at compile time and emits standard ES2022 JavaScript for Node.js.',
  );
}

// Allow running this file directly with Node after compilation
if (process.argv[1]?.endsWith('hello.js')) {
  runHelloDemo();
}
