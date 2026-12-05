import React, {useEffect, useState} from 'react';

import {FaInfoCircle} from "react-icons/fa";
import {FaAddressBook} from "react-icons/fa";
import {FaShoppingCart} from "react-icons/fa";
import {FaLock} from "react-icons/fa";
import {FaUserShield} from "react-icons/fa";
import {RiLogoutBoxRLine} from "react-icons/ri";

import "../../style/authModal.css"
import "../../style/userAccount.css"
import {useAuth} from "../../context/AuthContext.jsx";
import {Link, useNavigate} from "react-router-dom";
import UserInformations from "./UserInformation.jsx";
import UserAddresses from "./UserAddresses.jsx";
import UserPurchases from "./UserPuscharses.jsx";
import UserSecurity from "./UserSecurity.jsx";
import {CLIENT_PATHS} from "../../routes/paths.js";
import useDialog from "../../helper/useDialog.js";


// La fenêtre n'est créée que lorsqu'elle est ouverte : ses hooks sont ainsi toujours appelés dans le même ordre
const UserAccount = (props) => props.isOpen ? <UserAccountDialog {...props}/> : null;

const UserAccountDialog = ({onClose, initialMode = "UserInformation"}) => {
    const dialogRef = useDialog(true, onClose)

    const {user, logout, isAdmin} = useAuth()
    const [mode, setMode] = useState(initialMode)   // onglet affiché à l'ouverture
    const [userAccount, setUserAccount] = useState(user)
    const navigate = useNavigate()

    useEffect(() => {
        if (user) {
            setUserAccount({
                first_name: user.first_name || "",
                last_name: user.last_name || "",
            })
        }
    }, [user]);


        const handleLogout = async () => {
            onClose();
            navigate('/');
            await logout();
        };

    return (
        <div
            className="account-page auth-overlay position-fixed top-0 left-0 w-100 h-100 flex align-items-center justify-content-center z-index99"
            onClick={onClose}
        >
            <div className="auth-modal account-modal position-relative b-primary w-80 h-80"
                 ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="account-title" tabIndex={-1}
                 onClick={(e) => e.stopPropagation()}>
                <button
                    className="auth-close font-size-150em p-15px position-absolute top-0 right-0 cursor-pointer c-tertiary b-none border-none"
                    onClick={onClose}
                    aria-label="Fermer"
                >
                    <span aria-hidden="true">✕</span>
                </button>
                <h2 id="account-title" className="text-align-center font-size-2em c-tertiary">
                    Bienvenue {userAccount?.first_name} {userAccount?.last_name}</h2>

                <div className="flex side-menu">
                    <div className="sidebar flex flex-25 flex-direction-column">
                        <ul className="list-none text-align-left font-size-125em c-secondary m-right-20px">
                            <li>
                                <button type="button"
                                        className={`btn-reset menu-item w-100 flex align-items-center p-10px m-top-30px ${mode === "UserInformation" ? "active" : ""}`}
                                        aria-current={mode === "UserInformation" ? "true" : undefined}
                                        onClick={() => setMode("UserInformation")}>
                                    <span><FaInfoCircle size={19} aria-hidden="true"
                                        className={`menu-icon m-right-15px ${mode === "UserInformation" ? "active" : ""}`}/></span> Mes informations
                                </button>
                            </li>
                            <li>
                                <button type="button"
                                        className={`btn-reset menu-item w-100 flex align-items-center p-10px m-top-30px ${mode === "UserAddresses" ? "active" : ""}`}
                                        aria-current={mode === "UserAddresses" ? "true" : undefined}
                                        onClick={() => setMode("UserAddresses")}>
                                    <span><FaAddressBook size={19} aria-hidden="true"
                                        className={`menu-icon m-right-15px ${mode === "UserAddresses" ? "active" : ""}`}/></span> Mes adresses
                                </button>
                            </li>
                            <li>
                                <button type="button"
                                        className={`btn-reset menu-item w-100 flex align-items-center p-10px m-top-30px ${mode === "UserPurchases" ? "active" : ""}`}
                                        aria-current={mode === "UserPurchases" ? "true" : undefined}
                                        onClick={() => setMode("UserPurchases")}>
                                    <span><FaShoppingCart size={19} aria-hidden="true"
                                        className={`menu-icon m-right-15px ${mode === "UserPurchases" ? "active" : ""}`}/></span> Mes achats
                                </button>
                            </li>
                            <li>
                                <button type="button"
                                        className={`btn-reset menu-item w-100 flex align-items-center p-10px m-top-30px ${mode === "UserSecurity" ? "active" : ""}`}
                                        aria-current={mode === "UserSecurity" ? "true" : undefined}
                                        onClick={() => setMode("UserSecurity")}>
                                    <span><FaLock size={19} aria-hidden="true"
                                        className={`menu-icon m-right-15px ${mode === "UserSecurity" ? "active" : ""}`}/></span> Sécurité
                                </button>
                            </li>
                            {isAdmin && (
                                <li>
                                    <Link to={CLIENT_PATHS.admin} onClick={onClose}
                                          className="menu-item flex align-items-center p-10px m-top-30px">
                                        <span><FaUserShield size={19} aria-hidden="true"
                                                            className="menu-icon m-right-15px"/></span> Administration
                                    </Link>
                                </li>
                            )}
                            <li>
                                <button type="button" className="btn-reset menu-item logout w-100 flex align-items-center p-10px m-top-30px"
                                        onClick={handleLogout}>
                                    <span><RiLogoutBoxRLine size={19} aria-hidden="true"
                                                            className="menu-icon m-right-15px"/></span> Se déconnecter
                                </button>
                            </li>
                        </ul>
                    </div>

                    <div className="account-content flex-75">
                        {
                            mode === "UserInformation" ? (
                                <UserInformations
                                />
                            ) : mode === "UserAddresses" ? (
                                <UserAddresses
                                />
                            ) : mode === "UserPurchases" ? (
                                <UserPurchases/>
                            ) : mode === "UserSecurity" ? (
                                <UserSecurity/>
                            ) : null
                        }
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserAccount;