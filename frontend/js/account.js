/**
 * Account page functionality (Login/Register)
 */

document.addEventListener('DOMContentLoaded', () => {
    checkAuthStatus();
    
    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Register form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
});

/**
 * Check authentication status
 */
function checkAuthStatus() {
    if (isLoggedIn()) {
        showUserDashboard();
    } else {
        showLogin();
    }
}

/**
 * Show login form
 */
function showLogin() {
    const loginSection = document.getElementById('loginSection');
    const registerSection = document.getElementById('registerSection');
    const userDashboard = document.getElementById('userDashboard');
    
    if (loginSection) loginSection.style.display = 'block';
    if (registerSection) registerSection.style.display = 'none';
    if (userDashboard) userDashboard.style.display = 'none';
}

/**
 * Show register form
 */
function showRegister() {
    const loginSection = document.getElementById('loginSection');
    const registerSection = document.getElementById('registerSection');
    
    if (loginSection) loginSection.style.display = 'none';
    if (registerSection) registerSection.style.display = 'block';
}

/**
 * Show user dashboard
 */
function showUserDashboard() {
    const loginSection = document.getElementById('loginSection');
    const registerSection = document.getElementById('registerSection');
    const userDashboard = document.getElementById('userDashboard');
    const userEmail = document.getElementById('userEmail');
    
    if (loginSection) loginSection.style.display = 'none';
    if (registerSection) registerSection.style.display = 'none';
    if (userDashboard) userDashboard.style.display = 'block';
    
    // Get email from token (simplified - in production, fetch from API)
    const token = localStorage.getItem('token');
    if (token && userEmail) {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            // Note: Email is not in JWT payload, would need to fetch from API
            userEmail.textContent = 'User';
        } catch (e) {
            userEmail.textContent = 'User';
        }
    }
}

/**
 * Handle login
 */
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        const response = await authAPI.login(email, password);
        
        if (!response || !response.access_token) {
            throw new Error('Invalid response from server');
        }
        
        localStorage.setItem('token', response.access_token);
        localStorage.setItem('userId', response.user_id);
        localStorage.setItem('userRole', response.role);
        
        console.log('Login successful, role:', response.role);
        updateNavigation();
        showToast('Login successful!', 'success');
        
        // Redirect based on role
        setTimeout(() => {
            if (response.role && response.role.toLowerCase() === 'admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'index.html';
            }
        }, 1000);
        
    } catch (error) {
        console.error('Login error:', error);
        console.error('Error details:', error.message);
        showToast(error.message || 'Login failed. Please check your credentials.', 'danger');
    }
}

/**
 * Handle register
 */
async function handleRegister(e) {
    e.preventDefault();
    
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (password !== confirmPassword) {
        showToast('Passwords do not match', 'warning');
        return;
    }
    
    if (password.length < 6) {
        showToast('Password must be at least 6 characters', 'warning');
        return;
    }
    
    try {
        await authAPI.register(email, password);
        showToast('Registration successful! Please login.', 'success');
        
        setTimeout(() => {
            showLogin();
            document.getElementById('loginEmail').value = email;
        }, 1500);
        
    } catch (error) {
        console.error('Registration error:', error);
        showToast(error.message || 'Registration failed', 'danger');
    }
}
