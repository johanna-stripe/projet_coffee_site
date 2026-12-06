// Sur mobile, la barre de navigation reste collée en haut (sticky) : elle cache le haut de la page
// La barre mobile fait plusieurs lignes (logo + recherche) : on mesure sa hauteur au lieu de la deviner
const MOBILE_QUERY = "(max-width: 900px)"
const AIR = 16 // espace laissé entre la barre et le contenu visé

// Fait défiler jusqu'à une section ET y place le focus, pour que le clavier suive le défilement
const scrollToSection = (id) => {
    const section = document.getElementById(id)
    if (!section) return //la section n'est pas sur la page : rien à faire

    if (window.matchMedia(MOBILE_QUERY).matches) {
        const navHeight = document.querySelector(".navBar")?.offsetHeight ?? 0
        // le haut de la section a un grand padding (ex : 80px au-dessus de « Parlons café ») :
        // on le saute pour arriver au niveau du premier contenu, juste sous la barre
        const paddingTop = parseFloat(getComputedStyle(section).paddingTop) || 0
        const top = section.getBoundingClientRect().top + window.scrollY + paddingTop - navHeight - AIR
        window.scrollTo({top: Math.max(top, 0), behavior: "smooth"})
    } else {
        section.scrollIntoView({behavior: "smooth", block: "start"})
    }
    section.focus({preventScroll: true})
}

export default scrollToSection
