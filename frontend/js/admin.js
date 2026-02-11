/**
 * Admin dashboard functionality
 */

document.addEventListener('DOMContentLoaded', () => {
    checkAdminAccess();
    loadOrders();
    loadMenuItems();
    
    // Add menu item form
    const form = document.getElementById('addMenuItemForm');
    if (form) {
        form.addEventListener('submit', handleAddMenuItem);
    }
    
    // Image preview for add form
    const imageFileInput = document.getElementById('itemImageFile');
    if (imageFileInput) {
        imageFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const preview = document.getElementById('previewImg');
                    const previewDiv = document.getElementById('imagePreview');
                    preview.src = e.target.result;
                    previewDiv.style.display = 'block';
                };
                reader.readAsDataURL(file);
            }
        });
    }
    
    // Image preview for edit form
    const editImageFileInput = document.getElementById('editItemImageFile');
    if (editImageFileInput) {
        editImageFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const preview = document.getElementById('editPreviewImg');
                    preview.src = e.target.result;
                    preview.style.display = 'block';
                };
                reader.readAsDataURL(file);
            }
        });
    }
});

/**
 * Check admin access
 */
function checkAdminAccess() {
    const user = getCurrentUser();
    const storedRole = localStorage.getItem('userRole');
    
    // Check role from token or localStorage (normalize to lowercase)
    const userRole = (user?.role || storedRole || '').toLowerCase();
    
    if (!isLoggedIn() || !user || (userRole !== 'admin' && userRole !== 'ADMIN')) {
        const notAdmin = document.getElementById('notAdmin');
        const adminContent = document.getElementById('adminContent');
        
        if (notAdmin) notAdmin.style.display = 'block';
        if (adminContent) adminContent.style.display = 'none';
        return false;
    }
    
    const notAdmin = document.getElementById('notAdmin');
    const adminContent = document.getElementById('adminContent');
    if (notAdmin) notAdmin.style.display = 'none';
    if (adminContent) adminContent.style.display = 'block';
    
    return true;
}

/**
 * Load orders for admin
 */
async function loadOrders() {
    if (!checkAdminAccess()) return;
    
    const loadingOrders = document.getElementById('loadingOrders');
    const ordersList = document.getElementById('ordersList');
    
    try {
        if (loadingOrders) loadingOrders.style.display = 'block';
        
        const orders = await ordersAPI.getOrders();
        
        if (loadingOrders) loadingOrders.style.display = 'none';
        
        if (ordersList) {
            if (orders.length === 0) {
                ordersList.innerHTML = '<p class="text-center text-muted">No orders yet.</p>';
                return;
            }
            
            ordersList.innerHTML = `
                <table class="table table-hover">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>User ID</th>
                            <th>Items</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Address</th>
                            <th>Phone</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${orders.map(order => createOrderRow(order)).join('')}
                    </tbody>
                </table>
            `;
        }
        
    } catch (error) {
        console.error('Error loading orders:', error);
        if (loadingOrders) loadingOrders.style.display = 'none';
        showToast('Error loading orders', 'danger');
    }
}

/**
 * Create order table row
 */
function createOrderRow(order) {
    const items = order.items_json || [];
    const itemsText = items.map(item => `${item.name} x ${item.quantity}`).join(', ');
    const orderDate = new Date(order.created_at).toLocaleString();
    
    return `
        <tr>
            <td>#${order.id}</td>
            <td>${order.user_id}</td>
            <td><small>${itemsText}</small></td>
            <td>PKR ${order.total_amount.toFixed(2)}</td>
            <td>
                <select class="form-select form-select-sm" onchange="updateOrderStatus(${order.id}, this.value)">
                    <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                    <option value="preparing" ${order.status === 'preparing' ? 'selected' : ''}>Preparing</option>
                    <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                    <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
            </td>
            <td><small>${order.address}</small></td>
            <td>${order.phone}</td>
            <td><small>${orderDate}</small></td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="viewOrder(${order.id})">
                    <i class="bi bi-eye"></i>
                </button>
            </td>
        </tr>
    `;
}

/**
 * Update order status
 */
async function updateOrderStatus(orderId, status) {
    try {
        await ordersAPI.updateStatus(orderId, status);
        showToast(`Order #${orderId} status updated to ${status}`, 'success');
        loadOrders(); // Reload orders
    } catch (error) {
        console.error('Error updating order status:', error);
        showToast('Error updating order status', 'danger');
        loadOrders(); // Reload to reset dropdown
    }
}

/**
 * View order details
 */
function viewOrder(orderId) {
    // Could open a modal or navigate to order details page
    showToast(`Viewing order #${orderId}`, 'info');
}

/**
 * Load menu items for admin
 */
async function loadMenuItems() {
    if (!checkAdminAccess()) return;
    
    const loadingMenu = document.getElementById('loadingMenu');
    const menuItemsList = document.getElementById('menuItemsList');
    
    try {
        if (loadingMenu) loadingMenu.style.display = 'block';
        
        const items = await menuAPI.getItems();
        
        if (loadingMenu) loadingMenu.style.display = 'none';
        
        if (menuItemsList) {
            if (items.length === 0) {
                menuItemsList.innerHTML = '<p class="text-center text-muted">No menu items yet.</p>';
                return;
            }
            
            menuItemsList.innerHTML = items.map(item => createMenuItemAdminCard(item)).join('');
        }
        
    } catch (error) {
        console.error('Error loading menu items:', error);
        if (loadingMenu) loadingMenu.style.display = 'none';
        showToast('Error loading menu items', 'danger');
    }
}

/**
 * Create menu item admin card
 */
function createMenuItemAdminCard(item) {
    // Handle both relative paths and full URLs
    let imageSrc = item.image_url;
    if (imageSrc) {
        if (imageSrc.startsWith('/static/')) {
            imageSrc = `${API_BASE_URL}${imageSrc}`;
        } else if (imageSrc.startsWith('data:image')) {
            // Base64 image - use as is
            imageSrc = imageSrc;
        } else if (!imageSrc.startsWith('http')) {
            // Relative URL - make absolute
            imageSrc = `${API_BASE_URL}${imageSrc}`;
        }
    }
    
    const imageDisplay = imageSrc 
        ? `<img src="${imageSrc}" alt="${item.name}" class="card-img-top" style="height: 150px; object-fit: cover; width: 100%;" onerror="this.onerror=null; this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='flex';">`
        : '';
    
    const fallbackDisplay = `<div class="card-img-top bg-light d-flex align-items-center justify-content-center" style="height: 150px; display: ${imageSrc ? 'none' : 'flex'};">
        <i class="bi bi-image display-4 text-muted"></i>
    </div>`;
    
    return `
        <div class="col-md-6 col-lg-4">
            <div class="card h-100">
                ${imageDisplay}
                ${fallbackDisplay}
                <div class="card-body">
                    <h6 class="card-title">${item.name}</h6>
                    <p class="card-text text-muted small">${item.description || ''}</p>
                    <p class="mb-2">
                        <span class="badge bg-secondary">${item.category}</span>
                        <span class="badge ${item.is_available === 'true' ? 'bg-success' : 'bg-danger'}">
                            ${item.is_available === 'true' ? 'Available' : 'Unavailable'}
                        </span>
                    </p>
                    <p class="h5 text-primary mb-3">PKR ${item.price}</p>
                    <button class="btn btn-sm btn-warning" onclick="editMenuItem(${item.id})">
                        <i class="bi bi-pencil"></i> Edit
                    </button>
                </div>
            </div>
        </div>
    `;
}

/**
 * Upload image file to server
 */
async function uploadImageFile(file) {
    const formData = new FormData();
    formData.append('file', file);
    
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/upload-image`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        },
        body: formData
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Image upload failed');
    }
    
    const data = await response.json();
    return data.url;
}

/**
 * Handle add menu item
 */
async function handleAddMenuItem(e) {
    e.preventDefault();
    
    const name = document.getElementById('itemName').value;
    const description = document.getElementById('itemDescription').value;
    const price = parseFloat(document.getElementById('itemPrice').value);
    const category = document.getElementById('itemCategory').value;
    const isAvailable = document.getElementById('itemAvailable').value;
    const imageUrl = document.getElementById('itemImageUrl').value;
    const imageFile = document.getElementById('itemImageFile').files[0];
    
    let finalImageUrl = imageUrl;
    
    // If file is uploaded, upload to server
    if (imageFile) {
        try {
            const placeOrderBtn = document.querySelector('#addMenuItemForm button[type="submit"]');
            if (placeOrderBtn) {
                placeOrderBtn.disabled = true;
                placeOrderBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Uploading...';
            }
            
            finalImageUrl = await uploadImageFile(imageFile);
            showToast('Image uploaded successfully!', 'success');
        } catch (error) {
            console.error('Error uploading image:', error);
            showToast(error.message || 'Error uploading image', 'danger');
            const placeOrderBtn = document.querySelector('#addMenuItemForm button[type="submit"]');
            if (placeOrderBtn) {
                placeOrderBtn.disabled = false;
                placeOrderBtn.innerHTML = '<i class="bi bi-plus-circle"></i> Add Item';
            }
            return;
        }
    }
    
    try {
        await menuAPI.addItem({
            name: name,
            description: description,
            price: price,
            category: category,
            is_available: isAvailable,
            image_url: finalImageUrl || null,
        });
        
        showToast('Menu item added successfully!', 'success');
        document.getElementById('addMenuItemForm').reset();
        document.getElementById('imagePreview').style.display = 'none';
        loadMenuItems();
        
        const placeOrderBtn = document.querySelector('#addMenuItemForm button[type="submit"]');
        if (placeOrderBtn) {
            placeOrderBtn.disabled = false;
            placeOrderBtn.innerHTML = '<i class="bi bi-plus-circle"></i> Add Item';
        }
        
    } catch (error) {
        console.error('Error adding menu item:', error);
        showToast(error.message || 'Error adding menu item', 'danger');
        const placeOrderBtn = document.querySelector('#addMenuItemForm button[type="submit"]');
        if (placeOrderBtn) {
            placeOrderBtn.disabled = false;
            placeOrderBtn.innerHTML = '<i class="bi bi-plus-circle"></i> Add Item';
        }
    }
}

/**
 * Edit menu item - open modal with item data
 */
async function editMenuItem(itemId) {
    try {
        const item = await menuAPI.getItem(itemId);
        
        // Fill edit form
        document.getElementById('editItemId').value = item.id;
        document.getElementById('editItemName').value = item.name;
        document.getElementById('editItemDescription').value = item.description || '';
        document.getElementById('editItemPrice').value = item.price;
        document.getElementById('editItemCategory').value = item.category;
        document.getElementById('editItemAvailable').value = item.is_available;
        document.getElementById('editItemImageUrl').value = item.image_url || '';
        
        // Show current image if exists
        const previewImg = document.getElementById('editPreviewImg');
        if (item.image_url) {
            let imageSrc = item.image_url;
            if (imageSrc.startsWith('/static/')) {
                imageSrc = `${API_BASE_URL}${imageSrc}`;
            }
            previewImg.src = imageSrc;
            previewImg.style.display = 'block';
            previewImg.onerror = function() {
                this.style.display = 'none';
            };
        } else {
            previewImg.style.display = 'none';
        }
        
        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('editMenuItemModal'));
        modal.show();
        
    } catch (error) {
        console.error('Error loading menu item:', error);
        showToast('Error loading menu item', 'danger');
    }
}

/**
 * Save edited menu item
 */
async function saveEditMenuItem() {
    const itemId = parseInt(document.getElementById('editItemId').value);
    const name = document.getElementById('editItemName').value;
    const description = document.getElementById('editItemDescription').value;
    const price = parseFloat(document.getElementById('editItemPrice').value);
    const category = document.getElementById('editItemCategory').value;
    const isAvailable = document.getElementById('editItemAvailable').value;
    const imageUrl = document.getElementById('editItemImageUrl').value;
    const imageFile = document.getElementById('editItemImageFile').files[0];
    
    let finalImageUrl = imageUrl;
    
    // If new file is uploaded, upload to server
    if (imageFile) {
        try {
            const saveBtn = document.querySelector('#editMenuItemModal .btn-warning');
            if (saveBtn) {
                saveBtn.disabled = true;
                saveBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Uploading...';
            }
            
            finalImageUrl = await uploadImageFile(imageFile);
            showToast('Image uploaded successfully!', 'success');
        } catch (error) {
            console.error('Error uploading image:', error);
            showToast(error.message || 'Error uploading image', 'danger');
            const saveBtn = document.querySelector('#editMenuItemModal .btn-warning');
            if (saveBtn) {
                saveBtn.disabled = false;
                saveBtn.innerHTML = '<i class="bi bi-save"></i> Save Changes';
            }
            return;
        }
    }
    
    try {
        await menuAPI.updateItem(itemId, {
            name: name,
            description: description,
            price: price,
            category: category,
            is_available: isAvailable,
            image_url: finalImageUrl || null,
        });
        
        showToast('Menu item updated successfully!', 'success');
        bootstrap.Modal.getInstance(document.getElementById('editMenuItemModal')).hide();
        loadMenuItems();
        
        const saveBtn = document.querySelector('#editMenuItemModal .btn-warning');
        if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.innerHTML = '<i class="bi bi-save"></i> Save Changes';
        }
        
    } catch (error) {
        console.error('Error updating menu item:', error);
        showToast(error.message || 'Error updating menu item', 'danger');
        const saveBtn = document.querySelector('#editMenuItemModal .btn-warning');
        if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.innerHTML = '<i class="bi bi-save"></i> Save Changes';
        }
    }
}
