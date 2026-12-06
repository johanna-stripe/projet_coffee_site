import React from 'react';
import '../style/legalPage.css';

// Site fictif réalisé dans le cadre d'une formation : toutes les informations de l'éditeur sont inventées
const MentionsLegales = () => {
    return (
        <main className="legal-page">
            <div className="legal-inner">
                <span className="legal-eyebrow">Informations légales</span>
                <h1 className="legal-title">Mentions légales</h1>
                <div className="legal-divider"></div>
                <p className="legal-notice">
                    <strong>Site fictif</strong> réalisé dans le cadre d'une formation. Les informations
                    de cette page (société, adresse, numéros) sont inventées.
                </p>

                <section>
                    <h2>1. Éditeur du site</h2>
                    <p>
                        Le site « Le temps d'une tasse » est édité par Le Temps d'une tasse SAS,
                        société par actions simplifiée au capital de 10 000 €, immatriculée au RCS d'Aix-en-Provence
                        sous le numéro 000 000 000 (SIRET 000 000 000 00000).
                    </p>
                    <p>
                        Siège social : 12 rue des Torréfacteurs, 13100 Aix-en-Provence, France.<br/>
                        Numéro de TVA intracommunautaire : FR00 000000000.<br/>
                        Directrice de la publication : Marie Dupont.
                    </p>
                </section>

                <section>
                    <h2>2. Contact</h2>
                    <p>
                        Par e-mail : <a href="mailto:bonjour@letempsdunetasse.fr">bonjour@letempsdunetasse.fr</a><br/>
                        Par téléphone : 04 90 00 00 00 (du lundi au vendredi, 9h–18h).
                    </p>
                </section>

                <section>
                    <h2>3. Hébergement</h2>
                    <p>Le site est hébergé par plusieurs prestataires, selon leur rôle :</p>
                    <ul>
                        <li>Pages du site : Vercel Inc. (<a href="https://vercel.com" target="_blank" rel="noopener noreferrer">vercel.com</a>).</li>
                        <li>Serveur de l'application (API) : Render Services, Inc. (<a href="https://render.com" target="_blank" rel="noopener noreferrer">render.com</a>).</li>
                        <li>Base de données de la boutique : TiDB Cloud, de la société PingCAP (<a href="https://www.pingcap.com" target="_blank" rel="noopener noreferrer">pingcap.com</a>).</li>
                        <li>Base de données des avis clients : MongoDB Atlas, de la société MongoDB, Inc. (<a href="https://www.mongodb.com" target="_blank" rel="noopener noreferrer">mongodb.com</a>).</li>
                    </ul>
                </section>

                <section>
                    <h2>4. Propriété intellectuelle</h2>
                    <p>
                        L'ensemble des contenus de ce site (textes, images, logos, graphismes, structure) est
                        protégé par le droit de la propriété intellectuelle et reste la propriété exclusive de
                        l'éditeur, sauf mention contraire. Toute reproduction, représentation ou diffusion,
                        totale ou partielle, sans autorisation écrite préalable est interdite.
                    </p>
                </section>

                <section>
                    <h2>5. Données personnelles</h2>
                    <p>
                        Les informations recueillies via le formulaire de contact, la création de compte ou
                        une commande (nom, adresse e-mail, téléphone, adresse postale) sont utilisées
                        uniquement pour répondre à vos demandes et traiter vos commandes. Elles ne sont ni
                        vendues ni cédées à des tiers.
                    </p>
                    <p>
                        Conformément au Règlement général sur la protection des données (RGPD) et à la loi
                        « Informatique et Libertés », vous disposez d'un droit d'accès, de rectification,
                        d'effacement, d'opposition et de portabilité de vos données. Pour l'exercer,
                        écrivez-nous à <a href="mailto:bonjour@letempsdunetasse.fr">bonjour@letempsdunetasse.fr</a>.
                        Vous pouvez également introduire une réclamation auprès de la CNIL (www.cnil.fr).
                    </p>
                    <p>
                        Le détail figure dans notre{' '}
                        <a href="/politique-de-confidentialite">politique de confidentialité</a>.
                    </p>
                </section>

                <section>
                    <h2>6. Cookies</h2>
                    <p>
                        Ce site utilise uniquement un cookie strictement nécessaire à la connexion à votre
                        compte. Il ne requiert pas votre consentement. Aucun cookie publicitaire ni de
                        mesure d'audience n'est déposé.
                    </p>
                </section>

                <section>
                    <h2>7. Responsabilité</h2>
                    <p>
                        L'éditeur s'efforce de fournir des informations exactes et à jour, mais ne peut
                        garantir l'absence d'erreurs ou d'omissions. Il ne saurait être tenu responsable de
                        l'usage fait des informations publiées, ni des sites tiers vers lesquels pointeraient
                        des liens.
                    </p>
                </section>

                <section>
                    <h2>8. Droit applicable</h2>
                    <p>
                        Les présentes mentions légales sont soumises au droit français. En cas de litige, les
                        tribunaux français sont seuls compétents.
                    </p>
                </section>
            </div>
        </main>
    );
};

export default MentionsLegales;
