// Requêtes de l'export des données personnelles (droits d'accès et de portabilité, RGPD)
// SELECT * volontaire : la personne a le droit de recevoir TOUT ce qui est enregistré sur elle

export const EXPORT_PROFILE = `
    SELECT * FROM customer
    WHERE customer_id = ?
`

export const EXPORT_ACCOUNT = `
    SELECT * FROM users
    WHERE user_id = ?
`

export const EXPORT_ADDRESSES = `
    SELECT * FROM customer_address
    WHERE customer_id = ?
`

export const EXPORT_ORDERS = `
    SELECT * FROM \`order\`
    WHERE customer_id = ?
    ORDER BY order_date
`

export const EXPORT_ORDER_ITEMS = `
    SELECT oi.order_id, p.product_name, oi.quantity, oi.unit_price
    FROM order_item oi
    JOIN \`order\` o ON o.order_id = oi.order_id
    JOIN product p ON p.product_id = oi.product_id
    WHERE o.customer_id = ?
`

export const EXPORT_CART = `
    SELECT p.product_name, ci.quantity
    FROM cart c
    JOIN cart_item ci ON ci.cart_id = c.cart_id
    JOIN product p ON p.product_id = ci.product_id
    WHERE c.customer_id = ?
`
