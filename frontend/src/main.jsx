import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
// RGPD : polices servies par notre site, pour ne pas envoyer l'adresse IP des visiteurs à Google
import '@fontsource/lato/300.css'
import '@fontsource/lato/400.css'
import '@fontsource/lato/700.css'
import '@fontsource/playfair-display/400.css'
import '@fontsource/playfair-display/400-italic.css'
import './index.css'
import './style/settings.css'
import './style/style.css'
import App from './App.jsx'
import {IconContext} from 'react-icons'
import './style/responsive.css' // après App : doit surcharger les styles des composants
import {HelmetProvider} from "react-helmet-async"; // en tout dernier : focus visible et utilitaires d'accessibilité
import './style/accessibility.css'

createRoot(document.getElementById('root')).render(
    <StrictMode>
        {/* toutes les icônes sont décoratives : le nom est porté par le bouton ou le texte voisin (RGAA 1.2) */}
        <IconContext.Provider value={{attr: {'aria-hidden': true}}}>
            <HelmetProvider>
                <App/>
            </HelmetProvider>
        </IconContext.Provider>
    </StrictMode>
    ,
)
