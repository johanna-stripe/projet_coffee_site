// Outils communs aux formulaires : chaque erreur est reliée à son champ (RGAA 11.10)

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const PHONE_REGEX = /^\+?\d{6,15}$/

// on ignore les espaces, points, tirets et parenthèses qu'on tape souvent dans un numéro
export const isPhone = (value) => PHONE_REGEX.test(value.trim().replace(/[\s.\-()]/g, ''))

// attributs à poser sur le champ : le lecteur d'écran lit alors l'erreur en arrivant dessus
export const errorProps = (errors, name, id) => ({
    name,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${id}-error` : undefined,
})

// emmène le focus sur le premier champ à corriger ; renvoie true s'il y a au moins une erreur
export const focusFirstError = (form, errors) => {
    const [first] = Object.keys(errors)
    if (!first) return false
    const field = form?.querySelector(`[name="${first}"]`)
    field?.focus()
    return true
}
