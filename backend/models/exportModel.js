//============IMPORTS==============
import db from "../config/database.js"
import {getDb} from "../config/mongo.js"
import {
    EXPORT_PROFILE,
    EXPORT_ACCOUNT,
    EXPORT_ADDRESSES,
    EXPORT_ORDERS,
    EXPORT_ORDER_ITEMS,
    EXPORT_CART,
} from "../constantes/exportDBConstantes.js"

const select = async (query, id) => {
    const [rows] = await db.query(query, [id])
    return rows
}

export const findProfileToExport = async (customerId) => (await select(EXPORT_PROFILE, customerId))[0] ?? null
export const findAccountToExport = async (userId) => (await select(EXPORT_ACCOUNT, userId))[0] ?? null
export const findAddressesToExport = (customerId) => select(EXPORT_ADDRESSES, customerId)
export const findOrdersToExport = (customerId) => select(EXPORT_ORDERS, customerId)
export const findOrderItemsToExport = (customerId) => select(EXPORT_ORDER_ITEMS, customerId)
export const findCartToExport = (customerId) => select(EXPORT_CART, customerId)

// les avis sont dans MongoDB
export const findReviewsToExport = async (userId) => {
    return await getDb().collection('reviews').find({userId}, {projection: {_id: 0}}).toArray()
}
