/* Application bootstrap and DOM event wiring */

import {
    addItem,
    clearCart,
    getSummary,
    loadCartState,
    removeItem,
    setComuna,
    updateItemQuantity
} from "./cart.js";
import {
    renderCart,
    renderCategoryFilters,
    renderComunaSelectors,
    renderProductGrid,
    showToast,
    toggleCartDrawer,
    toggleCheckoutModal,
    toggleMobileNav
} from "./ui.js";
import { escapeHtml, findProductById, formatClp } from "./utils.js";

const filterState = {
    category: "todos",
    query: "",
    sort: "featured"
};

/**
 * Sync selected comuna across dispatch estimator, checkout form, and cart summary.
 * @param {string} comunaId
 */
const handleComunaChange = (comunaId) => {
    setComuna(comunaId);
    renderComunaSelectors(comunaId);
    renderCart();
};

/**
 * Bind catalog search, filter, sort, and product card events.
 */
const bindCatalogEvents = () => {
    const filtersEl = document.getElementById("category-filters");
    const searchEl = document.getElementById("catalog-search");
    const sortEl = document.getElementById("catalog-sort");
    const gridEl = document.getElementById("product-grid");

    filtersEl?.addEventListener("click", ({ target }) => {
        const btn = target.closest("[data-category]");
        if (!btn) {
            return;
        }
        filterState.category = btn.dataset.category ?? "todos";
        renderCategoryFilters(filterState.category);
        renderProductGrid(filterState);
    });

    searchEl?.addEventListener("input", ({ target }) => {
        filterState.query = target.value;
        renderProductGrid(filterState);
    });

    sortEl?.addEventListener("change", ({ target }) => {
        filterState.sort = target.value;
        renderProductGrid(filterState);
    });

    gridEl?.addEventListener("click", ({ target }) => {
        const card = target.closest("[data-product-id]");
        const actionBtn = target.closest("[data-action]");
        if (!card || !actionBtn) {
            return;
        }

        const { action } = actionBtn.dataset;
        const qtyEl = card.querySelector("[data-card-qty]");
        const currentQty = Number(qtyEl?.textContent) || 1;

        if (action === "card-inc" && qtyEl) {
            qtyEl.textContent = String(Math.min(20, currentQty + 1));
            return;
        }

        if (action === "card-dec" && qtyEl) {
            qtyEl.textContent = String(Math.max(1, currentQty - 1));
            return;
        }

        if (action === "add-to-cart") {
            const { productId } = card.dataset;
            const product = findProductById(productId);
            addItem(productId, currentQty);
            if (qtyEl) {
                qtyEl.textContent = "1";
            }
            renderCart();
            if (product) {
                showToast(`Agregado: ${product.name} x${currentQty}`);
            }
        }
    });
};

/**
 * Bind cart drawer, mobile navigation, comuna selector, and checkout events.
 */
const bindCartAndCheckoutEvents = () => {
    const openCartBtn = document.getElementById("open-cart-btn");
    const closeCartBtn = document.getElementById("close-cart-btn");
    const openNavBtn = document.getElementById("open-nav-btn");
    const closeNavBtn = document.getElementById("close-nav-btn");
    const mobileNavEl = document.getElementById("mobile-nav");
    const backdrop = document.getElementById("drawer-backdrop");
    const cartItemsEl = document.getElementById("cart-items");
    const clearCartBtn = document.getElementById("clear-cart-btn");
    const comunaSelect = document.getElementById("comuna-select");
    const openCheckoutBtn = document.getElementById("open-checkout-btn");
    const closeCheckoutBtn = document.getElementById("close-checkout-btn");
    const checkoutForm = document.getElementById("checkout-form");
    const checkoutComuna = document.getElementById("checkout-comuna");

    openCartBtn?.addEventListener("click", () => toggleCartDrawer(true));
    closeCartBtn?.addEventListener("click", () => toggleCartDrawer(false));

    openNavBtn?.addEventListener("click", () => toggleMobileNav(true));
    closeNavBtn?.addEventListener("click", () => toggleMobileNav(false));

    mobileNavEl?.addEventListener("click", ({ target }) => {
        if (target.closest(".mobile-nav__link")) {
            toggleMobileNav(false);
        }
    });

    backdrop?.addEventListener("click", () => {
        toggleCartDrawer(false);
        toggleMobileNav(false);
    });

    cartItemsEl?.addEventListener("click", ({ target }) => {
        const row = target.closest(".cart-item");
        const actionBtn = target.closest("[data-action]");
        if (!row || !actionBtn) {
            return;
        }

        const { productId } = row.dataset;
        const { action } = actionBtn.dataset;
        const item = getSummary().items.find((entry) => entry.product.id === productId);
        if (!item) {
            return;
        }

        if (action === "cart-inc") {
            updateItemQuantity(productId, item.quantity + 1);
        } else if (action === "cart-dec") {
            updateItemQuantity(productId, item.quantity - 1);
        } else if (action === "cart-remove") {
            removeItem(productId);
        }

        renderCart();
    });

    clearCartBtn?.addEventListener("click", () => {
        clearCart();
        renderCart();
        showToast("Carro vaciado.");
    });

    comunaSelect?.addEventListener("change", ({ target }) => {
        handleComunaChange(target.value);
    });

    checkoutComuna?.addEventListener("change", ({ target }) => {
        handleComunaChange(target.value);
        const checkoutTotalEl = document.getElementById("checkout-total-label");
        if (checkoutTotalEl) {
            checkoutTotalEl.textContent = formatClp(getSummary().totalClp);
        }
    });

    openCheckoutBtn?.addEventListener("click", () => {
        const summary = getSummary();
        if (summary.items.length === 0) {
            return;
        }

        const checkoutTotalEl = document.getElementById("checkout-total-label");
        const feedbackEl = document.getElementById("checkout-feedback");
        if (checkoutTotalEl) {
            checkoutTotalEl.textContent = formatClp(summary.totalClp);
        }
        if (feedbackEl) {
            feedbackEl.innerHTML = "";
        }
        if (checkoutForm) {
            checkoutForm.hidden = false;
        }

        toggleCartDrawer(false);
        toggleCheckoutModal(true);
    });

    closeCheckoutBtn?.addEventListener("click", () => toggleCheckoutModal(false));

    checkoutForm?.addEventListener("submit", (event) => {
        event.preventDefault();
        const summary = getSummary();
        if (summary.items.length === 0) {
            return;
        }

        const formData = new FormData(checkoutForm);
        const customerName = String(formData.get("customerName") ?? "").trim();
        const customerEmail = String(formData.get("email") ?? "").trim();
        const address = String(formData.get("address") ?? "").trim();
        const paymentMethod = String(formData.get("paymentMethod") ?? "Webpay Plus");
        const orderCode = `HT-${Math.floor(100000 + Math.random() * 900000)}`;

        const feedbackEl = document.getElementById("checkout-feedback");
        if (feedbackEl) {
            feedbackEl.innerHTML = `
                <div class="dispatch-result">
                    <div><strong>Pedido confirmado:</strong> ${escapeHtml(orderCode)}</div>
                    <div><strong>Cliente:</strong> ${escapeHtml(customerName)}</div>
                    <div><strong>Correo:</strong> ${escapeHtml(customerEmail)}</div>
                    <div><strong>Dirección:</strong> ${escapeHtml(address)}, ${escapeHtml(summary.comuna.name)}</div>
                    <div><strong>Medio de pago:</strong> ${escapeHtml(paymentMethod)}</div>
                    <div><strong>Total del pedido:</strong> ${formatClp(summary.totalClp)}</div>
                    <div><strong>Ventana estimada:</strong> ${escapeHtml(summary.comuna.window)}</div>
                </div>
                <button type="button" class="btn btn--primary btn--full" data-action="close-checkout" style="margin-top: 1rem;">
                    Seguir comprando
                </button>
            `;
        }

        checkoutForm.hidden = true;
        checkoutForm.reset();
        clearCart();
        renderCart();
        showToast(`Pedido ${orderCode} confirmado.`);
    });

    document.getElementById("checkout-feedback")?.addEventListener("click", ({ target }) => {
        if (target.closest('[data-action="close-checkout"]')) {
            toggleCheckoutModal(false);
        }
    });

    document.addEventListener("keydown", ({ key }) => {
        if (key === "Escape") {
            toggleCartDrawer(false);
            toggleMobileNav(false);
            toggleCheckoutModal(false);
        }
    });
};

/**
 * Initialize the Huevos Tillo store on DOM ready.
 */
const init = () => {
    loadCartState();
    const { comuna } = getSummary();

    renderCategoryFilters(filterState.category);
    renderProductGrid(filterState);
    renderComunaSelectors(comuna.id);
    renderCart();

    bindCatalogEvents();
    bindCartAndCheckoutEvents();
};

document.addEventListener("DOMContentLoaded", init);
