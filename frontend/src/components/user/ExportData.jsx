import {useState} from "react";
import {useAuth} from "../../context/AuthContext.jsx";
import api from "../../axios/axiosConfig.js";

// Droits d'accès et de portabilité (RGPD) : le client télécharge ses données dans un fichier JSON
const ExportData = () => {
    const {user} = useAuth()
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    if (!user?.customer_id) return null

    const handleDownload = async () => {
        setError('')
        setIsLoading(true)
        try {
            const {data} = await api.get(`/customer/${user.customer_id}/export`)
            // le fichier est fabriqué dans le navigateur, puis on simule un clic sur un lien de téléchargement
            const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'}))
            const link = document.createElement('a')
            link.href = url
            link.download = 'mes-donnees.json'
            link.click()
            URL.revokeObjectURL(url) // libère la mémoire
        } catch {
            setError('Le téléchargement a échoué. Réessayez plus tard.')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="info-grid flex flex-direction-column b-white p-10px">
            <h4 className="font-size-125em font-light">Télécharger mes données</h4>
            <p>Recevez votre compte, vos adresses, votre panier, vos commandes et vos avis dans un fichier JSON.</p>
            {error && <p role="alert" className="c-redC1121F">{error}</p>}
            <button type="button" onClick={handleDownload} disabled={isLoading}
                    className="align-self-center border-none b-secondary c-primary p-10px cursor-pointer">
                {isLoading ? 'Préparation…' : 'Télécharger mes données'}
            </button>
        </div>
    )
}

export default ExportData
