/**
 * Homepage functionality
 */

document.addEventListener('DOMContentLoaded', async () => {
    try {
        console.log('Loading popular items, API_BASE_URL:', API_BASE_URL);
        // Load popular items (first 6 items)
        const items = await menuAPI.getItems();
        console.log('Items loaded:', items.length);
        const popularItems = items.slice(0, 6);
        
        const container = document.getElementById('popularItems');
        if (container && popularItems.length > 0) {
            container.innerHTML = popularItems.map(item => {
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
                    <div class="col-md-4 mb-4">
                        <div class="card menu-item-card h-100">
                            ${imageDisplay}
                            ${fallbackDisplay}
                            <div class="card-body">
                                <h5 class="card-title">${item.name}</h5>
                                <p class="card-text text-muted">${item.description || ''}</p>
                                <div class="d-flex justify-content-between align-items-center">
                                    <span class="h5 mb-0 text-primary">PKR ${item.price}</span>
                                    <button class="btn btn-primary btn-sm" onclick="addToCartFromHome(${item.id}, '${item.name}', ${item.price})">
                                        <i class="bi bi-cart-plus"></i> Add
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        } else if (container) {
            container.innerHTML = '<div class="col-12"><p class="text-center text-muted">No menu items available. Please check if database is seeded.</p></div>';
        }
    } catch (error) {
        console.error('Error loading popular items:', error);
        console.error('Error message:', error.message);
        const container = document.getElementById('popularItems');
        if (container) {
            container.innerHTML = `<div class="col-12"><p class="text-center text-danger">Error loading menu: ${error.message || 'Please check console and ensure backend is running'}</p></div>`;
        }
    }
});

/**
 * Add item to cart from homepage
 */
async function addToCartFromHome(menuItemId, name, price) {
    try {
        addToCart(menuItemId, name, price, 1);
        showToast(`${name} added to cart!`, 'success');
    } catch (error) {
        showToast('Error adding item to cart', 'danger');
    }
}
