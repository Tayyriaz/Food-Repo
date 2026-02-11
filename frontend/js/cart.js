/**
 * Cart management using localStorage
 */

const CART_STORAGE_KEY = 'gharKaKhanaCart';

/**
 * Get cart from localStorage
 */
function getCart() {
    const cartJson = localStorage.getItem(CART_STORAGE_KEY);
    return cartJson ? JSON.parse(cartJson) : [];
}

/**
 * Save cart to localStorage
 */
function saveCart(cart) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

/**
 * Add item to cart
 */
function addToCart(menuItemId, name, price, quantity = 1) {
    const cart = getCart();
    const existingItem = cart.find(item => item.menu_item_id === menuItemId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            menu_item_id: menuItemId,
            name: name,
            price: price,
            quantity: quantity,
        });
    }
    
    saveCart(cart);
    updateCartBadge();
    return cart;
}

/**
 * Remove item from cart
 */
function removeFromCart(menuItemId) {
    const cart = getCart().filter(item => item.menu_item_id !== menuItemId);
    saveCart(cart);
    updateCartBadge();
    return cart;
}

/**
 * Update item quantity in cart
 */
function updateCartQuantity(menuItemId, quantity) {
    const cart = getCart();
    const item = cart.find(item => item.menu_item_id === menuItemId);
    
    if (item) {
        if (quantity <= 0) {
            return removeFromCart(menuItemId);
        }
        item.quantity = quantity;
        saveCart(cart);
        updateCartBadge();
    }
    
    return cart;
}

/**
 * Clear cart
 */
function clearCart() {
    localStorage.removeItem(CART_STORAGE_KEY);
    updateCartBadge();
}

/**
 * Get cart total
 */
function getCartTotal() {
    const cart = getCart();
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

/**
 * Get cart item count
 */
function getCartItemCount() {
    const cart = getCart();
    return cart.reduce((count, item) => count + item.quantity, 0);
}

/**
 * Update cart badge in navigation
 */
function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    if (badge) {
        const count = getCartItemCount();
        badge.textContent = count;
        badge.style.display = count > 0 ? 'inline' : 'none';
    }
}
