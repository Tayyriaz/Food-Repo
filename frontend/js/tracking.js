/**
 * Order tracking page with SocketIO real-time updates
 */

let socket = null;

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadOrders();
    connectSocket();
});

/**
 * Check authentication
 */
function checkAuth() {
    if (!isLoggedIn()) {
        const notLoggedIn = document.getElementById('notLoggedIn');
        const ordersList = document.getElementById('ordersList');
        if (notLoggedIn) notLoggedIn.style.display = 'block';
        if (ordersList) ordersList.style.display = 'none';
        return;
    }
}

/**
 * Connect to SocketIO
 */
function connectSocket() {
    if (!isLoggedIn()) return;
    
    const token = localStorage.getItem('token');
    if (!token) return;
    
    try {
        socket = io(API_BASE_URL, {
            auth: { token: token },
            transports: ['websocket', 'polling']
        });
        
        socket.on('connect', () => {
            console.log('Connected to server');
        });
        
        socket.on('connected', (data) => {
            console.log('Socket connected:', data);
        });
        
        socket.on('order_update', (data) => {
            console.log('Order update received:', data);
            showToast(`Order #${data.order_id} status: ${data.status}`, 'info');
            loadOrders(); // Reload orders
        });
        
        socket.on('error', (data) => {
            console.error('Socket error:', data);
        });
        
        socket.on('disconnect', () => {
            console.log('Disconnected from server');
        });
        
    } catch (error) {
        console.error('Socket connection error:', error);
    }
}

/**
 * Load user orders
 */
async function loadOrders() {
    if (!isLoggedIn()) return;
    
    const loadingSpinner = document.getElementById('loadingSpinner');
    const ordersList = document.getElementById('ordersList');
    const noOrders = document.getElementById('noOrders');
    
    try {
        if (loadingSpinner) loadingSpinner.style.display = 'block';
        if (ordersList) ordersList.innerHTML = '';
        
        const orders = await ordersAPI.getOrders();
        
        if (loadingSpinner) loadingSpinner.style.display = 'none';
        
        if (orders.length === 0) {
            if (noOrders) noOrders.style.display = 'block';
            if (ordersList) ordersList.style.display = 'none';
            return;
        }
        
        if (noOrders) noOrders.style.display = 'none';
        if (ordersList) ordersList.style.display = 'flex';
        
        // Join socket rooms for each order
        orders.forEach(order => {
            if (socket) {
                socket.emit('join_order_room', { order_id: order.id });
            }
        });
        
        if (ordersList) {
            ordersList.innerHTML = orders.map(order => createOrderCard(order)).join('');
        }
        
    } catch (error) {
        console.error('Error loading orders:', error);
        if (loadingSpinner) loadingSpinner.style.display = 'none';
        showToast('Error loading orders', 'danger');
    }
}

/**
 * Create order card HTML
 */
function createOrderCard(order) {
    const statusClass = {
        'pending': 'warning',
        'preparing': 'info',
        'delivered': 'success',
        'cancelled': 'danger'
    }[order.status] || 'secondary';
    
    const items = order.items_json || [];
    const orderDate = new Date(order.created_at).toLocaleString();
    
    return `
        <div class="col-md-6 mb-4">
            <div class="card shadow-sm">
                <div class="card-header bg-${statusClass} text-white">
                    <div class="d-flex justify-content-between align-items-center">
                        <h5 class="mb-0">Order #${order.id}</h5>
                        <span class="badge bg-light text-dark">${order.status.toUpperCase()}</span>
                    </div>
                </div>
                <div class="card-body">
                    <p class="text-muted mb-2"><small>Placed on: ${orderDate}</small></p>
                    <p class="mb-2"><strong>Address:</strong> ${order.address}</p>
                    <p class="mb-3"><strong>Phone:</strong> ${order.phone}</p>
                    
                    <h6>Items:</h6>
                    <ul class="list-unstyled mb-3">
                        ${items.map(item => `
                            <li class="d-flex justify-content-between">
                                <span>${item.name} x ${item.quantity}</span>
                                <span>PKR ${item.total.toFixed(2)}</span>
                            </li>
                        `).join('')}
                    </ul>
                    
                    <hr>
                    <div class="d-flex justify-content-between align-items-center">
                        <strong>Total: PKR ${order.total_amount.toFixed(2)}</strong>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (socket) {
        socket.disconnect();
    }
});
