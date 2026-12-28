export type DepartmentCode = 'CSE' | 'ECE' | 'IT' | 'EEE';
export type StudentIdentifier = number | string;

export function formatIdentifier(id: StudentIdentifier): string {
  // Type narrowing with typeof
  if (typeof id === 'number') {
    return `NUM-${id}`;
  }
  return `STR-${id.trim().toUpperCase()}`;
}

export function describeUnknownValue(value: unknown): string {
  if (typeof value === 'string') {
    return `string ("${value}", length=${value.length})`;
  }
  if (typeof value === 'number') {
    return `number (${value})`;
  }
  if (typeof value === 'boolean') {
    return `boolean (${value})`;
  }
  if (value === null) {
    return 'null';
  }
  if (value === undefined) {
    return 'undefined';
  }
  return 'other object value';
}

export function runVariablesDemo(): void {
  // Explicit annotations
  const studentId: number = 101;
  const studentName: string = 'Arjun Kumar';
  let isActive: boolean = true;
  let middleName: string | null = null;
  let scholarshipNote: string | undefined = undefined;

  // Type inference (inferred as string and number)
  const inferredDepartment = 'CSE';
  let inferredMarks = 92;

  // Literal type & union type
  const deptCode: DepartmentCode = 'CSE';
  const primaryRef: StudentIdentifier = 101;
  const alternateRef: StudentIdentifier = 'roll-00101';

  // unknown requires narrowing before use
  const externalValue: unknown = 'Verified Record';

  // Compile-time safety example (kept commented so strict build succeeds):
  // const badMarks: number = 'ninety-two'; // Error TS2322: Type 'string' is not assignable to type 'number'.
  // const badDept: DepartmentCode = 'BIO'; // Error TS2322: Type '"BIO"' is not assignable to type 'DepartmentCode'.

  inferredMarks = 94;
  isActive = true;
  middleName = 'V.';
  scholarshipNote = 'Merit Scholar';

  console.log('--- Variables & Data Types ---');
  console.log(`studentId (number): ${studentId}`);
  console.log(`studentName (string): ${studentName}`);
  console.log(`isActive (boolean): ${isActive}`);
  console.log(`middleName (string | null): ${middleName}`);
  console.log(`scholarshipNote (string | undefined): ${scholarshipNote}`);
  console.log(`inferredDepartment: ${inferredDepartment}, inferredMarks: ${inferredMarks}`);
  console.log(`deptCode (literal union): ${deptCode}`);
  console.log(`formatIdentifier(101): ${formatIdentifier(primaryRef)}`);
  console.log(`formatIdentifier('roll-00101'): ${formatIdentifier(alternateRef)}`);
  console.log(`unknown narrowed: ${describeUnknownValue(externalValue)}`);
}

if (process.argv[1]?.endsWith('variables.js')) {
  runVariablesDemo();
}
