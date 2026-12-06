// Génère public/sitemap.xml : pages fixes + une entrée par produit (lus dans l'API en ligne).
// À relancer après avoir ajouté des produits : npm run sitemap (dans frontend/)
import {writeFileSync} from 'node:fs'

const SITE_URL = 'https://le-temps-d-une-tasse.vercel.app'
// on passe par le relais Vercel, qui renvoie vers l'API Render (voir vercel.json)
const API_URL = process.env.SITEMAP_API_URL || `${SITE_URL}/api/v1`

// pages publiques fixes (les mêmes chemins que src/routes/paths.js)
const STATIC_PATHS = [
    '/',
    '/collection-cafe-grain',
    '/collection-cafe-moulu',
    '/collection-the',
    '/collection-infusion',
    '/collection-machines',
    '/collection-accessoires',
    '/mentions-legales',
    '/cgv',
    '/politique-de-confidentialite',
    '/accessibilite',
]

const response = await fetch(`${API_URL}/products`)
if (!response.ok) throw new Error(`L'API a répondu ${response.status}`)
const products = await response.json()

const today = new Date().toISOString().slice(0, 10)
const paths = [...STATIC_PATHS, ...products.map((p) => `/produit/${p.product_id}`)]

const urls = paths
    .map((path) => `  <url>\n    <loc>${SITE_URL}${path === '/' ? '' : path}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`)
    .join('\n')

writeFileSync(
    new URL('../public/sitemap.xml', import.meta.url),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
)
console.log(`sitemap.xml écrit : ${paths.length} pages (${products.length} produits)`)
