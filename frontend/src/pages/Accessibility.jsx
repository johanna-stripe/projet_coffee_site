import React from 'react';
import '../style/legalPage.css';

// Déclaration d'accessibilité : sans audit complet, le RGAA impose d'écrire « non conforme »
const Accessibility = () => {
    return (
        <main className="legal-page">
            <div className="legal-inner">
                <span className="legal-eyebrow">Informations légales</span>
                <h1 className="legal-title">Déclaration d'accessibilité</h1>
                <div className="legal-divider"></div>

                <section>
                    <h2>État de conformité</h2>
                    <p>
                        Le site « Le temps d'une tasse » est <strong>non conforme</strong> au RGAA 4.1 :
                        il n'a pas encore fait l'objet d'un audit complet permettant de mesurer le taux de critères respectés.
                    </p>
                </section>

                <section>
                    <h2>Améliorations réalisées</h2>
                    <p>
                        Lien d'accès au contenu, navigation au clavier, focus visible, titres de page,
                        libellés et messages d'erreur des formulaires, carrousel avec bouton de pause,
                        contrastes renforcés.
                    </p>
                </section>

                <section>
                    <h2>Tests effectués</h2>
                    <ul>
                        <li>navigation au clavier ;</li>
                        <li>lecteur d'écran NVDA ;</li>
                        <li>agrandissement de l'affichage (zoom) ;</li>
                        <li>espacement du texte augmenté ;</li>
                        <li>contrôle automatique avec l'outil axe, sur des données simulées.</li>
                    </ul>
                    <p>Ces tests ne remplacent pas un audit complet.</p>
                </section>

                <section>
                    <h2>Limites connues</h2>
                    <p>
                        L'audit complet des 106 critères n'est pas terminé. Le formulaire de la lettre
                        d'information n'est pas encore actif.
                    </p>
                </section>

                <section>
                    <h2>Contact</h2>
                    <p>
                        Si un contenu vous est inaccessible, écrivez-nous à{' '}
                        <a href="mailto:bonjour@letempsdunetasse.fr">bonjour@letempsdunetasse.fr</a> :
                        nous vous proposerons une autre façon d'obtenir l'information.
                    </p>
                </section>

                <section>
                    <h2>Voies de recours</h2>
                    <p>
                        Sans réponse de notre part, vous pouvez saisir le{' '}
                        <a href="https://www.defenseurdesdroits.fr">Défenseur des droits</a>.
                    </p>
                </section>

                <p className="legal-update">Déclaration établie le 5 décembre 2026.</p>
            </div>
        </main>
    );
};

export default Accessibility;
