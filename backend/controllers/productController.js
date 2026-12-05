import {logError} from "../private methods/privateMethods.js";
//=============================IMPORTS=============================
import {
    //GET
    getProducts,
    getProductInfoById,
    //POST
    createNewProduct,
    //PUT
    modifyProductByPut,
    //PATCH
    modifyProductByPatch,
    //DELETE
    deleteProductById
} from "../services/productService.js";


//========================GET ALL PRODUCTS========================
export const getAllProducts = async (req, res) => {
    try {
        const products = await getProducts() // pas de paramètres vu qu'on veut tous les produits
        return res.json(products)

    } catch (error) {
        logError('productController', error)
        return res.status(error.statusCode || 500).json({message: error.message || 'Internal Server error'})
    }
}


//======================GET PRODUCT INFO BY ID======================
export const getFullInfoFromProducts = async (req, res) => {
    try {
        const productId = req.params.id //on stock l'id que l'user a entré dans une const (depuis le params, pas le body)

        if (!productId) {
            return res.status(400).json({error: 'Product Id is required'})
        }
        const results = await getProductInfoById(productId) // on passe le productId en paramètre
        if (!results) {
            return res.status(404).json({error: 'Product could not be found'})
        }
        return res.json({
            productId,
            message: 'Product found successfully',
            results
        })

    } catch (error) {
        logError('productController', error)
        return res.status(error.statusCode || 500).json({message: error.message || 'Internal Server error'})
    }
}

//=========================POST NEW PRODUCT==============================
export const createProduct = async (req, res) => {
    try {
        if (!req.body) {
            return res.status(400).json({error: 'Product data is required'})
        }

        const allowedTypes = ['coffee/tea/infusion', 'machine', 'accessory']
        if (!allowedTypes.includes(req.body.product_type)) {
            return res.status(400).json({error: 'Invalid or missing product_type'})
        }

        const results = await createNewProduct(req.body)
        if (!results || results.affectedRows === 0) {
            return res.status(404).json({error: 'Product could not be created'})
        }

        return res.status(201).json({
            message: 'Product created successfully',
            data: {
                id: results.insertId,
                ...req.body
            }
        })

    } catch (error) {
        logError('productController', error)
        return res.status(error.statusCode || 500).json({message: error.message || 'Internal Server error'})
    }
}


//=========================PUT PRODUCT==============================
export const putProduct = async (req, res) => {
    try {
        const productId = req.params.id
        if (!productId) return res.status(400).json({error: 'Product Id is required'})

        const results = await modifyProductByPut(productId, req.body)
        if (!results || results.affectedRows === 0) return res.status(404).json({error: 'Product could not been modified'})

        return res.json({
            productId,
            message: 'Product has been modified successfully',
            results
        })

    } catch (error) {
        logError('productController', error)
        return res.status(error.statusCode || 500).json({message: error.message || 'Internal Server error'})
    }
}


//==========================PATCH PRODUCT============================
export const patchProduct = async (req,res)=>{
    try{
        const productId= req.params.id
        if (!productId) return res.status(400).json({error: 'Product Id is required'})

        if (!req.body) {
            return res.status(400).json({error: 'Product modification is required'})
        }

        const results = await modifyProductByPatch(productId,req.body)
        if (!results || results.affectedRows === 0) return res.status(404).json({error: 'Product could not be modified'})

        return res.json({
            productId,
            message: 'Product has been modified successfully',
            results
        })

    } catch(error){
        logError('productController', error)
        return res.status(error.statusCode || 500).json({message: error.message || 'Internal Server error'})
    }
}



//=========================DELETE PRODUCT==============================
export const deleteProduct = async (req, res) => {
    try {
        const productId = req.params.id
        if (!productId) {
            return res.status(400).json({error: 'Product Id is required'})
        }
        const results = await deleteProductById(productId)
        if (!results || results.affectedRows === 0) {
            return res.status(404).json({error: 'Product does not exist'})
        }
        return res.json({
            productId,
            message: 'Product deleted successfully',
            results
        })

    } catch (error) {
        logError('productController', error)
        return res.status(error.statusCode || 500).json({message: error.message || 'Internal Server error'})
    }
}




