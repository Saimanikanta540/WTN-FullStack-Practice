/**
 * Pure reusable student utility functions (ES Module named exports).
 */
export function calculateAverage(students) {
  if (!Array.isArray(students) || students.length === 0) {
    return 0
  }
  const total = students.reduce((sum, student) => sum + Number(student.marks), 0)
  return Number((total / students.length).toFixed(2))
}

export function formatStudentName(student) {
  if (!student || typeof student.studentName !== 'string') {
    return ''
  }
  return `${student.studentName.trim().toUpperCase()} (${student.department})`
}

export function findStudentById(students, studentId) {
  if (!Array.isArray(students)) {
    return null
  }
  return students.find((student) => Number(student.studentId) === Number(studentId)) ?? null
}

export function computeStudentSummary(students) {
  if (!Array.isArray(students) || students.length === 0) {
    return {
      totalStudents: 0,
      departmentCounts: {},
      averageMarks: 0,
      highestMarks: null,
      lowestMarks: null,
    }
  }

  const departmentCounts = {}
  let highestMarks = -Infinity
  let lowestMarks = Infinity

  for (const student of students) {
    const dept = student.department
    departmentCounts[dept] = (departmentCounts[dept] ?? 0) + 1
    if (student.marks > highestMarks) highestMarks = student.marks
    if (student.marks < lowestMarks) lowestMarks = student.marks
  }

  return {
    totalStudents: students.length,
    departmentCounts,
    averageMarks: calculateAverage(students),
    highestMarks,
    lowestMarks,
  }
}
