/* js/main.js */

// Global state for search debounce
let searchTimeout;

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Theme
  UI.initTheme();
  
  // Set up event listeners
  setupGlobalEvents();

  // Route page on load
  routePage();
});

// Watch browser back/forward buttons
window.addEventListener('popstate', () => {
  routePage();
});

// Routing implementation
function routePage() {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('product');

  // Check if we are on index.html or product.html
  const isProductPage = window.location.pathname.endsWith('product.html');

  if (isProductPage) {
    // If on static product.html, fetch ID from '?id=X'
    const id = params.get('id');
    if (id) {
      renderProductDetailView(id, true);
    } else {
      // Fallback if no ID, redirect home
      window.location.href = 'index.html';
    }
  } else {
    // SPA on index.html
    const homeView = document.getElementById('home-view');
    const productView = document.getElementById('product-view');

    if (productId) {
      if (homeView) homeView.style.display = 'none';
      if (productView) {
        productView.style.display = 'block';
        renderProductDetailView(productId, false);
      }
      window.scrollTo(0, 0);
    } else {
      if (productView) productView.style.display = 'none';
      if (homeView) {
        homeView.style.display = 'block';
        // Render home page contents
        renderProductGrid(getAllProducts());
        setupFilterButtons();
      }
      window.scrollTo(0, 0);
    }
  }

  // Trigger counts updates
  UI.renderCart();
  UI.renderWishlist();
}

// Global UI listeners
function setupGlobalEvents() {
  // Hamburger Menu
  const hamburger = document.getElementById('hamburger-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      mobileMenu.classList.toggle('active');
    });

    // Close mobile menu on clicking links
    mobileMenu.querySelectorAll('.mobile-menu-link').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('active');
      });
    });
  }

  // Header Scroll Blur
  const header = document.querySelector('.header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Theme Toggle Button
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      UI.toggleTheme();
    });
  }

  // Cart Drawer open/close buttons
  const cartTrigger = document.getElementById('cart-trigger');
  const cartTriggerMobile = document.getElementById('cart-trigger-mobile');
  const cartClose = document.getElementById('cart-close');
  const cartOverlay = document.getElementById('cart-drawer-overlay');

  if (cartTrigger) cartTrigger.addEventListener('click', (e) => { e.preventDefault(); UI.toggleCartDrawer(true); });
  if (cartTriggerMobile) cartTriggerMobile.addEventListener('click', (e) => { e.preventDefault(); UI.toggleCartDrawer(true); });
  if (cartClose) cartClose.addEventListener('click', () => UI.toggleCartDrawer(false));
  if (cartOverlay) {
    cartOverlay.addEventListener('click', (e) => {
      if (e.target === cartOverlay) UI.toggleCartDrawer(false);
    });
  }

  // Expandable Search Bar
  const searchBtn = document.getElementById('search-btn');
  const searchContainer = document.getElementById('search-container');
  const searchInput = document.getElementById('search-input');

  if (searchBtn && searchContainer && searchInput) {
    searchBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      searchContainer.classList.toggle('active');
      if (searchContainer.classList.contains('active')) {
        searchInput.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (!searchContainer.contains(e.target) && searchContainer.classList.contains('active')) {
        searchContainer.classList.remove('active');
      }
    });

    // Real-time Search filtering (with 300ms debounce)
    searchInput.addEventListener('input', (e) => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        const filtered = searchProducts(e.target.value);
        renderProductGrid(filtered);
      }, 300);
    });
  }

  // Newsletter Signup validation
  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = newsletterForm.querySelector('input[type="email"]');
      const submitBtn = newsletterForm.querySelector('button');
      if (!emailInput) return;

      const email = emailInput.value.trim();
      submitBtn.disabled = true;
      submitBtn.textContent = 'Subscribing...';

      MockAPI.subscribeNewsletter(email)
        .then(res => {
          UI.showToast(res.message, 'success');
          emailInput.value = '';
        })
        .catch(err => {
          UI.showToast(err.message, 'error');
        })
        .finally(() => {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Subscribe';
        });
    });
  }

  // Intercept links to trigger single page transitions
  document.addEventListener('click', (e) => {
    const targetLink = e.target.closest('.spa-link');
    if (targetLink) {
      e.preventDefault();
      const href = targetLink.getAttribute('href');
      const params = new URL(href, window.location.origin).searchParams;
      const productId = params.get('product');
      
      if (productId) {
        history.pushState(null, '', `?product=${productId}`);
      } else {
        history.pushState(null, '', 'index.html');
      }
      routePage();
    }
  });

  // Drawer Checkout Submission Action
  const checkoutBtn = document.getElementById('checkout-btn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      handleCheckoutFlow();
    });
  }
}

// Render dynamic product list inside home view
function renderProductGrid(productsList) {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  if (productsList.length === 0) {
    grid.innerHTML = `
      <div class="text-center" style="grid-column: 1/-1; padding: var(--spacing-xl) 0;">
        <p>No products found matching your criteria.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = productsList.map(prod => {
    const isSale = prod.sale_price !== null;
    const currentPrice = isSale ? prod.sale_price : prod.price;
    const isOut = prod.stock === 0;
    const inWish = isInWishlist(prod.id);

    return `
      <article class="product-card">
        <div class="product-card-img-wrapper">
          <a href="product.html?id=${prod.id}" class="spa-link" data-id="${prod.id}">
            <img src="assets/images/${prod.image}" alt="${prod.name}" class="product-card-img" loading="lazy">
          </a>
          <div class="product-card-badges">
            ${isSale ? `<span class="badge badge-sale">Sale</span>` : ''}
            ${isOut ? `<span class="badge badge-out">Out of stock</span>` : `<span class="badge badge-stock">In Stock</span>`}
          </div>
          <button class="wishlist-toggle-btn ${inWish ? 'active' : ''}" data-id="${prod.id}" onclick="handleWishlistClick(${prod.id})" aria-label="Toggle Wishlist">
            ${inWish ? `
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            ` : `
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            `}
          </button>
        </div>
        <div class="product-card-content">
          <span class="product-card-category">${prod.category}</span>
          <h3 class="product-card-title">
            <a href="product.html?id=${prod.id}" class="spa-link" data-id="${prod.id}">${prod.name}</a>
          </h3>
          <div class="product-card-price-row">
            <span class="price-current">$${currentPrice.toFixed(2)}</span>
            ${isSale ? `<span class="price-original">$${prod.price.toFixed(2)}</span>` : ''}
          </div>
          <div class="product-card-footer">
            <button class="btn btn-secondary btn-full" ${isOut ? 'disabled' : ''} onclick="handleQuickAdd(${prod.id})">
              ${isOut ? 'Sold Out' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

// Category filter toggle configurations
function setupFilterButtons() {
  const filtersContainer = document.getElementById('category-filters');
  if (!filtersContainer) return;

  const buttons = filtersContainer.querySelectorAll('.filter-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle active states
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const category = btn.getAttribute('data-category');
      const filtered = getProductsByCategory(category);
      renderProductGrid(filtered);
    });
  });
}

// Add Wishlist from grid card
window.handleWishlistClick = function(id) {
  const res = toggleWishlist(id);
  if (res.added) {
    UI.showToast(res.message, 'success');
  } else {
    UI.showToast(res.message, 'default');
  }
};

// Quick Add from Grid Cards
window.handleQuickAdd = function(id) {
  const res = addToCart(id, 1, 'Default', 'Default');
  if (res.success) {
    UI.showToast(res.message, 'success');
    UI.toggleCartDrawer(true);
  } else {
    UI.showToast(res.message, 'error');
  }
};

// Render Product detailed view
function renderProductDetailView(id, isStaticPage = false) {
  const product = getProductById(id);
  const detailsContainer = document.getElementById('product-detail-content');
  
  if (!product || !detailsContainer) {
    detailsContainer.innerHTML = `<div class="text-center"><p>Product not found.</p></div>`;
    return;
  }

  // Update Breadcrumbs
  const categoryLink = isStaticPage ? `index.html` : `#`;
  const breadcrumbsList = document.querySelector('.breadcrumbs');
  if (breadcrumbsList) {
    breadcrumbsList.innerHTML = `
      <li><a href="${isStaticPage ? 'index.html' : 'index.html'}" class="${isStaticPage ? '' : 'spa-link'}">Home</a></li>
      <li><a href="#" class="category-breadcrumb-link" data-category="${product.category}">${product.category}</a></li>
      <li>${product.name}</li>
    `;
  }

  const isSale = product.sale_price !== null;
  const currentPrice = isSale ? product.sale_price : product.price;
  const isOut = product.stock === 0;
  const discountPercent = isSale ? Math.round(((product.price - product.sale_price) / product.price) * 100) : 0;
  
  // Render details layout template
  detailsContainer.innerHTML = `
    <div class="product-detail-grid">
      <!-- Left Column: Gallery -->
      <div class="product-gallery">
        <div class="main-image-container" id="main-image-container">
          <img src="assets/images/${product.image}" alt="${product.name}" id="main-product-image">
          <div class="zoom-lens" id="zoom-lens"></div>
        </div>
        <div class="thumbnail-carousel">
          ${product.images.map((img, index) => `
            <img src="assets/images/${img}" alt="${product.name} Thumbnail ${index + 1}" class="thumbnail ${index === 0 ? 'active' : ''}" data-image="${img}">
          `).join('')}
        </div>
      </div>

      <!-- Right Column: Product details content -->
      <div class="product-info-panel">
        <span class="product-category-tag">${product.category}</span>
        <h1 class="product-title-detail">${product.name}</h1>
        
        <div class="product-rating-row">
          <div class="stars-stars">★★★★★</div>
          <span class="rating-value">${product.rating}</span>
          <a href="#reviews" class="reviews-count-link" id="reviews-anchor-link">(${product.reviews} reviews)</a>
        </div>

        <div class="product-price-row">
          <span class="price-current-large">$${currentPrice.toFixed(2)}</span>
          ${isSale ? `
            <span class="price-original-large">$${product.price.toFixed(2)}</span>
            <span class="discount-badge">${discountPercent}% OFF</span>
          ` : ''}
        </div>

        <div class="stock-indicator-row">
          ${isOut ? `
            <span class="stock-dot out"></span>
            <span class="stock-text out">Out of stock (Restocking soon)</span>
          ` : `
            <span class="stock-dot in"></span>
            <span class="stock-text in">In Stock (${product.stock} items available)</span>
          `}
        </div>

        <p class="product-desc-short">${product.description}</p>

        <!-- Variants Pickers -->
        <div class="variants-pickers">
          <div class="variant-group">
            <span class="variant-label">Select Color</span>
            <div class="variant-options colors">
              <button class="variant-option color active" data-value="Pastel Cream" style="background-color: var(--color-primary);" title="Pastel Cream"></button>
              <button class="variant-option color" data-value="Warm Sand" style="background-color: var(--color-secondary);" title="Warm Sand"></button>
              <button class="variant-option color" data-value="Dusty Rose" style="background-color: var(--color-rose);" title="Dusty Rose"></button>
            </div>
          </div>

          <div class="variant-group">
            <span class="variant-label">Select Size</span>
            <div class="variant-options sizes">
              <button class="variant-option size active" data-value="Standard">Standard</button>
              <button class="variant-option size" data-value="Large">Large</button>
            </div>
          </div>
        </div>

        <!-- Add to cart row -->
        <div class="add-to-cart-controls-row">
          <div class="qty-selector large">
            <button class="qty-btn" id="qty-dec-btn">-</button>
            <input type="text" class="qty-input" id="qty-detail-input" value="1" readonly>
            <button class="qty-btn" id="qty-inc-btn">+</button>
          </div>

          <button class="btn btn-primary flex-grow" id="add-to-cart-cta" ${isOut ? 'disabled' : ''}>
            ${isOut ? 'Out of Stock' : 'Add to Cart'}
          </button>

          <button class="btn btn-icon" id="wishlist-detail-btn" aria-label="Add to Wishlist">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" id="wishlist-detail-heart">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Product Tab Accordions -->
    <div class="product-tabs-section">
      <div class="tabs-nav" id="product-tabs-nav">
        <button class="tab-link active" data-tab="desc">Description</button>
        <button class="tab-link" data-tab="specs">Specifications</button>
        <button class="tab-link" data-tab="shipping">Shipping & Returns</button>
        <button class="tab-link" data-tab="reviews">Reviews (${product.reviews})</button>
      </div>

      <div class="tab-content active" id="tab-desc">
        <h3>Minimal & Sustainable</h3>
        <p>${product.description}</p>
        <ul style="padding-left: 20px; margin-top: 10px;">
          <li>Aesthetically curated pastel shading.</li>
          <li>Handmade with natural, non-toxic materials.</li>
          <li>Complements mid-century, modern, and minimal desks or rooms.</li>
        </ul>
      </div>

      <div class="tab-content" id="tab-specs">
        <table class="specs-table">
          <tbody>
            ${Object.entries(product.specs).map(([key, val]) => `
              <tr>
                <th>${key}</th>
                <td>${val}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="tab-content" id="tab-shipping">
        <h3>Estimated Delivery</h3>
        <p>${product.shipping}</p>
        <p style="margin-top: 10px;"><strong>Returns:</strong> We offer a 30-day hassle-free return policy. If you aren't wowed by the aesthetics, simply ship it back for a full refund.</p>
      </div>

      <div class="tab-content" id="tab-reviews">
        <div class="reviews-header-summary">
          <div class="reviews-score-col">
            <span class="score-large">${product.rating}</span>
            <div class="stars-stars">★★★★★</div>
            <p>Based on ${product.reviews} reviews</p>
          </div>
          <button class="btn btn-secondary" id="write-review-btn">Write a Review</button>
        </div>

        <!-- Inline Review Form -->
        <form class="review-form" id="product-review-form" style="display: none;">
          <h4>Write your Review</h4>
          <div class="form-group">
            <label class="form-label">Rating</label>
            <div class="star-rating-input" id="star-rating-input">
              <span data-val="5">★</span><span data-val="4">★</span><span data-val="3">★</span><span data-val="2">★</span><span data-val="1">★</span>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="review-name">Name</label>
            <input type="text" id="review-name" class="form-input" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="review-comment">Review Content</label>
            <textarea id="review-comment" class="form-input" rows="4" required style="resize: none;"></textarea>
          </div>
          <button type="submit" class="btn btn-primary">Submit Review</button>
        </form>

        <div class="reviews-list" id="reviews-list-container">
          <div class="review-item">
            <div class="review-meta">
              <strong class="review-author">Avery K.</strong>
              <span class="review-stars">★★★★★</span>
              <span class="review-date">June 12, 2026</span>
            </div>
            <p class="review-text">Absolutely gorgeous! The color is exactly like the photographs, a perfect soft pastel hue. Highly recommend.</p>
          </div>
          <div class="review-item">
            <div class="review-meta">
              <strong class="review-author">Marcus L.</strong>
              <span class="review-stars">★★★★☆</span>
              <span class="review-date">May 28, 2026</span>
            </div>
            <p class="review-text">Matches my office setup beautifully. The materials feel heavy and solid. Shipping took a day longer than estimated, but worth the wait.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Related Products Carousel -->
    <div class="related-products-section">
      <h2 class="text-center" style="margin-bottom: var(--spacing-xl);">Related Products</h2>
      <div class="product-grid" id="related-grid-container"></div>
    </div>
  `;

  // Initialize interactive elements on product view
  setupProductViewInteractions(product, isStaticPage);
}

// Interactive gallery, tabs, quantities, checkout modals
function setupProductViewInteractions(product, isStaticPage) {
  // Breadcrumb Category click listener
  const breadcrumbCat = document.querySelector('.category-breadcrumb-link');
  if (breadcrumbCat) {
    breadcrumbCat.addEventListener('click', (e) => {
      e.preventDefault();
      if (isStaticPage) {
        window.location.href = `index.html?category=${product.category}`;
      } else {
        history.pushState(null, '', 'index.html');
        routePage();
        // Wait for page route then click correct category filter button
        setTimeout(() => {
          const filterBtn = document.querySelector(`.filter-btn[data-category="${product.category}"]`);
          if (filterBtn) filterBtn.click();
        }, 50);
      }
    });
  }

  // Related products render (same category)
  const relatedGrid = document.getElementById('related-grid-container');
  if (relatedGrid) {
    const related = getProductsByCategory(product.category).filter(p => p.id !== product.id).slice(0, 3);
    if (related.length === 0) {
      // Fallback: render first 3 products
      const fallback = getAllProducts().filter(p => p.id !== product.id).slice(0, 3);
      renderRelatedGrid(fallback, relatedGrid, isStaticPage);
    } else {
      renderRelatedGrid(related, relatedGrid, isStaticPage);
    }
  }

  // Thumbnails carousel click selector
  const thumbs = document.querySelectorAll('.thumbnail');
  const mainImg = document.getElementById('main-product-image');
  
  thumbs.forEach(t => {
    t.addEventListener('click', () => {
      thumbs.forEach(thumb => thumb.classList.remove('active'));
      t.classList.add('active');
      mainImg.src = `assets/images/${t.getAttribute('data-image')}`;
    });
  });

  // Gallery zoom hover effect (desktop only)
  const gallery = document.getElementById('main-image-container');
  if (gallery && window.innerWidth > 768) {
    gallery.addEventListener('mousemove', (e) => {
      const rect = gallery.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const pctX = (x / rect.width) * 100;
      const pctY = (y / rect.height) * 100;

      mainImg.style.transformOrigin = `${pctX}% ${pctY}%`;
      mainImg.style.transform = 'scale(1.5)';
    });

    gallery.addEventListener('mouseleave', () => {
      mainImg.style.transformOrigin = 'center center';
      mainImg.style.transform = 'scale(1)';
    });
  }

  // Variants selection (Color & Size)
  let selectedColor = 'Pastel Cream';
  let selectedSize = 'Standard';

  const colorOptions = document.querySelectorAll('.variant-option.color');
  colorOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      colorOptions.forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      selectedColor = opt.getAttribute('data-value');
    });
  });

  const sizeOptions = document.querySelectorAll('.variant-option.size');
  sizeOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      sizeOptions.forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      selectedSize = opt.getAttribute('data-value');
    });
  });

  // Qty controllers
  const qtyInput = document.getElementById('qty-detail-input');
  const decBtn = document.getElementById('qty-dec-btn');
  const incBtn = document.getElementById('qty-inc-btn');

  if (qtyInput && decBtn && incBtn) {
    decBtn.addEventListener('click', () => {
      let qty = parseInt(qtyInput.value);
      if (qty > 1) {
        qtyInput.value = qty - 1;
      }
    });

    incBtn.addEventListener('click', () => {
      let qty = parseInt(qtyInput.value);
      if (qty < product.stock) {
        qtyInput.value = qty + 1;
      } else {
        UI.showToast(`Only ${product.stock} items left in stock`, 'error');
      }
    });
  }

  // Wishlist icon setup
  const wishlistBtn = document.getElementById('wishlist-detail-btn');
  const heartIcon = document.getElementById('wishlist-detail-heart');
  if (wishlistBtn && heartIcon) {
    // Initial state
    if (isInWishlist(product.id)) {
      wishlistBtn.classList.add('active');
      heartIcon.setAttribute('fill', 'currentColor');
    }

    wishlistBtn.addEventListener('click', () => {
      const res = toggleWishlist(product.id);
      if (res.added) {
        wishlistBtn.classList.add('active');
        heartIcon.setAttribute('fill', 'currentColor');
        UI.showToast(res.message, 'success');
      } else {
        wishlistBtn.classList.remove('active');
        heartIcon.setAttribute('fill', 'none');
        UI.showToast(res.message, 'default');
      }
    });
  }

  // Add to cart details call
  const addCta = document.getElementById('add-to-cart-cta');
  if (addCta) {
    addCta.addEventListener('click', () => {
      const qty = parseInt(qtyInput.value);
      const res = addToCart(product.id, qty, selectedSize, selectedColor);
      if (res.success) {
        UI.showToast(res.message, 'success');
        UI.toggleCartDrawer(true);
      } else {
        UI.showToast(res.message, 'error');
      }
    });
  }

  // Tabs Switcher Layout
  const tabsNav = document.getElementById('product-tabs-nav');
  if (tabsNav) {
    tabsNav.addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-link');
      if (!btn) return;
      
      const tabId = btn.getAttribute('data-tab');
      
      // Toggle tabs navigation active
      tabsNav.querySelectorAll('.tab-link').forEach(link => link.classList.remove('active'));
      btn.classList.add('active');

      // Toggle content panel active
      const detailRoot = document.getElementById('product-detail-content');
      detailRoot.querySelectorAll('.tab-content').forEach(panel => panel.classList.remove('active'));
      document.getElementById(`tab-${tabId}`).classList.add('active');
    });
  }

  // Smooth scroll reviews link
  const reviewsAnchor = document.getElementById('reviews-anchor-link');
  if (reviewsAnchor) {
    reviewsAnchor.addEventListener('click', (e) => {
      e.preventDefault();
      const reviewsTab = document.querySelector('.tab-link[data-tab="reviews"]');
      if (reviewsTab) {
        reviewsTab.click();
        const reviewsPanel = document.getElementById('tab-reviews');
        reviewsPanel.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // Reviews inline submission toggle
  const writeReviewBtn = document.getElementById('write-review-btn');
  const reviewForm = document.getElementById('product-review-form');
  if (writeReviewBtn && reviewForm) {
    writeReviewBtn.addEventListener('click', () => {
      reviewForm.style.display = reviewForm.style.display === 'none' ? 'block' : 'none';
      writeReviewBtn.textContent = reviewForm.style.display === 'none' ? 'Write a Review' : 'Cancel Review';
    });

    // Rating star clicks
    const stars = reviewForm.querySelectorAll('.star-rating-input span');
    let ratingVal = 5;
    stars.forEach(star => {
      star.addEventListener('click', () => {
        ratingVal = parseInt(star.getAttribute('data-val'));
        stars.forEach(s => {
          const val = parseInt(s.getAttribute('data-val'));
          if (val <= ratingVal) {
            s.style.color = '#F5C451'; // Solid Gold color
          } else {
            s.style.color = 'var(--color-text-light)';
          }
        });
      });
    });

    // Handle review submission
    reviewForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('review-name').value;
      const comment = document.getElementById('review-comment').value;

      // Render new review dynamically
      const reviewContainer = document.getElementById('reviews-list-container');
      const newReview = document.createElement('div');
      newReview.className = 'review-item';
      
      let ratingStars = '';
      for (let i = 1; i <= 5; i++) {
        ratingStars += i <= ratingVal ? '★' : '☆';
      }

      newReview.innerHTML = `
        <div class="review-meta">
          <strong class="review-author">${name}</strong>
          <span class="review-stars">${ratingStars}</span>
          <span class="review-date">Today</span>
        </div>
        <p class="review-text">${comment}</p>
      `;

      reviewContainer.insertBefore(newReview, reviewContainer.firstChild);

      // Reset form
      reviewForm.reset();
      reviewForm.style.display = 'none';
      writeReviewBtn.textContent = 'Write a Review';
      UI.showToast('Thank you! Your review has been published.', 'success');
      
      // Update counts
      product.reviews += 1;
      const reviewsLabel = document.querySelector('.tab-link[data-tab="reviews"]');
      if (reviewsLabel) reviewsLabel.textContent = `Reviews (${product.reviews})`;
      const detailsCount = document.getElementById('reviews-anchor-link');
      if (detailsCount) detailsCount.textContent = `(${product.reviews} reviews)`;
    });
  }
}

// Render product cards in related grid (supporting both SPA and direct static pages)
function renderRelatedGrid(list, container, isStaticPage) {
  container.innerHTML = list.map(prod => {
    const isSale = prod.sale_price !== null;
    const currentPrice = isSale ? prod.sale_price : prod.price;
    const href = isStaticPage ? `product.html?id=${prod.id}` : `?product=${prod.id}`;
    const linkClass = isStaticPage ? '' : 'spa-link';

    return `
      <article class="product-card">
        <div class="product-card-img-wrapper">
          <a href="${href}" class="${linkClass}" data-id="${prod.id}">
            <img src="assets/images/${prod.image}" alt="${prod.name}" class="product-card-img" loading="lazy">
          </a>
          <div class="product-card-badges">
            ${isSale ? `<span class="badge badge-sale">Sale</span>` : ''}
            ${prod.stock === 0 ? `<span class="badge badge-out">Out of stock</span>` : ''}
          </div>
        </div>
        <div class="product-card-content">
          <span class="product-card-category">${prod.category}</span>
          <h3 class="product-card-title">
            <a href="${href}" class="${linkClass}" data-id="${prod.id}">${prod.name}</a>
          </h3>
          <div class="product-card-price-row">
            <span class="price-current">$${currentPrice.toFixed(2)}</span>
            ${isSale ? `<span class="price-original">$${prod.price.toFixed(2)}</span>` : ''}
          </div>
        </div>
      </article>
    `;
  }).join('');
}

// Form Checkout overlay UI flows (payment, shipping inputs popup)
function handleCheckoutFlow() {
  const overlay = document.createElement('div');
  overlay.className = 'cart-drawer-overlay active';
  overlay.id = 'checkout-modal-overlay';
  overlay.style.zIndex = '1200';

  const totals = getCartTotals();

  // Create checkout glassmorphism modal
  overlay.innerHTML = `
    <div class="cart-drawer" style="max-width: 500px; transform: translateX(0); left: 50%; top: 50%; transform: translate(-50%, -50%); height: auto; max-height: 90vh; border-radius: var(--border-radius-lg); overflow-y: auto;">
      <div class="cart-header">
        <h3 class="cart-title">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
            <line x1="1" y1="10" x2="23" y2="10"></line>
          </svg>
          Secure Checkout
        </h3>
        <button class="cart-close-btn" id="close-checkout">✕</button>
      </div>
      
      <form id="checkout-submission-form" style="padding: var(--spacing-md); display: flex; flex-direction: column; gap: var(--spacing-sm);">
        <div class="form-group">
          <label class="form-label" for="chk-name">Full Name</label>
          <input type="text" id="chk-name" class="form-input" required placeholder="Avery Khatry">
        </div>

        <div class="form-group">
          <label class="form-label" for="chk-email">Email Address</label>
          <input type="email" id="chk-email" class="form-input" required placeholder="avery@example.com">
        </div>

        <div class="form-group">
          <label class="form-label" for="chk-address">Shipping Address</label>
          <input type="text" id="chk-address" class="form-input" required placeholder="123 Pastel Lane, Cream City">
        </div>

        <div class="form-group">
          <label class="form-label" for="chk-card">Card Information</label>
          <input type="text" id="chk-card" class="form-input" required placeholder="4111 2222 3333 4444" pattern="\\d{16}" title="16-digit card number">
        </div>

        <div style="border-top: 1px solid var(--color-border); padding-top: var(--spacing-sm); margin-top: var(--spacing-xs);">
          <div class="summary-row" style="margin-bottom: 6px;">
            <span>Subtotal:</span>
            <span>$${totals.subtotal}</span>
          </div>
          <div class="summary-row" style="margin-bottom: 6px;">
            <span>Shipping:</span>
            <span>$${totals.shipping}</span>
          </div>
          <div class="summary-row" style="margin-bottom: var(--spacing-sm);">
            <span>Tax (10%):</span>
            <span>$${totals.tax}</span>
          </div>
          <div class="summary-row total">
            <span>Grand Total:</span>
            <span class="price-current">$${totals.total}</span>
          </div>
        </div>

        <button type="submit" class="btn btn-primary btn-full" id="complete-order-btn" style="margin-top: var(--spacing-sm);">
          Pay $${totals.total}
        </button>
      </form>
    </div>
  `;

  document.body.appendChild(overlay);
  UI.toggleCartDrawer(false); // Close cart drawer
  document.body.style.overflow = 'hidden';

  // Listeners inside Modal
  const closeModal = () => {
    overlay.remove();
    document.body.style.overflow = '';
  };

  document.getElementById('close-checkout').addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  const form = document.getElementById('checkout-submission-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = document.getElementById('complete-order-btn');
    btn.disabled = true;
    btn.textContent = 'Processing Payment...';

    const orderData = {
      name: document.getElementById('chk-name').value,
      email: document.getElementById('chk-email').value,
      address: document.getElementById('chk-address').value,
      cart: getCart()
    };

    MockAPI.submitOrder(orderData)
      .then(res => {
        // Clear Cart state on successful checkout
        clearCart();
        
        // Show success layout on Modal
        overlay.querySelector('.cart-drawer').innerHTML = `
          <div class="cart-header">
            <h3 class="cart-title">Order Confirmed</h3>
          </div>
          <div style="padding: var(--spacing-xl) var(--spacing-md); text-align: center; display: flex; flex-direction: column; gap: var(--spacing-sm); align-items: center;">
            <div style="width: 56px; height: 56px; border-radius: var(--border-radius-round); background-color: rgba(168, 213, 186, 0.2); color: var(--color-success); display: flex; justify-content: center; align-items: center;">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
            </div>
            <h2>Thank you, ${orderData.name}!</h2>
            <p style="color: var(--color-text-primary); font-weight: var(--font-weight-medium);">Order ID: ${res.orderId}</p>
            <p>Your dropshipping order is queued. Estimated delivery is <strong>${res.deliveryDate}</strong>.</p>
            <button class="btn btn-primary" id="success-home-btn" style="margin-top: var(--spacing-md);">Continue Shopping</button>
          </div>
        `;
        
        document.getElementById('success-home-btn').addEventListener('click', () => {
          closeModal();
          history.pushState(null, '', 'index.html');
          routePage();
        });
      })
      .catch(err => {
        UI.showToast(err.message, 'error');
        btn.disabled = false;
        btn.textContent = `Pay $${totals.total}`;
      });
  });
}
