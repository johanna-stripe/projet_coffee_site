import {beforeEach, describe, expect, jest, test} from "@jest/globals"
import jwt from "jsonwebtoken";
import request from "supertest";

const mockGetByIdUser = jest.fn()
const mocks = {
    findProfileToExport: jest.fn(),
    findAccountToExport: jest.fn(),
    findAddressesToExport: jest.fn(),
    findOrdersToExport: jest.fn(),
    findOrderItemsToExport: jest.fn(),
    findCartToExport: jest.fn(),
    findReviewsToExport: jest.fn(),
}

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
jest.unstable_mockModule('../../models/exportModel.js', () => mocks)

const {default: app} = await import("../../app.js")

const CUSTOMER = {user_id: 2, customer_id: 5, role: 'USER', is_active: true}

const exportData = (customerId) => {
    mockGetByIdUser.mockResolvedValue(CUSTOMER)
    const token = jwt.sign({id: CUSTOMER.user_id}, process.env.JWT_SECRET, {expiresIn: '1h'})
    return request(app).get(`/api/v1/customer/${customerId}/export`).set('Cookie', [`token=${token}`])
}

describe('Export des données personnelles', () => {

    beforeEach(() => {
        jest.clearAllMocks()
        mocks.findProfileToExport.mockResolvedValue({customer_id: 5, user_id: 2})
        mocks.findAccountToExport.mockResolvedValue({user_id: 2, email: 'client@email.com', password: 'hash'})
        mocks.findAddressesToExport.mockResolvedValue([])
        mocks.findOrdersToExport.mockResolvedValue([{order_id: 1}, {order_id: 2}])
        mocks.findOrderItemsToExport.mockResolvedValue([{order_id: 2, quantity: 3}])
        mocks.findCartToExport.mockResolvedValue([])
        mocks.findReviewsToExport.mockResolvedValue([])
    })

    test("un client reçoit ses données, sans le mot de passe", async () => {
        const response = await exportData(5)

        expect(response.status).toBe(200)
        expect(response.body.account).toEqual({user_id: 2, email: 'client@email.com'})
        expect(response.body.orders[0].items).toEqual([])
        expect(response.body.orders[1].items).toHaveLength(1)
    })

    test("un client ne peut pas exporter les données d'un autre", async () => {
        const response = await exportData(6)

        expect(response.status).toBe(403)
        expect(mocks.findProfileToExport).not.toHaveBeenCalled()
    })
})
