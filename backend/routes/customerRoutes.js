//==============IMPORTS==================
import express from "express";

import {
    //GET
    getCustomerProfile,
    getCustomerAddresses,
    //POST
    createCustomer,
    createCustomerAddress,
    //PATCH
    patchCustomer,
    patchCustomerAddress,
    //DELETE
    deleteCustomerAccount,
    deleteCustomerAddress, getMyProfile,
    patchDefaultAddress,
} from "../controllers/customerController.js";
import {authenticate} from "../security/middleware/authMiddleware.js";
import {authorizeRole} from "../security/middleware/roleMiddleware.js";
import {exportCustomerData} from "../controllers/exportController.js";
import {checkCustomerAccess} from "../security/middleware/customerOwnerMiddleware.js";

const router = express.Router();
// on utiliser .Router pour pouvoir passer d'un fichier à l'autre en MVC
// on aurait utilisé juste app = express() si on était en monolitique
export default router


// ==================CRUD OPERATIONS===================

//===================GET========================
// '/me' doit être déclarée AVANT '/:id' : sinon Express lit « me » comme un id
router.get('/me', authenticate, getMyProfile)

//Profil d'un client
router.get('/:id', authenticate, checkCustomerAccess, getCustomerProfile)

router.get('/:id/addresses', authenticate, checkCustomerAccess, getCustomerAddresses)

//Export de ses données personnelles (RGPD)
router.get('/:id/export', authenticate, checkCustomerAccess, exportCustomerData)

//===================POST========================
router.post('/', authenticate, authorizeRole('ADMIN'), createCustomer)

router.post('/:id/address', authenticate, checkCustomerAccess, createCustomerAddress)

//===================PATCH=======================
router.patch('/:id', authenticate, checkCustomerAccess, patchCustomer)

router.patch('/:id/address/:address_id', authenticate, checkCustomerAccess, patchCustomerAddress)

router.patch('/:id/address/:address_id/default', authenticate, checkCustomerAccess, patchDefaultAddress)

//===================DELETE======================
router.delete('/:id', authenticate, checkCustomerAccess, deleteCustomerAccount)

//Adresse client
router.delete('/:id/addresses/:address_id', authenticate, checkCustomerAccess, deleteCustomerAddress)