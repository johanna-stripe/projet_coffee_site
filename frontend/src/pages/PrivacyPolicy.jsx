import '../style/legalPage.css';

// Site fictif réalisé dans le cadre d'une formation : les informations de la société sont inventées
const SECTIONS = [
    {
        title: '1. Responsable du traitement',
        items: [
            'Le Temps d\'une tasse SAS, 12 rue des Torréfacteurs, 13100 Aix-en-Provence.',
            'Contact pour vos données : bonjour@letempsdunetasse.fr.',
        ],
    },
    {
        title: '2. Données, usages et bases légales',
        items: [
            'Compte : prénom, nom, e-mail, mot de passe (enregistré sous forme hachée, donc illisible), téléphone et date de naissance facultatifs. Base : exécution du contrat.',
            'Commandes : adresses, articles, montant, moyen de paiement choisi (paiement fictif). Base : contrat et obligation comptable.',
            'Contact : nom, e-mail, téléphone facultatif, message. Base : votre consentement.',
            'Avis : note et commentaire, publiés avec votre prénom et l\'initiale de votre nom. Base : votre consentement.',
        ],
    },
    {
        title: '3. Durées de conservation',
        items: [
            'Compte : jusqu\'à sa suppression, ou 3 ans sans connexion.',
            'Messages de contact : 1 an.',
            'Commandes : 10 ans (obligation comptable).',
        ],
    },
    {
        title: '4. Destinataires',
        items: [
            'L\'équipe qui administre le site.',
            'Nos hébergeurs, qui stockent les données pour notre compte (sous-traitants) : Vercel (pages du site), Render (serveur de l\'application), TiDB Cloud de PingCAP (comptes et commandes) et MongoDB Atlas (avis clients).',
            'Vos données ne sont pas vendues.',
        ],
    },
    {
        title: '5. Cookies et stockage',
        items: [
            'Un cookie de connexion, nécessaire à votre compte (24 heures).',
            'La fermeture du message d\'information, mémorisée dans votre navigateur.',
        ],
    },
    {
        title: '6. Transferts hors de l\'Union européenne',
        items: [
            'Certains de nos hébergeurs sont des sociétés américaines. Les transferts de données sont alors encadrés par les clauses contractuelles types de la Commission européenne ou par le cadre de protection des données UE-États-Unis.',
            'Les échanges entre votre navigateur, le site et les bases de données sont chiffrés (HTTPS et TLS).',
        ],
    },
    {
        title: '7. Vos droits',
        items: [
            'Accès, rectification, effacement, limitation, opposition, portabilité et retrait du consentement : écrivez à bonjour@letempsdunetasse.fr.',
            'Depuis votre espace client, rubrique Sécurité, vous pouvez télécharger vos données ou supprimer votre compte.',
            'Les messages envoyés par le formulaire de contact vous sont communiqués sur demande par e-mail.',
            'Vous pouvez déposer une réclamation auprès de la CNIL (www.cnil.fr).',
        ],
    },
];

const PrivacyPolicy = () => (
    <main className="legal-page">
        <div className="legal-inner">
            <span className="legal-eyebrow">Vos données</span>
            <h1 className="legal-title">Politique de confidentialité</h1>
            <div className="legal-divider"></div>
            <p className="legal-notice">
                <strong>Site fictif</strong> réalisé dans le cadre d'une formation. Les informations
                de cette page (société, adresse, numéros) sont inventées.
            </p>

            {SECTIONS.map(({title, items}) => (
                <section key={title}>
                    <h2>{title}</h2>
                    <ul>
                        {items.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                </section>
            ))}
        </div>
    </main>
);

export default PrivacyPolicy;
