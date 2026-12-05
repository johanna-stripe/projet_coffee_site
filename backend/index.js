//================IMPORTS=================
import app from "./app.js"
//app.js doit rester en premier : il charge dotenv, donc process.env est rempli avant l'import de mongo.js
import { connectMongo } from "./config/mongo.js"
import { schedulePurge } from "./services/retentionService.js"

//l'hébergeur peut imposer son port ; 8800 sert en local
const PORT = process.env.PORT || 8800;


//================START=================
async function start() {
    try {
        await connectMongo()
        //on se connecte à MongoDB avant d'accepter des requêtes
    } catch (error) {
        console.error("MongoDB connection failed:", error.message)
        process.exit(1)
        //sans Mongo, les avis ne marcheraient pas : on arrête proprement plutôt que de tourner à moitié
    }

    schedulePurge() // durées de conservation (RGPD)

    app.listen(PORT, () => {
        console.log(`Your server is running on ${PORT}`)
    });
}

start()

