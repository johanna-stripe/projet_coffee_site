import {beforeEach, describe, expect, jest, test} from "@jest/globals"
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import request from "supertest";

// Les modèles sont simulés : aucune donnée réelle n'est effacée par ces tests
const mockGetByIdUser = jest.fn()
const mockFindAccount = jest.fn()
const mockAnonymize = jest.fn()
const mockDeleteReviews = jest.fn()

jest.unstable_mockModule('../../models/userModel.js', () => ({
    getByIdUser: mockGetByIdUser,
    updateUserRole: jest.fn(),
    activate: jest.fn(),
    deactivate: jest.fn(),
    findUserByEmail: jest.fn(),
    saveUserWithCustomer: jest.fn(),
    findAllUsers: jest.fn(),
    updateUserById: jest.fn(),
}))

jest.unstable_mockModule('../../models/customerModel.js', () => ({
    findAccountByCustomerId: mockFindAccount,
    anonymizeCustomerAccount: mockAnonymize,
    findCustomerById: jest.fn(),
    findCustomerByUserId: jest.fn(),
    findCustomerByEmail: jest.fn(),
    findCustomerAddressesById: jest.fn(),
    createANewCustomer: jest.fn(),
    createANewCustomerAddress: jest.fn(),
    modifyByPatchCustomer: jest.fn(),
    modifyCustomerByUserId: jest.fn(),
    modifyByPatchCustomerAddress: jest.fn(),
    deleteCustomerAddressById: jest.fn(),
    setDefaultCustomerAddress: jest.fn(),
}))

jest.unstable_mockModule('../../models/reviewModel.js', () => ({
    deleteReviewsByUserId: mockDeleteReviews,
    findReviewsByProductId: jest.fn(),
    findReviewByProductAndUser: jest.fn(),
    insertReview: jest.fn(),
}))

const {default: app} = await import("../../app.js")

const CUSTOMER = {user_id: 2, customer_id: 5, role: 'USER', is_active: true}
const ACCOUNT = {customer_id: 5, user_id: 2, role: 'USER', password: await bcrypt.hash('bon-mot-de-passe', 4)}

const deleteAccount = (customerId, body) => {
    mockGetByIdUser.mockResolvedValue(CUSTOMER)
    const token = jwt.sign({id: CUSTOMER.user_id}, process.env.JWT_SECRET, {expiresIn: '1h'})
    return request(app).delete(`/api/v1/customer/${customerId}`).set('Cookie', [`token=${token}`]).send(body)
}

describe("Droit à l'effacement", () => {

    beforeEach(() => {
        jest.clearAllMocks()
        mockFindAccount.mockResolvedValue(ACCOUNT)
    })

    test("avec le bon mot de passe, les avis et le compte sont effacés", async () => {
        const response = await deleteAccount(5, {password: 'bon-mot-de-passe'})

        expect(response.status).toBe(200)
        expect(mockDeleteReviews).toHaveBeenCalledWith(2)
        expect(mockAnonymize).toHaveBeenCalledWith(ACCOUNT)
    })

    test.each([
        ['sans mot de passe', {}, 400],
        ['avec un mauvais mot de passe', {password: 'faux'}, 403],
    ])("%s, rien n'est effacé", async (_label, body, status) => {
        const response = await deleteAccount(5, body)

        expect(response.status).toBe(status)
        expect(mockDeleteReviews).not.toHaveBeenCalled()
        expect(mockAnonymize).not.toHaveBeenCalled()
    })

    test("un client ne peut pas supprimer le compte d'un autre", async () => {
        const response = await deleteAccount(6, {password: 'bon-mot-de-passe'})

        expect(response.status).toBe(403)
        expect(mockAnonymize).not.toHaveBeenCalled()
    })
})
