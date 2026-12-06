import React, {useEffect, useState} from 'react';
import {useParams} from "react-router-dom";
import api from "../axios/axiosConfig.js";
import ProductDetail from "../components/product/ProductDetail.jsx";
import ProductReviews from "../components/product/ProductReviews.jsx";
import {useCart} from "../context/CartContext.jsx";
import Seo from "../components/layout/Seo.jsx";

// Google coupe les descriptions au-delà de ~160 caractères : on raccourcit proprement
const shorten = (text, max = 155) => {
    if (!text || text.length <= max) return text ?? ''
    return `${text.slice(0, max).replace(/\s+\S*$/, '')}…`
}

const ProductDetailPage = () => {
    const {addToCart} = useCart()
    const {id} = useParams() // l'id vient de l'URL : /produit/:id
    const [product, setProduct] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const loadProduct = async () => {
            try {
                setLoading(true)
                setError(null)
                // GET /products renvoie image, catégorie, marque... que GET /products/:id n'a pas
                const response = await api.get('/products')
                const found = response.data.find((p) => String(p.product_id) === id)
                if (!found) setError('Produit introuvable')
                setProduct(found ?? null)
            } catch (err) {
                setError('Impossible de charger le produit')
            } finally {
                setLoading(false)
            }
        }
        loadProduct()
    }, [id]) // se relance à chaque changement d'id : un clic sur un autre produit met la fiche à jour

    if (loading) return <main><p role="status">Chargement...</p></main>
    if (error) return <main><Seo title={error} noindex/><h1>{error}</h1></main>

    // key : quand on change de produit, React recrée le composant (la quantité repart à 1)
    // ProductDetail renvoie (product, quantity) alors que addToCart attend (product_id, quantity)
    return (
        <main>
            {/* titre, description et image propres à ce produit (référencement + aperçu de partage) */}
            <Seo
                title={product.product_name}
                description={shorten(product.product_description)}
                image={product.product_image_url}
            />
            <ProductDetail
                key={product.product_id}
                product={product}
                onAddToCart={(product, quantity) => addToCart(product.product_id, quantity)}
            />
            {/* avis clients, stockés dans MongoDB */}
            <ProductReviews key={`reviews-${product.product_id}`} productId={product.product_id}/>
        </main>
    )
};

export default ProductDetailPage;
