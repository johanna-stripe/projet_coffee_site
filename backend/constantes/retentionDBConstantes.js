// Requêtes liées aux durées de conservation (RGPD). Les durées sont passées en paramètre.

export const UPDATE_LAST_LOGIN = `
    UPDATE users
    SET last_login_at = CURRENT_TIMESTAMP
    WHERE user_id = ?
`

export const COUNT_OLD_CONTACT_MESSAGES = `
    SELECT COUNT(*) AS total FROM contact_message
    WHERE created_at < DATE_SUB(NOW(), INTERVAL ? MONTH)
`

export const DELETE_OLD_CONTACT_MESSAGES = `
    DELETE FROM contact_message
    WHERE created_at < DATE_SUB(NOW(), INTERVAL ? MONTH)
`

// seulement les clients : un administrateur n'est jamais purgé
// un compte jamais reconnecté est daté de sa création
export const FIND_INACTIVE_ACCOUNTS = `
    SELECT u.user_id, u.email, c.customer_id, c.customer_email
    FROM users u
    LEFT JOIN customer c ON c.user_id = u.user_id
    WHERE u.role = 'USER'
      AND COALESCE(u.last_login_at, u.created_at) < DATE_SUB(NOW(), INTERVAL ? YEAR)
`

export const COUNT_OLD_ORDERS = `
    SELECT COUNT(*) AS total FROM \`order\`
    WHERE order_date < DATE_SUB(NOW(), INTERVAL ? YEAR)
`

// les lignes de commande partent avec la commande (ON DELETE CASCADE)
export const DELETE_OLD_ORDERS = `
    DELETE FROM \`order\`
    WHERE order_date < DATE_SUB(NOW(), INTERVAL ? YEAR)
`
