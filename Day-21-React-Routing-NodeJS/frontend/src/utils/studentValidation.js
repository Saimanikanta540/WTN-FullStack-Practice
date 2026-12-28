export const DEPARTMENT_OPTIONS = ['CSE', 'ECE', 'IT', 'EEE', 'Mechanical', 'Civil']

export const GENDER_OPTIONS = ['Male', 'Female', 'Other', 'Prefer not to say']

// Demonstration format: 6–12 numeric digits, stored as a string to preserve leading zeros.
// Institutions may customize this rule to match their actual roll number policy.
const ROLL_NUMBER_PATTERN = /^\d{6,12}$/

// Format-only check; does not verify whether the mailbox exists.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// Allows Unicode letters, spaces, hyphens, and apostrophes for legitimate student names.
const STUDENT_NAME_PATTERN = /^[\p{L}][\p{L}\s'-]*$/u

export const FIELD_ORDER = ['studentName', 'rollNumber', 'email', 'department', 'gender']

export function validateStudentRegistration(rawValues, existingRecords = []) {
  const sanitized = {
    studentName: String(rawValues.studentName ?? '').trim(),
    rollNumber: String(rawValues.rollNumber ?? '').trim(),
    email: String(rawValues.email ?? '').trim(),
    department: String(rawValues.department ?? '').trim(),
    gender: String(rawValues.gender ?? '').trim(),
  }

  const errors = {}

  // Student Name
  if (sanitized.studentName === '') {
    errors.studentName = 'Student name is required.'
  } else if (!STUDENT_NAME_PATTERN.test(sanitized.studentName)) {
    errors.studentName =
      'Student name may contain only letters, spaces, hyphens (-), and apostrophes (\').'
  }

  // Roll Number (stored as string to preserve leading zeros)
  if (sanitized.rollNumber === '') {
    errors.rollNumber = 'Roll number is required.'
  } else if (!ROLL_NUMBER_PATTERN.test(sanitized.rollNumber)) {
    errors.rollNumber = 'Roll number must be 6 to 12 numeric digits (leading zeros are preserved).'
  } else if (
    existingRecords.some(
      (record) =>
        record.rollNumber !== undefined &&
        String(record.rollNumber) === sanitized.rollNumber,
    )
  ) {
    errors.rollNumber = `Roll number "${sanitized.rollNumber}" is already registered.`
  }

  // Email (case-insensitive duplicate check; format check only)
  if (sanitized.email === '') {
    errors.email = 'Email address is required.'
  } else if (!EMAIL_PATTERN.test(sanitized.email)) {
    errors.email = 'Please enter a valid email address (e.g. student@example.com).'
  } else if (
    existingRecords.some(
      (record) =>
        record.email !== undefined &&
        record.email.toLowerCase() === sanitized.email.toLowerCase(),
    )
  ) {
    errors.email = `Email "${sanitized.email}" is already registered.`
  }

  // Department
  if (sanitized.department === '') {
    errors.department = 'Please select a department.'
  } else if (!DEPARTMENT_OPTIONS.includes(sanitized.department)) {
    errors.department = 'Please choose a valid department from the list.'
  }

  // Gender
  if (sanitized.gender === '') {
    errors.gender = 'Please select a gender option.'
  } else if (!GENDER_OPTIONS.includes(sanitized.gender)) {
    errors.gender = 'Please choose a valid gender option.'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  }
}
