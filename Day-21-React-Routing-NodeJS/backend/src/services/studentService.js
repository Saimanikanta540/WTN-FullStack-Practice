import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { computeStudentSummary, findStudentById } from '../utils/studentUtils.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export const DEFAULT_STUDENTS_FILE = path.join(__dirname, '..', 'data', 'students.json')

/**
 * Reads and validates the student JSON file.
 * Intentionally throws on missing or malformed files rather than silently returning [].
 */
export async function loadStudents(filePath = DEFAULT_STUDENTS_FILE) {
  let rawContent
  try {
    rawContent = await readFile(filePath, 'utf8')
  } catch (error) {
    const wrapped = new Error(`Failed to read student data file: ${error.code || error.message}`)
    wrapped.code = error.code || 'DATA_READ_ERROR'
    throw wrapped
  }

  let parsed
  try {
    parsed = JSON.parse(rawContent)
  } catch {
    const wrapped = new Error('Student data file contains malformed JSON.')
    wrapped.code = 'DATA_PARSE_ERROR'
    throw wrapped
  }

  if (!Array.isArray(parsed)) {
    const wrapped = new Error('Student data file must contain a JSON array.')
    wrapped.code = 'DATA_FORMAT_ERROR'
    throw wrapped
  }

  return parsed
}

export async function getAllStudents(filePath = DEFAULT_STUDENTS_FILE) {
  return loadStudents(filePath)
}

export async function getStudentById(studentId, filePath = DEFAULT_STUDENTS_FILE) {
  const students = await loadStudents(filePath)
  return findStudentById(students, studentId)
}

export async function filterStudents({ department = '', search = '' } = {}, filePath = DEFAULT_STUDENTS_FILE) {
  const students = await loadStudents(filePath)
  const normalizedDept = department.trim().toLowerCase()
  const normalizedSearch = search.trim().toLowerCase()

  return students.filter((student) => {
    const matchesDept =
      normalizedDept === '' || student.department.toLowerCase() === normalizedDept
    const matchesSearch =
      normalizedSearch === '' ||
      student.studentName.toLowerCase().includes(normalizedSearch)
    return matchesDept && matchesSearch
  })
}

export async function getStudentSummary(filePath = DEFAULT_STUDENTS_FILE) {
  const students = await loadStudents(filePath)
  return computeStudentSummary(students)
}
