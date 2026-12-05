// Lancement manuel de la purge :
//   npm run purge              -> simulation, rien n'est effacé
//   npm run purge -- --apply   -> efface réellement (définitif)
import 'dotenv/config.js' // doit rester en premier
import {connectMongo} from "../config/mongo.js"
import db from "../config/database.js"
import {purgeExpiredData} from "../services/retentionService.js"
import {logError} from "../private methods/privateMethods.js"

const apply = process.argv.includes('--apply')

try {
    await connectMongo()
    const result = await purgeExpiredData({apply})
    console.log(apply ? 'Données effacées :' : "Simulation (rien n'est effacé) :", result)
    await db.end()
    process.exit(0) // la connexion MongoDB resterait sinon ouverte
} catch (error) {
    logError('Data purge failed', error)
    process.exit(1)
}
