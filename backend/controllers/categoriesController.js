import {logError} from "../private methods/privateMethods.js";
//==================IMPORTS=====================
import {
    //GET
    getCategories,
    getCategoryInfoById,
    getProductsByCategoryId,
    //POST
    createNewCategory,
    //PUT
    modifyCategory,
    //DELETE
    deleteByIdCategory
} from '../services/categoriesService.js'

//==================GET ALL CATEGORIES=====================
export const getAllCategories = async (req, res) => {
    try {
        const categories = await getCategories()
        return res.json(categories)

    } catch (error) {
        console.log('You have a Server error')
        return res.status(error.statusCode || 500).json({message: error.message || 'Internal Server error'})
    }
}


//==================GET CATEGORY BY ID=====================
export const getCategoryById = async (req, res) => {
    try {
        const categoryId = req.params.id
        if (!categoryId) {
            res.status(400).json({error: 'Category Id is required'})
        }
        const results = await getCategoryInfoById(categoryId)
        if (!results) {
            return res.status(404).json({error: 'Category could not be found'})
        }

        return res.json({
            categoryId,
            message: 'Category found successfully',
            results
        })

    } catch (error) {
        console.log('You have a Server error')
        return res.status(error.statusCode || 500).json({message: error.message || 'Internal Server error'})
    }
}


//==================GET PRODUCTS BY CATEGORY ID=====================
export const getProductsByCategory = async (req, res) => {
    try {
        const categoryId = req.params.id
        if (!categoryId) {
            res.status(400).json({error: 'Category Id is required'})
        }
        const results = await getProductsByCategoryId(categoryId)
        if (!results) {
            return res.status(404).json({error: 'Category could not be found'})
        }

        return res.json({
            categoryId,
            message: 'Products found successfully',
            results
        })

    } catch (error) {
        console.log('You have a Server error')
        return res.status(error.statusCode || 500).json({message: error.message || 'Internal Server error'})
    }
}


//==================POST CATEGORY=====================
export const createACategory = async (req, res) => {
    try {
        if (!req.body) {
            return res.status(400).json({error: 'Category details are required'})
        }

        const results = await createNewCategory(req.body)
        if (!results || results.affectedRows === 0) {
            return res.status(404).json({error: 'Category could not be created'})
        }
        return res.status(201).json({
            message: 'Category created successfully',
            data: {
                id: results.insertId,
                ...req.body
            }
        })

    } catch (error) {
        logError('categoriesController', error)
        res.status(error.statusCode || 500).json({message: error.message || 'Internal Server error'})
    }
}

//==================PUT CATEGORY=====================
export const putCategory = async (req, res) => {
    try {
        const categoryId = req.params.id
        if (!categoryId) {
            return res.status(400).json({error: 'Category id is required'})
        }

        const results = await modifyCategory(categoryId, req.body)
        if (!results || results.affectedRows === 0) {
            return res.status(404).json({error: 'Category could not be modified'})
        }
        return res.status(201).json({
            categoryId,
            message: 'Category has been modified successfully',
            results
        })

    } catch (error) {
        logError('categoriesController', error)
        return res.status(error.statusCode || 500).json({message: error.message || 'Internal Server error'})
    }
}


//==================DELETE CATEGORY=====================
export const deleteCategory = async (req, res) => {
    try {
        const categoryId = req.params.id
        if (!categoryId) {
            return res.status(400).json({error: 'Product Id is required'})
        }

        const results = await deleteByIdCategory(categoryId)
        if (!results || results.affectedRows === 0) {
            return res.status(404).json({error: 'Category does not exist'})
        }
        return res.status(201).json({
            categoryId,
            message: 'Category deleted successfully',
            results
        })
    } catch (error) {
        logError('categoriesController', error)
        return res.status(error.statusCode || 500).json({message: error.message || 'Internal Server error'})
    }
}

