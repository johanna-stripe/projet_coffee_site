// Contrôle du propriétaire : à placer APRÈS authenticate, qui remplit req.user
export const checkCustomerAccess = (req, res, next) => {
    // le paramètre s'appelle "id" dans les routes clients et "customer_id" dans les routes commandes
    const requestedId = req.params.id ?? req.params.customer_id

    // l'admin gère les fiches de tous les clients
    if (req.user.role === 'ADMIN') return next()

    // les paramètres d'URL sont des chaînes ("12") alors que la base renvoie un nombre (12) : on convertit
    // un compte sans fiche client (customer_id vide) ne doit accéder à aucune fiche
    if (!req.user.customer_id || Number(requestedId) !== req.user.customer_id) {
        return res.status(403).json({error: 'Access denied'})
    }

    next()
}
