import {EMAIL_REGEX, errorProps, focusFirstError, isPhone} from "../../helper/formErrors.js";
import FieldError from "../form/FieldError.jsx";
import {FaEye, FaEyeSlash} from "react-icons/fa";
import {useState} from "react";
import {CLIENT_PATHS} from "../../routes/paths.js";
import {useAuth} from "../../context/AuthContext.jsx";
import "../../style/authModal.css"


const RegisterForm = ({onClose, switchToLogin}) => {
    const {register} = useAuth();

    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        user_email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        birth_date: ""
    });

    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [errors, setErrors] = useState({})
    const [isLoading, setIsLoading] = useState(false)

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
            // Les crochets [...] disent à JS : "n'utilise pas le texte littéral e.target.name comme nom de clé — évalue d'abord cette expression, et utilise le résultat comme nom de clé.
            // la value après les : est la valeur qu'on veut associer à cette clé, donc comme d'abitude, sans crochet
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('')

        const found = {}
        if (!formData.first_name.trim()) found.first_name = 'Saisissez votre prénom. Exemple : Marie'
        if (!formData.last_name.trim()) found.last_name = 'Saisissez votre nom. Exemple : Dupont'
        if (!EMAIL_REGEX.test(formData.user_email.trim())) found.user_email = 'Saisissez une adresse e-mail valide. Exemple : nom@domaine.fr'
        if (formData.phone.trim() && !isPhone(formData.phone)) found.phone = 'Numéro invalide. Exemple : 06 12 34 56 78'
        if (formData.password.length < 8) found.password = 'Le mot de passe doit contenir au moins 8 caractères.'
        if (formData.confirmPassword !== formData.password) found.confirmPassword = 'Les mots de passe ne correspondent pas : saisissez deux fois le même.'
        setErrors(found)
        if (focusFirstError(e.target, found)) return

        setIsLoading(true)

        try {
            await register(formData)
            onClose()

        } catch (error) {
            // message en français : celui d'axios est en anglais
            setError("L'inscription a échoué. Vérifiez vos informations puis réessayez.")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <form
            className="auth-form flex flex-direction-column gap-20px"
            onSubmit={handleSubmit} noValidate>
            {error && (
                <p role="alert" className="auth-error c-redC1121F font-size-085em">{error}</p>
            )}
            {/*
            dit "affiche ce paragraphe d'erreur seulement si error contient quelque chose ; sinon, n'affiche rien du tout."
            équivalent d'écrire :
            {error ? <p className="auth-error...">{error}</p> : null}
            */}

            <p className="m-0 font-size-085em">Les champs marqués * sont obligatoires.</p>
            {/* register-names : sur mobile, Nom passe sous Prénom (voir responsive.css) */}
            <div className="register-names flex gap-20px">
                <div className="flex flex-direction-column gap-5px flex-1">
                    <label htmlFor="register-first-name" className="letter-spacing-1px c-tertiary uppercase font-size-085em">
                        Prénom*
                    </label>
                    <input
                        id="register-first-name" {...errorProps(errors, "first_name", "register-first-name")} autoComplete="given-name"
                        type="text"
                        placeholder="Marie"
                        value={formData.first_name}
                        onChange={handleChange}
                        className="auth-input p-10px border-none c-secondary form-placeholder"
                        required
                    />
                    <FieldError errors={errors} name="first_name" id="register-first-name"/>
                </div>

                <div className="flex flex-direction-column gap-5px flex-1">
                    <label htmlFor="register-last-name" className="letter-spacing-1px c-tertiary uppercase c-tertiary font-size-085em">
                        Nom*
                    </label>
                    <input
                        id="register-last-name" {...errorProps(errors, "last_name", "register-last-name")} autoComplete="family-name"
                        type="text"
                        placeholder="Dupont"
                        value={formData.last_name}
                        onChange={handleChange}
                        className="auth-input p-10px border-none c-secondary form-placeholder"
                        required
                    />
                    <FieldError errors={errors} name="last_name" id="register-last-name"/>
                </div>
            </div>

            <div className="flex flex-direction-column gap-5px">
                <label htmlFor="register-email" className="letter-spacing-1px c-tertiary uppercase font-size-085em">
                    Adresse e-mail*
                </label>
                <input
                    id="register-email" {...errorProps(errors, "user_email", "register-email")} autoComplete="email"
                    type="email"
                    placeholder="votre@email.com"
                    value={formData.user_email}
                    onChange={handleChange}
                    className="auth-input p-10px border-none c-secondary form-placeholder"
                    required
                />
                <FieldError errors={errors} name="user_email" id="register-email"/>
            </div>

            <div className="flex flex-direction-column gap-5px flex-1">
                <label htmlFor="register-phone" className="letter-spacing-1px c-tertiary uppercase font-size-085em">
                    Téléphone
                </label>
                <span id="register-phone-hint" className="font-size-085em">Format attendu : 06 12 34 56 78</span>
                <input
                    id="register-phone" {...errorProps(errors, "phone", "register-phone")}
                        aria-describedby={errors.phone ? "register-phone-error" : "register-phone-hint"} autoComplete="tel"
                    type="tel"
                    pattern="^(?:(?:\+33|0033)[\s.-]?|0)[1-9](?:[\s.-]?\d{2}){4}$"
                    placeholder="06 12 34 56 78"
                    value={formData.phone}
                    onChange={handleChange}
                    className="auth-input p-10px border-none c-secondary form-placeholder"
                />
                <FieldError errors={errors} name="phone" id="register-phone"/>
            </div>

            <div className="flex flex-direction-column gap-5px flex-1">
                <label htmlFor="register-birth-date" className="letter-spacing-1px c-tertiary uppercase font-size-085em">
                    Date de naissance
                </label>
                <input
                    id="register-birth-date" autoComplete="bday"
                    type="date"
                    name="birth_date"
                    value={formData.birth_date}
                    onChange={handleChange}
                    className="auth-input p-10px border-none c-secondary form-placeholder"
                />
            </div>

            <div className="flex flex-direction-column gap-5px position-relative">
                <label htmlFor="register-password" className="letter-spacing-1px c-tertiary uppercase font-size-085em">
                    Mot de passe*
                </label>
                <span id="register-password-hint" className="font-size-085em">8 caractères minimum</span>
                <div className="position-relative flex flex-direction-column">
                    <input
                        id="register-password" {...errorProps(errors, "password", "register-password")}
                            aria-describedby={errors.password ? "register-password-error" : "register-password-hint"} autoComplete="new-password"
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={handleChange}
                        className="auth-input p-10px border-none c-secondary"
                        required
                        minLength={8}
                    />
                    <button
                        type="button"
                        className="auth-toggle-password position-absolute right-0 bottom-0 cursor-pointer b-none border-none c-secondary c-tertiary bottom-05em "
                        onClick={() => setShowPassword((prevState) => !prevState)}
                        aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    >
                        {showPassword ? <FaEyeSlash aria-hidden="true"/> : <FaEye aria-hidden="true"/>}
                    </button>
                </div>
                <FieldError errors={errors} name="password" id="register-password"/>
            </div>

            <div className="flex flex-direction-column gap-5px">
                <label htmlFor="register-confirm" className="letter-spacing-1px c-tertiary uppercase font-size-085em">
                    Confirmer le mot de passe *
                </label>
                <input
                    id="register-confirm" {...errorProps(errors, "confirmPassword", "register-confirm")} autoComplete="new-password"
                    type={showPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="auth-input p-10px border-none c-secondary"
                    required
                />
                <FieldError errors={errors} name="confirmPassword" id="register-confirm"/>
            </div>

            {/* RGPD : on informe au moment de la collecte ; nouvel onglet pour ne pas perdre la saisie */}
            <p className="m-0 font-size-085em">
                Vos données servent à gérer votre compte et vos commandes.{" "}
                <a href={CLIENT_PATHS.privacy} target="_blank" rel="noreferrer">
                    Politique de confidentialité (nouvel onglet)
                </a>
            </p>

            <button
                type="submit"
                className="auth-submit b-quaternary w-60 c-white uppercase letter-spacing-1px p-15px border-none cursor-pointer align-self-center"
                disabled={isLoading}
            >
                {isLoading ? "Inscription en cours..." : "S'inscrire"}
            </button>

            <p className="text-align-center font-size-085em">
                Déjà un compte ?{" "}
                <button type="button"
                    className="btn-reset auth-switch c-tertiary"
                    onClick={switchToLogin}
                >
                    Se connecter
                </button>
            </p>
        </form>
    );
};

export default RegisterForm