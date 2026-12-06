import {Link} from 'react-router-dom'
import {CLIENT_PATHS} from '../routes/paths.js'
import '../style/legalPage.css'

// Affichée quand l'adresse n'existe pas (route "*" dans App.jsx).
// Le noindex est posé par PageTitle : Google ne garde pas cette page.
const NotFound = () => (
    <main className="legal-page">
        <div className="legal-inner">
            <span className="legal-eyebrow">Erreur 404</span>
            <h1 className="legal-title">Page introuvable</h1>
            <div className="legal-divider"></div>
            <p>Cette adresse n'existe pas, ou la page a été déplacée.</p>
            <p><Link to={CLIENT_PATHS.home}>Retour à l'accueil</Link></p>
        </div>
    </main>
)

export default NotFound
