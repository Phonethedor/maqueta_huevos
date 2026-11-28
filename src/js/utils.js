/* Base utility functions: CLP formatting, sanitization, lookups, and SVG egg artwork */

import { PRODUCTS, SANTIAGO_COMUNAS } from "./data.js";

const clpFormatter = new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0
});

const HTML_ESCAPE_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
};

/**
 * Format an integer amount as Chilean Pesos (e.g., $4.490).
 * @param {number} amount
 * @returns {string}
 */
export const formatClp = (amount) =>
    clpFormatter.format(Math.round(Number(amount) || 0));

/**
 * Escape special HTML characters to prevent injection when building templates.
 * @param {unknown} value
 * @returns {string}
 */
export const escapeHtml = (value) =>
    String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char]);

/**
 * Find a product by its ID.
 * @param {string} productId
 * @returns {object|null}
 */
export const findProductById = (productId) =>
    PRODUCTS.find((item) => item.id === productId) ?? null;

/**
 * Find a Santiago comuna entry by its ID.
 * @param {string} comunaId
 * @returns {object}
 */
export const findComunaById = (comunaId) =>
    SANTIAGO_COMUNAS.find((item) => item.id === comunaId) ?? SANTIAGO_COMUNAS[0];

/**
 * Filter and sort products by category, search query, and sort order.
 * @param {{ category?: string, query?: string, sort?: string }} [filters]
 * @returns {Array<object>}
 */
export const filterProducts = ({ category = "todos", query = "", sort = "featured" } = {}) => {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = PRODUCTS.filter((product) => {
        const matchesCategory = category === "todos" || product.category === category;
        const matchesQuery =
            !normalizedQuery ||
            product.name.toLowerCase().includes(normalizedQuery) ||
            product.description.toLowerCase().includes(normalizedQuery) ||
            product.size.toLowerCase().includes(normalizedQuery);

        return matchesCategory && matchesQuery;
    });

    if (sort === "price-asc") {
        return [...filtered].sort((a, b) => a.priceClp - b.priceClp);
    }

    if (sort === "price-desc") {
        return [...filtered].sort((a, b) => b.priceClp - a.priceClp);
    }

    return filtered;
};

/**
 * Build a clean inline SVG illustration of three eggs inside a carton tray.
 * @param {Array<string>} [colors]
 * @returns {string}
 */
export const buildEggTraySvg = ([c1 = "#d49a6a", c2 = "#c68352", c3 = "#e2b48b"] = []) => `
    <svg viewBox="0 0 180 110" width="160" height="98" aria-hidden="true">
        <rect x="14" y="64" width="152" height="32" rx="10" fill="#dccbb3" stroke="#bba588" stroke-width="2"/>
        <ellipse cx="50" cy="54" rx="22" ry="29" fill="${escapeHtml(c1)}" stroke="rgba(36,28,21,0.18)" stroke-width="1.5"/>
        <ellipse cx="90" cy="48" rx="23" ry="31" fill="${escapeHtml(c2)}" stroke="rgba(36,28,21,0.18)" stroke-width="1.5"/>
        <ellipse cx="130" cy="54" rx="22" ry="29" fill="${escapeHtml(c3)}" stroke="rgba(36,28,21,0.18)" stroke-width="1.5"/>
        <path d="M22 68 Q90 82 158 68 L158 88 Q90 98 22 88 Z" fill="#cbb69a"/>
    </svg>
`;
