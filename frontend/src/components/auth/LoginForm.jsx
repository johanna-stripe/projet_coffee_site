import {EMAIL_REGEX, errorProps, focusFirstError} from "../../helper/formErrors.js";
import FieldError from "../form/FieldError.jsx";
import {FaEye, FaEyeSlash} from "react-icons/fa";
import {useState} from "react";
import {useAuth} from "../../context/AuthContext.jsx";
import "../../style/authModal.css"


const LoginForm = ({onClose, switchToRegister}) => {
    const {login} = useAuth()
    const [user, setUser] = useState({
        email: "",
        password: ""
    })

    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [errors, setErrors] = useState({})
    const [isLoading, setIsLoading] = useState(false)

    const handleChange = (e) => {
        setUser({
            ...user,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        const found = {}
        if (!EMAIL_REGEX.test(user.email.trim())) found.email = 'Saisissez une adresse e-mail valide. Exemple : nom@domaine.fr'
        if (!user.password) found.password = 'Saisissez votre mot de passe.'
        setErrors(found)
        if (focusFirstError(e.target, found)) return
        setIsLoading(true)
        try {
            await login(user)
            onClose()

        } catch (error) {
            setError('Adresse mail ou mot de passe invalide')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <form
        className="auth-form flex flex-direction-column gap-20px"
        onSubmit={handleSubmit} noValidate>
            {error && (<p role="alert" className="auth-error c-redC1121F font-size-085em">{error}</p>)}

            <div className="flex flex-direction-column gap-20px">
                <div className="flex flex-direction-column gap-5px flex-1">
                    <label htmlFor="login-email" className="letter-spacing-1px c-tertiary uppercase font-size-085em">
                        Adresse e-mail
                    </label>
                    <input
                        id="login-email" {...errorProps(errors, "email", "login-email")} autoComplete="username"
                        type="email"
                        placeholder="votre@email.com"
                        value={user.email}
                        onChange={handleChange}
                        className="auth-input p-10px border-none c-secondary form-placeholder"
                        required
                    />
                    <FieldError errors={errors} name="email" id="login-email"/>
                </div>

                <div className="flex flex-direction-column gap-5px position-relative">
                    <label htmlFor="login-password" className="letter-spacing-1px c-tertiary uppercase font-size-085em">
                        Mot de passe
                    </label>
                    <div className="position-relative flex flex-direction-column">
                        <input
                            id="login-password" {...errorProps(errors, "password", "login-password")} autoComplete="current-password"
                            type={showPassword ? "text" : "password"}
                            value={user.password}
                            onChange={handleChange}
                            placeholder="••••••••••"
                            className="auth-input p-10px border-none c-secondary form-placeholder"
                            required
                        />
                        <button
                        type="button"
                        className="auth-toggle-password position-absolute right-0 bottom-0 cursor-pointer b-none border-none c-secondary c-tertiary bottom-05em "
                        onClick={()=>setShowPassword(prevState => !prevState)}
                        aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                        >
                            {showPassword ? <FaEyeSlash aria-hidden="true"/> : <FaEye aria-hidden="true"/>}
                        </button>
                    </div>
                    <FieldError errors={errors} name="password" id="login-password"/>
                </div>

                <button
                type="submit"
                className="auth-submit b-quaternary w-60 c-white uppercase letter-spacing-1px p-15px border-none cursor-pointer align-self-center"
                disabled={isLoading}
                >
                    {isLoading?"Connexion en cours..." : " Se connecter"}
                </button>

                <p className="text-align-center font-size-085em">
                    Pas encore de compte ?{" "}
                    <button type="button"
                        className="btn-reset auth-switch c-tertiary"
                        onClick={switchToRegister}
                    >
                        Créer un compte
                    </button>
                </p>
            </div>
        </form>
    )

}

export default LoginForm