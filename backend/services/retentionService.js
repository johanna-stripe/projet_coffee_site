//============IMPORTS==============
import {
    countOldContactMessages,
    deleteOldContactMessages,
    findInactiveAccounts,
    deleteUserById,
    countOldOrders,
    deleteOldOrders,
} from "../models/retentionModel.js"
import {anonymizeCustomerAccount} from "../models/customerModel.js"
import {deleteReviewsByUserId} from "../models/reviewModel.js"
import {logError} from "../private methods/privateMethods.js"

// Les mêmes durées que dans la politique de confidentialité : à modifier aux deux endroits
export const RETENTION = {
    contactMessagesMonths: 12,
    inactiveAccountsYears: 3,
    ordersYears: 10,
}

// apply = false : simulation, on compte sans rien effacer (une purge est définitive)
export const purgeExpiredData = async ({apply = false} = {}) => {
    const contactMessages = apply
        ? await deleteOldContactMessages(RETENTION.contactMessagesMonths)
        : await countOldContactMessages(RETENTION.contactMessagesMonths)

    const accounts = await findInactiveAccounts(RETENTION.inactiveAccountsYears)
    if (apply) {
        for (const account of accounts) {
            await deleteReviewsByUserId(account.user_id)
            if (account.customer_id) await anonymizeCustomerAccount(account)
            else await deleteUserById(account.user_id)
        }
    }

    const orders = apply
        ? await deleteOldOrders(RETENTION.ordersYears)
        : await countOldOrders(RETENTION.ordersYears)

    return {contactMessages, inactiveAccounts: accounts.length, orders}
}

const ONE_DAY = 24 * 60 * 60 * 1000

// Purge automatique : au démarrage puis une fois par jour, uniquement si on l'a activée dans le .env
export const schedulePurge = () => {
    if (process.env.PURGE_ENABLED !== 'true') return

    const run = async () => {
        try {
            console.log('Data purge:', await purgeExpiredData({apply: true}))
        } catch (error) {
            logError('Data purge failed', error)
        }
    }
    run()
    setInterval(run, ONE_DAY)
}
