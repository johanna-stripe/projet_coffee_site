import {useEffect} from "react";
import {useLocation} from "react-router-dom";
import {CATEGORIES, CLIENT_PATHS} from "../../routes/paths.js";

const SITE_NAME = "Le Temps d'une tasse"

const TITLES = {
    [CLIENT_PATHS.home]: "Cafés, thés et infusions",
    [CLIENT_PATHS.mentionsLegales]: "Mentions légales",
    [CLIENT_PATHS.privacy]: "Politique de confidentialité",
    [CLIENT_PATHS.cgv]: "Conditions générales de vente",
    [CLIENT_PATHS.accessibility]: "Accessibilité",
    [CLIENT_PATHS.checkout]: "Commande",
    [CLIENT_PATHS.orderConfirmation]: "Commande confirmée",
    [CLIENT_PATHS.admin]: "Administration : tableau de bord",
    [CLIENT_PATHS.adminProducts]: "Administration : produits",
    [CLIENT_PATHS.adminCategories]: "Administration : catégories",
    [CLIENT_PATHS.adminBrands]: "Administration : marques",
    [CLIENT_PATHS.adminOrders]: "Administration : commandes",
    [CLIENT_PATHS.adminUsers]: "Administration : utilisateurs",
}

// Chaque page a son propre titre d'onglet : c'est la première chose qu'un lecteur d'écran annonce (RGAA 8.6)
const PageTitle = () => {
    const {pathname, search} = useLocation()

    useEffect(() => {
        let title = TITLES[pathname] ?? CATEGORIES.find((c) => c.path === pathname)?.title
        if (pathname === CLIENT_PATHS.search) {
            title = `Recherche : ${new URLSearchParams(search).get("q") ?? ""}`
        }
        // la fiche produit complète ce titre quand le produit est chargé (ProductDetailPage)
        document.title = `${title ?? "Produit"} – ${SITE_NAME}`
    }, [pathname, search])

    return null
}

export default PageTitle
