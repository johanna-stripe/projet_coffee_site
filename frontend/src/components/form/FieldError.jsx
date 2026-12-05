// Message d'erreur d'un champ : son id correspond à l'aria-describedby posé par errorProps
const FieldError = ({errors, name, id, className = "field-error"}) =>
    errors[name] ? <span id={`${id}-error`} role="alert" className={className}>{errors[name]}</span> : null

export default FieldError
