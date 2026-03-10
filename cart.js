// Cart page functionality
let cart = [];
let orders = [];

// Initialize cart page
document.addEventListener('DOMContentLoaded', function() {
  initializeCartPage();
  loadCart();
  setupEventListeners();
  // Expose cart functions globally for HTML onclick
  window.clearCart = clearCart;
  window.proceedToCheckout = proceedToCheckout;
  window.confirmOrder = confirmOrder;
  window.resetCartData = resetCartData;
  window.closeModal = closeModal;
});

// Initialize cart page
function initializeCartPage() {
  // Sync with global cart
  if (window.Farm2Market && window.Farm2Market.syncCart) {
    window.Farm2Market.syncCart();
    cart = window.Farm2Market.cart;
  } else {
    // Fallback to localStorage
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      cart = JSON.parse(savedCart);
    }
  }
  
  // Fix cart data structure if needed
  cart = fixCartDataStructure(cart);
  
  // Load orders from localStorage
  const savedOrders = localStorage.getItem('orders');
  if (savedOrders) {
    orders = JSON.parse(savedOrders);
  }
  
  // Update cart count in header
  updateCartCount();
  
  // Update summary immediately
  updateSummary();
}

// Fix cart data structure for backward compatibility
function fixCartDataStructure(cartData) {
  if (!Array.isArray(cartData)) return [];
  
  const fixedCart = cartData.map(item => {
    // If item has old structure with productId, fix it
    if (item.productId && !item.product) {
      const product = window.Farm2Market?.products?.find(p => p.id === item.productId);
      if (product) {
        return {
          product: product,
          quantity: item.quantity || 1
        };
      }
    }
    // If item has product but price is missing or invalid, fix it
    if (item.product && (!item.product.price || typeof item.product.price !== 'number')) {
      const product = window.Farm2Market?.products?.find(p => p.id === item.product.id);
      if (product) {
        return {
          product: product,
          quantity: item.quantity || 1
        };
      }
    }
    // If item already has correct structure, return as is
    return item;
  }).filter(item => item.product && item.quantity && item.product.price); // Remove invalid items
  
  // Save the fixed cart back to localStorage
  if (fixedCart.length !== cartData.length) {
    localStorage.setItem('cart', JSON.stringify(fixedCart));
  }
  
  return fixedCart;
}

// Setup event listeners
function setupEventListeners() {
  // Ensure all cart action buttons are bound (for non-inline cases)
  const clearBtn = document.querySelector('.summary-actions .btn.btn-outline[onclick*="clearCart"]');
  if (clearBtn) clearBtn.onclick = clearCart;
  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) checkoutBtn.onclick = proceedToCheckout;
  const fixBtn = document.querySelector('.summary-actions .btn.btn-outline[onclick*="resetCartData"]');
  if (fixBtn) fixBtn.onclick = resetCartData;
}

// Load and display cart
function loadCart() {
  const cartItems = document.getElementById('cartItems');
  const emptyCart = document.getElementById('emptyCart');
  const checkoutBtn = document.getElementById('checkoutBtn');
  
  if (cart.length === 0) {
    cartItems.innerHTML = '';
    emptyCart.style.display = 'block';
    checkoutBtn.disabled = true;
    updateSummary();
    return;
  }
  
  emptyCart.style.display = 'none';
  checkoutBtn.disabled = false;
  
  // Group cart items by farmer
  const itemsByFarmer = groupItemsByFarmer();
  
  cartItems.innerHTML = Object.keys(itemsByFarmer).map(farmerId => {
    const farmer = window.Farm2Market.farmers.find(f => f.id === parseInt(farmerId));
    const farmerItems = itemsByFarmer[farmerId];
    
    return `
      <div class="farmer-section">
        <div class="farmer-header">
          <div class="farmer-info">
            <div class="farmer-avatar">👨‍🌾</div>
            <div class="farmer-details">
              <h3>${farmer ? farmer.name : 'Unknown Farmer'}</h3>
              <p>${farmer ? farmer.location : 'Unknown Location'}</p>
            </div>
          </div>
          <div class="farmer-actions">
            <button class="btn btn-outline btn-small" onclick="messageFarmer(${farmerId})">
              <i class="fas fa-comments"></i> Message
            </button>
          </div>
        </div>
        
        <div class="farmer-items">
          ${farmerItems.map(item => `
            <div class="cart-item">
              <div class="item-image">${item.product.image}</div>
              <div class="item-details">
                <h4 class="item-name">${item.product.name}</h4>
                <p class="item-location">📍 ${item.product.location}</p>
                <div class="item-price">₹${item.product.price}/${item.product.unit}</div>
              </div>
              <div class="item-quantity">
                <button class="quantity-btn" onclick="updateQuantity(${item.product.id}, -1)">
                  <i class="fas fa-minus"></i>
                </button>
                <span class="quantity">${item.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity(${item.product.id}, 1)">
                  <i class="fas fa-plus"></i>
                </button>
              </div>
              <div class="item-total">
                ₹${(item.product.price * item.quantity).toFixed(2)}
              </div>
              <div class="item-actions">
                <button class="btn btn-outline btn-small" onclick="removeItem(${item.product.id})">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }).join('');
  
  updateSummary();
}

// Group cart items by farmer
function groupItemsByFarmer() {
  const grouped = {};
  
  cart.forEach(item => {
    const farmerId = item.product.farmerId;
    if (!grouped[farmerId]) {
      grouped[farmerId] = [];
    }
    grouped[farmerId].push(item);
  });
  
  return grouped;
}

// Update quantity
function updateQuantity(productId, change) {
  const item = cart.find(item => item.product.id === productId);
  if (!item) return;
  
  item.quantity += change;
  
  if (item.quantity <= 0) {
    removeItem(productId);
    return;
  }
  
  saveCart();
  loadCart();
  updateCartCount();
}

// Remove item from cart
function removeItem(productId) {
  cart = cart.filter(item => item.product.id !== productId);
  saveCart();
  loadCart();
  updateCartCount();
  showMessage('Item removed from cart', 'success');
}

// Clear entire cart
function clearCart() {
  if (confirm('Are you sure you want to clear your cart?')) {
    cart = [];
    saveCart();
    loadCart();
    updateCartCount();
    showMessage('Cart cleared', 'success');
  }
}

// Reset cart data structure (for debugging)
function resetCartData() {
  if (confirm('This will clear your cart and fix any data issues. Continue?')) {
    cart = [];
    localStorage.removeItem('cart');
    saveCart();
    loadCart();
    updateCartCount();
    showMessage('Cart data reset successfully', 'success');
  }
}

// Make resetCartData globally accessible
window.resetCartData = resetCartData;

// Update cart summary
function updateSummary() {
  // Ensure cart data is properly structured before calculation
  const validCart = cart.filter(item => 
    item.product && 
    typeof item.product.price === 'number' && 
    item.product.price > 0 &&
    typeof item.quantity === 'number' && 
    item.quantity > 0
  );
  
  // Calculate subtotal
  const subtotal = validCart.reduce((total, item) => {
    return total + (item.product.price * item.quantity);
  }, 0);
  
  const platformFee = subtotal * 0.02; // 2% platform fee
  const total = subtotal + platformFee;
  
  // Update summary elements
  const subtotalEl = document.getElementById('subtotal');
  const platformFeeEl = document.getElementById('platformFee');
  const totalEl = document.getElementById('total');
  
  if (subtotalEl) {
    subtotalEl.textContent = `₹${subtotal.toFixed(2)}`;
  }
  
  if (platformFeeEl) {
    platformFeeEl.textContent = `₹${platformFee.toFixed(2)}`;
  }
  
  if (totalEl) {
    totalEl.textContent = `₹${total.toFixed(2)}`;
  }
  
  // Update checkout button state
  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) {
    checkoutBtn.disabled = validCart.length === 0;
  }
  
  // If there are invalid items, fix them
  if (validCart.length !== cart.length) {
    cart = validCart;
    saveCart();
    loadCart(); // Reload the cart display
  }
}

// Proceed to checkout
function proceedToCheckout() {
  if (!currentUser) {
    showMessage('Please login to proceed with checkout', 'error');
    showLoginModal();
    return;
  }
  
  if (cart.length === 0) {
    showMessage('Your cart is empty', 'error');
    return;
  }
  
  showCheckoutModal();
}

// Show checkout modal
function showCheckoutModal() {
  const modal = document.getElementById('checkoutModal');
  const orderDetails = document.getElementById('orderDetails');
  const farmerContacts = document.getElementById('farmerContacts');
  
  // Load order details
  const itemsByFarmer = groupItemsByFarmer();
  const subtotal = cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  const platformFee = subtotal * 0.02;
  const total = subtotal + platformFee;
  
  orderDetails.innerHTML = `
    <div class="order-summary">
      <div class="summary-row">
        <span>Subtotal:</span>
        <span>₹${subtotal.toFixed(2)}</span>
      </div>
      <div class="summary-row">
        <span>Platform Fee (2%):</span>
        <span>₹${platformFee.toFixed(2)}</span>
      </div>
      <div class="summary-row total">
        <span>Total:</span>
        <span>₹${total.toFixed(2)}</span>
      </div>
    </div>
    
    <div class="order-items">
      <h4>Items in your order:</h4>
      ${Object.keys(itemsByFarmer).map(farmerId => {
        const farmer = window.Farm2Market.farmers.find(f => f.id === parseInt(farmerId));
        const farmerItems = itemsByFarmer[farmerId];
        const farmerTotal = farmerItems.reduce((total, item) => total + (item.product.price * item.quantity), 0);
        
        return `
          <div class="farmer-order">
            <h5>${farmer ? farmer.name : 'Unknown Farmer'}</h5>
            <div class="farmer-items-list">
              ${farmerItems.map(item => `
                <div class="order-item">
                  <span>${item.product.name} x${item.quantity}</span>
                  <span>₹${(item.product.price * item.quantity).toFixed(2)}</span>
                </div>
              `).join('')}
            </div>
            <div class="farmer-total">
              <strong>Subtotal: ₹${farmerTotal.toFixed(2)}</strong>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
  
  // Load farmer contacts
  farmerContacts.innerHTML = Object.keys(itemsByFarmer).map(farmerId => {
    const farmer = window.Farm2Market.farmers.find(f => f.id === parseInt(farmerId));
    if (!farmer) return '';
    
    return `
      <div class="farmer-contact">
        <div class="farmer-info">
          <div class="farmer-avatar">👨‍🌾</div>
          <div class="farmer-details">
            <h4>${farmer.name}</h4>
            <p>${farmer.location}</p>
          </div>
        </div>
        <div class="farmer-contact-info">
          <p><i class="fas fa-phone"></i> ${farmer.phone}</p>
          <p><i class="fas fa-envelope"></i> ${farmer.email}</p>
          <button class="btn btn-primary btn-small" onclick="messageFarmer(${farmer.id})">
            <i class="fas fa-comments"></i> Message
          </button>
        </div>
      </div>
    `;
  }).join('');
  
  modal.style.display = 'block';
}

// Confirm order
function confirmOrder() {
  if (cart.length === 0) {
    showMessage('Your cart is empty', 'error');
    return;
  }
  
  // Create order
  const order = {
    id: Date.now(),
    userId: currentUser.id,
    items: cart.map(item => ({
      productId: item.product.id,
      product: item.product,
      quantity: item.quantity,
      price: item.product.price
    })),
    subtotal: cart.reduce((total, item) => total + (item.product.price * item.quantity), 0),
    platformFee: cart.reduce((total, item) => total + (item.product.price * item.quantity), 0) * 0.02,
    total: cart.reduce((total, item) => total + (item.product.price * item.quantity), 0) * 1.02,
    status: 'pending',
    createdAt: new Date().toISOString(),
    farmers: [...new Set(cart.map(item => item.product.farmerId))]
  };
  
  // Add to orders
  orders.push(order);
  localStorage.setItem('orders', JSON.stringify(orders));
  
  // Clear cart
  cart = [];
  saveCart();
  updateCartCount();
  
  // Close modal
  closeModal('checkoutModal');
  
  // Show success message
  showMessage('Order confirmed! Check your messages to coordinate with farmers.', 'success');
  
  // Redirect to messages page
  setTimeout(() => {
    window.location.href = 'messages.html';
  }, 2000);
}

// Save cart to localStorage
function saveCart() {
  // Ensure cart data structure is correct before saving
  const fixedCart = fixCartDataStructure(cart);
  cart = fixedCart;
  
  localStorage.setItem('cart', JSON.stringify(cart));
  
  // Update global cart if available
  if (window.Farm2Market) {
    window.Farm2Market.cart = cart;
  }
}

// Update cart count in header
function updateCartCount() {
  const cartCount = document.getElementById('cartCount');
  if (cartCount) {
    cartCount.textContent = cart.reduce((total, item) => total + item.quantity, 0);
  }
}

// Close modal
function closeModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
}

// Show message
function showMessage(text, type = 'success') {
  // Remove existing messages
  const existingMessages = document.querySelectorAll('.message');
  existingMessages.forEach(msg => msg.remove());

  // Create new message
  const message = document.createElement('div');
  message.className = `message ${type}`;
  message.textContent = text;
  
  // Insert at top of body
  document.body.insertBefore(message, document.body.firstChild);
  
  // Auto remove after 3 seconds
  setTimeout(() => {
    message.remove();
  }, 3000);
}


// Export functions for global access (for programmatic use)
window.CartPage = {
  updateQuantity,
  removeItem,
  clearCart,
  proceedToCheckout,
  confirmOrder,
  resetCartData,
  closeModal
};
