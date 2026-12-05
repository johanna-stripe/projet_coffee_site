import {beforeEach, describe, expect, jest, test} from "@jest/globals"
import jwt from "jsonwebtoken";

// Le modèle est simulé : un test unitaire ne doit pas dépendre de la vraie base
const mockGetByIdUser = jest.fn()
jest.unstable_mockModule('../../models/userModel.js', () => ({
    getByIdUser: mockGetByIdUser,
}))

// import après le mock, sinon le middleware chargerait le vrai modèle
const {authenticate} = await import("../../security/middleware/authMiddleware.js")

// secret réservé au test : il ne dépend pas du fichier .env
process.env.JWT_SECRET = 'secret-de-test'

// fausse réponse Express : status() renvoie res pour permettre res.status(401).json(...)
const fakeResponse = () => {
    const res = {}
    res.status = jest.fn(() => res)
    res.json = jest.fn(() => res)
    return res
}

const requestWithToken = () => ({cookies: {token: jwt.sign({id: 1}, process.env.JWT_SECRET)}})

describe('authenticate', () => {

    beforeEach(() => {
        mockGetByIdUser.mockReset()
        // le middleware écrit dans la console : on la fait taire pour garder une sortie lisible
        jest.spyOn(console, 'log').mockImplementation(() => {})
    })

    test('returns 401 if there is no token', async () => {
        const res = fakeResponse()
        const next = jest.fn()

        await authenticate({cookies: {}}, res, next)

        expect(res.status).toHaveBeenCalledWith(401)
        expect(next).not.toHaveBeenCalled()
    })

    test('returns 401 if the account is deactivated', async () => {
        mockGetByIdUser.mockResolvedValue({user_id: 1, is_active: false})
        const res = fakeResponse()
        const next = jest.fn()

        await authenticate(requestWithToken(), res, next)

        expect(res.status).toHaveBeenCalledWith(401)
        expect(next).not.toHaveBeenCalled()
    })

    test('adds the user to req without the password', async () => {
        mockGetByIdUser.mockResolvedValue({user_id: 1, role: 'USER', is_active: true, password: 'hash'})
        const req = requestWithToken()
        const next = jest.fn()

        await authenticate(req, fakeResponse(), next)

        expect(next).toHaveBeenCalled()
        expect(req.user.role).toBe('USER')
        expect(req.user.password).toBeUndefined()
    })
})
