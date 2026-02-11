/**
 * API utility functions for Ghar Ka Khana
 */

// API Base URL - automatically detect production or development
// You can also set this via window.API_BASE_URL or environment variable
const API_BASE_URL = (() => {
    // Check if API_BASE_URL is set globally (useful for deployment)
    if (window.API_BASE_URL) {
        return window.API_BASE_URL;
    }
    
    // Check meta tag for API URL
    const apiUrlMeta = document.querySelector('meta[name="api-base-url"]');
    if (apiUrlMeta && apiUrlMeta.getAttribute('content')) {
        return apiUrlMeta.getAttribute('content');
    }
    
    // If running on Render or production domain
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
        // Check if we're on Render static site - backend might be different domain
        // Try to detect backend URL from common Render patterns
        const hostname = window.location.hostname;
        
        // If frontend is on render.com, backend might be on different subdomain
        // Example: frontend: ghar-ka-khana-frontend.onrender.com
        //          backend:  ghar-ka-khana-api.onrender.com
        if (hostname.includes('onrender.com')) {
            // Try to construct backend URL from frontend URL
            const frontendName = hostname.split('.')[0];
            // Common pattern: frontend-name -> api-name
            const backendName = frontendName.replace('-frontend', '-api').replace('frontend', 'api');
            const backendUrl = `https://${backendName}.onrender.com`;
            
            // Log for debugging
            console.log('Detected Render deployment, trying backend URL:', backendUrl);
            
            // Return constructed URL (user should set meta tag for exact URL)
            // For now, return same origin and let user set meta tag
            return window.location.origin;
        }
        
        // Use same origin for production (if frontend is served from same domain)
        return window.location.origin;
    }
    // Development - use localhost
    return 'http://localhost:8000';
})();

/**
 * Make API request with authentication
 */
async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
        },
    };
    
    if (token) {
        defaultOptions.headers['Authorization'] = `Bearer ${token}`;
    }
    
    const config = {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...options.headers,
        },
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        
        // Check if response is JSON
        let data;
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            data = await response.json();
        } else {
            const text = await response.text();
            throw new Error(`Server returned non-JSON: ${text.substring(0, 100)}`);
        }
        
        if (!response.ok) {
            throw new Error(data.detail || data.message || 'Request failed');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        console.error('Endpoint:', `${API_BASE_URL}${endpoint}`);
        console.error('Error details:', error.message);
        throw error;
    }
}

/**
 * Auth API functions
 */
const authAPI = {
    register: async (email, password) => {
        return apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
    },
    
    login: async (email, password) => {
        return apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
    },
};

/**
 * Menu API functions
 */
const menuAPI = {
    getItems: async (category = null) => {
        const endpoint = category ? `/menu/get?category=${category}` : '/menu/get';
        return apiRequest(endpoint);
    },
    
    getItem: async (id) => {
        return apiRequest(`/menu/get/${id}`);
    },
    
    addItem: async (itemData) => {
        return apiRequest('/menu/add', {
            method: 'POST',
            body: JSON.stringify(itemData),
        });
    },
    
    updateItem: async (id, itemData) => {
        return apiRequest(`/menu/update/${id}`, {
            method: 'PUT',
            body: JSON.stringify(itemData),
        });
    },
};

/**
 * Orders API functions
 */
const ordersAPI = {
    placeOrder: async (orderData) => {
        return apiRequest('/orders/place', {
            method: 'POST',
            body: JSON.stringify(orderData),
        });
    },
    
    getOrders: async () => {
        return apiRequest('/orders/get');
    },
    
    getOrder: async (id) => {
        return apiRequest(`/orders/get/${id}`);
    },
    
    updateStatus: async (id, status) => {
        return apiRequest(`/orders/update-status/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ status }),
        });
    },
};

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer') || createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${type} border-0`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">${message}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    
    toastContainer.appendChild(toast);
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
    
    toast.addEventListener('hidden.bs.toast', () => {
        toast.remove();
    });
}

/**
 * Create toast container if it doesn't exist
 */
function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
    return container;
}
