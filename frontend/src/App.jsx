import {BrowserRouter, Route, Routes} from "react-router-dom";
import Accueil from "./pages/Accueil.jsx";
import NavBar from "./components/layout/NavBar.jsx";
import Footer from "./components/layout/Footer.jsx";
import {AuthProvider} from "./context/AuthContext.jsx";
import {CartProvider} from "./context/CartContext.jsx";
import CartDrawer from "./components/cart/CartDrawer.jsx";
import {CATEGORIES, CLIENT_PATHS} from "./routes/paths.js";
import ProductPage from "./pages/ProductPage.jsx";
import ProductDetailPage from "./pages/ProductDetailPage.jsx";
import TrustBadges from "./components/layout/TrustBadges.jsx";
import TopBanner from "./components/layout/TopBanner.jsx";
import ScrollToTop from "./components/layout/ScrollToTop.jsx";
import AdminRoute from "./components/auth/AdminRoute.jsx";
import React from "react";
import AdminLayout from "./components/admin/AdminLayout.jsx";
import MentionsLegales from "./pages/MentionsLegales.jsx";
import Cgv from "./pages/Cgv.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx";
import CookieBanner from "./components/layout/CookieBanner.jsx";
import AdminOrders from "./components/admin/AdminOrders.jsx";
import CheckoutPage from "./pages/CheckoutPage.jsx";
import OrderConfirmationPage from "./pages/OrderConfirmationPage.jsx";
import SearchPage from "./pages/SearchPage.jsx";
import AdminUsers from "./components/admin/AdminUsers.jsx";
import AdminDashboard from "./components/admin/AdminDashboard.jsx";
import AdminProducts from "./components/admin/AdminProducts.jsx";
import AdminCategories from "./components/admin/AdminCategories.jsx";
import AdminBrands from "./components/admin/AdminBrands.jsx";
import PageTitle from "./components/layout/PageTitle.jsx";
import Accessibility from "./pages/Accessibility.jsx";
import NotFound from "./pages/NotFound.jsx";


export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <CartProvider>
                    <ScrollToTop/>
                    <PageTitle/>
                    {/* premier élément atteint avec Tab : permet de sauter le menu */}
                    <a href="#content" className="skip-link">Aller au contenu</a>
                    {/* placé au début : au clavier, on peut répondre sans traverser toute la page */}
                    <CookieBanner/>
                    <TopBanner/>
                    <NavBar/>
                    {/* mettre la nav bar ici comme ça elle engloble toutes les routes */}
                    <div id="content" tabIndex={-1}>
                    <Routes>
                        <Route element={<AdminRoute/>}>           {/* garde : qui peut entrer */}
                            <Route element={<AdminLayout/>}>      {/* cadre : menu + Outlet */}
                                <Route path={CLIENT_PATHS.admin} element={<AdminDashboard/>}/>
                                <Route path={CLIENT_PATHS.adminProducts} element={<AdminProducts/>}/>
                                <Route path={CLIENT_PATHS.adminCategories} element={<AdminCategories/>}/>
                                <Route path={CLIENT_PATHS.adminBrands} element={<AdminBrands/>}/>
                                <Route path={CLIENT_PATHS.adminOrders} element={<AdminOrders/>}/>
                                <Route path={CLIENT_PATHS.adminUsers} element={<AdminUsers/>}/>
                            </Route>
                        </Route>
                        <Route path={CLIENT_PATHS.home} element={<Accueil/>}/>
                        {CATEGORIES.map((cat => (
                            <Route
                                key={cat.id}
                                path={cat.path}
                                // key : chaque catégorie repart avec ses filtres à zéro (sinon React garde l'état d'une page à l'autre)
                                element={<ProductPage key={cat.id} categoryId={cat.id} title={cat.title}/>}
                            />
                        )))}
                        <Route path={CLIENT_PATHS.search} element={<SearchPage/>}/>
                        <Route path={CLIENT_PATHS.product} element={<ProductDetailPage/>}/>
                        <Route path={CLIENT_PATHS.mentionsLegales} element={<MentionsLegales/>}/>
                        <Route path={CLIENT_PATHS.cgv} element={<Cgv/>}/>
                        <Route path={CLIENT_PATHS.privacy} element={<PrivacyPolicy/>}/>
                        <Route path={CLIENT_PATHS.checkout} element={<CheckoutPage/>}/>
                        <Route path={CLIENT_PATHS.orderConfirmation} element={<OrderConfirmationPage/>}/>
                        <Route path={CLIENT_PATHS.accessibility} element={<Accessibility/>}/>
                        {/* dernière route : toute adresse inconnue arrive ici */}
                        <Route path="*" element={<NotFound/>}/>
                    </Routes>
                    </div>
                    <TrustBadges/>
                    <Footer/>
                    <CartDrawer/>
                </CartProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}

