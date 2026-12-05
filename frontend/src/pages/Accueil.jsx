//================= IMPORTS=====================
import React, {useEffect} from "react";
import {useLocation} from "react-router-dom";
import '../style/accueil.css';

//=================CHILDREN IMPORTS=====================
import Slider from "../components/home/Slider.jsx";
//On importe le composant enfant Slider pour pouvoir l'utiliser comme une balise JSX (<Slider />) plus bas.
// C'est exactement comme importer une fonction — parce qu'un composant React est une fonction.
import Selection from "../components/home/Selection.jsx";
import SelectionClient from "../components/home/SelectionClient.jsx";
import History from "../components/home/History.jsx";
import Contact from "../components/home/Contact.jsx";
import TrustBadges from "../components/layout/TrustBadges.jsx";

//=================IMAGES IMPORTS=====================
import coffeeBeanSlider from '../assets/images/coffee/coffee_bean_slider.jpg';
import coffeeSliderMorning from '../assets/images/coffee/coffee_slider_morning.png'
import teaSlider from '../assets/images/tea/tea_4.jpg';

import bioSelection from '../assets/icons/selection/bio.svg';
import italianSelection from '../assets/icons/selection/coffee.svg';
import specialtySelection from '../assets/icons/selection/specialty.svg';
import {CLIENT_PATHS, subCategoryPath} from "../routes/paths.js";
import scrollToSection from "../helper/scrollToSection.js";

const slides = [
    {
        img: coffeeBeanSlider,
        eyebrow: "Torréfaction artisanale",
        title: "L'art du café en grains",
        text: "Sélectionnés à la source, torréfiés dans notre atelier.",
        cta: "Découvrir nos cafés",
        path: CLIENT_PATHS.cafeGrain
    },
    {
        img: coffeeSliderMorning,
        eyebrow: "Torréfaction artisanale",
        title: "Moulu pour votre cafetière",
        text: "Filtre, piston, italienne ou expresso : une mouture adaptée à chacune.",
        cta: "Découvrir nos cafés moulus",
        path: CLIENT_PATHS.cafeMoulu,
    },
    {
        img: teaSlider,
        eyebrow: "Thés du monde entier",
        title: "Thé d'exception",
        text: "Des feuilles soigneusement choisies pour chaque moment",
        cta: "Voir les thés",
        path: CLIENT_PATHS.the
    },
];
/*
C'est un tableau d'objets. Chaque objet représente un slide avec toutes ses infos (image, titre, texte, etc.).
Placé en dehors du composant Accueil --> Comme ce tableau ne dépend de rien et ne change jamais, il n'a pas besoin d'être recréé à chaque fois que le composant se rafraîchit.
S'il était à l'intérieur du composant, il serait recréé (nouvel objet en mémoire) à chaque rendu, ce qui est du gaspillage inutile.
 */

const selections = [
    {
        img: specialtySelection,
        title: "Cafés de spécialité",
        path: subCategoryPath(CLIENT_PATHS.cafeGrain, "café en grain grand cru"),
        description: "Une gamme de cafés d'exception issus de petites productions aux profils gustatifs remarquables."
    },
    {
        img: bioSelection,
        title: "Cafés bio",
        path: subCategoryPath(CLIENT_PATHS.cafeGrain, "café en grain biologique"),
        description: "Notre sélection de café en grain bio est certifiée biologique par le label Ecocert afin de vous garantir une agriculture respectueuse de l'environnement."
    },
    {
        img: italianSelection,
        title: "Cafés italiens",
        path: subCategoryPath(CLIENT_PATHS.cafeGrain, "café en grain italien"),
        description: "Les meilleurs cafés en grain italiens pour transformer votre rituel quotidien en un moment d'exception."
    },
]

//Accueil est un composant fonction : une fonction JS qui retourne du JSX (l'équivalent React du HTML).
const Accueil = () => {
    const {state} = useLocation();

    // Arrivée depuis une autre page (ex : lien Contact du footer) : on défile jusqu'à la section demandée
    useEffect(() => {
        if (state?.scrollTo) {
            scrollToSection(state.scrollTo);
        }
    }, [state]);

    return (
        <main>
            {/* un seul h1 par page ; les titres du carrousel changent, ils ne peuvent pas jouer ce rôle */}
            <h1 className="sr-only">Le temps d'une tasse, brûlerie artisanale en Provence</h1>
            <Slider slides={slides}/>
            {/* premier 'slides=' : nom de la prop, c'est moi qui choisi */}
            {/* deuxième {slides} est la variable qu'on a définit en haut, dont on passe la valeur */}
            <Selection selections={selections}/>
            <SelectionClient/>
            <History/>
            <Contact/>
        </main>
    );
};
//<>...</> : un Fragment. On l'utilise car return ne peut renvoyer qu'un seul élément racine ;

export default Accueil;


