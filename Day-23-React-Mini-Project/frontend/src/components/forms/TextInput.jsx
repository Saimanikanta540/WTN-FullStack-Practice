import FormField from './FormField.jsx'

function TextInput({
  id,
  name,
  label,
  type = 'text',
  placeholder,
  required = false,
  error,
  hint,
  value,
  defaultValue,
  onChange,
  onInput,
  inputRef,
  autoComplete,
  inputMode,
}) {
  const errorId = `${id}-error`
  const isControlled = value !== undefined

  const inputProps = {
    ref: inputRef,
    id,
    name,
    type,
    placeholder,
    required,
    autoComplete,
    inputMode,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errorId : undefined,
    onChange,
    onInput,
    ...(isControlled ? { value } : { defaultValue }),
  }

  return (
    <FormField id={id} label={label} required={required} error={error} hint={hint}>
      <input {...inputProps} />
    </FormField>
  )
}

export default TextInput
