import FormError from './FormError.jsx'

function RadioGroup({
  idPrefix,
  name,
  legend,
  options,
  required = false,
  error,
  selectedValue,
  defaultValue,
  onChange,
  firstOptionRef,
}) {
  const errorId = `${idPrefix}-${name}-error`
  const isControlled = selectedValue !== undefined

  return (
    <fieldset
      className={`radio-fieldset ${error ? 'radio-fieldset--invalid' : ''}`}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? errorId : undefined}
    >
      <legend className="radio-legend">
        {legend}
        {required && (
          <span className="required-mark" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </legend>

      <div className="radio-options">
        {options.map((option, index) => {
          const optionId = `${idPrefix}-${name}-${option.toLowerCase().replaceAll(' ', '-')}`
          const radioProps = {
            ref: index === 0 ? firstOptionRef : undefined,
            id: optionId,
            name,
            type: 'radio',
            value: option,
            required,
            onChange,
            ...(isControlled
              ? { checked: selectedValue === option }
              : { defaultChecked: defaultValue === option }),
          }

          return (
            <label key={option} htmlFor={optionId} className="radio-option">
              <input {...radioProps} />
              <span>{option}</span>
            </label>
          )
        })}
      </div>

      <FormError id={errorId} message={error} />
    </fieldset>
  )
}

export default RadioGroup
