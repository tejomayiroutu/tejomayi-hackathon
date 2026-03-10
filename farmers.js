// Farmers page functionality
let filteredFarmers = [];
let currentFilters = {};

// Initialize farmers page
document.addEventListener('DOMContentLoaded', function() {
  initializeFarmersPage();
  loadFarmers();
  setupEventListeners();
});

// Initialize farmers page
function initializeFarmersPage() {
  // Load farmers from localStorage
  const savedFarmers = localStorage.getItem('farmers');
  if (savedFarmers) {
    window.Farm2Market.farmers = JSON.parse(savedFarmers);
  }
  
  // Apply initial filters
  applyFilters();
}

// Setup event listeners
function setupEventListeners() {
  // Search input
  const farmerSearch = document.getElementById('farmerSearch');
  if (farmerSearch) {
    farmerSearch.addEventListener('input', debounce(handleSearch, 300));
    farmerSearch.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        searchFarmers();
      }
    });
  }
  
  // Filter selects
  const filterSelects = document.querySelectorAll('.filter-select');
  filterSelects.forEach(select => {
    select.addEventListener('change', applyFilters);
  });
}

// Load and display farmers
function loadFarmers() {
  const farmersGrid = document.getElementById('farmersGrid');
  const loadingIndicator = document.getElementById('loadingIndicator');
  const noFarmers = document.getElementById('noFarmers');
  
  // Show loading
  loadingIndicator.style.display = 'block';
  farmersGrid.innerHTML = '';
  noFarmers.style.display = 'none';
  
  // Simulate loading delay
  setTimeout(() => {
    displayFarmers(filteredFarmers);
    loadingIndicator.style.display = 'none';
    
    if (filteredFarmers.length === 0) {
      noFarmers.style.display = 'block';
    }
  }, 500);
}

// Display farmers in grid
function displayFarmers(farmers) {
  const farmersGrid = document.getElementById('farmersGrid');
  
  if (farmers.length === 0) {
    farmersGrid.innerHTML = '';
    return;
  }
  
  farmersGrid.innerHTML = farmers.map(farmer => `
    <div class="farmer-card" onclick="showFarmerDetail(${farmer.id})">
      <div class="farmer-avatar">👨‍🌾</div>
      <div class="farmer-info">
        <h3 class="farmer-name">${farmer.name}</h3>
        <p class="farmer-location">📍 ${farmer.location}</p>
        <div class="farmer-rating">
          <div class="stars">
            ${generateStars(farmer.rating)}
          </div>
          <span class="rating-text">${farmer.rating} (${farmer.reviews || 0} reviews)</span>
        </div>
        <div class="farmer-stats">
          <div class="stat">
            <i class="fas fa-box"></i>
            <span>${farmer.productsCount || 0} Products</span>
          </div>
          <div class="stat">
            <i class="fas fa-calendar"></i>
            <span>Joined ${formatDate(farmer.joinDate)}</span>
          </div>
        </div>
        <div class="farmer-actions">
          <button class="btn btn-primary btn-small" onclick="event.stopPropagation(); messageFarmer(${farmer.id})">
            <i class="fas fa-comments"></i> Message
          </button>
          <button class="btn btn-outline btn-small" onclick="event.stopPropagation(); viewFarmerProducts(${farmer.id})">
            <i class="fas fa-eye"></i> View Products
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

// Generate star rating HTML
function generateStars(rating) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
  
  let stars = '';
  
  // Full stars
  for (let i = 0; i < fullStars; i++) {
    stars += '<i class="fas fa-star"></i>';
  }
  
  // Half star
  if (hasHalfStar) {
    stars += '<i class="fas fa-star-half-alt"></i>';
  }
  
  // Empty stars
  for (let i = 0; i < emptyStars; i++) {
    stars += '<i class="far fa-star"></i>';
  }
  
  return stars;
}

// Format date
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short' 
  });
}

// Handle search
function handleSearch() {
  const searchTerm = document.getElementById('farmerSearch').value.toLowerCase();
  currentFilters.search = searchTerm;
  applyFilters();
}

// Search farmers
function searchFarmers() {
  const searchTerm = document.getElementById('farmerSearch').value.toLowerCase();
  currentFilters.search = searchTerm;
  applyFilters();
}

// Apply filters
function applyFilters() {
  let farmers = [...window.Farm2Market.farmers];
  
  // Search filter
  if (currentFilters.search) {
    farmers = farmers.filter(farmer => 
      farmer.name.toLowerCase().includes(currentFilters.search) ||
      farmer.location.toLowerCase().includes(currentFilters.search)
    );
  }
  
  // Location filter
  const location = document.getElementById('locationFilter').value;
  if (location) {
    farmers = farmers.filter(farmer => 
      farmer.location.toLowerCase().includes(location.toLowerCase())
    );
  }
  
  // Rating filter
  const minRating = document.getElementById('ratingFilter').value;
  if (minRating) {
    farmers = farmers.filter(farmer => farmer.rating >= parseFloat(minRating));
  }
  
  // Sort farmers
  const sortBy = document.getElementById('sortBy').value;
  farmers = sortFarmers(farmers, sortBy);
  
  filteredFarmers = farmers;
  loadFarmers();
}

// Sort farmers
function sortFarmers(farmers, sortBy) {
  switch(sortBy) {
    case 'rating':
      return farmers.sort((a, b) => b.rating - a.rating);
    case 'products':
      return farmers.sort((a, b) => (b.productsCount || 0) - (a.productsCount || 0));
    case 'location':
      return farmers.sort((a, b) => a.location.localeCompare(b.location));
    case 'name':
    default:
      return farmers.sort((a, b) => a.name.localeCompare(b.name));
  }
}

// Clear all filters
function clearFilters() {
  document.getElementById('farmerSearch').value = '';
  document.getElementById('locationFilter').value = '';
  document.getElementById('ratingFilter').value = '';
  document.getElementById('sortBy').value = 'name';
  
  currentFilters = {};
  applyFilters();
}

// Show farmer detail modal
function showFarmerDetail(farmerId) {
  const farmer = window.Farm2Market.farmers.find(f => f.id === farmerId);
  if (!farmer) return;
  
  const modal = document.getElementById('farmerModal');
  const detailContainer = document.getElementById('farmerDetail');
  
  // Get farmer's products
  const farmerProducts = window.Farm2Market.products.filter(p => p.farmerId === farmerId);
  
  detailContainer.innerHTML = `
    <div class="farmer-detail">
      <div class="farmer-header">
        <div class="farmer-avatar-large">👨‍🌾</div>
        <div class="farmer-info">
          <h2>${farmer.name}</h2>
          <p class="farmer-location">📍 ${farmer.location}</p>
          <div class="farmer-rating">
            <div class="stars">
              ${generateStars(farmer.rating)}
            </div>
            <span class="rating-text">${farmer.rating} (${farmer.reviews || 0} reviews)</span>
          </div>
        </div>
        <div class="farmer-actions-large">
          <button class="btn btn-primary" onclick="messageFarmer(${farmer.id}); closeModal('farmerModal')">
            <i class="fas fa-comments"></i> Message
          </button>
          <button class="btn btn-outline" onclick="viewFarmerProducts(${farmer.id}); closeModal('farmerModal')">
            <i class="fas fa-eye"></i> View Products
          </button>
        </div>
      </div>
      
      <div class="farmer-stats-detail">
        <div class="stat-card">
          <i class="fas fa-box"></i>
          <div class="stat-info">
            <h4>${farmerProducts.length}</h4>
            <p>Products Available</p>
          </div>
        </div>
        <div class="stat-card">
          <i class="fas fa-calendar"></i>
          <div class="stat-info">
            <h4>${formatDate(farmer.joinDate)}</h4>
            <p>Joined Farm2Market</p>
          </div>
        </div>
        <div class="stat-card">
          <i class="fas fa-star"></i>
          <div class="stat-info">
            <h4>${farmer.rating}</h4>
            <p>Average Rating</p>
          </div>
        </div>
        <div class="stat-card">
          <i class="fas fa-comments"></i>
          <div class="stat-info">
            <h4>${farmer.reviews || 0}</h4>
            <p>Customer Reviews</p>
          </div>
        </div>
      </div>
      
      <div class="farmer-products">
        <h3>Available Products</h3>
        <div class="products-preview">
          ${farmerProducts.slice(0, 6).map(product => `
            <div class="product-preview">
              <div class="product-image">${product.image}</div>
              <div class="product-info">
                <h4>${product.name}</h4>
                <p>₹${product.price}/${product.unit}</p>
              </div>
            </div>
          `).join('')}
        </div>
        ${farmerProducts.length > 6 ? `
          <button class="btn btn-outline" onclick="viewFarmerProducts(${farmer.id}); closeModal('farmerModal')">
            View All ${farmerProducts.length} Products
          </button>
        ` : ''}
      </div>
      
      <div class="farmer-contact">
        <h3>Contact Information</h3>
        <div class="contact-info">
          <p><i class="fas fa-phone"></i> ${farmer.phone}</p>
          <p><i class="fas fa-envelope"></i> ${farmer.email}</p>
          <p><i class="fas fa-map-marker-alt"></i> ${farmer.location}</p>
        </div>
      </div>
    </div>
  `;
  
  modal.style.display = 'block';
}

// View farmer products
function viewFarmerProducts(farmerId) {
  // Redirect to products page with farmer filter
  window.location.href = `products.html?farmer=${farmerId}`;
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

// Debounce function for search
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Export functions for global access
window.FarmersPage = {
  showFarmerDetail,
  searchFarmers,
  applyFilters,
  clearFilters,
  viewFarmerProducts,
  messageFarmer
};
