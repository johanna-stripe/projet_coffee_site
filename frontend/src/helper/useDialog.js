import {useEffect, useRef} from "react";

// Éléments qu'on peut atteindre avec la touche Tab
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'

/*
Comportement clavier commun aux fenêtres (connexion, compte, panier, confirmation) :
  - à l'ouverture, le focus entre dans la fenêtre ;
  - Tab reste dans la fenêtre ;
  - Échap la ferme ;
  - à la fermeture, le focus revient là où il était.
Utilisation : const dialogRef = useDialog(isOpen, onClose) puis ref={dialogRef} tabIndex={-1} sur la fenêtre.
*/
const useDialog = (isOpen, onClose) => {
    const dialogRef = useRef(null)
    // onClose change à chaque rendu : on le garde dans une ref pour ne pas relancer l'effet (et déplacer le focus)
    const closeRef = useRef(onClose)
    useEffect(() => {
        closeRef.current = onClose
    })

    useEffect(() => {
        const dialog = dialogRef.current
        if (!isOpen || !dialog) return

        const opener = document.activeElement
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden" // la page derrière ne défile pas
        dialog.focus()

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                closeRef.current()
                return
            }
            if (e.key !== "Tab") return
            // la liste est relue à chaque appui : le contenu de la fenêtre peut changer (onglets, formulaires)
            const elements = [...dialog.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null)
            if (elements.length === 0) return e.preventDefault()
            const first = elements[0]
            const last = elements[elements.length - 1]
            const active = document.activeElement
            const outside = !dialog.contains(active) || active === dialog
            if (e.shiftKey && (active === first || outside)) {
                e.preventDefault()
                last.focus()
            } else if (!e.shiftKey && (active === last || !dialog.contains(active))) {
                e.preventDefault()
                first.focus()
            }
        }
        document.addEventListener("keydown", handleKeyDown)

        return () => {
            document.removeEventListener("keydown", handleKeyDown)
            document.body.style.overflow = previousOverflow
            // le bouton d'origine a pu disparaître (changement de page) : on revient alors au contenu
            if (opener?.isConnected) opener.focus()
            else document.getElementById("content")?.focus({preventScroll: true})
        }
    }, [isOpen])

    return dialogRef
}

export default useDialog
