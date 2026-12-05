// Fait défiler jusqu'à une section ET y place le focus, pour que le clavier suive le défilement
const scrollToSection = (id) => {
    const section = document.getElementById(id)
    if (!section) return //la section n'est pas sur la page : rien à faire
    section.scrollIntoView({behavior: "smooth", block: "start"})
    section.focus({preventScroll: true})
}

export default scrollToSection
