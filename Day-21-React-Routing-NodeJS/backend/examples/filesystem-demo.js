import {
  appendFile,
  mkdir,
  readFile,
  stat,
  unlink,
  writeFile,
} from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const runtimeDir = path.join(__dirname, '..', '.runtime')
const jsonPath = path.join(runtimeDir, 'fs-demo-student.json')
const logPath = path.join(runtimeDir, 'fs-demo.log')

console.log('=== Node.js File System (fs/promises) Demo ===')

try {
  // 1. Create ignored runtime directory
  await mkdir(runtimeDir, { recursive: true })
  console.log('1. Ensured runtime directory exists:', path.relative(path.join(__dirname, '..'), runtimeDir))

  // 2. Write JSON file
  const demoStudent = {
    studentId: 101,
    studentName: 'Arjun Kumar',
    department: 'CSE',
    marks: 92,
  }
  await writeFile(jsonPath, JSON.stringify(demoStudent, null, 2), 'utf8')
  console.log('2. Wrote JSON file:', path.basename(jsonPath))

  // 3. Read JSON file
  const content = JSON.parse(await readFile(jsonPath, 'utf8'))
  console.log('3. Read JSON back:', `${content.studentName} (${content.department}) - ${content.marks}`)

  // 4. Append demonstration log entry
  const logLine = `[${new Date().toISOString()}] Verified async fs/promises operations.\n`
  await appendFile(logPath, logLine, 'utf8')
  console.log('4. Appended log line to:', path.basename(logPath))

  // 5. Inspect file information via stat()
  const info = await stat(jsonPath)
  console.log(`5. File info: size=${info.size} bytes, isFile=${info.isFile()}`)

  // 6. Delete temporary JSON demonstration file (leaves source files untouched!)
  await unlink(jsonPath)
  console.log('6. Deleted temporary file:', path.basename(jsonPath))

  console.log('Note: Async fs/promises avoids blocking the Node.js event loop, unlike *Sync APIs.')
} catch (error) {
  console.error('Filesystem demo error:', error.message)
  process.exitCode = 1
}
