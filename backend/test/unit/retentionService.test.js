import {beforeEach, describe, expect, jest, test} from "@jest/globals"

// Les modèles sont simulés : aucune donnée réelle n'est effacée par ces tests
const mocks = {
    countOldContactMessages: jest.fn(),
    deleteOldContactMessages: jest.fn(),
    findInactiveAccounts: jest.fn(),
    deleteUserById: jest.fn(),
    countOldOrders: jest.fn(),
    deleteOldOrders: jest.fn(),
    updateLastLogin: jest.fn(),
}
const mockAnonymize = jest.fn()
const mockDeleteReviews = jest.fn()

jest.unstable_mockModule('../../models/retentionModel.js', () => mocks)
jest.unstable_mockModule('../../models/customerModel.js', () => ({anonymizeCustomerAccount: mockAnonymize}))
jest.unstable_mockModule('../../models/reviewModel.js', () => ({deleteReviewsByUserId: mockDeleteReviews}))

const {purgeExpiredData} = await import("../../services/retentionService.js")

const WITH_PROFILE = {user_id: 2, customer_id: 5}
const WITHOUT_PROFILE = {user_id: 3, customer_id: null}

describe('Durées de conservation (RGPD)', () => {

    beforeEach(() => {
        jest.clearAllMocks()
        mocks.findInactiveAccounts.mockResolvedValue([WITH_PROFILE, WITHOUT_PROFILE])
    })

    test("la simulation n'efface rien", async () => {
        await purgeExpiredData()

        expect(mocks.deleteOldContactMessages).not.toHaveBeenCalled()
        expect(mocks.deleteOldOrders).not.toHaveBeenCalled()
        expect(mocks.deleteUserById).not.toHaveBeenCalled()
        expect(mockAnonymize).not.toHaveBeenCalled()
        expect(mockDeleteReviews).not.toHaveBeenCalled()
    })

    test("la purge applique les durées annoncées", async () => {
        await purgeExpiredData({apply: true})

        expect(mocks.deleteOldContactMessages).toHaveBeenCalledWith(12)
        expect(mocks.findInactiveAccounts).toHaveBeenCalledWith(3)
        expect(mocks.deleteOldOrders).toHaveBeenCalledWith(10)
        expect(mockAnonymize).toHaveBeenCalledWith(WITH_PROFILE)
        expect(mocks.deleteUserById).toHaveBeenCalledWith(3)
    })
})
