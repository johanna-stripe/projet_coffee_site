import {logError} from "../private methods/privateMethods.js";
import {createContactMessage} from "../services/contactService.js";
import {generateCaptcha, verifyCaptcha} from "../services/captchaService.js";

export const getCaptcha = (req, res) => {
    return res.status(200).json(generateCaptcha())
}

export const sendContactMessage = async (req, res) => {
    try {
        const body = req.body ?? {}
        //Honeypot : ce champ est caché, un humain le laisse vide. S'il est rempli, c'est un robot :
        //on répond comme si tout allait bien (pour ne pas l'alerter), mais rien n'est enregistré
        if (body.site_web) return res.status(201).json({message: 'Message sent'})
        verifyCaptcha(body.captchaToken, body.captchaAnswer) //avant tout enregistrement
        await createContactMessage(body)
        return res.status(201).json({message: 'Message sent'})
    } catch (error) {
        logError('contactController', error)
        return res.status(error.statusCode || 500).json({message: error.message || 'Internal Server error'})
    }
}
