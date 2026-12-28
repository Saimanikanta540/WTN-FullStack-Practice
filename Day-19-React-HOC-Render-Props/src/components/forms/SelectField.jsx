import FormField from './FormField.jsx'

function SelectField({
  id,
  name,
  label,
  options,
  placeholder = 'Select an option',
  required = false,
  error,
  hint,
  value,
  defaultValue,
  onChange,
  onInput,
  inputRef,
}) {
  const errorId = `${id}-error`
  const isControlled = value !== undefined

  const selectProps = {
    ref: inputRef,
    id,
    name,
    required,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errorId : undefined,
    onChange,
    onInput,
    ...(isControlled ? { value } : { defaultValue }),
  }

  return (
    <FormField id={id} label={label} required={required} error={error} hint={hint}>
      <select {...selectProps}>
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </FormField>
  )
}

export default SelectField
