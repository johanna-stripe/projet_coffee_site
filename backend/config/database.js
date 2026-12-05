//============IMPORTS==============
import mysql from 'mysql2/promise'
//mysql2/promise → pour parler à une base de données MySQL (version "promise", ce qui permet d'utiliser async/await)

//=============DATABASE CONFIGURATION===============
//au début on avait :
const db_config = {
    port: process.env.DB_PORT,
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE
}
//Interêt : les données ne sont plus visibles, elles sont en brut dans .env qui ne sera donc pas dans Docker

// La base en ligne (TiDB) exige une connexion chiffrée (TLS), mon MySQL local n'en a pas besoin.
// Une variable d'environnement est toujours du texte : on compare donc avec 'true'.
if (process.env.DB_SSL === 'true') {
    db_config.ssl = {
        minVersion: 'TLSv1.2', // refuse les anciennes versions de TLS
        rejectUnauthorized: true // vérifie le certificat du serveur
    }
}

//============DATABASE CONNECTION===============
const db = mysql.createPool(db_config);
//createPool : permet de créer plusieurs connexions réutilisables, contrairement à createConnection

export default db;
