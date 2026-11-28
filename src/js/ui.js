/* DOM rendering functions and UI helpers */

import { CATEGORIES, FREE_SHIPPING_THRESHOLD, SANTIAGO_COMUNAS } from "./data.js";
import { getSummary } from "./cart.js";
import { buildEggTraySvg, escapeHtml, filterProducts, formatClp } from "./utils.js";

let toastTimer = null;

/**
 * Display a temporary bottom toast message.
 * @param {string} message
 */
export const showToast = (message) => {
    const toastEl = document.getElementById("toast");
    if (!toastEl) {
        return;
    }

    toastEl.textContent = message;
    toastEl.classList.add("is-visible");

    globalThis.clearTimeout(toastTimer);
    toastTimer = globalThis.setTimeout(() => {
        toastEl.classList.remove("is-visible");
    }, 2600);
};

/**
 * Render category filter chips into the catalog toolbar.
 * @param {string} activeCategory
 */
export const renderCategoryFilters = (activeCategory) => {
    const container = document.getElementById("category-filters");
    if (!container) {
        return;
    }

    container.innerHTML = CATEGORIES.map(({ id, label }) => {
        const isActive = id === activeCategory;
        return `
            <button
                type="button"
                class="filter-chip${isActive ? " is-active" : ""}"
                data-category="${escapeHtml(id)}"
                aria-pressed="${isActive ? "true" : "false"}">
                ${escapeHtml(label)}
            </button>
        `;
    }).join("");
};

/**
 * Render filtered product cards into the product grid.
 * @param {object} filterState
 */
export const renderProductGrid = (filterState) => {
    const grid = document.getElementById("product-grid");
    if (!grid) {
        return;
    }

    const products = filterProducts(filterState);

    if (products.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <p>No encontramos productos para esa búsqueda. Prueba otro filtro.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = products
        .map((product) => {
            const unitPrice = Math.round(product.priceClp / product.units);
            return `
                <article class="product-card" data-product-id="${escapeHtml(product.id)}">
                    <div class="product-card__media">
                        <span class="product-card__badge">${escapeHtml(product.badge)}</span>
                        ${buildEggTraySvg(product.shellColors)}
                    </div>
                    <div class="product-card__body">
                        <span class="product-card__meta">${escapeHtml(product.size)}</span>
                        <h3 class="product-card__title">${escapeHtml(product.name)}</h3>
                        <p class="product-card__desc">${escapeHtml(product.description)}</p>
                        <div class="product-card__pricing">
                            <span class="product-card__price">${formatClp(product.priceClp)}</span>
                            <span class="product-card__unit-price">${formatClp(unitPrice)} c/u</span>
                        </div>
                        <div class="product-card__actions">
                            <div class="qty-control" aria-label="Cantidad">
                                <button type="button" class="qty-control__btn" data-action="card-dec" aria-label="Disminuir cantidad">-</button>
                                <span class="qty-control__value" data-card-qty>1</span>
                                <button type="button" class="qty-control__btn" data-action="card-inc" aria-label="Aumentar cantidad">+</button>
                            </div>
                            <button type="button" class="btn btn--primary btn--full" data-action="add-to-cart">
                                Agregar
                            </button>
                        </div>
                    </div>
                </article>
            `;
        })
        .join("");
};

/**
 * Populate Santiago comuna select inputs in both the dispatch estimator and checkout modal.
 * @param {string} selectedComunaId
 */
export const renderComunaSelectors = (selectedComunaId) => {
    const optionsHtml = SANTIAGO_COMUNAS.map(({ id, name, feeClp }) => {
        const selected = id === selectedComunaId ? " selected" : "";
        return `<option value="${escapeHtml(id)}"${selected}>${escapeHtml(name)} (${formatClp(feeClp)})</option>`;
    }).join("");

    for (const selectId of ["comuna-select", "checkout-comuna"]) {
        const selectEl = document.getElementById(selectId);
        if (selectEl) {
            selectEl.innerHTML = optionsHtml;
        }
    }
};

/**
 * Render the Santiago dispatch details panel for the selected comuna.
 * @param {object} summary
 */
export const renderDispatchInfo = (summary) => {
    const resultEl = document.getElementById("dispatch-result");
    if (!resultEl) {
        return;
    }

    const { comuna, qualifiesFreeShipping, subtotalClp } = summary;
    const shippingLabel =
        qualifiesFreeShipping && subtotalClp > 0
            ? `Gratis (superaste ${formatClp(FREE_SHIPPING_THRESHOLD)})`
            : formatClp(comuna.feeClp);

    resultEl.innerHTML = `
        <div><strong>Comuna seleccionada:</strong> ${escapeHtml(comuna.name)}</div>
        <div><strong>Costo de despacho:</strong> ${escapeHtml(shippingLabel)}</div>
        <div><strong>Ventana de reparto:</strong> ${escapeHtml(comuna.window)}</div>
        <div><strong>Despacho gratis:</strong> En compras desde ${formatClp(FREE_SHIPPING_THRESHOLD)}</div>
    `;
};

/**
 * Render cart badge, drawer items, shipping progress bar, and totals.
 */
export const renderCart = () => {
    const summary = getSummary();
    const {
        items,
        totalItems,
        subtotalClp,
        comuna,
        shippingClp,
        totalClp,
        qualifiesFreeShipping,
        remainingForFreeClp,
        freeShippingProgress
    } = summary;

    const countBadge = document.getElementById("header-cart-count");
    const headerSubtotal = document.getElementById("header-cart-subtotal");
    const shippingText = document.getElementById("shipping-progress-text");
    const shippingFill = document.getElementById("shipping-progress-fill");
    const cartItemsEl = document.getElementById("cart-items");
    const cartSubtotalEl = document.getElementById("cart-subtotal");
    const cartShippingEl = document.getElementById("cart-shipping");
    const cartComunaEl = document.getElementById("cart-comuna-label");
    const cartTotalEl = document.getElementById("cart-total");
    const checkoutBtn = document.getElementById("open-checkout-btn");
    const clearBtn = document.getElementById("clear-cart-btn");

    if (countBadge) {
        countBadge.textContent = String(totalItems);
    }
    if (headerSubtotal) {
        headerSubtotal.textContent = formatClp(subtotalClp);
    }

    if (shippingText && shippingFill) {
        if (subtotalClp === 0) {
            shippingText.textContent = `Despacho gratis en Santiago sobre ${formatClp(FREE_SHIPPING_THRESHOLD)}.`;
        } else if (qualifiesFreeShipping) {
            shippingText.textContent = `Tienes despacho gratis en ${comuna.name}.`;
        } else {
            shippingText.textContent = `Te faltan ${formatClp(remainingForFreeClp)} para despacho gratis.`;
        }
        shippingFill.style.width = `${freeShippingProgress}%`;
    }

    if (cartItemsEl) {
        cartItemsEl.innerHTML =
            items.length === 0
                ? `
                    <div class="empty-state">
                        <p>Tu carro está vacío.</p>
                        <p>Agrega bandejas frescas desde el catálogo.</p>
                    </div>
                `
                : items
                      .map(
                          ({ product, quantity, lineTotalClp }) => `
                            <div class="cart-item" data-product-id="${escapeHtml(product.id)}">
                                <div>
                                    <div class="cart-item__title">${escapeHtml(product.name)}</div>
                                    <div class="cart-item__meta">${formatClp(product.priceClp)} c/u</div>
                                </div>
                                <div class="cart-item__subtotal">${formatClp(lineTotalClp)}</div>
                                <div class="cart-item__controls">
                                    <div class="qty-control">
                                        <button type="button" class="qty-control__btn" data-action="cart-dec" aria-label="Quitar uno">-</button>
                                        <span class="qty-control__value">${quantity}</span>
                                        <button type="button" class="qty-control__btn" data-action="cart-inc" aria-label="Agregar uno">+</button>
                                    </div>
                                    <button type="button" class="btn btn--ghost" data-action="cart-remove">Eliminar</button>
                                </div>
                            </div>
                        `
                      )
                      .join("");
    }

    if (cartSubtotalEl) {
        cartSubtotalEl.textContent = formatClp(subtotalClp);
    }
    if (cartComunaEl) {
        cartComunaEl.textContent = comuna.name;
    }
    if (cartShippingEl) {
        if (subtotalClp === 0) {
            cartShippingEl.textContent = formatClp(0);
        } else {
            cartShippingEl.textContent = qualifiesFreeShipping ? "Gratis" : formatClp(shippingClp);
        }
    }
    if (cartTotalEl) {
        cartTotalEl.textContent = formatClp(totalClp);
    }

    const isEmpty = items.length === 0;
    if (checkoutBtn) {
        checkoutBtn.disabled = isEmpty;
    }
    if (clearBtn) {
        clearBtn.disabled = isEmpty;
    }

    renderDispatchInfo(summary);
};

/**
 * Sync shared backdrop and body scroll lock across drawer and modal overlays.
 */
const syncOverlayState = () => {
    const drawer = document.getElementById("cart-drawer");
    const mobileNav = document.getElementById("mobile-nav");
    const modal = document.getElementById("checkout-modal");
    const backdrop = document.getElementById("drawer-backdrop");

    const drawerOpen = Boolean(drawer?.classList.contains("is-open"));
    const navOpen = Boolean(mobileNav?.classList.contains("is-open"));
    const modalOpen = Boolean(modal?.classList.contains("is-open"));

    backdrop?.classList.toggle("is-open", drawerOpen || navOpen);
    document.body?.classList.toggle("has-overlay", drawerOpen || navOpen || modalOpen);
};

/**
 * Toggle visibility of the responsive mobile/tablet navigation drawer.
 * @param {boolean} isOpen
 */
export const toggleMobileNav = (isOpen) => {
    const mobileNav = document.getElementById("mobile-nav");
    const openNavBtn = document.getElementById("open-nav-btn");
    if (!mobileNav) {
        return;
    }

    if (isOpen) {
        const drawer = document.getElementById("cart-drawer");
        if (drawer?.classList.contains("is-open")) {
            drawer.classList.remove("is-open");
            drawer.setAttribute("aria-hidden", "true");
        }
    }

    mobileNav.classList.toggle("is-open", isOpen);
    mobileNav.setAttribute("aria-hidden", String(!isOpen));
    openNavBtn?.setAttribute("aria-expanded", String(isOpen));
    syncOverlayState();
};

/**
 * Toggle visibility of the slide-over cart drawer.
 * @param {boolean} isOpen
 */
export const toggleCartDrawer = (isOpen) => {
    const drawer = document.getElementById("cart-drawer");
    if (!drawer) {
        return;
    }

    if (isOpen) {
        toggleMobileNav(false);
    }

    drawer.classList.toggle("is-open", isOpen);
    drawer.setAttribute("aria-hidden", String(!isOpen));
    syncOverlayState();
};

/**
 * Toggle visibility of the checkout modal.
 * @param {boolean} isOpen
 */
export const toggleCheckoutModal = (isOpen) => {
    const modal = document.getElementById("checkout-modal");
    if (!modal) {
        return;
    }

    modal.classList.toggle("is-open", isOpen);
    modal.setAttribute("aria-hidden", String(!isOpen));
    syncOverlayState();
};
