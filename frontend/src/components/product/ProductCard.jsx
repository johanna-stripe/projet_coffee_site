import React from 'react';
import {Link} from "react-router-dom";
import {productPath} from "../../routes/paths.js";
import {PiBasket} from "react-icons/pi";

// headingLevel : le niveau de titre dépend de la page (h2 sous un h1, h3 sous un h2)
const ProductCard = ({product, headingLevel: Heading = "h2"}) => {
    return (
        <article className="product-card">
            <div className="product-card__media">
                {/* même destination que le nom : on évite d'annoncer deux fois le lien */}
                <Link to={productPath(product.product_id)} className="product-card__link" tabIndex={-1} aria-hidden="true">
                    <img
                        className="product-card__image"
                        src={product.product_image_url}
                        alt=""
                    />
                </Link>
                <span className="product-card__badge flex flex-direction-column">{product.category_name}</span>
                <div className="product-card__actions">
                    {/* la quantité et l'ajout au panier se font sur la fiche produit (ProductDetail) */}
                    <Link to={productPath(product.product_id)} className="product-card__button">
                        <span className="product-card__button-label">Ajouter au panier</span>
                        {/* sur mobile le libellé est masqué : l'icône le remplace, décorative pour les lecteurs d'écran */}
                        <PiBasket className="product-card__button-icon" aria-hidden="true"/>
                        <span className="sr-only"> : {product.product_name}</span>
                    </Link>
                </div>
            </div>

            <div className="product-card__body">
                <div className="flex gap-20px">
                    {product.origin && (
                        <div className="flex flex-direction-column align-items-center">
                            <p className="m-bottom-5px m-0 font-bold">Origine</p>
                            <p className="product-card__origin">{product.origin}</p>
                        </div>
                    )}
                    {product.roast && (
                        <div className="flex flex-direction-column align-items-center">
                            <p className="m-bottom-5px m-0 font-bold">Torréfaction</p>
                            <p className="product-card__roast">{product.roast}</p>
                        </div>
                    )}
                </div>
                <p className="product-card__brand">{product.brand_name}</p>
                <Heading className="product-card__name">
                    <Link to={productPath(product.product_id)} className="product-card__link">
                        {product.product_name}
                    </Link>
                </Heading>
                <p className="product-card__description">{product.product_description}</p>

                <div className="product-card__footer">
                    <p className="product-card__price">{product.price} €</p>
                    {product.weight && (
                        <p className="product-card__weight">{Number(product.weight)} g</p>
                    )}
                </div>
            </div>
        </article>
    );
};

export default ProductCard;
