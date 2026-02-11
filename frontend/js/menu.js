/**
 * Menu page functionality
 */

let allMenuItems = [];
let currentCategory = '';

document.addEventListener('DOMContentLoaded', async () => {
    await loadMenuItems();
});

/**
 * Load menu items
 */
async function loadMenuItems(category = '') {
    const spinner = document.getElementById('loadingSpinner');
    const container = document.getElementById('menuItems');
    
    try {
        if (spinner) spinner.style.display = 'block';
        if (container) container.innerHTML = '';
        
        console.log('Loading menu items, API_BASE_URL:', API_BASE_URL);
        const items = await menuAPI.getItems(category);
        console.log('Menu items loaded:', items.length);
        
        allMenuItems = items;
        
        if (spinner) spinner.style.display = 'none';
        
        if (container && items.length > 0) {
            container.innerHTML = items.map(item => createMenuItemCard(item)).join('');
        } else if (container) {
            container.innerHTML = '<div class="col-12"><p class="text-center text-muted">No items found. Please add menu items from admin panel.</p></div>';
        }
    } catch (error) {
        console.error('Error loading menu items:', error);
        console.error('Error message:', error.message);
        if (spinner) spinner.style.display = 'none';
        if (container) {
            container.innerHTML = `<div class="col-12"><p class="text-center text-danger">Error loading menu items: ${error.message || 'Unknown error'}</p></div>`;
        }
        showToast(`Error loading menu items: ${error.message || 'Please check console'}`, 'danger');
    }
}

/**
 * Create menu item card HTML
 */
function createMenuItemCard(item) {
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
        ? `<img src="${imageSrc}" alt="${item.name}" class="card-img-top" style="height: 200px; object-fit: cover; width: 100%;" onerror="this.onerror=null; this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='flex';">`
        : '';
    
    const fallbackDisplay = `<div class="menu-item-image" style="height: 200px; display: ${imageSrc ? 'none' : 'flex'}; align-items: center; justify-content: center; background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);">
        <i class="bi bi-egg-fried display-4 text-muted"></i>
    </div>`;
    
    return `
        <div class="col-md-6 col-lg-4">
            <div class="card menu-item-card h-100">
                ${imageDisplay}
                ${fallbackDisplay}
                <div class="card-body">
                    <span class="badge bg-secondary mb-2">${item.category}</span>
                    <h5 class="card-title">${item.name}</h5>
                    <p class="card-text text-muted">${item.description || ''}</p>
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="h5 mb-0 text-primary">PKR ${item.price}</span>
                        <button class="btn btn-primary" onclick="addToCartFromMenu(${item.id}, '${item.name.replace(/'/g, "\\'")}', ${item.price})">
                            <i class="bi bi-cart-plus"></i> Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Filter menu by category
 */
function filterCategory(category) {
    currentCategory = category;
    
    // Update active button
    document.querySelectorAll('.btn-group .btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    loadMenuItems(category);
}

/**
 * Add item to cart from menu page
 */
function addToCartFromMenu(menuItemId, name, price) {
    try {
        addToCart(menuItemId, name, price, 1);
        showToast(`${name} added to cart!`, 'success');
    } catch (error) {
        showToast('Error adding item to cart', 'danger');
    }
}
