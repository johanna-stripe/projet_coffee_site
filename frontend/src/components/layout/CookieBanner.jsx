import React, {useState} from 'react';
import {Link} from "react-router-dom";
import {CLIENT_PATHS} from "../../routes/paths.js";
import '../../style/cookieBanner.css';

// Le site n'utilise que des cookies nécessaires : ils ne demandent pas de consentement,
// une simple information suffit (pas de boutons Accepter / Refuser qui ne changeraient rien)
const STORAGE_KEY = 'cookie-notice';

// localStorage peut être indisponible (navigation privée, données bloquées) : on protège chaque accès
const readDismissed = () => {
    try {
        return localStorage.getItem(STORAGE_KEY) === 'read';
    } catch {
        return false;
    }
};

const CookieBanner = () => {
    const [dismissed, setDismissed] = useState(readDismissed);

    if (dismissed) return null;

    const close = () => {
        try {
            localStorage.setItem(STORAGE_KEY, 'read');
        } catch {
            // pas de stockage possible : le message reviendra à la prochaine visite
        }
        setDismissed(true);
    };

    return (
        <div className="cookie-banner" role="region" aria-label="Information sur les cookies">
            <div className="cookie-text">
                <span className="cookie-title">Un petit mot sur les cookies</span>
                <p>
                    Nous utilisons uniquement un cookie nécessaire à la connexion à votre compte.
                    Aucun cookie publicitaire ni de mesure d'audience.{' '}
                    <Link to={CLIENT_PATHS.privacy}>En savoir plus</Link>
                </p>
            </div>
            <div className="cookie-actions">
                <button type="button" className="cookie-btn" onClick={close}>
                    J'ai compris
                </button>
            </div>
        </div>
    );
};

export default CookieBanner;
