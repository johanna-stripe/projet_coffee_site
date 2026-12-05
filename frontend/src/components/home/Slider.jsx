import {
    useState,
    useEffect,
    useRef
} from "react";
import {Link} from "react-router-dom";
import {IoPause, IoPlay} from "react-icons/io5";

const Slider = ({slides}) => {
    /*
    une fonction qui reçoit un paramètre (un objet props)
    En React, tout ce que le parent passe (slides={slides} côté Accueil) arrive ici sous forme d'un objet { slides, autrePropSiExiste, ... }.
    ({ slides }) : c'est de la déstructuration. Plutôt que d'écrire :
    const Slider = (props) => {
        const slides = props.slides;
     */

    const [currentSlide, setCurrentSlide] = useState(0);
    //useState : Permet à un composant de conserver une valeur d'un rendu à l'autre, ici initialisée à 0.
    //currentSlide : valeur actuelle, ici 0
    //setCurrentSlide : fonction pour la modifier

    const goToPrev = () => {
        setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
        //le modulo (%) fait boucler l'index.
        // Exemple avec 3 slides (slides.length = 3) : si prev = 0 (premier slide) et qu'on clique "précédent", on veut arriver à l'index 2 (dernier slide), pas -1 (qui n'existe pas).
    };

    const goToNext = () => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
    };

    // glisser au doigt sur mobile (les flèches sont masquées sous 600px)
    const touchStartX = useRef(null);
    // useRef : garde une valeur entre deux rendus sans en déclencher un nouveau (contrairement à useState)
    const SWIPE_MIN_DISTANCE = 50; // en dessous de 50px, c'est un simple appui et pas un glissement

    const handleTouchStart = (e) => {
        touchStartX.current = e.touches[0].clientX;
    };

    const handleTouchEnd = (e) => {
        if (touchStartX.current === null) return;
        const distance = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (distance <= -SWIPE_MIN_DISTANCE) goToNext(); // glissement vers la gauche : slide suivant
        if (distance >= SWIPE_MIN_DISTANCE) goToPrev(); // glissement vers la droite : slide précédent
    };


    // Un contenu qui bouge seul doit pouvoir être arrêté (RGAA 13.8)
    // départ en pause si la personne a demandé moins d'animations dans son système
    const [isPaused, setIsPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const [isReading, setIsReading] = useState(false); // survol ou focus : on laisse le temps de lire
    const isRunning = !isPaused && !isReading;

    useEffect(() => {
        if (!isRunning) return;
        const interval = setInterval(() => {
            goToNext();
        }, 7000); // 7000 ms = 7 secondes

        return () => clearInterval(interval);
        // le "cleanup" : à chaque fois que ce useEffect est relancé (ou que le composant est démonté),
        // on arrête l'ancien intervalle avant d'en créer un nouveau, sinon plusieurs intervalles
        // tourneraient en même temps et le défilement s'accélérerait au lieu de rester à 15s.
    }, [slides.length, isRunning]);
    // dépendance : si le nombre de slides change un jour, on relance proprement l'intervalle


    return (
        <section className="slider" aria-roledescription="carrousel" aria-label="À la une"
                 onMouseEnter={() => setIsReading(true)}
                 onMouseLeave={() => setIsReading(false)}
                 onFocus={(e) => {
                     // le bouton pause ne compte pas : sinon « Reprendre » ne relancerait rien
                     setIsReading(!e.target.classList.contains("slider-pause"))
                 }}
                 onBlur={(e) => {
                     if (!e.currentTarget.contains(e.relatedTarget)) setIsReading(false)
                 }}>
            <div className="slider-images w-100 h-100 position-relative overflow-hidden"
                 onTouchStart={handleTouchStart}
                 onTouchEnd={handleTouchEnd}>
                <button type="button" className="slider-pause cursor-pointer" onClick={() => setIsPaused((p) => !p)}
                        aria-label={isPaused ? "Reprendre le défilement" : "Mettre le défilement en pause"}>
                    {isPaused ? <IoPlay size={14} aria-hidden="true"/> : <IoPause size={14} aria-hidden="true"/>}
                </button>
                {slides.map((slide, index) => (
                    <div
                        key={index}
                        className="slider-slide position-absolute w-100 h-100"
                        style={{
                            opacity: index === currentSlide ? 1 : 0,
                            transition: "opacity 0.6s ease-in-out, visibility 0.6s",
                            // les diapositives cachées ne sont ni lues ni atteignables avec Tab
                            visibility: index === currentSlide ? "visible" : "hidden",
                            pointerEvents: index === currentSlide ? "auto" : "none",
                        }}

                    >
                        <img
                            className="w-100 h-100 block object-fit-cover"
                            src={slide.img}
                            alt=""
                        />
                        { /*les accolades permettent d'injecter une valeur JavaScript dans le JSX. Ici, on affiche dynamiquement l'image du slide courant.*/}

                        <div
                            className="slider-text h-50 position-absolute flex flex-direction-column align-items-start justify-content-center">
                            <p className="letter-spacing-3px uppercase c-tertiary">{slide.eyebrow}</p>
                            <p className="slider-title m-0">{slide.title}</p>
                            <p className="font-size-150em">{slide.text}</p>
                            {/* le bouton n'apparaît que si le slide a un path (cf. slides dans Accueil.jsx) */}
                            {slide.path && (
                                <Link to={slide.path}
                                      className="c-white uppercase font-size-150em text-decoration-none b-quaternary p-15px">
                                    {slide.cta}
                                </Link>
                            )}
                        </div>
                    </div>
                ))}


                <button className="slider-arrow slider-arrow-prev cursor-pointer" onClick={goToPrev}
                        aria-label="Diapositive précédente">
                    {/*on attache la fonction goToPrev à l'événement clic. Sans parenthèses — onClick={goToPrev} passe la fonction elle-même (elle sera appelée au clic), alors que onClick={goToPrev()} l'exécuterait immédiatement au chargement, ce qui serait un bug.*/}
                    <span aria-hidden="true">❮</span>
                </button>
                <button className="slider-arrow slider-arrow-next cursor-pointer" onClick={goToNext}
                        aria-label="Diapositive suivante">
                    <span aria-hidden="true">❯</span>
                </button>

                <div className="slider-dots">
                    {slides.map((_, index) => (
                        //slides.map(...) : on parcourt le tableau slides pour générer un <span> par slide (donc 3 points ici).
                        //(_, index) : le premier paramètre de .map() serait l'élément du tableau (un objet slide), mais on ne s'en sert pas ici, donc on met _ par convention ("je l'ignore"). Le deuxième paramètre, index, est la position (0, 1, 2...).
                        <button
                            type="button"
                            aria-label={`Afficher la diapositive ${index + 1}`}
                            aria-current={index === currentSlide}
                            key={index}
                            //React exige une prop key unique sur chaque élément généré par une boucle, pour optimiser le rendu de listes.
                            className={`dot ${index === currentSlide ? "active" : ""}`}
                            //template string qui ajoute la classe active seulement si ce point correspond au slide actuellement affiché
                            onClick={() => setCurrentSlide(index)}
                            //ici, contrairement à goToPrev, on doit utiliser une fonction fléchée () => ... (et non juste setCurrentSlide(index)) car on doit passer un argument précis (index). Sans le () =>, setCurrentSlide(index) s'exécuterait immédiatement à chaque rendu de la boucle, au lieu d'attendre le clic.
                        ></button>
                    ))}
                </div>
            </div>
        </section>
    );

};

export default Slider;