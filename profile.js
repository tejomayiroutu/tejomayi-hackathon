// Profile page functionality
let orders = [];
let currentUser = null;

// Initialize profile page
document.addEventListener('DOMContentLoaded', function() {
  initializeProfilePage();
  loadProfileInfo();
  loadOrderHistory();
  updateCartCount && updateCartCount();
  updateMessageCount && updateMessageCount();
  // Expose modal and profile functions globally for HTML onclick
  window.viewOrderHistory = viewOrderHistory;
  window.editProfile = editProfile;
  window.handleProfileUpdate = handleProfileUpdate;
  window.closeModal = closeModal;
});

// Make functions globally accessible
window.viewOrderHistory = viewOrderHistory;
window.editProfile = editProfile;
window.handleProfileUpdate = handleProfileUpdate;
window.closeModal = closeModal;

// Initialize profile page
function initializeProfilePage() {
  // Load current user
  const savedUser = localStorage.getItem('currentUser');
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
  } else {
    // Redirect to login if no user
    window.location.href = 'index.html';
    return;
  }
  
  // Load orders from localStorage
  const savedOrders = localStorage.getItem('orders');
  if (savedOrders) {
    orders = JSON.parse(savedOrders);
  }
}

// Load profile information
function loadProfileInfo() {
  const profileInfo = document.getElementById('profileInfo');
  if (!profileInfo || !currentUser) return;
  
  profileInfo.innerHTML = `
    <div class="profile-avatar">
      <div class="avatar-circle">
        ${currentUser.type === 'farmer' ? '👨‍🌾' : '🛒'}
      </div>
    </div>
    <div class="profile-details">
      <h3>${currentUser.name}</h3>
      <p class="profile-email">${currentUser.email}</p>
      <p class="profile-phone">${currentUser.phone}</p>
      <p class="profile-location">📍 ${currentUser.location}</p>
      <p class="profile-type">${currentUser.type === 'farmer' ? 'Farmer' : 'Buyer'}</p>
      <p class="profile-join-date">Member since ${new Date(currentUser.joinDate).toLocaleDateString()}</p>
    </div>
  `;
}

// Load order history
function loadOrderHistory() {
  if (!currentUser) return;
  
  const userOrders = orders.filter(order => order.userId === currentUser.id);
  
  // Update order count in profile actions
  const orderHistoryCard = document.querySelector('.action-card h3');
  if (orderHistoryCard) {
    orderHistoryCard.innerHTML = `<i class="fas fa-shopping-cart"></i> Order History (${userOrders.length})`;
  }
}

// View order history
function viewOrderHistory() {
  if (!currentUser) return;
  
  const userOrders = orders.filter(order => order.userId === currentUser.id);
  
  if (userOrders.length === 0) {
    showMessage('No orders found', 'error');
    return;
  }
  
  // Create order history modal
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.id = 'orderHistoryModal';
  modal.innerHTML = `
    <div class="modal-content" style="max-width: 800px;">
      <span class="close" onclick="closeModal('orderHistoryModal')">&times;</span>
      <h2>Order History</h2>
      <div class="orders-list">
        ${userOrders.map(order => `
          <div class="order-item">
            <div class="order-header">
              <h4>Order #${order.id}</h4>
              <span class="order-status ${order.status}">${order.status}</span>
            </div>
            <div class="order-details">
              <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
              <p><strong>Total:</strong> ₹${order.total.toFixed(2)}</p>
              <p><strong>Items:</strong> ${order.items.length} items</p>
            </div>
            <div class="order-items">
              ${order.items.map(item => `
                <div class="order-item-detail">
                  <span>${item.product.name} x${item.quantity}</span>
                  <span>₹${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  modal.style.display = 'block';
}

// Edit profile
function editProfile() {
  if (!currentUser) return;
  
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.id = 'editProfileModal';
  modal.innerHTML = `
    <div class="modal-content">
      <span class="close" onclick="closeModal('editProfileModal')">&times;</span>
      <h2>Edit Profile</h2>
      <form id="editProfileForm">
        <div class="form-group">
          <label for="editName">Name</label>
          <input type="text" id="editName" value="${currentUser.name}" required>
        </div>
        <div class="form-group">
          <label for="editEmail">Email</label>
          <input type="email" id="editEmail" value="${currentUser.email}" required>
        </div>
        <div class="form-group">
          <label for="editPhone">Phone</label>
          <input type="tel" id="editPhone" value="${currentUser.phone}" required>
        </div>
        <div class="form-group">
          <label for="editLocation">Location</label>
          <input type="text" id="editLocation" value="${currentUser.location}" required>
        </div>
        <div class="form-actions">
          <button type="button" class="btn btn-outline" onclick="closeModal('editProfileModal')">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Changes</button>
        </div>
      </form>
    </div>
  `;
  
  document.body.appendChild(modal);
  modal.style.display = 'block';
  
  // Handle form submission
  document.getElementById('editProfileForm').addEventListener('submit', handleProfileUpdate);
}

// Handle profile update
function handleProfileUpdate(e) {
  e.preventDefault();
  
  const name = document.getElementById('editName').value;
  const email = document.getElementById('editEmail').value;
  const phone = document.getElementById('editPhone').value;
  const location = document.getElementById('editLocation').value;
  
  // Update current user
  currentUser.name = name;
  currentUser.email = email;
  currentUser.phone = phone;
  currentUser.location = location;
  
  // Update in localStorage
  localStorage.setItem('currentUser', JSON.stringify(currentUser));
  
  // Update users array
  const users = JSON.parse(localStorage.getItem('users')) || [];
  const userIndex = users.findIndex(u => u.id === currentUser.id);
  if (userIndex !== -1) {
    users[userIndex] = currentUser;
    localStorage.setItem('users', JSON.stringify(users));
  }
  
  // Reload profile info
  loadProfileInfo();
  
  // Close modal
  closeModal('editProfileModal');
  
  showMessage('Profile updated successfully!', 'success');
}

// Update cart count
function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const cartCount = document.getElementById('cartCount');
  if (cartCount) {
    cartCount.textContent = cart.reduce((total, item) => total + item.quantity, 0);
  }
}

// Update message count
function updateMessageCount() {
  const conversations = JSON.parse(localStorage.getItem('conversations')) || [];
  const totalUnread = conversations.reduce((total, conv) => total + (conv.unreadCount || 0), 0);
  const messageCount = document.getElementById('messageCount');
  if (messageCount) {
    messageCount.textContent = totalUnread;
  }
}

// Close modal
function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.remove();
  }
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

// Export functions for global access
window.ProfilePage = {
  loadProfileInfo,
  viewOrderHistory,
  editProfile,
  updateCartCount,
  updateMessageCount
};
