//================IMPORTS===================
import express from "express";

import{
    //GET
    getAllOrders,
    getOrderByCustomer,
    getOrderDetail,
    //POST
    createOrder,
    //PATCH
    patchOrder,
} from "../controllers/orderController.js";
import {authenticate} from "../security/middleware/authMiddleware.js";
import {authorizeRole} from "../security/middleware/roleMiddleware.js";
import {checkCustomerAccess} from "../security/middleware/customerOwnerMiddleware.js";


const router = express.Router();
// on utiliser .Router pour pouvoir passer d'un fichier à l'autre en MVC
// on aurait utilisé juste app = express() si on était en monolitique
export default router

// ==================CRUD OPERATIONS===================

//===================GET========================
//Lister toutes les commandes de tous les clients (admin) - avant '/:customer_id' pour ne pas être confondue avec lui
router.get('/', authenticate, authorizeRole('ADMIN'), getAllOrders)

//Lister toutes les commandes d'un client
router.get('/:customer_id', authenticate, checkCustomerAccess, getOrderByCustomer)

//Lister le détail d'une commande
router.get('/detail/:order_id',authenticate, getOrderDetail)

//===================POST========================
router.post('/:customer_id/', authenticate, checkCustomerAccess, createOrder)

//===================PATCH=======================
router.patch('/:id', authenticate, authorizeRole('ADMIN'), patchOrder)
//order_status : cancelled (pour l'admin)
//Pas de delete car on ne veut pas supprimer une commande, on va plutôt la passer en 'cancelled' dans le patch

