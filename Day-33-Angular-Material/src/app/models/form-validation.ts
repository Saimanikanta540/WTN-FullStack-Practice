import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { DepartmentDto } from './student-api.model';

/** Supports Unicode letters, spaces, periods, apostrophes, and hyphens. */
export const STUDENT_NAME_PATTERN = /^[\p{L}][\p{L} .'-]*$/u;
export const STUDENT_NAME_PATTERN_STR = "^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ .'-]*$";

export function nonWhitespaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const raw = control.value;
    if (raw === null || raw === undefined || raw === '') {
      return null; // Let Validators.required handle empty values
    }
    const trimmed = String(raw).trim();
    if (trimmed.length === 0) {
      return { required: true };
    }
    if (trimmed.length < 3) {
      return { minlength: { requiredLength: 3, actualLength: trimmed.length } };
    }
    return null;
  };
}

export function trimmedPatternValidator(pattern: RegExp): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const raw = control.value;
    if (raw === null || raw === undefined) return null;
    const trimmed = String(raw).trim();
    if (!trimmed) return null;
    return pattern.test(trimmed) ? null : { pattern: true };
  };
}

export function allowedDepartmentValidator(
  getDepartments: () => readonly DepartmentDto[],
): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const val = control.value;
    if (val === null || val === undefined || val === '') {
      return null; // Let Validators.required handle empty selection
    }
    const num = Number(val);
    if (!Number.isInteger(num) || num <= 0) {
      return { invalidDepartment: true };
    }
    const list = getDepartments();
    if (list.length > 0 && !list.some((d) => d.departmentId === num)) {
      return { invalidDepartment: true };
    }
    return null;
  };
}

