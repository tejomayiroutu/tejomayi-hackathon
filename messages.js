// Messages page functionality
let conversations = [];
let currentConversation = null;
let messages = [];
let users = [];

// Initialize messages page
document.addEventListener('DOMContentLoaded', function() {
  initializeMessagesPage();
  loadConversations();
  setupEventListeners();
  startMessagePolling && startMessagePolling();
  updateCartCount && updateCartCount();
  updateMessageCount && updateMessageCount();
  // Expose modal and chat functions globally for HTML onclick
  window.closeModal = closeModal;
  window.startNewConversation = startNewConversation;
  window.selectConversation = selectConversation;
  window.sendMessage = sendMessage;
  window.handleKeyPress = handleKeyPress;
  window.selectConversationType = selectConversationType;
  window.searchUsers = searchUsers;
  window.viewProfile = viewProfile || function(){};
  window.viewProducts = viewProducts || function(){};
});

// Initialize messages page
function initializeMessagesPage() {
  // Load conversations from localStorage
  const savedConversations = localStorage.getItem('conversations');
  if (savedConversations) {
    conversations = JSON.parse(savedConversations);
  }
  
  // Load users (farmers and buyers)
  loadUsers();
  
  // Check for farmer ID in URL
  const urlParams = new URLSearchParams(window.location.search);
  const farmerId = urlParams.get('farmer');
  if (farmerId) {
    startConversationWithFarmer(parseInt(farmerId));
  }
}

// Load users (farmers and buyers)
function loadUsers() {
  // Load farmers
  const savedFarmers = localStorage.getItem('farmers');
  if (savedFarmers) {
    const farmers = JSON.parse(savedFarmers);
    users = users.concat(farmers.map(farmer => ({
      ...farmer,
      type: 'farmer'
    })));
  }
  
  // Load buyers from users
  const savedUsers = localStorage.getItem('users');
  if (savedUsers) {
    const allUsers = JSON.parse(savedUsers);
    const buyers = allUsers.filter(user => user.type === 'buyer');
    users = users.concat(buyers);
  }
  
  // Add some sample buyers if none exist
  if (users.filter(u => u.type === 'buyer').length === 0) {
    const sampleBuyers = [
      {
        id: 1001,
        name: 'Amit Kumar',
        location: 'Delhi, Delhi',
        type: 'buyer',
        phone: '+91 98765 43220',
        email: 'amit@buyer.com'
      },
      {
        id: 1002,
        name: 'Priya Sharma',
        location: 'Mumbai, Maharashtra',
        type: 'buyer',
        phone: '+91 98765 43221',
        email: 'priya@buyer.com'
      },
      {
        id: 1003,
        name: 'Rajesh Gupta',
        location: 'Bangalore, Karnataka',
        type: 'buyer',
        phone: '+91 98765 43222',
        email: 'rajesh@buyer.com'
      }
    ];
    users = users.concat(sampleBuyers);
  }
}

// Setup event listeners
function setupEventListeners() {
  // Order form
  const orderForm = document.getElementById('orderForm');
  if (orderForm) {
    orderForm.addEventListener('submit', handleOrderSubmit);
  }
}

// Load conversations
function loadConversations() {
  const conversationsList = document.getElementById('conversationsList');
  
  if (conversations.length === 0) {
    conversationsList.innerHTML = `
      <div class="no-conversations">
        <i class="fas fa-comments"></i>
        <p>No conversations yet</p>
        <button class="btn btn-primary btn-small" onclick="startNewConversation()">
          Start New Chat
        </button>
      </div>
    `;
    return;
  }
  
  conversationsList.innerHTML = conversations.map(conv => `
    <div class="conversation-item ${conv.id === currentConversation?.id ? 'active' : ''}" 
         onclick="selectConversation(${conv.id})">
      <div class="conversation-avatar">
        ${conv.user.type === 'farmer' ? '👨‍🌾' : '🛒'}
      </div>
      <div class="conversation-info">
        <div class="conversation-name">${conv.user.name}</div>
        <div class="conversation-location">${conv.user.location}</div>
        <div class="conversation-last-message">${conv.lastMessage || 'No messages yet'}</div>
      </div>
      <div class="conversation-time">
        ${conv.lastMessageTime ? formatTime(conv.lastMessageTime) : ''}
      </div>
      ${conv.unreadCount > 0 ? `<div class="unread-badge">${conv.unreadCount}</div>` : ''}
    </div>
  `).join('');
}

// Select conversation
function selectConversation(conversationId) {
  const conversation = conversations.find(c => c.id === conversationId);
  if (!conversation) return;
  
  currentConversation = conversation;
  loadMessages(conversationId);
  updateChatHeader(conversation);
  showChatInput();
  
  // Mark as read
  conversation.unreadCount = 0;
  saveConversations();
  loadConversations();
  updateMessageCount();
}

// Load messages for a conversation
function loadMessages(conversationId) {
  const savedMessages = localStorage.getItem(`messages_${conversationId}`);
  messages = savedMessages ? JSON.parse(savedMessages) : [];
  
  displayMessages();
}

// Display messages
function displayMessages() {
  const chatMessages = document.getElementById('chatMessages');
  
  if (messages.length === 0) {
    chatMessages.innerHTML = `
      <div class="welcome-message">
        <i class="fas fa-comments"></i>
        <h3>Start the conversation</h3>
        <p>Send a message to begin your discussion about products and orders.</p>
      </div>
    `;
    return;
  }
  
  chatMessages.innerHTML = messages.map(message => `
    <div class="message-item ${message.senderId === currentUser?.id ? 'sent' : 'received'}">
      <div class="message-content">${message.content}</div>
      <div class="message-time">${formatTime(message.timestamp)}</div>
      ${message.type === 'order' ? `
        <div class="order-message">
          <div class="order-info">
            <strong>Order: ${message.order.product}</strong>
            <div>Quantity: ${message.order.quantity}</div>
            <div>Price: ₹${message.order.price} per unit</div>
            ${message.order.notes ? `<div>Notes: ${message.order.notes}</div>` : ''}
          </div>
          <div class="order-actions">
            <button class="btn btn-primary btn-small" onclick="respondToOrder(${message.id}, 'accept')">
              Accept
            </button>
            <button class="btn btn-outline btn-small" onclick="respondToOrder(${message.id}, 'decline')">
              Decline
            </button>
          </div>
        </div>
      ` : ''}
    </div>
  `).join('');
  
  // Scroll to bottom
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Send message
function sendMessage() {
  const messageInput = document.getElementById('messageInput');
  const content = messageInput.value.trim();
  
  if (!content || !currentConversation) return;
  
  const message = {
    id: Date.now(),
    conversationId: currentConversation.id,
    senderId: currentUser.id,
    receiverId: currentConversation.user.id,
    content: content,
    timestamp: new Date().toISOString(),
    type: 'text'
  };
  
  messages.push(message);
  saveMessages();
  displayMessages();
  
  // Update conversation
  currentConversation.lastMessage = content;
  currentConversation.lastMessageTime = message.timestamp;
  saveConversations();
  loadConversations();
  
  messageInput.value = '';
  
  // Simulate response (in real app, this would be via WebSocket)
  setTimeout(() => {
    simulateResponse();
  }, 2000);
}

// Simulate response from other user
function simulateResponse() {
  if (!currentConversation) return;
  
  const responses = [
    "Thank you for your interest!",
    "Yes, I have that available.",
    "What quantity do you need?",
    "The price is negotiable for bulk orders.",
    "When would you like to place the order?",
    "I can deliver to your location.",
    "Let me check the current stock.",
    "Would you like to discuss pricing?"
  ];
  
  const randomResponse = responses[Math.floor(Math.random() * responses.length)];
  
  const message = {
    id: Date.now(),
    conversationId: currentConversation.id,
    senderId: currentConversation.user.id,
    receiverId: currentUser.id,
    content: randomResponse,
    timestamp: new Date().toISOString(),
    type: 'text'
  };
  
  messages.push(message);
  saveMessages();
  displayMessages();
  
  // Update conversation
  currentConversation.lastMessage = randomResponse;
  currentConversation.lastMessageTime = message.timestamp;
  currentConversation.unreadCount = (currentConversation.unreadCount || 0) + 1;
  saveConversations();
  loadConversations();
  updateMessageCount();
}

// Handle key press in message input
function handleKeyPress(event) {
  if (event.key === 'Enter') {
    sendMessage();
  }
}

// Start new conversation
function startNewConversation() {
  showModal('newConversationModal');
}

// Select conversation type
function selectConversationType(type) {
  const form = document.getElementById('conversationForm');
  form.style.display = 'block';
  
  // Filter users by type
  const filteredUsers = users.filter(user => user.type === type);
  displayUsers(filteredUsers);
}

// Search users
function searchUsers() {
  const searchTerm = document.getElementById('conversationSearch').value.toLowerCase();
  const allUsers = users;
  const filteredUsers = allUsers.filter(user => 
    user.name.toLowerCase().includes(searchTerm) ||
    user.location.toLowerCase().includes(searchTerm)
  );
  displayUsers(filteredUsers);
}

// Display users
function displayUsers(usersToShow) {
  const usersList = document.getElementById('usersList');
  
  usersList.innerHTML = usersToShow.map(user => `
    <div class="user-item" onclick="startConversationWithUser(${user.id})">
      <div class="user-avatar">${user.type === 'farmer' ? '👨‍🌾' : '🛒'}</div>
      <div class="user-info">
        <div class="user-name">${user.name}</div>
        <div class="user-location">${user.location}</div>
        <div class="user-type">${user.type === 'farmer' ? 'Farmer' : 'Buyer'}</div>
      </div>
    </div>
  `).join('');
}

// Start conversation with user
function startConversationWithUser(userId) {
  const user = users.find(u => u.id === userId);
  if (!user) return;
  
  // Check if conversation already exists
  let conversation = conversations.find(c => c.user.id === userId);
  
  if (!conversation) {
    conversation = {
      id: Date.now(),
      user: user,
      lastMessage: null,
      lastMessageTime: null,
      unreadCount: 0,
      createdAt: new Date().toISOString()
    };
    
    conversations.push(conversation);
    saveConversations();
  }
  
  closeModal('newConversationModal');
  selectConversation(conversation.id);
}

// Start conversation with farmer (from product page)
function startConversationWithFarmer(farmerId) {
  const farmer = users.find(u => u.id === farmerId && u.type === 'farmer');
  if (farmer) {
    startConversationWithUser(farmerId);
  }
}

// Update chat header
function updateChatHeader(conversation) {
  const chatUserName = document.getElementById('chatUserName');
  const chatUserLocation = document.getElementById('chatUserLocation');
  
  chatUserName.textContent = conversation.user.name;
  chatUserLocation.textContent = conversation.user.location;
}

// Show chat input
function showChatInput() {
  const chatInput = document.getElementById('chatInput');
  chatInput.style.display = 'flex';
}

// Create order
function createOrder() {
  if (!currentConversation) return;
  
  // Load products for the farmer
  const farmerProducts = window.Farm2Market.products.filter(p => p.farmerId === currentConversation.user.id);
  const orderProduct = document.getElementById('orderProduct');
  
  orderProduct.innerHTML = '<option value="">Select Product</option>';
  farmerProducts.forEach(product => {
    const option = document.createElement('option');
    option.value = product.id;
    option.textContent = `${product.name} - ₹${product.price}/${product.unit}`;
    orderProduct.appendChild(option);
  });
  
  showModal('orderModal');
}

// Handle order submit
function handleOrderSubmit(e) {
  e.preventDefault();
  
  const productId = document.getElementById('orderProduct').value;
  const quantity = document.getElementById('orderQuantity').value;
  const price = document.getElementById('orderPrice').value;
  const notes = document.getElementById('orderNotes').value;
  
  const product = window.Farm2Market.products.find(p => p.id === parseInt(productId));
  if (!product) return;
  
  const order = {
    product: product.name,
    quantity: parseInt(quantity),
    price: parseFloat(price),
    notes: notes
  };
  
  const message = {
    id: Date.now(),
    conversationId: currentConversation.id,
    senderId: currentUser.id,
    receiverId: currentConversation.user.id,
    content: `New order request: ${product.name}`,
    timestamp: new Date().toISOString(),
    type: 'order',
    order: order
  };
  
  messages.push(message);
  saveMessages();
  displayMessages();
  
  // Update conversation
  currentConversation.lastMessage = `Order: ${product.name}`;
  currentConversation.lastMessageTime = message.timestamp;
  saveConversations();
  loadConversations();
  
  closeModal('orderModal');
  showMessage('Order sent successfully!', 'success');
}

// Respond to order
function respondToOrder(messageId, response) {
  const message = messages.find(m => m.id === messageId);
  if (!message) return;
  
  const responseMessage = {
    id: Date.now(),
    conversationId: currentConversation.id,
    senderId: currentUser.id,
    receiverId: currentConversation.user.id,
    content: `Order ${response}d`,
    timestamp: new Date().toISOString(),
    type: 'text'
  };
  
  messages.push(responseMessage);
  saveMessages();
  displayMessages();
  
  showMessage(`Order ${response}d successfully!`, 'success');
}

// Save conversations
function saveConversations() {
  localStorage.setItem('conversations', JSON.stringify(conversations));
}

// Save messages
function saveMessages() {
  if (currentConversation) {
    localStorage.setItem(`messages_${currentConversation.id}`, JSON.stringify(messages));
  }
}

// Update message count
function updateMessageCount() {
  const totalUnread = conversations.reduce((total, conv) => total + (conv.unreadCount || 0), 0);
  const messageCount = document.getElementById('messageCount');
  if (messageCount) {
    messageCount.textContent = totalUnread;
  }
}

// Format time
function formatTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;
  
  if (diff < 60000) { // Less than 1 minute
    return 'Just now';
  } else if (diff < 3600000) { // Less than 1 hour
    return Math.floor(diff / 60000) + 'm ago';
  } else if (diff < 86400000) { // Less than 1 day
    return Math.floor(diff / 3600000) + 'h ago';
  } else {
    return date.toLocaleDateString();
  }
}

// Start message polling (simulate real-time updates)
function startMessagePolling() {
  setInterval(() => {
    // In a real app, this would poll the server for new messages
    // For now, we'll just update the UI
    updateMessageCount();
  }, 5000);
}

// View profile
function viewProfile() {
  if (currentConversation) {
    // Redirect to profile page or show profile modal
    showMessage('Profile feature coming soon!', 'success');
  }
}

// View products
function viewProducts() {
  if (currentConversation && currentConversation.user.type === 'farmer') {
    // Filter products by farmer and redirect
    window.location.href = `products.html?farmer=${currentConversation.user.id}`;
  }
}

// Show modal
function showModal(modalId) {
  document.getElementById(modalId).style.display = 'block';
}

// Close modal
function closeModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
}

// Make all functions globally accessible
window.startNewConversation = startNewConversation;
window.selectConversationType = selectConversationType;
window.searchUsers = searchUsers;
window.startConversationWithUser = startConversationWithUser;
window.sendMessage = sendMessage;
window.handleKeyPress = handleKeyPress;
window.selectConversation = selectConversation;
window.createOrder = createOrder;
window.viewProfile = viewProfile;
window.viewProducts = viewProducts;
window.showModal = showModal;
window.closeModal = closeModal;
window.startConversationWithFarmer = startConversationWithFarmer;

// Update cart count function
function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const cartCount = document.getElementById('cartCount');
  if (cartCount) {
    cartCount.textContent = cart.reduce((total, item) => total + item.quantity, 0);
  }
}

// Export functions for global access
window.MessagesPage = {
  startConversationWithFarmer,
  createOrder,
  sendMessage,
  selectConversation,
  updateCartCount,
  updateMessageCount
};
