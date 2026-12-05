import express from "express";
import rateLimit from "express-rate-limit";
import {getCaptcha, sendContactMessage} from "../controllers/contactController.js";

const router = express.Router();
export default router

// Limite stricte sur l'envoi uniquement, avec un compteur séparé de la connexion
const contactLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 5,
    message: {message: 'Too many attempts. Retry later'},
})

//===================GET=========================
router.get('/captcha', getCaptcha)

//===================POST========================
router.post('/', contactLimiter, sendContactMessage)
