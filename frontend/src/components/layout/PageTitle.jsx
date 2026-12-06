import {useLocation} from "react-router-dom";
import {CATEGORIES, CLIENT_PATHS} from "../../routes/paths.js";
import Seo from "./Seo.jsx";

// Titre, description et indexation de chaque page, au même endroit.
// noindex : pages privées ou sans intérêt pour Google (administration, commande, recherche)
const PAGES = {
    [CLIENT_PATHS.home]: {
        title: "Cafés, thés et infusions",
        description: "Cafés en grain et moulus, thés, infusions, machines et accessoires, sélectionnés et préparés avec soin dans notre atelier en Provence.",
    },
    [CLIENT_PATHS.mentionsLegales]: {
        title: "Mentions légales",
        description: "Mentions légales du site Le Temps d'une tasse : éditeur, hébergeur et propriété intellectuelle.",
    },
    [CLIENT_PATHS.privacy]: {
        title: "Politique de confidentialité",
        description: "Comment Le Temps d'une tasse protège vos données personnelles et comment exercer vos droits (RGPD).",
    },
    [CLIENT_PATHS.cgv]: {
        title: "Conditions générales de vente",
        description: "Conditions générales de vente de Le Temps d'une tasse : commande, livraison, rétractation et garanties.",
    },
    [CLIENT_PATHS.accessibility]: {
        title: "Accessibilité",
        description: "Déclaration d'accessibilité du site Le Temps d'une tasse et améliorations réalisées.",
    },
    [CLIENT_PATHS.checkout]: {title: "Commande", noindex: true},
    [CLIENT_PATHS.orderConfirmation]: {title: "Commande confirmée", noindex: true},
    [CLIENT_PATHS.admin]: {title: "Administration : tableau de bord", noindex: true},
    [CLIENT_PATHS.adminProducts]: {title: "Administration : produits", noindex: true},
    [CLIENT_PATHS.adminCategories]: {title: "Administration : catégories", noindex: true},
    [CLIENT_PATHS.adminBrands]: {title: "Administration : marques", noindex: true},
    [CLIENT_PATHS.adminOrders]: {title: "Administration : commandes", noindex: true},
    [CLIENT_PATHS.adminUsers]: {title: "Administration : utilisateurs", noindex: true},
}

// Descriptions des pages catégorie : une phrase différente par page (Google déteste les doublons)
const CATEGORY_DESCRIPTIONS = {
    [CLIENT_PATHS.cafeGrain]: "Nos cafés en grain : grands crus, bio, décaféinés et italiens, torréfiés avec soin en Provence.",
    [CLIENT_PATHS.cafeMoulu]: "Nos cafés moulus pour expresso, filtre, piston ou cafetière italienne, ainsi que la chicorée.",
    [CLIENT_PATHS.the]: "Thés verts, noirs et rouges, en vrac ou en sachet, sélectionnés pour leur qualité.",
    [CLIENT_PATHS.infusion]: "Infusions aux herbes, aux fleurs, aux fruits et aux épices, en vrac ou en sachet.",
    [CLIENT_PATHS.machines]: "Machines à grain, expresso, cafetières italiennes, à piston ou électriques.",
    [CLIENT_PATHS.accessoires]: "Moulins, bouilloires, théières et accessoires pour préparer café et thé.",
}

// Chaque page a son propre titre d'onglet : c'est la première chose qu'un lecteur d'écran annonce (RGAA 8.6).
// Ce composant remplit aussi les balises meta pour le référencement (via le composant Seo).
const PageTitle = () => {
    const {pathname, search} = useLocation()

    // la fiche produit affiche son propre <Seo> quand le produit est chargé (ProductDetailPage)
    if (pathname.startsWith("/produit/")) return null

    const category = CATEGORIES.find((c) => c.path === pathname)
    if (category) {
        return <Seo title={category.title} description={CATEGORY_DESCRIPTIONS[category.path]}/>
    }

    if (pathname === CLIENT_PATHS.search) {
        const query = new URLSearchParams(search).get("q") ?? ""
        return <Seo title={`Recherche : ${query}`} noindex/>
    }

    const page = PAGES[pathname]
    if (page) return <Seo {...page}/>

    // adresse inconnue : on ne veut pas l'indexer
    return <Seo title="Page introuvable" noindex/>
}

export default PageTitle
