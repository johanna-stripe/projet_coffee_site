import {beforeEach, describe, expect, jest, test} from "@jest/globals"
import jwt from "jsonwebtoken";
import request from "supertest";

// En modules ES, jest.mock ne fonctionne pas : il faut unstable_mockModule, puis importer l'application ensuite.
// Le modèle est simulé pour que le test ne dépende pas d'un utilisateur présent dans la base.
const mockGetByIdUser = jest.fn()
jest.unstable_mockModule('../../models/userModel.js', () => ({
    getByIdUser: mockGetByIdUser,
    findUserByEmail: jest.fn(),
    saveUserWithCustomer: jest.fn(),
    findAllUsers: jest.fn(),
    updateUserRole: jest.fn(),
    activate: jest.fn(),
    deactivate: jest.fn(),
    updateUserById: jest.fn(),
}))

const {default: app} = await import("../../app.js")

const fakeAdmin = {user_id: 1, email: "admin2@email.com", role: "ADMIN", is_active: true}

// même contenu de jeton que celui lu par authenticate : l'id de l'utilisateur
const tokenFor = (user) => jwt.sign(
    {id: user.user_id},
    process.env.JWT_SECRET,
    {expiresIn: '1h'}
)

describe('API', () => {

    beforeEach(() => {
        mockGetByIdUser.mockReset()
    })

    // route protégée : elle passe par authenticate puis authorizeRole
    test('lets an authenticated admin reach the secured route', async () => {
        //Arrange
        mockGetByIdUser.mockResolvedValue(fakeAdmin)

        //Act
        const response = await request(app)
            .get('/api/v1/auth/secured-endpoint')
            .set('Cookie', [`token=${tokenFor(fakeAdmin)}`])

        //Assert
        expect(response.status).toBe(200)
        expect(mockGetByIdUser).toHaveBeenCalledWith(fakeAdmin.user_id)
    })

    test('refuses a request without token', async () => {
        const response = await request(app).get('/api/v1/auth/secured-endpoint')

        expect(response.status).toBe(401)
        expect(mockGetByIdUser).not.toHaveBeenCalled()
    })
})
