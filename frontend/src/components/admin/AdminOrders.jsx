import {useEffect, useRef, useState} from "react";
import {useSearchParams} from "react-router-dom";
import api from "../../axios/axiosConfig.js";
import "../../style/userPurchases.css";   // réutilise les badges de statut (purchase-status-*)
import "../../style/adminOrders.css";
import ConfirmModal from "./ConfirmModal.jsx";

// Libellé + couleur du badge selon order_status (même logique que "Mes achats")
const STATUS = {
    paid: {label: 'Payé', className: 'purchase-status-paid'},
    pending: {label: 'En attente', className: 'purchase-status-pending'},
    shipped: {label: 'Expédié', className: 'purchase-status-shipped'},
    delivered: {label: 'Livré', className: 'purchase-status-delivered'},
    cancelled: {label: 'Annulé', className: 'purchase-status-cancelled'},
};

const STATUS_OPTIONS = Object.keys(STATUS);

// Commandes qui comptent dans le chiffre d'affaires (même règle que le tableau de bord)
const REVENUE_STATUSES = ['paid', 'shipped', 'delivered'];

const PAGE_SIZE = 10;   // commandes affichées par page

const SHIPPING_METHOD_LABELS = {standard: 'Standard', express: 'Express'};

const formatPrice = (value) =>
    value === undefined || value === null ? '-' : `${Number(value).toFixed(2)} €`;


const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [error, setError] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);   // le détail de la commande ouverte
    const [detailError, setDetailError] = useState('');
    const [statusMessage, setStatusMessage] = useState('');       // confirmation d'un changement de statut
    const [confirmCancel, setConfirmCancel] = useState(false);   // fenêtre « annuler la commande ? » ouverte ou non
    const [search, setSearch] = useState('');                    // texte tapé dans la recherche par n° de commande

    // ?commande=<id> (ouvre un détail) et ?statut=<clé de STATUS> (filtre) : liens venant du tableau de bord
    const [searchParams] = useSearchParams();
    const [statusFilter, setStatusFilter] = useState(
        STATUS[searchParams.get('statut')] || searchParams.get('statut') === 'revenue' ? searchParams.get('statut') : 'all'
    );     // 'all', une clé de STATUS ou 'revenue' (payé + expédié + livré)
    const [periodFilter, setPeriodFilter] = useState(searchParams.get('periode') === 'mois' ? 'month' : 'all');   // 'all' ou 'month'
    const [sortBy, setSortBy] = useState('date-desc');           // critère de tri choisi
    const [page, setPage] = useState(1);                         // page affichée (1 = la première)
    const detailRef = useRef(null);                              // panneau de détail, pour y descendre au clic

    // Minuscules + sans accents : "Éloïse" et "eloise" se trouvent mutuellement
    const normalize = (text) => (text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

    // Filtre sur le numéro, le nom du client (prénom + nom, dans les deux sens) ou son email :
    // "0012", "cmd-2026", "dupont", "marie dup", "dupont marie" ...
    // puis sur le statut, puis tri. filter() renvoie un nouveau tableau : sort() ne modifie donc pas l'état `orders`.
    const visibleOrders = orders
        .filter(order => {
            const words = normalize(search).split(/\s+/).filter(Boolean);   // chaque mot tapé doit se retrouver quelque part
            const haystack = normalize(
                `${order.order_number} ${order.first_name} ${order.last_name} ${order.last_name} ${order.first_name} ${order.customer_email}`
            );
            return words.every(word => haystack.includes(word));
        })
        .filter(order => statusFilter === 'all'
            || (statusFilter === 'revenue' ? REVENUE_STATUSES.includes(order.order_status) : order.order_status === statusFilter))
        .filter(order => {
            if (periodFilter === 'all') return true;
            const date = new Date(order.order_date), now = new Date();
            return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
        })
        .sort((a, b) => {
            switch (sortBy) {
                case 'date-asc':
                    return new Date(a.order_date) - new Date(b.order_date);
                case 'total-desc':
                    return Number(b.order_total_price) - Number(a.order_total_price);
                case 'total-asc':
                    return Number(a.order_total_price) - Number(b.order_total_price);
                default:   // 'date-desc'
                    return new Date(b.order_date) - new Date(a.order_date);
            }
        });

    // Pagination : on découpe la liste déjà filtrée et triée.
    // Math.min : si un filtre réduit la liste, on ne reste pas sur une page qui n'existe plus.
    const totalPages = Math.max(1, Math.ceil(visibleOrders.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const pageOrders = visibleOrders.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await api.get('/order')
                setOrders(response.data.results || [])
                setError('')
            } catch (err) {
                if (err.response?.status === 404) {
                    setOrders([]);
                } else {
                    setError(err.response?.data?.error || err.response?.data?.message || 'Impossible de charger vos commandes');
                }
            }
        }
        fetchOrders()
    }, []);

    // Dès qu'une commande est ouverte (ou qu'on en ouvre une autre), on descend sur son détail
    useEffect(() => {
        if (selectedOrder) {
            detailRef.current?.scrollIntoView({behavior: 'smooth', block: 'center'});
            detailRef.current?.focus({preventScroll: true});
        }
    }, [selectedOrder?.order_id]);

    const openOrder = async (orderId) => {
        try {
            const response = await api.get(`/order/detail/${orderId}`)
            setSelectedOrder(response.data.results)
            setDetailError('')
        } catch (err) {
            setDetailError(err.response?.data?.message || 'Impossible de charger la commande');
        }
    };

    // Arrivée depuis le tableau de bord : on ouvre directement le détail de la commande demandée
    useEffect(() => {
        const orderId = searchParams.get('commande');
        if (orderId) openOrder(orderId);
    }, [searchParams]);

    // Change le statut de la commande ouverte puis met à jour le panneau ET le tableau
    // Choix dans le select : l'annulation passe d'abord par la fenêtre de confirmation
    const handleStatusSelect = (newStatus) => {
        if (newStatus === 'cancelled') {
            setConfirmCancel(true)   // le select est contrôlé : il reste sur l'ancien statut tant qu'on n'a pas confirmé
        } else {
            changeStatus(newStatus)
        }
    };

    const changeStatus = async (newStatus) => {
        try {
            await api.patch(`/order/${selectedOrder.order_id}`, {order_status: newStatus})
            setSelectedOrder({...selectedOrder, order_status: newStatus})
            setStatusMessage(`Statut de la commande ${selectedOrder.order_number} : ${STATUS[newStatus].label}`)
            setOrders(orders.map(order =>
                order.order_id === selectedOrder.order_id ? {...order, order_status: newStatus} : order
            ))
            setDetailError('')
        } catch (err) {
            setDetailError(err.response?.data?.error || err.response?.data?.message || 'Impossible de modifier le statut');
        }
    };

    return (
        <div className="admin-orders">
            <div className="admin-orders-header">
                <h1 className="font-size-2em c-secondary m-bottom-5px">Commandes récentes</h1>
                <p className="font-size-125em subtitle c-secondary m-0">Les dernières ventes de la boutique</p>
            </div>
            {error && <p role="alert" className="purchase-error">{error}</p>}

            {!error && orders.length === 0 && (
                <p className="font-size-125em c-secondary">Aucun client n'a encore passé de commande.</p>
            )}

            {orders.length > 0 && (
                <div className="admin-toolbar">
                    <input type="search" className="admin-search" placeholder="Rechercher un n° de commande ou un client"
                           aria-label="Rechercher une commande par numéro ou par client"
                           value={search} onChange={(e) => {setSearch(e.target.value); setPage(1)}}/>

                    <select className="admin-status-select" aria-label="Filtrer par statut"
                            value={statusFilter} onChange={(e) => {setStatusFilter(e.target.value); setPage(1)}}>
                        <option value="all">Tous les statuts</option>
                        {STATUS_OPTIONS.map(key => (
                            <option key={key} value={key}>{STATUS[key].label}</option>
                        ))}
                        <option value="revenue">Payé, expédié ou livré</option>
                    </select>

                    <select className="admin-status-select" aria-label="Filtrer par période"
                            value={periodFilter} onChange={(e) => {setPeriodFilter(e.target.value); setPage(1)}}>
                        <option value="all">Toutes les dates</option>
                        <option value="month">Ce mois-ci</option>
                    </select>

                    <select className="admin-status-select" aria-label="Trier les commandes"
                            value={sortBy} onChange={(e) => {setSortBy(e.target.value); setPage(1)}}>
                        <option value="date-desc">Plus récentes d'abord</option>
                        <option value="date-asc">Plus anciennes d'abord</option>
                        <option value="total-desc">Total décroissant</option>
                        <option value="total-asc">Total croissant</option>
                    </select>
                </div>
            )}

            {orders.length > 0 && visibleOrders.length === 0 && (
                <p className="font-size-125em c-secondary">Aucune commande ne correspond à votre recherche.</p>
            )}

            {visibleOrders.length > 0 && (
                <div className="admin-table-wrapper">
                <table className="admin-table" aria-label="Liste (commandes)">
                    <thead>
                    <tr>
                        <th scope="col">N° commande</th>
                        <th scope="col">Date</th>
                        <th scope="col">Client</th>
                        <th scope="col">Email</th>
                        <th scope="col">Téléphone</th>
                        <th scope="col">Statut</th>
                        <th scope="col">Total</th>
                    </tr>
                    </thead>
                    <tbody>
                    {pageOrders.map(order => {
                        const status = STATUS[order.order_status] || {label: order.order_status, className: ''};
                        return (
                        <tr key={order.order_id}
                        onClick={()=>{openOrder(order.order_id)}}
                            className="admin-row-clickable">
                            <td className="admin-order-number"><button type="button" className="btn-reset">{order.order_number}</button></td>
                            <td>{new Date(order.order_date).toLocaleDateString('fr-FR')}</td>
                            <td>{order.first_name} {order.last_name}</td>
                            <td>{order.customer_email}</td>
                            <td>{order.phone}</td>
                            <td><span className={`purchase-status ${status.className}`}>{status.label}</span></td>
                            <td className="admin-order-total">{formatPrice(order.order_total_price)}</td>
                        </tr>
                        )
                    })}
                    </tbody>
                </table>
                </div>
            )}

            {totalPages > 1 && (
                <nav className="admin-pagination" aria-label="Pagination des commandes">
                    <button type="button" className="admin-pagination-btn"
                            disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
                        ← Précédent
                    </button>
                    <span className="admin-pagination-info">
                        Page {currentPage} / {totalPages} · {visibleOrders.length} commandes
                    </span>
                    <button type="button" className="admin-pagination-btn"
                            disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}>
                        Suivant →
                    </button>
                </nav>
            )}
            {detailError && <p role="alert" className="purchase-error">{detailError}</p>}
            <p role="status">{statusMessage}</p>

            {selectedOrder && (() => {
                const detailStatus = STATUS[selectedOrder.order_status] || {label: selectedOrder.order_status, className: ''};
                const itemsTotal = selectedOrder.items.reduce((sum, item) => sum + item.quantity * Number(item.unit_price), 0);
                return (
                <div className="admin-order-detail" ref={detailRef} tabIndex={-1}>
                    <div className="admin-order-detail-head">
                        <div>
                            <h2 className="admin-order-detail-title">Commande {selectedOrder.order_number}</h2>
                            <span className={`purchase-status ${detailStatus.className}`}>{detailStatus.label}</span>
                        </div>
                        <button type="button" className="admin-order-detail-close" aria-label="Fermer"
                                onClick={() => setSelectedOrder(null)}><span aria-hidden="true">✕</span></button>
                    </div>

                    <dl className="admin-order-detail-info">
                        <div>
                            <dt>Statut</dt>
                            <dd>
                                <select className="admin-status-select" aria-label="Statut de la commande" value={selectedOrder.order_status}
                                        onChange={(e) => handleStatusSelect(e.target.value)}>
                                    {STATUS_OPTIONS.map(key => (
                                        <option key={key} value={key}
                                                disabled={selectedOrder.order_status === 'cancelled' && key !== 'cancelled'}>
                                            {STATUS[key].label}
                                        </option>
                                    ))}
                                </select>
                            </dd>
                        </div>
                        <div>
                            <dt>Date</dt>
                            <dd>{new Date(selectedOrder.order_date).toLocaleDateString('fr-FR')}</dd>
                        </div>
                        <div>
                            <dt>Paiement</dt>
                            <dd>{selectedOrder.payment_method || '-'}</dd>
                        </div>
                        <div>
                            <dt>Livraison</dt>
                            <dd>{SHIPPING_METHOD_LABELS[selectedOrder.shipping_method] || '-'}</dd>
                        </div>
                        <div>
                            <dt>Frais de port</dt>
                            <dd>{formatPrice(selectedOrder.shipping_cost)}</dd>
                        </div>
                    </dl>

                    <h3 className="admin-order-detail-subtitle">Articles</h3>
                    {selectedOrder.items.length === 0 ? (
                        <p className="purchase-empty">Aucun article enregistré pour cette commande.</p>
                    ) : (
                        <ul className="admin-order-items">
                            {selectedOrder.items.map(item => (
                                <li key={item.product_id} className="admin-order-item">
                                    <span className="purchase-item-qty">{item.quantity}</span>
                                    <span className="purchase-item-name">{item.product_name}</span>
                                    <span>{formatPrice(item.unit_price)}</span>
                                </li>
                            ))}
                        </ul>
                    )}

                    {selectedOrder.items.length > 0 && (
                        <p className="admin-order-detail-total">Articles : {formatPrice(itemsTotal)}</p>
                    )}
                </div>
                )
            })()}

            <ConfirmModal
                isOpen={confirmCancel && !!selectedOrder}
                title="Annuler la commande"
                message={<>
                    Êtes-vous sûr de vouloir annuler <strong>la commande {selectedOrder?.order_number}</strong> ?
                    Cette action est <strong>irréversible</strong> : le stock des articles sera remis en vente et la commande ne pourra plus être modifiée.
                </>}
                confirmLabel="Annuler la commande"
                cancelLabel="Retour"
                onCancel={() => setConfirmCancel(false)}
                onConfirm={() => {
                    setConfirmCancel(false)
                    changeStatus('cancelled')
                }}
            />
        </div>
    )

}

export default AdminOrders;


