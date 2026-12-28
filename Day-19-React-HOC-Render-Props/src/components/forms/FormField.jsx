import FormError from './FormError.jsx'

function FormField({ id, label, required = false, error, hint, children }) {
  const errorId = `${id}-error`

  return (
    <div className={`field-group ${error ? 'field-group--invalid' : ''}`}>
      <label htmlFor={id}>
        {label}
        {required && (
          <span className="required-mark" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && <p className="field-hint">{hint}</p>}
      <FormError id={errorId} message={error} />
    </div>
  )
}

export default FormField
