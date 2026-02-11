/**
 * Checkout page functionality
 */

document.addEventListener('DOMContentLoaded', () => {
    checkAuthAndCart();
    renderOrderSummary();
    
    // Form submission
    const form = document.getElementById('checkoutForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            placeOrder();
        });
    }
});

/**
 * Check authentication and cart
 */
function checkAuthAndCart() {
    const cart = getCart();
    const notLoggedIn = document.getElementById('notLoggedIn');
    const emptyCart = document.getElementById('emptyCart');
    const checkoutContent = document.getElementById('checkoutContent');
    
    if (!isLoggedIn()) {
        if (notLoggedIn) notLoggedIn.style.display = 'block';
        if (checkoutContent) checkoutContent.style.display = 'none';
        return;
    }
    
    if (cart.length === 0) {
        if (emptyCart) emptyCart.style.display = 'block';
        if (checkoutContent) checkoutContent.style.display = 'none';
        return;
    }
    
    if (notLoggedIn) notLoggedIn.style.display = 'none';
    if (emptyCart) emptyCart.style.display = 'none';
    if (checkoutContent) checkoutContent.style.display = 'flex';
}

/**
 * Render order summary
 */
function renderOrderSummary() {
    const cart = getCart();
    const orderItemsSummary = document.getElementById('orderItemsSummary');
    const subtotalEl = document.getElementById('subtotal');
    const totalEl = document.getElementById('total');
    
    if (orderItemsSummary) {
        orderItemsSummary.innerHTML = cart.map(item => `
            <div class="d-flex justify-content-between mb-2">
                <span>${item.name} x ${item.quantity}</span>
                <span>PKR ${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `).join('');
    }
    
    const total = getCartTotal();
    if (subtotalEl) subtotalEl.textContent = `PKR ${total.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `PKR ${total.toFixed(2)}`;
}

/**
 * Place order
 */
async function placeOrder() {
    const address = document.getElementById('address').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const cart = getCart();
    
    if (!address || address.length < 10) {
        showToast('Please enter a valid delivery address', 'warning');
        return;
    }
    
    if (!phone || phone.length < 10) {
        showToast('Please enter a valid phone number', 'warning');
        return;
    }
    
    if (cart.length === 0) {
        showToast('Cart is empty', 'warning');
        return;
    }
    
    try {
        const orderData = {
            items: cart.map(item => ({
                menu_item_id: item.menu_item_id,
                quantity: item.quantity,
                price: item.price,
            })),
            address: address,
            phone: phone,
        };
        
        const placeOrderBtn = document.getElementById('placeOrderBtn');
        if (placeOrderBtn) {
            placeOrderBtn.disabled = true;
            placeOrderBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Placing Order...';
        }
        
        const order = await ordersAPI.placeOrder(orderData);
        
        clearCart();
        showToast('Order placed successfully!', 'success');
        
        setTimeout(() => {
            window.location.href = `tracking.html?order=${order.id}`;
        }, 1500);
        
    } catch (error) {
        console.error('Error placing order:', error);
        showToast(error.message || 'Error placing order', 'danger');
        
        const placeOrderBtn = document.getElementById('placeOrderBtn');
        if (placeOrderBtn) {
            placeOrderBtn.disabled = false;
            placeOrderBtn.innerHTML = '<i class="bi bi-check-circle"></i> Place Order';
        }
    }
}
