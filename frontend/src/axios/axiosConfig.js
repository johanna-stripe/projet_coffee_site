/*
But de ce fichier :
-> centraliser la config axios (baseURL, headers par défaut...) à un seul endroit plutôt que de la dupliquer partout.
-> ne pas avoir à rajouter manuellement le token sur chaque requête individuelle
 */
import axios from "axios";

// L'adresse de l'API change entre mon ordinateur et le site en ligne : elle est donc lue dans une
// variable d'environnement (VITE_API_URL). Sans cette variable, on garde l'adresse locale.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8800/api/v1"

const api = axios.create({
    baseURL: API_URL,
    withCredentials: true // essentiel : dit au navigateur d'envoyer les cookies avec les requêtes
})

export default api;
