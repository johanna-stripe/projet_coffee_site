import {describe, expect, test} from "@jest/globals";
import {generateCaptcha, verifyCaptcha} from "../../services/captchaService.js";

process.env.JWT_SECRET ??= 'secret-de-test'

const solve = (question) => {
    const [a, b] = question.match(/\d+/g).map(Number)
    return String(a + b)
}

describe('captchaService', () => {
    test('accepte la bonne réponse', () => {
        const {question, token} = generateCaptcha()
        expect(() => verifyCaptcha(token, solve(question))).not.toThrow()
    })

    test('refuse une mauvaise réponse', () => {
        const {token} = generateCaptcha()
        expect(() => verifyCaptcha(token, '999')).toThrow('Captcha is not valid')
    })

    test('refuse un captcha déjà utilisé', () => {
        const {question, token} = generateCaptcha()
        verifyCaptcha(token, solve(question))
        expect(() => verifyCaptcha(token, solve(question))).toThrow('Captcha is not valid')
    })

    test('refuse un captcha absent', () => {
        expect(() => verifyCaptcha(undefined, undefined)).toThrow('Captcha is not valid')
    })
})
