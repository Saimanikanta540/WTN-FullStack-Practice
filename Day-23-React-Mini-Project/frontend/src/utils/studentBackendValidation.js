export const BACKEND_DEPARTMENTS = ['CSE', 'ECE', 'IT', 'EEE', 'Mechanical', 'Civil']

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateBackendStudent(values) {
  const errors = {}
  const studentName = String(values?.studentName ?? '').trim()
  const department = String(values?.department ?? '').trim()
  const email = String(values?.email ?? '').trim()

  if (!studentName) {
    errors.studentName = 'Student name is required.'
  } else if (studentName.length > 255) {
    errors.studentName = 'Student name must be at most 255 characters.'
  }

  if (!department) {
    errors.department = 'Department is required.'
  } else if (department.length > 255) {
    errors.department = 'Department must be at most 255 characters.'
  }

  if (!email) {
    errors.email = 'Email address is required.'
  } else if (email.length > 255) {
    errors.email = 'Email must be at most 255 characters.'
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.'
  }

  return errors
}

export function normalizeBackendStudentPayload(values) {
  return {
    studentName: String(values?.studentName ?? '').trim(),
    department: String(values?.department ?? '').trim(),
    email: String(values?.email ?? '').trim(),
  }
}
