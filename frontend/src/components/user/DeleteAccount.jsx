import {useState} from "react";
import {useAuth} from "../../context/AuthContext.jsx";
import api from "../../axios/axiosConfig.js";

// Droit à l'effacement (RGPD) : le client supprime son compte lui-même
const DeleteAccount = () => {
    const {user, logout} = useAuth()
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [isDeleting, setIsDeleting] = useState(false)

    // le serveur refuse la suppression d'un administrateur : inutile de lui montrer le formulaire
    if (!user?.customer_id || user.role === 'ADMIN') return null

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        if (!password) {
            setError('Saisissez votre mot de passe pour confirmer.')
            return
        }
        // action définitive : on demande une seconde confirmation
        if (!window.confirm('Supprimer définitivement votre compte ?')) return

        setIsDeleting(true)
        try {
            // avec axios, le corps d'une requête DELETE se place dans "data"
            await api.delete(`/customer/${user.customer_id}`, {data: {password}})
            window.alert('Votre compte a été supprimé.')
            await logout()
        } catch (err) {
            setError(err.response?.status === 403
                ? 'Mot de passe incorrect.'
                : 'La suppression a échoué. Réessayez plus tard.')
            setIsDeleting(false)
        }
    }

    return (
        <div className="info-grid flex flex-direction-column b-white p-10px">
            <h4 className="font-size-125em font-light">Supprimer mon compte</h4>
            <p id="delete-account-warning">
                Cette action est définitive. Votre profil, votre panier et vos avis sont effacés.
                Vos commandes sont conservées de façon anonyme (obligation comptable).
            </p>
            <form className="flex flex-direction-column gap-10px" onSubmit={handleSubmit} noValidate>
                <label htmlFor="delete-password" className="c-tertiary uppercase font-size-085em">
                    Mot de passe actuel
                </label>
                <input
                    id="delete-password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? "delete-error" : "delete-account-warning"}
                    className="auth-input border-none b-primary p-10px c-secondary"
                />
                {error && <p id="delete-error" role="alert" className="c-redC1121F">{error}</p>}
                <button type="submit" disabled={isDeleting}
                        className="align-self-center border-none b-secondary c-primary p-10px cursor-pointer">
                    {isDeleting ? 'Suppression…' : 'Supprimer mon compte'}
                </button>
            </form>
        </div>
    )
}

export default DeleteAccount
