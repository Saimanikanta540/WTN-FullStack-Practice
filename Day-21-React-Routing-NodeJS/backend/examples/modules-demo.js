import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  calculateAverage,
  findStudentById,
  formatStudentName,
} from '../src/utils/studentUtils.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataPath = path.join(__dirname, '..', 'src', 'data', 'students.json')

const students = JSON.parse(await readFile(dataPath, 'utf8'))

console.log('=== Node.js ES Modules Demo ===')
console.log('Built-in modules used: node:fs/promises, node:path, node:url')
console.log('Local module imported: ../src/utils/studentUtils.js (named imports)')
console.log('Third-party packages installed: 0 (native Node.js only)')
console.log('')

console.log('Formatted student names:')
for (const student of students) {
  console.log(`  - ${formatStudentName(student)} -> ${student.marks} marks`)
}

const average = calculateAverage(students)
const arjun = findStudentById(students, 101)

console.log('')
console.log(`Average Marks: ${average}`)
console.log(`findStudentById(101): ${arjun ? `${arjun.studentName} (${arjun.department})` : 'Not found'}`)
console.log('')
console.log('Note: ES Modules use import/export ("type": "module"); CommonJS uses require/module.exports.')
