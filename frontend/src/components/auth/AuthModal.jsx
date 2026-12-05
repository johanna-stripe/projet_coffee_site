import {useState} from "react";
import LoginForm from "./LoginForm.jsx";
import RegisterForm from "./RegisterForm.jsx";
import "../../style/authModal.css"
import useDialog from "../../helper/useDialog.js";

const AuthModal = ({isOpen, onClose}) => {
    // mode contrôle quel formulaire est affiché : "login" ou "register"
    const [mode, setMode] = useState("login");

    const dialogRef = useDialog(isOpen, onClose) // avant le return : les hooks passent toujours en premier

    // Si la modal n'est pas ouverte, on ne rend rien du tout
    if (!isOpen) return null;
    //Cette ligne dit : "si la valeur que j'ai reçue est false, je n'affiche rien". C'est ça qui contrôle l'ouverture/fermeture. Rien d'autre.

    return (
        <div
            className="auth-overlay position-fixed top-0 left-0 w-100 h-100 flex align-items-center justify-content-center z-index99"
            onClick={onClose}
            // clic sur l'overlay (le fond) ferme la modal
        >
            <div
                className="auth-modal position-relative"
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="auth-title"
                tabIndex={-1}
                onClick={(e) => e.stopPropagation()}
                // stopPropagation empêche qu'un clic À L'INTÉRIEUR de la modal remonte jusqu'à l'overlay et la ferme par erreur
            >
                <button
                    className="auth-close position-absolute p-10px top-0 right-0 m-top-10px m-right-10px cursor-pointer c-tertiary b-none border-none"
                    onClick={onClose}
                    aria-label="Fermer"
                >
                    <span aria-hidden="true">✕</span>
                </button>

                <div className="auth-header b-secondary text-align-center p-top-50px p-right-50px p-left-50px">
                    <h2 id="auth-title" className="c-primary font-size-250em m-0">
                        {mode === "login" ? "Bon retour parmi nous" : "Rejoignez-nous"}
                    </h2>
                    <p className="letter-spacing-1px uppercase font-size-1em c-tertiary m-top-10px">
                        {mode === "login"
                            ? "Connectez-vous à votre compte"
                            : "Créez votre compte"}
                    </p>

                    <div className="auth-tabs flex justify-content-center gap-40px m-top-20px">
                        <button
                            type="button"
                            aria-pressed={mode === "login"}
                            className={`auth-tab uppercase letter-spacing-1px cursor-pointer b-secondary border-none c-primary opacity-075 ${
                                mode === "login" ? "auth-tab-active" : ""
                            }`}
                            onClick={() => setMode("login")}
                        >
                            Connexion
                        </button>
                        <button
                            type="button"
                            aria-pressed={mode === "register"}
                            className={`auth-tab uppercase letter-spacing-1px cursor-pointer b-secondary border-none c-primary opacity-075 ${
                                mode === "register" ? "auth-tab-active" : ""
                            }`}
                            onClick={() => setMode("register")}
                        >
                            Inscription
                        </button>
                    </div>
                </div>

                <div className="auth-body b-primary p-40px h-100">
                    {mode === "login" ? (
                        <LoginForm
                            onClose={onClose}
                            switchToRegister={() => setMode("register")}
                        />
                    ) : (
                        <RegisterForm
                            onClose={onClose}
                            switchToLogin={() => setMode("login")}
                        />
                    )}
                </div>

            </div>
        </div>
    );
};

export default AuthModal;