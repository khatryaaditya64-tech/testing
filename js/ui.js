/* js/ui.js */

// Global UI controllers
const UI = {
  // Init Theme setting
  initTheme: function() {
    const savedTheme = localStorage.getItem('aura_theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    this.updateThemeIcons(savedTheme);
  },

  // Toggle Theme between Light/Dark
  toggleTheme: function() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('aura_theme', newTheme);
    this.updateThemeIcons(newTheme);
    this.showToast(`Switched to ${newTheme} mode`, 'success');
  },

  // Update theme icons (sun / moon)
  updateThemeIcons: function(theme) {
    const themeBtn = document.getElementById('theme-toggle');
    if (!themeBtn) return;
    
    if (theme === 'dark') {
      themeBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="5"></circle>
          <line x1="12" y1="1" x2="12" y2="3"></line>
          <line x1="12" y1="21" x2="12" y2="23"></line>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
          <line x1="1" y1="12" x2="3" y2="12"></line>
          <line x1="21" y1="12" x2="23" y2="12"></line>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
        </svg>
      `;
    } else {
      themeBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
        </svg>
      `;
    }
  },

  // Toast Notification System
  showToast: function(message, type = 'default') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = '';
    if (type === 'success') {
      icon = `
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      `;
    } else if (type === 'error') {
      icon = `
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="15" y1="9" x2="9" y2="15"></line>
          <line x1="9" y1="9" x2="15" y2="15"></line>
        </svg>
      `;
    }

    toast.innerHTML = `${icon} <span>${message}</span>`;
    container.appendChild(toast);

    // Auto-remove after duration
    setTimeout(() => {
      toast.classList.add('fade-out');
      toast.addEventListener('animationend', () => {
        toast.remove();
      });
    }, 3000);
  },

  // Toggle Cart Slide-out Drawer
  toggleCartDrawer: function(show) {
    const overlay = document.getElementById('cart-drawer-overlay');
    if (!overlay) return;

    if (show) {
      overlay.classList.add('active');
      document.body.style.overflow = 'hidden'; // Lock background scrolling
    } else {
      overlay.classList.remove('active');
      document.body.style.overflow = ''; // Unlock scrolling
    }
  },

  // Update navbar count badges and update cart drawer content
  renderCart: function() {
    const cart = getCart();
    const totals = getCartTotals();
    
    // Update badge counts in Nav (desktop & mobile)
    const cartBadges = document.querySelectorAll('.cart-badge');
    cartBadges.forEach(badge => {
      badge.textContent = totals.itemCount;
      badge.style.display = totals.itemCount > 0 ? 'flex' : 'none';
    });

    // Update Drawer Elements
    const itemsContainer = document.getElementById('cart-items-container');
    const subtotalEl = document.getElementById('cart-subtotal');
    const shippingEl = document.getElementById('cart-shipping');
    const taxEl = document.getElementById('cart-tax');
    const totalEl = document.getElementById('cart-total');
    const freeShippingProgress = document.getElementById('shipping-progress-text');
    const progressFill = document.getElementById('shipping-progress-fill');

    if (!itemsContainer) return; // If on a page without a drawer setup

    // Subtotal, tax, shipping, total renders
    if (subtotalEl) subtotalEl.textContent = `$${totals.subtotal}`;
    if (shippingEl) shippingEl.textContent = totals.shipping == 0 ? 'Free' : `$${totals.shipping}`;
    if (taxEl) taxEl.textContent = `$${totals.tax}`;
    if (totalEl) totalEl.textContent = `$${totals.total}`;

    // Free shipping progress bar
    if (freeShippingProgress && progressFill) {
      const subtotalNum = parseFloat(totals.subtotal);
      if (totals.itemCount === 0) {
        freeShippingProgress.textContent = `Add items to get free shipping (Orders over $${totals.freeShippingThreshold})`;
        progressFill.style.width = '0%';
      } else if (subtotalNum >= totals.freeShippingThreshold) {
        freeShippingProgress.textContent = "🎉 You've unlocked Free Shipping!";
        progressFill.style.width = '100%';
        progressFill.style.backgroundColor = 'var(--color-success)';
      } else {
        const remaining = (totals.freeShippingThreshold - subtotalNum).toFixed(2);
        freeShippingProgress.textContent = `Add $${remaining} more for Free Shipping`;
        const percentage = Math.min((subtotalNum / totals.freeShippingThreshold) * 100, 100);
        progressFill.style.width = `${percentage}%`;
        progressFill.style.backgroundColor = 'var(--color-rose)';
      }
    }

    // Render cart items list or empty state
    if (cart.length === 0) {
      itemsContainer.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
          </div>
          <p>Your cart is empty.</p>
          <a href="#" class="btn btn-secondary" onclick="UI.toggleCartDrawer(false); return false;">Start Shopping</a>
        </div>
      `;
      // Disable checkout button
      const checkoutBtn = document.getElementById('checkout-btn');
      if (checkoutBtn) checkoutBtn.disabled = true;
    } else {
      itemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}" data-size="${item.size}" data-color="${item.color}">
          <img src="assets/images/${item.image}" alt="${item.name}" class="cart-item-img">
          <div class="cart-item-info">
            <div>
              <div class="cart-item-title">${item.name}</div>
              <div class="cart-item-meta">Variant: ${item.size} / ${item.color}</div>
            </div>
            <div class="cart-item-price-qty">
              <div class="qty-selector">
                <button class="qty-btn dec" onclick="UI.handleCartQtyChange(${item.id}, '${item.size}', '${item.color}', -1)">-</button>
                <input type="text" class="qty-input" value="${item.qty}" readonly>
                <button class="qty-btn inc" onclick="UI.handleCartQtyChange(${item.id}, '${item.size}', '${item.color}', 1)">+</button>
              </div>
              <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
            </div>
            <button class="cart-item-remove" onclick="UI.handleRemoveFromCart(${item.id}, '${item.size}', '${item.color}')">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
              Remove
            </button>
          </div>
        </div>
      `).join('');
      
      const checkoutBtn = document.getElementById('checkout-btn');
      if (checkoutBtn) checkoutBtn.disabled = false;
    }
  },

  // Handlers linked to inline onclick events for simplification
  handleCartQtyChange: function(id, size, color, direction) {
    const cart = getCart();
    const item = cart.find(item => item.id === id && item.size === size && item.color === color);
    if (item) {
      const newQty = item.qty + direction;
      updateCartQty(id, newQty, size, color);
      if (newQty > item.maxStock && direction > 0) {
        this.showToast(`Only ${item.maxStock} pieces left in stock`, 'error');
      }
    }
  },

  handleRemoveFromCart: function(id, size, color) {
    removeFromCart(id, size, color);
    this.showToast('Item removed from cart', 'success');
  },

  // Update wishlist badges in header
  renderWishlist: function() {
    const list = getWishlist();
    const wishlistBadges = document.querySelectorAll('.wishlist-badge');
    
    wishlistBadges.forEach(badge => {
      badge.textContent = list.length;
      badge.style.display = list.length > 0 ? 'flex' : 'none';
    });

    // Update active class on card wishlist heart buttons
    const hearts = document.querySelectorAll('.wishlist-toggle-btn');
    hearts.forEach(btn => {
      const id = parseInt(btn.getAttribute('data-id'));
      if (list.includes(id)) {
        btn.classList.add('active');
        btn.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        `;
      } else {
        btn.classList.remove('active');
        btn.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        `;
      }
    });
  }
};

// Listen to custom updates globally
window.addEventListener('aura-cart-updated', () => {
  UI.renderCart();
});

window.addEventListener('aura-wishlist-updated', () => {
  UI.renderWishlist();
});
