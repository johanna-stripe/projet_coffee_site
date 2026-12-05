//============IMPORTS==============
import db from "../config/database.js"
import {
    UPDATE_LAST_LOGIN,
    COUNT_OLD_CONTACT_MESSAGES,
    DELETE_OLD_CONTACT_MESSAGES,
    FIND_INACTIVE_ACCOUNTS,
    COUNT_OLD_ORDERS,
    DELETE_OLD_ORDERS,
} from "../constantes/retentionDBConstantes.js"
import {DELETE_USER_BY_ID} from "../constantes/customerDBConstantes.js"

export const updateLastLogin = async (userId) => {
    await db.query(UPDATE_LAST_LOGIN, [userId])
}

export const countOldContactMessages = async (months) => {
    const [rows] = await db.query(COUNT_OLD_CONTACT_MESSAGES, [months])
    return rows[0].total
}

export const deleteOldContactMessages = async (months) => {
    const [results] = await db.query(DELETE_OLD_CONTACT_MESSAGES, [months])
    return results.affectedRows
}

export const findInactiveAccounts = async (years) => {
    const [rows] = await db.query(FIND_INACTIVE_ACCOUNTS, [years])
    return rows
}

// compte sans fiche client : il n'y a rien à anonymiser, on le supprime
export const deleteUserById = async (userId) => {
    await db.query(DELETE_USER_BY_ID, [userId])
}

export const countOldOrders = async (years) => {
    const [rows] = await db.query(COUNT_OLD_ORDERS, [years])
    return rows[0].total
}

export const deleteOldOrders = async (years) => {
    const [results] = await db.query(DELETE_OLD_ORDERS, [years])
    return results.affectedRows
}
