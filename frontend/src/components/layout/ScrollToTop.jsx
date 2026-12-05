import {useEffect, useRef} from "react";
import {useLocation} from "react-router-dom";

// React Router change de page sans recharger : le scroll et le focus restent où ils étaient.
// À chaque changement de page, on remonte en haut et on place le focus au début du contenu.
const ScrollToTop = () => {
    const {pathname, state} = useLocation()
    const previousPath = useRef(pathname)

    useEffect(() => {
        // "instant" : le html a scroll-behavior: smooth, on ne veut pas d'animation à l'arrivée sur la page
        window.scrollTo({top: 0, left: 0, behavior: "instant"})
        // au premier affichage, le navigateur gère le focus tout seul
        if (previousPath.current === pathname) return
        previousPath.current = pathname
        // si une section précise est demandée (state.scrollTo), c'est elle qui recevra le focus
        if (!state?.scrollTo) document.getElementById("content")?.focus({preventScroll: true})
    }, [pathname])

    return null
}

export default ScrollToTop
