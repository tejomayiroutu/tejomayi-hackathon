// Products page functionality
let filteredProducts = [];
let currentFilters = {};

// Initialize products page
document.addEventListener('DOMContentLoaded', function() {
  initializeProductsPage();
  loadProducts();
  setupEventListeners();
  startPriceTicker();
});

// Initialize products page
function initializeProductsPage() {
  // Load products from localStorage or API
  const savedProducts = localStorage.getItem('products');
  if (savedProducts) {
    window.Farm2Market.products = JSON.parse(savedProducts);
  }
  
  // Check for URL parameters (location filters)
  const urlParams = new URLSearchParams(window.location.search);
  const state = urlParams.get('state');
  const district = urlParams.get('district');
  
  if (state && district) {
    document.getElementById('locationFilter').value = state;
    currentFilters.location = state;
    currentFilters.district = district;
  }
  
  // Apply initial filters
  applyFilters();
}

// Setup event listeners
function setupEventListeners() {
  // Search input
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', debounce(handleSearch, 300));
    searchInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        searchProducts();
      }
    });
  }
  
  // Filter selects
  const filterSelects = document.querySelectorAll('.filter-select');
  filterSelects.forEach(select => {
    select.addEventListener('change', applyFilters);
  });
  
  // Sort select
  const sortSelect = document.getElementById('sortBy');
  if (sortSelect) {
    sortSelect.addEventListener('change', applyFilters);
  }
}

// Load and display products
function loadProducts() {
  const productsGrid = document.getElementById('productsGrid');
  const loadingIndicator = document.getElementById('loadingIndicator');
  const noProducts = document.getElementById('noProducts');
  
  // Show loading
  loadingIndicator.style.display = 'block';
  productsGrid.innerHTML = '';
  noProducts.style.display = 'none';
  
  // Simulate loading delay
  setTimeout(() => {
    displayProducts(filteredProducts);
    loadingIndicator.style.display = 'none';
    
    if (filteredProducts.length === 0) {
      noProducts.style.display = 'block';
    }
  }, 500);
}

// Display products in grid
function displayProducts(products) {
  const productsGrid = document.getElementById('productsGrid');
  const productsCount = document.getElementById('productsCount');
  
  productsCount.textContent = products.length;
  
  if (products.length === 0) {
    productsGrid.innerHTML = '';
    return;
  }
  
  productsGrid.innerHTML = products.map(product => `
    <div class="product-card" onclick="showProductDetail(${product.id})">
      <div class="product-image">${product.image}</div>
      <div class="product-info">
        <h3 class="product-name">${product.name}</h3>
        <div class="product-price" data-product-id="${product.id}">₹${product.price}/${product.unit}</div>
        <div class="product-location">📍 ${product.location}</div>
        <div class="product-farmer">👨‍🌾 ${product.farmer}</div>
        <div class="product-rating">⭐ ${product.rating} (${product.reviews} reviews)</div>
        <div class="product-quantity">Available: ${product.quantity} ${product.unit}</div>
        <div class="product-actions">
          <button class="btn btn-primary btn-small" onclick="event.stopPropagation(); addToCart(${product.id})">
            <i class="fas fa-cart-plus"></i> Add to Cart
          </button>
          <button class="btn btn-outline btn-small" onclick="event.stopPropagation(); messageFarmer(${product.farmerId})">
            <i class="fas fa-comments"></i> Message
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

// Handle search
function handleSearch() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  currentFilters.search = searchTerm;
  applyFilters();
}

// Search products
function searchProducts() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  currentFilters.search = searchTerm;
  applyFilters();
}

// Apply filters
function applyFilters() {
  let products = [...window.Farm2Market.products];
  
  // Search filter
  if (currentFilters.search) {
    products = products.filter(product => 
      product.name.toLowerCase().includes(currentFilters.search) ||
      product.farmer.toLowerCase().includes(currentFilters.search) ||
      product.location.toLowerCase().includes(currentFilters.search) ||
      product.description.toLowerCase().includes(currentFilters.search)
    );
  }
  
  // Category filter
  const category = document.getElementById('categoryFilter').value;
  if (category) {
    products = products.filter(product => product.category === category);
  }
  
  // Price range filter
  const priceRange = document.getElementById('priceRange').value;
  if (priceRange) {
    const [min, max] = priceRange.split('-').map(p => p === '+' ? Infinity : parseInt(p));
    products = products.filter(product => {
      if (max === Infinity) {
        return product.price >= min;
      }
      return product.price >= min && product.price <= max;
    });
  }
  
  // Location filter
  const location = document.getElementById('locationFilter').value;
  if (location) {
    products = products.filter(product => 
      product.location.toLowerCase().includes(location.toLowerCase())
    );
  }
  
  // District filter (from URL)
  if (currentFilters.district) {
    products = products.filter(product => 
      product.location.toLowerCase().includes(currentFilters.district.toLowerCase())
    );
  }
  
  // Sort products
  const sortBy = document.getElementById('sortBy').value;
  products = sortProducts(products, sortBy);
  
  filteredProducts = products;
  loadProducts();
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
    case 'location':
      return products.sort((a, b) => a.location.localeCompare(b.location));
    case 'name':
    default:
      return products.sort((a, b) => a.name.localeCompare(b.name));
  }
}

// Clear all filters
function clearFilters() {
  document.getElementById('searchInput').value = '';
  document.getElementById('categoryFilter').value = '';
  document.getElementById('priceRange').value = '';
  document.getElementById('locationFilter').value = '';
  document.getElementById('sortBy').value = 'name';
  
  currentFilters = {};
  applyFilters();
}

// Show product detail modal
function showProductDetail(productId) {
  const product = window.Farm2Market.products.find(p => p.id === productId);
  if (!product) return;
  
  const modal = document.getElementById('productModal');
  const detailContainer = document.getElementById('productDetail');
  
  detailContainer.innerHTML = `
    <div class="product-detail">
      <div class="product-detail-image">
        <div class="product-image-large">${product.image}</div>
      </div>
      <div class="product-detail-info">
        <h2>${product.name}</h2>
        <div class="product-price-large">₹${product.price}/${product.unit}</div>
        <div class="product-location">📍 ${product.location}</div>
        <div class="product-farmer">👨‍🌾 ${product.farmer}</div>
        <div class="product-rating">⭐ ${product.rating} (${product.reviews} reviews)</div>
        <div class="product-quantity">Available: ${product.quantity} ${product.unit}</div>
        <div class="product-description">
          <h4>Description</h4>
          <p>${product.description}</p>
        </div>
        <div class="product-actions-large">
          <button class="btn btn-primary btn-large" onclick="addToCart(${product.id}); closeModal('productModal')">
            <i class="fas fa-cart-plus"></i> Add to Cart
          </button>
          <button class="btn btn-outline btn-large" onclick="messageFarmer(${product.farmerId}); closeModal('productModal')">
            <i class="fas fa-comments"></i> Message Farmer
          </button>
        </div>
      </div>
    </div>
  `;
  
  modal.style.display = 'block';
}

// Start price ticker
function startPriceTicker() {
  const ticker = document.getElementById('priceTicker');
  const products = window.Farm2Market.products.slice(0, 5); // Show top 5 products
  
  function updateTicker() {
    const tickerItems = products.map(product => `
      <div class="ticker-item">
        <span class="product-name">${product.name}</span>
        <span class="product-price" data-product-id="${product.id}">₹${product.price}</span>
        <span class="price-change ${Math.random() > 0.5 ? 'up' : 'down'}">
          ${Math.random() > 0.5 ? '↗' : '↘'} ${(Math.random() * 5).toFixed(1)}%
        </span>
      </div>
    `).join('');
    
    ticker.innerHTML = tickerItems;
  }
  
  // Initial update
  updateTicker();
  
  // Update every 30 seconds
  setInterval(updateTicker, 30000);
}

// Update product prices in real-time
function updateProductPrices() {
  const priceElements = document.querySelectorAll('.product-price[data-product-id]');
  
  priceElements.forEach(async (element) => {
    const productId = parseInt(element.dataset.productId);
    const product = window.Farm2Market.products.find(p => p.id === productId);
    
    if (product) {
      try {
        const newPrice = await window.Farm2MarketAPI.getProductPrice(product.name, product.location);
        
        // Animate price change
        element.style.transition = 'all 0.3s ease';
        element.style.backgroundColor = '#e8f5e8';
        
        setTimeout(() => {
          element.textContent = `₹${newPrice}/${product.unit}`;
          element.style.backgroundColor = '';
        }, 150);
        
        // Update product in array
        product.price = newPrice;
      } catch (error) {
        console.error('Error updating price:', error);
      }
    }
  });
}

// Start real-time price updates
setInterval(updateProductPrices, 30000); // Update every 30 seconds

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
window.ProductsPage = {
  showProductDetail,
  searchProducts,
  applyFilters,
  clearFilters,
  updateProductPrices
};
