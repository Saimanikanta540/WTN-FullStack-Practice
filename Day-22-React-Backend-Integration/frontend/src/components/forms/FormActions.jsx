function FormActions({ submitLabel = 'Register Student', resetLabel = 'Reset Form', onReset }) {
  return (
    <div className="form-actions-row">
      <button type="submit" className="btn btn-primary">
        {submitLabel}
      </button>
      <button type="button" className="btn btn-outline" onClick={onReset}>
        {resetLabel}
      </button>
    </div>
  )
}

export default FormActions
