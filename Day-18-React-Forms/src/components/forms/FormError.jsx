function FormError({ id, message }) {
  if (!message) {
    return null
  }

  return (
    <p id={id} className="field-error" role="alert">
      {message}
    </p>
  )
}

export default FormError
