import { DEPARTMENT_OPTIONS, GENDER_OPTIONS } from '../../utils/studentValidation.js'
import TextInput from './TextInput.jsx'
import SelectField from './SelectField.jsx'
import RadioGroup from './RadioGroup.jsx'
import FormActions from './FormActions.jsx'

function StudentRegistrationForm({
  idPrefix,
  mode,
  formData,
  errors,
  onChange,
  onFieldInput,
  onSubmit,
  onReset,
  formRef,
  fieldRefs,
}) {
  const isControlled = mode === 'controlled'

  return (
    <form
      ref={formRef}
      className="registration-form"
      onSubmit={onSubmit}
      noValidate
      aria-label={`${isControlled ? 'Controlled' : 'Uncontrolled'} student registration form`}
    >
      <div className="registration-fields-grid">
        <TextInput
          id={`${idPrefix}-student-name`}
          name="studentName"
          label="Student Name"
          type="text"
          placeholder="e.g. Meera Nair"
          required
          autoComplete="name"
          hint="Spaces, hyphens, and apostrophes are allowed."
          error={errors.studentName}
          value={isControlled ? formData.studentName : undefined}
          defaultValue={isControlled ? undefined : ''}
          onChange={isControlled ? onChange : undefined}
          onInput={isControlled ? undefined : onFieldInput}
          inputRef={fieldRefs?.studentName}
        />

        <TextInput
          id={`${idPrefix}-roll-number`}
          name="rollNumber"
          label="Roll Number"
          type="text"
          inputMode="numeric"
          placeholder="e.g. 00123456"
          required
          hint="Demo rule: 6–12 numeric digits (leading zeros preserved)."
          error={errors.rollNumber}
          value={isControlled ? formData.rollNumber : undefined}
          defaultValue={isControlled ? undefined : ''}
          onChange={isControlled ? onChange : undefined}
          onInput={isControlled ? undefined : onFieldInput}
          inputRef={fieldRefs?.rollNumber}
        />

        <TextInput
          id={`${idPrefix}-email`}
          name="email"
          label="Email Address"
          type="email"
          placeholder="e.g. meera@example.com"
          required
          autoComplete="email"
          hint="Format check only; must be unique."
          error={errors.email}
          value={isControlled ? formData.email : undefined}
          defaultValue={isControlled ? undefined : ''}
          onChange={isControlled ? onChange : undefined}
          onInput={isControlled ? undefined : onFieldInput}
          inputRef={fieldRefs?.email}
        />

        <SelectField
          id={`${idPrefix}-department`}
          name="department"
          label="Department"
          options={DEPARTMENT_OPTIONS}
          placeholder="Choose department"
          required
          error={errors.department}
          value={isControlled ? formData.department : undefined}
          defaultValue={isControlled ? undefined : ''}
          onChange={isControlled ? onChange : undefined}
          onInput={isControlled ? undefined : onFieldInput}
          inputRef={fieldRefs?.department}
        />
      </div>

      <RadioGroup
        idPrefix={idPrefix}
        name="gender"
        legend="Gender"
        options={GENDER_OPTIONS}
        required
        error={errors.gender}
        selectedValue={isControlled ? formData.gender : undefined}
        defaultValue={isControlled ? undefined : ''}
        onChange={isControlled ? onChange : onFieldInput}
        firstOptionRef={fieldRefs?.gender}
      />

      <FormActions
        submitLabel="Register Student"
        resetLabel="Reset Form"
        onReset={onReset}
      />
    </form>
  )
}

export default StudentRegistrationForm
