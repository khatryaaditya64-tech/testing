/* js/cart.js */

const CART_STORAGE_KEY = 'aura_cart';
const WISHLIST_STORAGE_KEY = 'aura_wishlist';

// Get cart from localStorage
function getCart() {
  const cartJson = localStorage.getItem(CART_STORAGE_KEY);
  return cartJson ? JSON.parse(cartJson) : [];
}

// Save cart to localStorage
function saveCart(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  // Dispatch custom event to notify UI
  window.dispatchEvent(new CustomEvent('aura-cart-updated', { detail: { cart } }));
}

// Add item to cart
function addToCart(productId, qty = 1, size = 'Default', color = 'Default') {
  const cart = getCart();
  const product = getProductById(productId);
  
  if (!product) return false;
  if (product.stock === 0) return { success: false, message: 'Item is out of stock.' };

  // Find if item with same ID and variants exists
  const existingIndex = cart.findIndex(item => 
    item.id === productId && item.size === size && item.color === color
  );

  const price = product.sale_price !== null ? product.sale_price : product.price;

  if (existingIndex > -1) {
    const newQty = cart[existingIndex].qty + qty;
    if (newQty > product.stock) {
      cart[existingIndex].qty = product.stock;
      saveCart(cart);
      return { success: true, message: `Only ${product.stock} items available in stock. Cart updated to maximum.`, maxReached: true };
    }
    cart[existingIndex].qty = newQty;
  } else {
    if (qty > product.stock) {
      qty = product.stock;
    }
    cart.push({
      id: productId,
      name: product.name,
      price: price,
      image: product.image,
      size: size,
      color: color,
      qty: qty,
      maxStock: product.stock
    });
  }

  saveCart(cart);
  return { success: true, message: 'Added to cart successfully!' };
}

// Remove item from cart
function removeFromCart(productId, size = 'Default', color = 'Default') {
  let cart = getCart();
  cart = cart.filter(item => !(item.id === productId && item.size === size && item.color === color));
  saveCart(cart);
}

// Update item quantity
function updateCartQty(productId, qty, size = 'Default', color = 'Default') {
  const cart = getCart();
  const product = getProductById(productId);
  if (!product) return;

  const itemIndex = cart.findIndex(item => 
    item.id === productId && item.size === size && item.color === color
  );

  if (itemIndex > -1) {
    if (qty <= 0) {
      cart.splice(itemIndex, 1);
    } else {
      // Clamp to stock
      const finalQty = Math.min(qty, product.stock);
      cart[itemIndex].qty = finalQty;
    }
    saveCart(cart);
  }
}

// Clear cart
function clearCart() {
  saveCart([]);
}

// Get cart totals summary
function getCartTotals() {
  const cart = getCart();
  let subtotal = 0;
  let itemCount = 0;

  cart.forEach(item => {
    subtotal += item.price * item.qty;
    itemCount += item.qty;
  });

  // Shipping rules: free if subtotal > $50, else $5.99. $0 if cart is empty.
  const shippingThreshold = 50.00;
  let shipping = 0;
  if (itemCount > 0) {
    shipping = subtotal >= shippingThreshold ? 0.00 : 5.99;
  }

  // Tax: 10% rate
  const taxRate = 0.10;
  const tax = subtotal * taxRate;

  const total = subtotal + shipping + tax;

  return {
    subtotal: subtotal.toFixed(2),
    shipping: shipping.toFixed(2),
    tax: tax.toFixed(2),
    total: total.toFixed(2),
    itemCount: itemCount,
    freeShippingThreshold: shippingThreshold
  };
}

/* Wishlist Operations */

function getWishlist() {
  const listJson = localStorage.getItem(WISHLIST_STORAGE_KEY);
  return listJson ? JSON.parse(listJson) : [];
}

function saveWishlist(wishlist) {
  localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
  window.dispatchEvent(new CustomEvent('aura-wishlist-updated', { detail: { wishlist } }));
}

function toggleWishlist(productId) {
  const wishlist = getWishlist();
  const index = wishlist.indexOf(productId);

  if (index > -1) {
    wishlist.splice(index, 1);
    saveWishlist(wishlist);
    return { added: false, message: 'Removed from wishlist' };
  } else {
    wishlist.push(productId);
    saveWishlist(wishlist);
    return { added: true, message: 'Added to wishlist!' };
  }
}

function isInWishlist(productId) {
  const wishlist = getWishlist();
  return wishlist.includes(productId);
}
