// Global Variables
let currentUser = null;
let products = [];
let farmers = [];
let messages = [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
  initializeApp();
  loadFeaturedProducts();
  updateCartCount();
  setupEventListeners();
});

// Initialize application
function initializeApp() {
  // Check if user is logged in
  const savedUser = localStorage.getItem('currentUser');
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
    updateAuthUI();
  }
  
  // Load sample data
  loadSampleData();
  
  // Setup location filters
  setupLocationFilters();
}

// Load sample data
function loadSampleData() {
  products = [
    {
      id: 1,
      name: "Fresh Tomatoes",
      price: 45,
      location: "Ludhiana, Punjab",
      farmer: "Rajesh Kumar",
      farmerId: 1,
      image: "🍅",
      category: "vegetables",
      quantity: 100,
      unit: "kg",
      description: "Fresh red tomatoes from organic farm",
      rating: 4.5,
      reviews: 23
    },
    {
      id: 2,
      name: "Organic Carrots",
      price: 60,
      location: "Chandigarh, Punjab",
      farmer: "Priya Sharma",
      farmerId: 2,
      image: "🥕",
      category: "vegetables",
      quantity: 80,
      unit: "kg",
      description: "Organic carrots without pesticides",
      rating: 4.8,
      reviews: 15
    },
    {
      id: 3,
      name: "Farm Potatoes",
      price: 35,
      location: "Amritsar, Punjab",
      farmer: "Amar Singh",
      farmerId: 3,
      image: "🥔",
      category: "vegetables",
      quantity: 150,
      unit: "kg",
      description: "Fresh potatoes from local farm",
      rating: 4.3,
      reviews: 31
    },
    {
      id: 4,
      name: "Sweet Corn",
      price: 25,
      location: "Jalandhar, Punjab",
      farmer: "Kiran Devi",
      farmerId: 4,
      image: "🌽",
      category: "vegetables",
      quantity: 120,
      unit: "pieces",
      description: "Sweet and juicy corn",
      rating: 4.6,
      reviews: 18
    },
    {
      id: 5,
      name: "Fresh Onions",
      price: 40,
      location: "Bathinda, Punjab",
      farmer: "Gurpreet Singh",
      farmerId: 5,
      image: "🧅",
      category: "vegetables",
      quantity: 200,
      unit: "kg",
      description: "Fresh onions from local farm",
      rating: 4.4,
      reviews: 27
    },
    {
      id: 6,
      name: "Green Peas",
      price: 80,
      location: "Patiala, Punjab",
      farmer: "Manjit Kaur",
      farmerId: 6,
      image: "🫒",
      category: "vegetables",
      quantity: 60,
      unit: "kg",
      description: "Fresh green peas",
      rating: 4.7,
      reviews: 12
    }
  ];

  farmers = [
    {
      id: 1,
      name: "Rajesh Kumar",
      location: "Ludhiana, Punjab",
      rating: 4.5,
      productsCount: 15,
      joinDate: "2023-01-15",
      phone: "+91 98765 43210",
      email: "rajesh@farm.com"
    },
    {
      id: 2,
      name: "Priya Sharma",
      location: "Chandigarh, Punjab",
      rating: 4.8,
      productsCount: 12,
      joinDate: "2023-02-20",
      phone: "+91 98765 43211",
      email: "priya@farm.com"
    },
    {
      id: 3,
      name: "Amar Singh",
      location: "Amritsar, Punjab",
      rating: 4.3,
      productsCount: 20,
      joinDate: "2023-01-10",
      phone: "+91 98765 43212",
      email: "amar@farm.com"
    }
  ];

  // Save to localStorage
  localStorage.setItem('products', JSON.stringify(products));
  localStorage.setItem('farmers', JSON.stringify(farmers));
}

// Setup event listeners
function setupEventListeners() {
  // Login form
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  // Register form
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', handleRegister);
  }

  // User type selector
  const userTypeBtns = document.querySelectorAll('.user-type-btn');
  userTypeBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      userTypeBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
    });
  });

  // State filter change
  const stateFilter = document.getElementById('stateFilter');
  if (stateFilter) {
    stateFilter.addEventListener('change', updateDistrictFilter);
  }
}

// Modal functions
function showLoginModal() {
  closeModal('registerModal');
  const loginModal = document.getElementById('loginModal');
  if (loginModal) loginModal.style.display = 'block';
}

function showRegisterModal(type = 'buyer') {
  closeModal('loginModal');
  const modal = document.getElementById('registerModal');
  if (modal) modal.style.display = 'block';
  // Set user type
  const userTypeBtns = document.querySelectorAll('.user-type-btn');
  userTypeBtns.forEach(btn => btn.classList.remove('active'));
  const targetBtn = document.querySelector(`[data-type="${type}"]`);
  if (targetBtn) targetBtn.classList.add('active');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.style.display = 'none';
}

// Expose modal and auth functions globally for HTML onclick
window.showLoginModal = showLoginModal;
window.showRegisterModal = showRegisterModal;
window.logout = logout;

// Close modal when clicking outside
window.onclick = function(event) {
  const modals = document.querySelectorAll('.modal');
  modals.forEach(modal => {
    if (event.target === modal) {
      modal.style.display = 'none';
    }
  });
}

// Handle login
function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  // Simple validation (in real app, this would be server-side)
  const users = JSON.parse(localStorage.getItem('users')) || [];
  const user = users.find(u => u.email === email && u.password === password);

  if (user) {
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    updateAuthUI();
    closeModal('loginModal');
    showMessage('Login successful!', 'success');
  } else {
    showMessage('Invalid email or password', 'error');
  }
}

// Handle registration
function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('registerName').value;
  const email = document.getElementById('registerEmail').value;
  const phone = document.getElementById('registerPhone').value;
  const location = document.getElementById('registerLocation').value;
  const password = document.getElementById('registerPassword').value;
  const userType = document.querySelector('.user-type-btn.active').dataset.type;

  // Check if user already exists
  const users = JSON.parse(localStorage.getItem('users')) || [];
  if (users.find(u => u.email === email)) {
    showMessage('User with this email already exists', 'error');
    return;
  }

  const newUser = {
    id: Date.now(),
    name,
    email,
    phone,
    location,
    password,
    type: userType,
    joinDate: new Date().toISOString().split('T')[0]
  };

  users.push(newUser);
  localStorage.setItem('users', JSON.stringify(users));
  
  currentUser = newUser;
  localStorage.setItem('currentUser', JSON.stringify(newUser));
  updateAuthUI();
  closeModal('registerModal');
  showMessage('Registration successful!', 'success');
}

// Update authentication UI
function updateAuthUI() {
  const authButtons = document.querySelector('.auth-buttons');
  if (currentUser) {
    authButtons.innerHTML = `
      <span>Welcome, ${currentUser.name}</span>
      <button class="btn btn-outline" onclick="logout()">Logout</button>
    `;
  } else {
    authButtons.innerHTML = `
      <button class="btn btn-outline" onclick="showLoginModal()">Login</button>
      <button class="btn btn-primary" onclick="showRegisterModal()">Register</button>
    `;
  }
}

// Logout function
function logout() {
  currentUser = null;
  localStorage.removeItem('currentUser');
  updateAuthUI();
  showMessage('Logged out successfully', 'success');
}

// Load featured products
function loadFeaturedProducts() {
  const container = document.getElementById('featuredProducts');
  if (!container) return;

  const featuredProducts = products.slice(0, 6);
  container.innerHTML = featuredProducts.map(product => `
    <div class="product-card">
      <div class="product-image">${product.image}</div>
      <div class="product-info">
        <h3 class="product-name">${product.name}</h3>
        <div class="product-price">₹${product.price}/${product.unit}</div>
        <div class="product-location">📍 ${product.location}</div>
        <div class="product-farmer">👨‍🌾 ${product.farmer}</div>
        <div class="product-rating">⭐ ${product.rating} (${product.reviews} reviews)</div>
        <div class="product-actions">
          <button class="btn btn-primary btn-small" onclick="addToCart(${product.id})">Add to Cart</button>
          <button class="btn btn-outline btn-small" onclick="messageFarmer(${product.farmerId})">Message Farmer</button>
        </div>
      </div>
    </div>
  `).join('');
}

// Add to cart
function addToCart(productId) {
  if (!currentUser) {
    showMessage('Please login to add items to cart', 'error');
    showLoginModal();
    return;
  }

  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existingItem = cart.find(item => item.product.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      product: product,
      quantity: 1
    });
  }

  // Save to localStorage
  localStorage.setItem('cart', JSON.stringify(cart));
  
  // Update global cart
  if (window.Farm2Market) {
    window.Farm2Market.cart = cart;
  }
  
  // Update cart count on all pages
  updateCartCount();
  
  // Sync with server if online
  if (window.Farm2MarketAPI && window.Farm2MarketAPI.isOnline()) {
    try {
      window.Farm2MarketAPI.makeAPIRequest('/cart/add', {
        method: 'POST',
        body: JSON.stringify({ productId, quantity: 1 })
      });
    } catch (error) {
      console.log('Cart sync failed, but item added locally');
    }
  }
  
  showMessage(`${product.name} added to cart`, 'success');
}

// Update cart count
function updateCartCount() {
  // Load cart from localStorage to ensure we have the latest data
  const savedCart = localStorage.getItem('cart');
  if (savedCart) {
    cart = JSON.parse(savedCart);
  }
  
  const cartCount = document.getElementById('cartCount');
  if (cartCount) {
    cartCount.textContent = cart.reduce((total, item) => total + item.quantity, 0);
  }
  
  // Update global cart
  if (window.Farm2Market) {
    window.Farm2Market.cart = cart;
  }
}

// Message farmer
function messageFarmer(farmerId) {
  if (!currentUser) {
    showMessage('Please login to message farmers', 'error');
    showLoginModal();
    return;
  }

  // Redirect to messages page with farmer ID
  window.location.href = `messages.html?farmer=${farmerId}`;
}

// Setup location filters
function setupLocationFilters() {
  const districts = {
    punjab: ['Ludhiana', 'Chandigarh', 'Amritsar', 'Jalandhar', 'Bathinda', 'Patiala'],
    haryana: ['Gurgaon', 'Faridabad', 'Panipat', 'Karnal', 'Hisar'],
    rajasthan: ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer'],
    up: ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Meerut'],
    mp: ['Bhopal', 'Indore', 'Gwalior', 'Jabalpur', 'Ujjain']
  };

  const stateFilter = document.getElementById('stateFilter');
  const districtFilter = document.getElementById('districtFilter');

  if (stateFilter && districtFilter) {
    stateFilter.addEventListener('change', function() {
      const selectedState = this.value;
      districtFilter.innerHTML = '<option value="">Select District</option>';
      
      if (selectedState && districts[selectedState]) {
        districts[selectedState].forEach(district => {
          const option = document.createElement('option');
          option.value = district.toLowerCase();
          option.textContent = district;
          districtFilter.appendChild(option);
        });
      }
    });
  }
}

// Filter by location
function filterByLocation() {
  const state = document.getElementById('stateFilter').value;
  const district = document.getElementById('districtFilter').value;
  
  if (!state || !district) {
    showMessage('Please select both state and district', 'error');
    return;
  }

  // Filter products by location
  const filteredProducts = products.filter(product => 
    product.location.toLowerCase().includes(district.toLowerCase())
  );

  if (filteredProducts.length === 0) {
    showMessage('No products found in this location', 'error');
    return;
  }

  // Redirect to products page with filter
  window.location.href = `products.html?state=${state}&district=${district}`;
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

// Real-time pricing API simulation
async function getRealTimePrice(productName) {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Mock real-time pricing data
  const basePrices = {
    'tomatoes': 45,
    'carrots': 60,
    'potatoes': 35,
    'corn': 25,
    'onions': 40,
    'peas': 80
  };
  
  const productKey = productName.toLowerCase().replace(/\s+/g, '');
  const basePrice = basePrices[productKey] || 50;
  
  // Add some random variation to simulate real-time pricing
  const variation = (Math.random() - 0.5) * 10; // ±5 variation
  return Math.max(1, Math.round(basePrice + variation));
}

// Update product prices with real-time data
async function updateProductPrices() {
  const priceElements = document.querySelectorAll('.product-price');
  
  for (let element of priceElements) {
    const productName = element.closest('.product-card').querySelector('.product-name').textContent;
    const newPrice = await getRealTimePrice(productName);
    
    // Update price with animation
    element.style.opacity = '0.5';
    setTimeout(() => {
      element.textContent = `₹${newPrice}/kg`;
      element.style.opacity = '1';
    }, 500);
  }
}

// Initialize real-time pricing
setInterval(updateProductPrices, 30000); // Update every 30 seconds

// Search functionality
function searchProducts(query) {
  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(query.toLowerCase()) ||
    product.farmer.toLowerCase().includes(query.toLowerCase()) ||
    product.location.toLowerCase().includes(query.toLowerCase())
  );
  
  return filteredProducts;
}

// Category filter
function filterByCategory(category) {
  return products.filter(product => product.category === category);
}

// Sort products
function sortProducts(products, sortBy) {
  switch(sortBy) {
    case 'price-low':
      return products.sort((a, b) => a.price - b.price);
    case 'price-high':
      return products.sort((a, b) => b.price - a.price);
    case 'rating':
      return products.sort((a, b) => b.rating - a.rating);
    case 'name':
      return products.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return products;
  }
}

// Global cart synchronization
function syncCart() {
  const savedCart = localStorage.getItem('cart');
  if (savedCart) {
    cart = JSON.parse(savedCart);
  }
  
  // Update global cart
  if (window.Farm2Market) {
    window.Farm2Market.cart = cart;
  }
  
  // Update cart count on current page
  updateCartCount();
}

// Initialize cart synchronization on page load
document.addEventListener('DOMContentLoaded', function() {
  syncCart();
});

// Export functions for use in other pages
window.Farm2Market = {
  currentUser,
  products,
  farmers,
  cart,
  addToCart,
  updateCartCount,
  messageFarmer,
  searchProducts,
  filterByCategory,
  sortProducts,
  getRealTimePrice,
  showMessage,
  syncCart
};