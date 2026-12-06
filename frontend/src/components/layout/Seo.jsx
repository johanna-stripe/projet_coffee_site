import {Helmet} from 'react-helmet-async'
import {useLocation} from 'react-router-dom'

const SITE_NAME = "Le Temps d'une tasse"
// Adresse publique du site : sert à construire les liens complets (canonical, og:url, og:image)
export const SITE_URL = 'https://le-temps-d-une-tasse.vercel.app'
const DEFAULT_IMAGE = '/images/sachet_grain_tagged.jpg'

// Composant réutilisable : chaque page l'appelle pour avoir son propre titre et sa propre description.
// Sans lui, toutes les pages de la SPA afficheraient celles de index.html.
// noindex : pour les pages qu'on ne veut pas voir dans Google (admin, commande, recherche...)
function Seo({title, description, image = DEFAULT_IMAGE, noindex = false}) {
    const {pathname} = useLocation()

    const fullTitle = title ? `${title} – ${SITE_NAME}` : SITE_NAME
    // l'URL canonique ignore les paramètres (?q=..., ?categorie=...) : une seule adresse par page
    const url = `${SITE_URL}${pathname === '/' ? '' : pathname}`
    // les réseaux sociaux exigent une URL complète pour l'image
    const imageUrl = image.startsWith('http') ? image : `${SITE_URL}${image}`

    return (
        <Helmet>
            <title>{fullTitle}</title>
            {description && <meta name="description" content={description}/>}

            {noindex
                ? <meta name="robots" content="noindex, nofollow"/>
                : <link rel="canonical" href={url}/>}

            {/* Open Graph : aperçu du lien quand on le partage (réseaux sociaux, messageries) */}
            <meta property="og:type" content="website"/>
            <meta property="og:locale" content="fr_FR"/>
            <meta property="og:site_name" content={SITE_NAME}/>
            <meta property="og:title" content={fullTitle}/>
            {description && <meta property="og:description" content={description}/>}
            <meta property="og:url" content={url}/>
            <meta property="og:image" content={imageUrl}/>
            <meta name="twitter:card" content="summary_large_image"/>
        </Helmet>
    )
}

export default Seo
