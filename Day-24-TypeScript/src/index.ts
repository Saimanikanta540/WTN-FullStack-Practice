import { runHelloDemo } from './01-setup/hello.js';
import { runVariablesDemo } from './02-fundamentals/variables.js';
import { runArraysDemo } from './02-fundamentals/arrays.js';
import { runFunctionsDemo } from './02-fundamentals/functions.js';
import { runLoopsDemo } from './02-fundamentals/loops.js';
import { runConditionsDemo } from './02-fundamentals/conditions.js';
import { runStudentClassDemo } from './03-classes/student-demo.js';
import { runInheritanceDemo } from './04-inheritance/inheritance-demo.js';
import { runInterfacesDemo } from './05-interfaces/interfaces.js';
import { runStudentManagementDemo } from './06-student-management/studentManagement.js';

function printHeading(title: string): void {
  console.log('\n============================================================');
  console.log(title);
  console.log('============================================================');
}

printHeading('Exercise 1: TypeScript Setup');
runHelloDemo();

printHeading('Exercise 2: Programming Fundamentals');
runVariablesDemo();
console.log('');
runArraysDemo();
console.log('');
runFunctionsDemo();
console.log('');
runLoopsDemo();
console.log('');
runConditionsDemo();

printHeading('Exercise 3: Student Class');
runStudentClassDemo();

printHeading('Exercise 4: Inheritance');
runInheritanceDemo();

printHeading('Exercise 5: Interfaces');
runInterfacesDemo();

printHeading('Exercise 6: Student Object Management');
runStudentManagementDemo();
