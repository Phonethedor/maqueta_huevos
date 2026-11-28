/* Shopping cart state, localStorage persistence, and CLP totals calculation */

import { FREE_SHIPPING_THRESHOLD } from "./data.js";
import { findComunaById, findProductById } from "./utils.js";

const STORAGE_KEY = "huevos_tillo_state_v1";

const state = {
    items: [],
    comunaId: "providencia"
};

/**
 * Persist current cart state to localStorage.
 */
const saveCartState = () => {
    try {
        globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        // Ignore storage quota or private mode restrictions
    }
};

/**
 * Load persisted cart items and selected comuna from localStorage.
 */
export const loadCartState = () => {
    try {
        const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
        if (!raw) {
            return;
        }
        const parsed = JSON.parse(raw);

        if (Array.isArray(parsed?.items)) {
            state.items = parsed.items.filter(
                (entry) => entry && typeof entry.productId === "string" && Number(entry.quantity) > 0
            );
        }

        if (typeof parsed?.comunaId === "string") {
            state.comunaId = findComunaById(parsed.comunaId).id;
        }
    } catch {
        state.items = [];
    }
};

/**
 * Add quantity of a product to the cart.
 * @param {string} productId
 * @param {number} [quantity]
 */
export const addItem = (productId, quantity = 1) => {
    const product = findProductById(productId);
    const qtyToAdd = Math.max(1, Number(quantity) || 1);
    if (!product) {
        return;
    }

    const existing = state.items.find((item) => item.productId === productId);
    if (existing) {
        existing.quantity += qtyToAdd;
    } else {
        state.items.push({ productId, quantity: qtyToAdd });
    }

    saveCartState();
};

/**
 * Remove a product from the cart.
 * @param {string} productId
 */
export const removeItem = (productId) => {
    state.items = state.items.filter((item) => item.productId !== productId);
    saveCartState();
};

/**
 * Update exact quantity of an item; removes it when quantity <= 0.
 * @param {string} productId
 * @param {number} quantity
 */
export const updateItemQuantity = (productId, quantity) => {
    const nextQty = Number(quantity) || 0;
    if (nextQty <= 0) {
        removeItem(productId);
        return;
    }

    const existing = state.items.find((item) => item.productId === productId);
    if (existing) {
        existing.quantity = nextQty;
        saveCartState();
    }
};

/**
 * Clear all items from the cart while preserving selected comuna.
 */
export const clearCart = () => {
    state.items = [];
    saveCartState();
};

/**
 * Set active Santiago comuna for dispatch calculation.
 * @param {string} comunaId
 */
export const setComuna = (comunaId) => {
    state.comunaId = findComunaById(comunaId).id;
    saveCartState();
};

/**
 * Get enriched cart line items and computed totals in CLP.
 * @returns {object}
 */
export const getSummary = () => {
    const items = [];
    let totalItems = 0;
    let subtotalClp = 0;

    for (const entry of state.items) {
        const product = findProductById(entry.productId);
        if (!product) {
            continue;
        }
        const lineTotalClp = product.priceClp * entry.quantity;
        totalItems += entry.quantity;
        subtotalClp += lineTotalClp;

        items.push({
            product,
            quantity: entry.quantity,
            lineTotalClp
        });
    }

    const comuna = findComunaById(state.comunaId);
    const qualifiesFreeShipping = subtotalClp >= FREE_SHIPPING_THRESHOLD;
    const shippingClp = subtotalClp === 0 || qualifiesFreeShipping ? 0 : comuna.feeClp;
    const remainingForFreeClp = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotalClp);
    const freeShippingProgress = Math.min(
        100,
        Math.round((subtotalClp / FREE_SHIPPING_THRESHOLD) * 100)
    );

    return {
        items,
        totalItems,
        subtotalClp,
        comuna,
        shippingClp,
        totalClp: subtotalClp + shippingClp,
        qualifiesFreeShipping,
        remainingForFreeClp,
        freeShippingProgress
    };
};
