//============IMPORTS==============
import {
    findProfileToExport,
    findAccountToExport,
    findAddressesToExport,
    findOrdersToExport,
    findOrderItemsToExport,
    findCartToExport,
    findReviewsToExport,
} from "../models/exportModel.js"
import {errorBuilder} from "../private methods/privateMethods.js"

export const buildDataExport = async (customerId) => {
    const profile = await findProfileToExport(customerId)
    if (!profile) throw errorBuilder('Not found', 404)

    let account = null
    let reviews = []
    if (profile.user_id) {
        const row = await findAccountToExport(profile.user_id)
        if (row) {
            // le mot de passe, même haché, ne sort jamais du serveur
            const {password, ...safeAccount} = row
            account = safeAccount
        }
        reviews = await findReviewsToExport(profile.user_id)
    }

    const items = await findOrderItemsToExport(customerId)
    const orders = (await findOrdersToExport(customerId)).map(order => ({
        ...order,
        items: items.filter(item => item.order_id === order.order_id)
    }))

    // Les messages de contact sont volontairement absents : ils ne sont reliés que par l'e-mail,
    // et le site ne vérifie pas qu'une adresse appartient bien à la personne inscrite
    return {
        exported_at: new Date().toISOString(),
        account,
        profile,
        addresses: await findAddressesToExport(customerId),
        cart: await findCartToExport(customerId),
        orders,
        reviews,
    }
}
