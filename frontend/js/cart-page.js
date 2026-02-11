/**
 * Cart page functionality
 */

document.addEventListener('DOMContentLoaded', () => {
    renderCart();
});

/**
 * Render cart items
 */
function renderCart() {
    const cart = getCart();
    const cartItemsContainer = document.getElementById('cartItems');
    const emptyCartDiv = document.getElementById('emptyCart');
    const cartContent = document.getElementById('cartContent');
    
    if (cart.length === 0) {
        if (emptyCartDiv) emptyCartDiv.style.display = 'block';
        if (cartContent) cartContent.style.display = 'none';
        return;
    }
    
    if (emptyCartDiv) emptyCartDiv.style.display = 'none';
    if (cartContent) cartContent.style.display = 'flex';
    
    if (cartItemsContainer) {
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="card mb-3">
                <div class="card-body">
                    <div class="row align-items-center">
                        <div class="col-md-6">
                            <h5 class="mb-1">${item.name}</h5>
                            <p class="text-muted mb-0">PKR ${item.price} each</p>
                        </div>
                        <div class="col-md-3">
                            <div class="input-group">
                                <button class="btn btn-outline-secondary" type="button" onclick="updateQuantity(${item.menu_item_id}, ${item.quantity - 1})">-</button>
                                <input type="number" class="form-control text-center" value="${item.quantity}" min="1" 
                                    onchange="updateQuantity(${item.menu_item_id}, parseInt(this.value))">
                                <button class="btn btn-outline-secondary" type="button" onclick="updateQuantity(${item.menu_item_id}, ${item.quantity + 1})">+</button>
                            </div>
                        </div>
                        <div class="col-md-2 text-end">
                            <strong>PKR ${(item.price * item.quantity).toFixed(2)}</strong>
                        </div>
                        <div class="col-md-1 text-end">
                            <button class="btn btn-danger btn-sm" onclick="removeItem(${item.menu_item_id})">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    updateCartSummary();
}

/**
 * Update quantity
 */
function updateQuantity(menuItemId, quantity) {
    updateCartQuantity(menuItemId, quantity);
    renderCart();
}

/**
 * Remove item from cart
 */
function removeItem(menuItemId) {
    removeFromCart(menuItemId);
    renderCart();
    showToast('Item removed from cart', 'info');
}

/**
 * Update cart summary
 */
function updateCartSummary() {
    const total = getCartTotal();
    const subtotalEl = document.getElementById('subtotal');
    const totalEl = document.getElementById('total');
    const checkoutBtn = document.getElementById('checkoutBtn');
    
    if (subtotalEl) subtotalEl.textContent = `PKR ${total.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `PKR ${total.toFixed(2)}`;
    if (checkoutBtn) checkoutBtn.disabled = total === 0;
}

/**
 * Proceed to checkout
 */
function proceedToCheckout() {
    if (!isLoggedIn()) {
        showToast('Please login to checkout', 'warning');
        window.location.href = 'account.html';
        return;
    }
    
    const cart = getCart();
    if (cart.length === 0) {
        showToast('Cart is empty', 'warning');
        return;
    }
    
    window.location.href = 'checkout.html';
}
