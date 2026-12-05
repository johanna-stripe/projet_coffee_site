-- =====================================================================
-- MIGRATION : date de dernière connexion (durée de conservation, RGPD)
-- À lancer UNE SEULE FOIS, après une sauvegarde de la base
-- =====================================================================
ALTER TABLE users
    ADD COLUMN last_login_at TIMESTAMP NULL AFTER is_active;

-- les comptes existants n'ont pas d'historique : le délai de 3 ans démarre aujourd'hui
UPDATE users SET last_login_at = CURRENT_TIMESTAMP;
