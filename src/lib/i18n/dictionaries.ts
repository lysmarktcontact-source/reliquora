import type { AppLocale } from "@/config/site";

/**
 * Lightweight dictionary architecture for EN / FR / DE / ES.
 * Expand keys as pages are translated. Missing keys fall back to English.
 */
const en = {
  "nav.shop": "Shop",
  "nav.about": "Our story",
  "nav.contact": "Contact",
  "nav.account": "Account",
  "nav.wishlist": "Wishlist",
  "nav.cart": "Cart",
  "home.eyebrow": "Premium collectibles · Europe",
  "home.cta.shop": "Explore the collection",
  "home.cta.story": "Our standards",
  "home.featured": "Featured pieces",
  "home.categories": "Shop by category",
  "home.authenticity": "Authenticity & verification",
  "home.shipping": "Secure payment & insured shipping",
  "home.newsletter": "Collector notes",
  "badge.demo": "Demonstration listing",
  "badge.soldOut": "Sold out",
  "badge.preorder": "Pre-order",
  "badge.new": "New",
  "product.addToCart": "Add to cart",
  "product.buyNow": "Buy now",
  "product.wishlist": "Wishlist",
  "footer.policies": "Policies",
  "footer.support": "Support",
  "common.loading": "Loading…",
} as const;

export type MessageKey = keyof typeof en;

const fr: Partial<Record<MessageKey, string>> = {
  "nav.shop": "Boutique",
  "nav.about": "Notre histoire",
  "nav.contact": "Contact",
  "nav.account": "Compte",
  "nav.wishlist": "Favoris",
  "nav.cart": "Panier",
  "home.eyebrow": "Collection premium · Europe",
  "home.cta.shop": "Découvrir la collection",
  "home.cta.story": "Nos standards",
  "home.featured": "Pièces en vedette",
  "home.categories": "Acheter par catégorie",
  "home.authenticity": "Authenticité & vérification",
  "home.shipping": "Paiement sécurisé & livraison assurée",
  "home.newsletter": "Notes de collectionneurs",
  "badge.demo": "Fiche de démonstration",
  "badge.soldOut": "Épuisé",
  "badge.preorder": "Précommande",
  "badge.new": "Nouveau",
  "product.addToCart": "Ajouter au panier",
  "product.buyNow": "Acheter",
  "product.wishlist": "Favoris",
  "footer.policies": "Politiques",
  "footer.support": "Assistance",
  "common.loading": "Chargement…",
};

const de: Partial<Record<MessageKey, string>> = {
  "nav.shop": "Shop",
  "nav.about": "Unsere Geschichte",
  "nav.contact": "Kontakt",
  "nav.account": "Konto",
  "nav.wishlist": "Wunschliste",
  "nav.cart": "Warenkorb",
  "home.eyebrow": "Premium-Collectibles · Europa",
  "home.cta.shop": "Kollektion entdecken",
  "home.cta.story": "Unsere Standards",
  "home.featured": "Ausgewählte Stücke",
  "home.categories": "Nach Kategorie",
  "home.authenticity": "Authentizität & Prüfung",
  "home.shipping": "Sichere Zahlung & versicherter Versand",
  "home.newsletter": "Collector Notes",
  "badge.demo": "Demonstrationsartikel",
  "badge.soldOut": "Ausverkauft",
  "badge.preorder": "Vorbestellung",
  "badge.new": "Neu",
  "product.addToCart": "In den Warenkorb",
  "product.buyNow": "Jetzt kaufen",
  "product.wishlist": "Wunschliste",
  "footer.policies": "Richtlinien",
  "footer.support": "Support",
  "common.loading": "Wird geladen…",
};

const es: Partial<Record<MessageKey, string>> = {
  "nav.shop": "Tienda",
  "nav.about": "Nuestra historia",
  "nav.contact": "Contacto",
  "nav.account": "Cuenta",
  "nav.wishlist": "Lista de deseos",
  "nav.cart": "Carrito",
  "home.eyebrow": "Coleccionables premium · Europa",
  "home.cta.shop": "Explorar la colección",
  "home.cta.story": "Nuestros estándares",
  "home.featured": "Piezas destacadas",
  "home.categories": "Comprar por categoría",
  "home.authenticity": "Autenticidad y verificación",
  "home.shipping": "Pago seguro y envío asegurado",
  "home.newsletter": "Notas de coleccionista",
  "badge.demo": "Listado de demostración",
  "badge.soldOut": "Agotado",
  "badge.preorder": "Preventa",
  "badge.new": "Nuevo",
  "product.addToCart": "Añadir al carrito",
  "product.buyNow": "Comprar ahora",
  "product.wishlist": "Lista de deseos",
  "footer.policies": "Políticas",
  "footer.support": "Soporte",
  "common.loading": "Cargando…",
};

const dictionaries: Record<AppLocale, Partial<Record<MessageKey, string>>> = {
  en,
  fr,
  de,
  es,
};

export function t(locale: AppLocale, key: MessageKey): string {
  return dictionaries[locale]?.[key] ?? en[key] ?? key;
}

export function resolveLocale(input: string | null | undefined): AppLocale {
  const code = (input || "en").toLowerCase().slice(0, 2) as AppLocale;
  return (["en", "fr", "de", "es"] as const).includes(code) ? code : "en";
}
