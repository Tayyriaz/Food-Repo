/**
 * Authentication utilities for Ghar Ka Khana
 */

/**
 * Check if user is logged in
 */
function isLoggedIn() {
    return localStorage.getItem('token') !== null;
}

/**
 * Get current user info from token
 */
function getCurrentUser() {
    const token = localStorage.getItem('token');
    if (!token) return null;
    
    try {
        // Decode JWT token (simple base64 decode, not full verification)
        const payload = JSON.parse(atob(token.split('.')[1]));
        // Normalize role to lowercase for comparison
        const role = payload.role ? payload.role.toLowerCase() : null;
        return {
            id: parseInt(payload.sub),
            role: role,
        };
    } catch (error) {
        console.error('Error decoding token:', error);
        return null;
    }
}

/**
 * Update navigation based on auth status
 */
function updateNavigation() {
    const isAuth = isLoggedIn();
    const user = getCurrentUser();
    const storedRole = localStorage.getItem('userRole');
    
    // Normalize role for comparison (case-insensitive)
    const userRole = (user?.role || storedRole || '').toLowerCase();
    
    const loginNav = document.getElementById('loginNav');
    const logoutNav = document.getElementById('logoutNav');
    const accountNav = document.getElementById('accountNav');
    const adminNav = document.getElementById('adminNav');
    
    if (loginNav) loginNav.style.display = isAuth ? 'none' : 'block';
    if (logoutNav) logoutNav.style.display = isAuth ? 'block' : 'none';
    if (accountNav) accountNav.style.display = isAuth ? 'block' : 'none';
    if (adminNav) {
        // Show admin nav if role is admin (case-insensitive)
        adminNav.style.display = (userRole === 'admin') ? 'block' : 'none';
    }
}

/**
 * Logout user
 */
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    updateNavigation();
    window.location.href = 'index.html';
}

/**
 * Initialize auth on page load
 */
document.addEventListener('DOMContentLoaded', () => {
    updateNavigation();
    updateCartBadge();
});
