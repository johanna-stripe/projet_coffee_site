import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './style/settings.css'
import './style/style.css'
import App from './App.jsx'
import {IconContext} from 'react-icons'
import './style/responsive.css' // après App : doit surcharger les styles des composants
import './style/accessibility.css' // en tout dernier : focus visible et utilitaires d'accessibilité

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* toutes les icônes sont décoratives : le nom est porté par le bouton ou le texte voisin (RGAA 1.2) */}
    <IconContext.Provider value={{attr: {'aria-hidden': true}}}>
      <App />
    </IconContext.Provider>
  </StrictMode>,
)
