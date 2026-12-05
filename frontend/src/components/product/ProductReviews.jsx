import React, {useEffect, useState} from "react";
import api from "../../axios/axiosConfig.js";
import {useAuth} from "../../context/AuthContext.jsx";
import '../../style/productReviews.css'

const formatDate = (date) =>
    new Date(date).toLocaleDateString('fr-FR', {day: 'numeric', month: 'long', year: 'numeric'})

// les étoiles sont dessinées pour les yeux ; le texte caché donne la même information au lecteur d'écran
const Stars = ({value}) => (
    <>
        <span className="product-reviews__stars" aria-hidden="true">
            {'★'.repeat(value)}{'☆'.repeat(5 - value)}
        </span>
        <span className="sr-only">Note : {value} sur 5.</span>
    </>
)

/*
Avis clients d'un produit. Les avis sont stockés dans MongoDB (GET/POST /products/:id/reviews).
Lecture : ouverte à tous. Écriture : réservée aux utilisateurs connectés (sinon on ouvre la modale de connexion).
*/
const ProductReviews = ({productId}) => {
    const {isAuthenticated, openAuthModal} = useAuth()

    const [reviews, setReviews] = useState([])
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState(null)

    const [rating, setRating] = useState(0)
    const [comment, setComment] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [formError, setFormError] = useState(null)
    const [errorField, setErrorField] = useState(null) // champ concerné par l'erreur

    useEffect(() => {
        const loadReviews = async () => {
            try {
                setLoading(true)
                setLoadError(null)
                const response = await api.get(`/products/${productId}/reviews`)
                setReviews(response.data)
            } catch (err) {
                setLoadError('Impossible de charger les avis')
            } finally {
                setLoading(false)
            }
        }
        loadReviews()
    }, [productId])

    const average = reviews.length > 0
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
        : 0

    const handleSubmit = async (event) => {
        event.preventDefault()
        setFormError(null)

        setErrorField(null)

        const fail = (field, message) => {
            setErrorField(field)
            setFormError(message)
            event.target.querySelector(field === 'rating' ? '.product-reviews__rating button' : '#review-comment').focus()
        }
        if (rating === 0) return fail('rating', 'Choisissez une note de 1 à 5 étoiles.')
        if (comment.trim().length < 3) return fail('comment', 'Votre commentaire est trop court (3 caractères minimum). Exemple : « Très bon café. »')

        try {
            setSubmitting(true)
            const response = await api.post(`/products/${productId}/reviews`, {rating, comment})
            setReviews((previous) => [response.data, ...previous]) // le nouvel avis s'affiche en premier
            setRating(0)
            setComment('')
        } catch (err) {
            // 409 = l'utilisateur a déjà donné son avis sur ce produit
            setFormError(err.response?.status === 409
                ? 'Vous avez déjà donné votre avis sur ce produit'
                : err.response?.data?.message || "Impossible d'envoyer votre avis")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <section className="product-reviews" aria-labelledby="product-reviews-title">
            <div className="product-reviews__layout">
                <div className="product-reviews__list">
                    <h2 id="product-reviews-title" className="product-reviews__title">Avis clients</h2>

                    {reviews.length > 0 && (
                        <p className="product-reviews__summary">
                            <span className="sr-only">Moyenne.</span>
                            <Stars value={Math.round(average)}/>
                            <span>{average.toFixed(1).replace('.', ',')} / 5 · {reviews.length} avis</span>
                        </p>
                    )}

                    {loading && <p role="status">Chargement des avis...</p>}
                    {loadError && <p role="alert">{loadError}</p>}
                    {!loading && !loadError && reviews.length === 0 && (
                        <p className="product-reviews__empty">Aucun avis pour le moment. Soyez le premier à donner le vôtre.</p>
                    )}

                    <ul>
                        {reviews.map((review) => (
                            <li key={review._id} className="product-reviews__item">
                                <div className="product-reviews__item-head">
                                    <Stars value={review.rating}/>
                                    <span className="product-reviews__author">{review.username}</span>
                                    <time dateTime={review.createdAt}>{formatDate(review.createdAt)}</time>
                                </div>
                                <p>{review.comment}</p>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="product-reviews__form-wrapper">
                    {isAuthenticated ? (
                        <form className="product-reviews__form" onSubmit={handleSubmit} noValidate>
                            <p className="product-reviews__label">Donner mon avis</p>

                            <div className="product-reviews__rating" role="group" aria-label="Votre note (obligatoire)"
                                 aria-describedby={errorField === 'rating' ? 'review-error' : undefined}>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        className={star <= rating ? 'is-active' : ''}
                                        aria-label={`${star} étoile${star > 1 ? 's' : ''}`}
                                        aria-pressed={star === rating}
                                        onClick={() => setRating(star)}>
                                        {/* étoile pleine ou vide : la différence ne repose pas que sur la couleur */}
                                        <span aria-hidden="true">{star <= rating ? '★' : '☆'}</span>
                                    </button>
                                ))}
                            </div>

                            <label htmlFor="review-comment" className="product-reviews__label">Votre commentaire</label>
                            <textarea
                                id="review-comment"
                                aria-invalid={errorField === 'comment'}
                                aria-describedby={errorField === 'comment' ? 'review-error' : undefined}
                                required
                                rows="5"
                                maxLength="1000"
                                value={comment}
                                onChange={(event) => setComment(event.target.value)}
                            />

                            {formError && <p id="review-error" className="product-reviews__error" role="alert">{formError}</p>}

                            <button type="submit" className="product-reviews__submit" disabled={submitting}>
                                {submitting ? 'Envoi...' : 'Publier mon avis'}
                            </button>
                        </form>
                    ) : (
                        <div className="product-reviews__login">
                            <p>Connectez-vous pour partager votre expérience avec ce produit.</p>
                            <button type="button" className="product-reviews__submit" onClick={openAuthModal}>
                                Me connecter
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </section>
    )
}

export default ProductReviews
