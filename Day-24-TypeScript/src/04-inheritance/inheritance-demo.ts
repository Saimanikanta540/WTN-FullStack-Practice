import { Person } from './Person.js';
import { CollegeStudent } from './CollegeStudent.js';
import { ScholarshipStudent } from './ScholarshipStudent.js';

export function runInheritanceDemo(): void {
  const person = new Person('Dr. Meena Rao', 'meena.rao@example.com');
  const collegeStudent = new CollegeStudent('Rahul Varma', 'rahul@example.com', 103, 'CSE', 85);
  const scholarshipStudent = new ScholarshipStudent(
    'Ananya Reddy',
    'ananya@example.com',
    104,
    'IT',
    91,
    'Merit Excellence Grant',
    50000,
  );

  // Polymorphism: Person[] holds base and derived instances
  const campusPeople: Person[] = [person, collegeStudent, scholarshipStudent];

  console.log('--- Inheritance & Polymorphism ---');
  for (const member of campusPeople) {
    console.log(member.getDetails());
  }
}

if (process.argv[1]?.endsWith('inheritance-demo.js')) {
  runInheritanceDemo();
}
