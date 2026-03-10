// API Configuration
const API_BASE_URL = 'https://api.farm2market.com'; // Replace with actual API endpoint
const API_KEY = 'your_api_key_here'; // Replace with actual API key

// Connection status
let isOnline = navigator.onLine;
let connectionStatus = 'online';

// Connection monitoring
window.addEventListener('online', () => {
  isOnline = true;
  connectionStatus = 'online';
  showConnectionStatus('Connection restored', 'success');
  // Retry any pending requests
  retryPendingRequests();
});

window.addEventListener('offline', () => {
  isOnline = false;
  connectionStatus = 'offline';
  showConnectionStatus('Connection lost - working offline', 'error');
});

// Real-time pricing API integration
class PricingAPI {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
  }

  // Get real-time price for a product
  async getProductPrice(productName, location = null) {
    const cacheKey = `${productName}_${location || 'default'}`;
    const cached = this.cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.price;
    }

    try {
      // Simulate API call with mock data
      const price = await this.fetchPriceFromAPI(productName, location);
      
      // Cache the result
      this.cache.set(cacheKey, {
        price,
        timestamp: Date.now()
      });
      
      return price;
    } catch (error) {
      console.error('Error fetching price:', error);
      return this.getFallbackPrice(productName);
    }
  }

  // Mock API call (replace with actual API integration)
  async fetchPriceFromAPI(productName, location) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Mock pricing data based on product and location
    const basePrices = {
      'tomatoes': { base: 45, variation: 10 },
      'carrots': { base: 60, variation: 15 },
      'potatoes': { base: 35, variation: 8 },
      'corn': { base: 25, variation: 5 },
      'onions': { base: 40, variation: 12 },
      'peas': { base: 80, variation: 20 },
      'wheat': { base: 2000, variation: 200 },
      'rice': { base: 3000, variation: 300 },
      'sugarcane': { base: 300, variation: 50 }
    };

    const productKey = productName.toLowerCase().replace(/\s+/g, '');
    const priceData = basePrices[productKey] || { base: 50, variation: 10 };
    
    // Add location-based variation
    let locationMultiplier = 1;
    if (location) {
      const locationData = this.getLocationMultiplier(location);
      locationMultiplier = locationData;
    }
    
    // Add random variation to simulate market fluctuations
    const randomVariation = (Math.random() - 0.5) * priceData.variation;
    const finalPrice = Math.max(1, Math.round((priceData.base + randomVariation) * locationMultiplier));
    
    return finalPrice;
  }

  // Get location-based price multiplier
  getLocationMultiplier(location) {
    const locationMultipliers = {
      'punjab': 1.0,
      'haryana': 1.1,
      'rajasthan': 0.9,
      'up': 0.95,
      'mp': 0.85,
      'maharashtra': 1.2,
      'karnataka': 1.15,
      'tamilnadu': 1.1
    };
    
    const state = location.toLowerCase().split(',')[1]?.trim();
    return locationMultipliers[state] || 1.0;
  }

  // Fallback price when API fails
  getFallbackPrice(productName) {
    const fallbackPrices = {
      'tomatoes': 45,
      'carrots': 60,
      'potatoes': 35,
      'corn': 25,
      'onions': 40,
      'peas': 80
    };
    
    const productKey = productName.toLowerCase().replace(/\s+/g, '');
    return fallbackPrices[productKey] || 50;
  }

  // Get bulk prices for multiple products
  async getBulkPrices(products) {
    const promises = products.map(product => 
      this.getProductPrice(product.name, product.location)
    );
    
    return Promise.all(promises);
  }

  // Clear cache
  clearCache() {
    this.cache.clear();
  }
}

// Weather API integration for agricultural insights
class WeatherAPI {
  constructor() {
    this.apiKey = 'your_weather_api_key'; // Replace with actual API key
  }

  async getWeatherData(location) {
    try {
      // Mock weather data (replace with actual API call)
      const weatherData = {
        temperature: 25 + Math.random() * 10,
        humidity: 60 + Math.random() * 20,
        rainfall: Math.random() * 5,
        condition: ['sunny', 'cloudy', 'rainy'][Math.floor(Math.random() * 3)]
      };
      
      return weatherData;
    } catch (error) {
      console.error('Error fetching weather data:', error);
      return null;
    }
  }

  // Get agricultural recommendations based on weather
  getAgriculturalRecommendations(weatherData) {
    const recommendations = [];
    
    if (weatherData.temperature > 30) {
      recommendations.push('High temperature - consider irrigation');
    }
    
    if (weatherData.humidity > 80) {
      recommendations.push('High humidity - watch for fungal diseases');
    }
    
    if (weatherData.rainfall > 3) {
      recommendations.push('Heavy rainfall - check drainage');
    }
    
    return recommendations;
  }
}

// Market trends API
class MarketTrendsAPI {
  constructor() {
    this.trendsCache = new Map();
  }

  async getMarketTrends(productName, timeframe = '7d') {
    const cacheKey = `${productName}_${timeframe}`;
    const cached = this.trendsCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < 10 * 60 * 1000) { // 10 minutes cache
      return cached.data;
    }

    try {
      // Mock market trends data
      const trends = this.generateMockTrends(productName, timeframe);
      
      this.trendsCache.set(cacheKey, {
        data: trends,
        timestamp: Date.now()
      });
      
      return trends;
    } catch (error) {
      console.error('Error fetching market trends:', error);
      return null;
    }
  }

  generateMockTrends(productName, timeframe) {
    const days = timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 1;
    const trends = [];
    
    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      trends.push({
        date: date.toISOString().split('T')[0],
        price: 40 + Math.random() * 20 + Math.sin(i * 0.5) * 5,
        volume: Math.floor(Math.random() * 1000) + 100
      });
    }
    
    return trends;
  }
}

// Create API instances
const pricingAPI = new PricingAPI();
const weatherAPI = new WeatherAPI();
const marketTrendsAPI = new MarketTrendsAPI();

// Real-time price updates
class PriceUpdater {
  constructor() {
    this.updateInterval = 30000; // 30 seconds
    this.isUpdating = false;
  }

  start() {
    if (this.isUpdating) return;
    
    this.isUpdating = true;
    this.updatePrices();
    
    setInterval(() => {
      this.updatePrices();
    }, this.updateInterval);
  }

  stop() {
    this.isUpdating = false;
  }

  async updatePrices() {
    const productCards = document.querySelectorAll('.product-card');
    
    for (let card of productCards) {
      const productName = card.querySelector('.product-name')?.textContent;
      const location = card.querySelector('.product-location')?.textContent;
      
      if (productName) {
        try {
          const newPrice = await pricingAPI.getProductPrice(productName, location);
          const priceElement = card.querySelector('.product-price');
          
          if (priceElement) {
            // Animate price change
            priceElement.style.transition = 'all 0.3s ease';
            priceElement.style.backgroundColor = '#e8f5e8';
            
            setTimeout(() => {
              priceElement.textContent = `₹${newPrice}/kg`;
              priceElement.style.backgroundColor = '';
            }, 150);
          }
        } catch (error) {
          console.error('Error updating price for', productName, error);
        }
      }
    }
  }
}

// Initialize price updater
const priceUpdater = new PriceUpdater();

// Start price updates when page loads
document.addEventListener('DOMContentLoaded', () => {
  priceUpdater.start();
});

// Export API functions
window.Farm2MarketAPI = {
  pricingAPI,
  weatherAPI,
  marketTrendsAPI,
  priceUpdater,
  
  // Convenience methods
  async getProductPrice(productName, location) {
    return pricingAPI.getProductPrice(productName, location);
  },
  
  async getWeatherData(location) {
    return weatherAPI.getWeatherData(location);
  },
  
  async getMarketTrends(productName, timeframe) {
    return marketTrendsAPI.getMarketTrends(productName, timeframe);
  }
};

// WebSocket connection for real-time updates (mock implementation)
class WebSocketManager {
  constructor() {
    this.ws = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
  }

  connect() {
    try {
      // Mock WebSocket connection
      this.ws = {
        readyState: 1, // OPEN
        send: (data) => console.log('Sending:', data),
        close: () => console.log('WebSocket closed')
      };
      
      this.setupEventListeners();
      this.reconnectAttempts = 0;
    } catch (error) {
      console.error('WebSocket connection failed:', error);
      this.handleReconnect();
    }
  }

  setupEventListeners() {
    // Mock event listeners
    console.log('WebSocket connected for real-time updates');
  }

  handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      setTimeout(() => {
        console.log(`Reconnecting... Attempt ${this.reconnectAttempts}`);
        this.connect();
      }, 5000 * this.reconnectAttempts);
    }
  }

  sendMessage(type, data) {
    if (this.ws && this.ws.readyState === 1) {
      this.ws.send(JSON.stringify({ type, data }));
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}

// Initialize WebSocket manager
const wsManager = new WebSocketManager();
wsManager.connect();

// Export WebSocket manager
window.Farm2MarketAPI.wsManager = wsManager;

// Connection status functions
function showConnectionStatus(message, type) {
  // Remove existing status messages
  const existingStatus = document.querySelectorAll('.connection-status');
  existingStatus.forEach(status => status.remove());

  // Create new status message
  const statusDiv = document.createElement('div');
  statusDiv.className = `connection-status message ${type}`;
  statusDiv.innerHTML = `
    <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-triangle'}"></i>
    ${message}
  `;
  
  // Insert at top of body
  document.body.insertBefore(statusDiv, document.body.firstChild);
  
  // Auto remove after 5 seconds
  setTimeout(() => {
    statusDiv.remove();
  }, 5000);
}

// Pending requests queue for offline mode
let pendingRequests = [];

// Enhanced API request function
async function makeAPIRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const requestOptions = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`,
      ...options.headers
    },
    ...options
  };

  if (!isOnline) {
    // Queue request for later
    pendingRequests.push({ url, options: requestOptions });
    throw new Error('Offline - request queued');
  }

  try {
    const response = await fetch(url, requestOptions);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API request failed:', error);
    
    // If offline, queue the request
    if (!isOnline) {
      pendingRequests.push({ url, options: requestOptions });
    }
    
    throw error;
  }
}

// Retry pending requests when connection is restored
async function retryPendingRequests() {
  if (pendingRequests.length === 0) return;
  
  showConnectionStatus(`Retrying ${pendingRequests.length} pending requests...`, 'success');
  
  const requests = [...pendingRequests];
  pendingRequests = [];
  
  for (const request of requests) {
    try {
      await fetch(request.url, request.options);
    } catch (error) {
      console.error('Failed to retry request:', error);
      // Re-queue failed requests
      pendingRequests.push(request);
    }
  }
}

// Real-time data synchronization
class DataSync {
  constructor() {
    this.syncInterval = 30000; // 30 seconds
    this.isSyncing = false;
  }

  start() {
    if (this.isSyncing) return;
    
    this.isSyncing = true;
    this.syncData();
    
    setInterval(() => {
      if (isOnline) {
        this.syncData();
      }
    }, this.syncInterval);
  }

  async syncData() {
    try {
      // Sync cart data
      await this.syncCartData();
      
      // Sync user data
      await this.syncUserData();
      
      // Sync messages
      await this.syncMessages();
      
    } catch (error) {
      console.error('Data sync failed:', error);
    }
  }

  async syncCartData() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) return;

    try {
      await makeAPIRequest('/cart/sync', {
        method: 'POST',
        body: JSON.stringify({ cart })
      });
    } catch (error) {
      console.error('Cart sync failed:', error);
    }
  }

  async syncUserData() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return;

    try {
      await makeAPIRequest('/user/sync', {
        method: 'POST',
        body: JSON.stringify({ user: currentUser })
      });
    } catch (error) {
      console.error('User sync failed:', error);
    }
  }

  async syncMessages() {
    const conversations = JSON.parse(localStorage.getItem('conversations')) || [];
    if (conversations.length === 0) return;

    try {
      await makeAPIRequest('/messages/sync', {
        method: 'POST',
        body: JSON.stringify({ conversations })
      });
    } catch (error) {
      console.error('Messages sync failed:', error);
    }
  }
}

// Initialize data sync
const dataSync = new DataSync();
dataSync.start();

// Export enhanced API functions
window.Farm2MarketAPI = {
  ...window.Farm2MarketAPI,
  makeAPIRequest,
  isOnline: () => isOnline,
  connectionStatus: () => connectionStatus,
  dataSync,
  showConnectionStatus
};
