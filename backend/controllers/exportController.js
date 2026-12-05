//============IMPORTS==============
import {buildDataExport} from "../services/exportService.js"
import {logError} from "../private methods/privateMethods.js"

export const exportCustomerData = async (req, res) => {
    try {
        const data = await buildDataExport(req.params.id)
        // données personnelles : ni le navigateur ni un intermédiaire ne doit en garder une copie
        res.set('Cache-Control', 'no-store')
        return res.json(data)
    } catch (error) {
        logError('exportController', error)
        // pas de détail technique vers le client en cas de panne
        return res.status(error.statusCode || 500).json({message: error.statusCode ? error.message : 'Internal Server error'})
    }
}
