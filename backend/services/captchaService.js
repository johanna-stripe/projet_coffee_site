import crypto from "node:crypto"
import {errorBuilder} from "../private methods/privateMethods.js";

//Captcha maison : une addition à résoudre. Rien n'est envoyé à un service externe.
const CAPTCHA_DURATION = 10 * 60 * 1000 // 10 minutes

//Captchas déjà utilisés (signature -> date d'expiration), pour qu'une réponse ne serve qu'une fois
//Gardés en mémoire : la liste est vidée si le serveur redémarre
const usedCaptchas = new Map()

//La signature contient la réponse sans la révéler : seul le serveur, qui connaît le secret, peut la recalculer
const sign = (expires, nonce, answer) =>
    crypto.createHmac('sha256', process.env.JWT_SECRET)
        .update(`captcha.${expires}.${nonce}.${answer}`)
        .digest('hex')

export const generateCaptcha = () => {
    const a = crypto.randomInt(1, 10)
    const b = crypto.randomInt(1, 10)
    const expires = Date.now() + CAPTCHA_DURATION
    const nonce = crypto.randomBytes(8).toString('hex') //rend chaque captcha unique

    return {
        question: `Combien font ${a} + ${b} ?`,
        token: `${expires}.${nonce}.${sign(expires, nonce, a + b)}`,
    }
}

export const verifyCaptcha = (token, answer) => {
    const invalid = errorBuilder('Captcha is not valid', 400)
    if (typeof token !== 'string' || typeof answer !== 'string' || !answer.trim()) throw invalid

    const [expires, nonce, signature] = token.split('.')
    if (!signature || !(Number(expires) > Date.now())) throw invalid

    //On oublie les captchas expirés
    for (const [key, date] of usedCaptchas) {
        if (date <= Date.now()) usedCaptchas.delete(key)
    }
    if (usedCaptchas.has(signature)) throw invalid
    usedCaptchas.set(signature, Number(expires)) //un seul essai par captcha, bon ou mauvais

    const expected = Buffer.from(sign(expires, nonce, Number(answer)))
    const received = Buffer.from(signature)
    if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) throw invalid
}
