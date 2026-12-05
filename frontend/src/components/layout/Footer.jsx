import logo from '../../assets/images/logos/leTempsDuneTasse_logo_2.png'
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CLIENT_PATHS } from "../../routes/paths.js";
import scrollToSection from "../../helper/scrollToSection.js";



const Footer = () => {
    const navigate = useNavigate();
    const { pathname } = useLocation();

    // Sur l'accueil on fait défiler jusqu'à la section ; ailleurs on revient d'abord à l'accueil
    const goToSection = (e, id) => {
        e.preventDefault();
        if (pathname === CLIENT_PATHS.home) {
            scrollToSection(id);
        } else {
            navigate(CLIENT_PATHS.home, {state: {scrollTo: id}});
        }
    };

    return (
        <footer className="site-footer b-primary c-secondary p-30px">
            <div className="footer-top flex flex-wrap justify-content-space-between p-right-50px">
                {/* Colonne marque */}
                <div className="footer-brand flex m-0 gap-20px align-items-center">
                    <img src={logo} alt="Le temps d'une tasse" className="h-150px "/>
                    <div className="flex flex-direction-column">
                    <p className="footer-text m-top-20px w-200px">
                        Brûlerie artisanale en Provence. Grains sélectionnés à la source, torréfiés avec soin, livrés
                        dans leur fraîcheur.
                    </p>
                    {/* réseaux sociaux : à remettre quand les vraies adresses existeront (un lien vers « # » ne mène nulle part) */}
                    </div>
                </div>

                {/* Colonne Boutique */}
                <nav className="footer-nav flex flex-direction-column" aria-label="Boutique">
                    <h2 className="footer-title letter-spacing-3px uppercase font-size-085em c-tertiary">Boutique</h2>
                    <ul className="footer-links list-none p-0 m-0 flex flex-direction-column gap-12px">
                        <li><Link to={CLIENT_PATHS.cafeGrain} className="c-secondary text-decoration-none">Café grain</Link></li>
                        <li><Link to={CLIENT_PATHS.cafeMoulu} className="c-secondary text-decoration-none">Café moulu</Link></li>
                        <li><Link to={CLIENT_PATHS.the} className="c-secondary text-decoration-none">Thé</Link></li>
                        <li><Link to={CLIENT_PATHS.infusion} className="c-secondary text-decoration-none">Infusions</Link></li>
                        <li><Link to={CLIENT_PATHS.machines} className="c-secondary text-decoration-none">Machines</Link></li>
                        <li><Link to={CLIENT_PATHS.accessoires} className="c-secondary text-decoration-none">Accessoires</Link></li>
                    </ul>
                </nav>

                {/* Colonne Informations */}
                <nav className="footer-nav flex flex-direction-column" aria-label="Informations">
                    <h2 className="footer-title letter-spacing-3px uppercase font-size-085em c-tertiary">Informations</h2>
                    <ul className="footer-links list-none p-0 m-0 flex flex-direction-column gap-12px">
                        <li><a href="#brulerie" onClick={(e) => goToSection(e, "brulerie")} className="c-secondary text-decoration-none">Notre brûlerie</a></li>
                        <li><a href="#contact" onClick={(e) => goToSection(e, "contact")} className="c-secondary text-decoration-none">Contact</a></li>
                        <li><Link to={CLIENT_PATHS.mentionsLegales} className="c-secondary text-decoration-none">Mentions légales</Link></li>
                        <li><Link to={CLIENT_PATHS.cgv} className="c-secondary text-decoration-none">CGV</Link></li>
                        <li><Link to={CLIENT_PATHS.accessibility} className="c-secondary text-decoration-none">Accessibilité : non conforme</Link></li>
                    </ul>
                </nav>

                {/* Colonne Newsletter */}
                <div className="footer-newsletter flex flex-direction-column max-w-300px">
                    <h2 className="footer-title letter-spacing-3px uppercase font-size-085em c-tertiary">Restez informé</h2>
                    <p className="footer-text m-top-10px">
                        Nouveaux arrivages, événements brûlerie, offres exclusives — directement dans votre boîte.
                    </p>
                    <form className="newsletter-form flex flex-direction-column gap-10px m-top-20px">
                        <label htmlFor="newsletter-email" className="sr-only">Votre adresse e-mail</label>
                        <input
                            id="newsletter-email"
                            autoComplete="email"
                            type="email"
                            placeholder="votre@email.fr"
                            className="newsletter-input w-100 p-10px b-transparent border-tertiary c-white form-placeholder"
                            required
                        />
                        <button type="submit"
                                className="newsletter-submit uppercase letter-spacing-1px c-white b-quaternary p-12px cursor-pointer">
                            S'abonner
                        </button>
                    </form>
                </div>

            </div>

            <div className="footer-divider border-top-tertiary m-top-40px m-bottom-20px"></div>

            <div className="footer-bottom flex flex-wrap justify-content-space-between align-items-center">
                <p className="footer-copyright c-tertiary m-0">
                    © 2024 Le temps d'une tasse — Tous droits réservés
                </p>
                <ul aria-label="Moyens de paiement" className="footer-payments list-none p-0 m-0 flex align-items-center gap-15px">
                    <li className="c-tertiary">Visa</li>
                    <li className="c-tertiary">Mastercard</li>
                    <li className="c-tertiary">PayPal</li>
                    <li className="c-tertiary">Amex</li>
                </ul>
            </div>
        </footer>)
}

export default Footer;