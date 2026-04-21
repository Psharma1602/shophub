// Sample grocery products data
const products = [
  { id: 1, name: "Kurkure", price: 20, image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=90/da/cms-assets/cms/product/c33863d9-3501-4fbc-986f-d0cd1000158d.png" },
  { id: 2, name: "Act II Butter Popcorn - Microwave", price: 40, image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=360/da/cms-assets/cms/product/ca315fda-9996-4d93-a499-42d1ca4aacf6.png" },
  { id: 3, name: "Milk (1L)", price: 40, image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/da/cms-assets/cms/product/04f604e0-f18a-49b8-bc44-1b06d592c431.png" },
  { id: 4, name: "Kaju Katli", price: 400, image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=360/da/cms-assets/cms/product/f8eb06bb-5795-4355-96b7-26048b0bc83d.png" },
  { id: 5, name: "Ferrero Rochers", price: 699, image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=360/da/cms-assets/cms/product/4f6c1e90-bbf1-4b18-b553-5dbef8c4577f.png" },
  { id: 6, name: "Munchies", price: 120, image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=450/app/images/category/cms_images/icon/1237_1670927167688.png" },
  { id: 7, name: "Cheetos", price: 799, image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=900/da/cms-assets/cms/product/33c58a47-d6b8-4e79-a426-652e83651f27.jpg" },
  { id: 8, name: "Doritos", price: 230, image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=360/da/cms-assets/cms/product/729792bc-f395-4569-ab7d-42829daf5f94.png" },
  { id: 9, name: "Bingoo", price: 40, image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=360/da/cms-assets/cms/product/05cf184f-c8ee-4078-9924-d93e3f5c589e.png" },
]

// Delivery partners that rotate
const deliveryPartners = ["Aman", "Pawan", "Mishthy", "Palak", "Kriti", "Vaayu"]

// Shopping cart and app state
let cart = []
let currentPartnerIndex = 0
let deliveryTimer = null
let orderCount = 0
let orderHistory = []

// DOM elements
const productsGrid = document.getElementById("products-grid")
const cartModal = document.getElementById("cart-modal")
const orderModal = document.getElementById("order-modal")
const historyModal = document.getElementById("history-modal")
const cartBtn = document.getElementById("cart-btn")
const historyBtn = document.getElementById("history-btn")
const closeCartBtn = document.getElementById("close-cart")
const closeOrderBtn = document.getElementById("close-order")
const closeHistoryBtn = document.getElementById("close-history")
const checkoutBtn = document.getElementById("checkout-btn")
const cartCount = document.getElementById("cart-count")
const cartTotal = document.getElementById("cart-total")
const deliveryInfo = document.getElementById("delivery-info")
const alertContainer = document.getElementById("alert-container")
const chatButton = document.getElementById("chat-button")
const chatWindow = document.getElementById("chat-window")
const chatClose = document.getElementById("chat-close")
const chatBody = document.getElementById("chat-body")

// Chatbot responses
const chatbotResponses = {
  greeting: ["Hello! Welcome to ShopHub! How can I help you today?", "Hi there! I'm here to assist you with your shopping. What can I do for you?", "Welcome to ShopHub! Need help finding something?"],
  products: ["We have a great selection of snacks, sweets, and beverages! You can browse our products above.", "Our popular items include Kurkure, Ferrero Rochers, and fresh milk. What are you looking for?", "We stock everything from quick snacks to premium treats. Check out our product grid!"],
  delivery: ["We offer fast delivery with estimated times between 15-45 minutes!", "Our delivery partners will get your order to you quickly. Delivery fee is just ₹2.99!", "Once you place an order, you'll get real-time tracking with estimated delivery time."],
  payment: ["We accept multiple payment methods for your convenience!", "You can pay securely through our integrated payment system.", "All payments are processed securely. Your information is safe with us."],
  help: ["I can help you with product information, delivery details, or payment questions!", "Feel free to ask about our products, delivery times, or how to place an order.", "Need assistance? I'm here to help with any questions about shopping with us!"],
  default: ["I'm not sure about that, but I'm here to help with your shopping needs!", "Could you please rephrase that? I can help with products, delivery, or orders.", "I'd be happy to help! Try asking about our products, delivery, or payment options."],
}

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
  loadProducts()
  setupEventListeners()
  loadCartFromStorage()
  loadOrderHistory()
  initializeChatbot()
})

// Chatbot initialization
function initializeChatbot() {
  const chatbotHTML = `
    <div id="chatbot-container" class="chatbot-container">
      <div id="chatbot-toggle" class="chatbot-toggle"><span class="chatbot-icon">💬</span></div>
      <div id="chatbot-window" class="chatbot-window">
        <div class="chatbot-header"><h4>ShopHub Assistant</h4><button id="chatbot-close" class="chatbot-close">&times;</button></div>
        <div id="chatbot-messages" class="chatbot-messages">
          <div class="bot-message"><div class="message-content">Hello! Welcome to ShopHub! How can I help you today?</div></div>
        </div>
        <div class="chatbot-input-area">
          <input type="text" id="chatbot-input" placeholder="Type your message..." />
          <button id="chatbot-send">Send</button>
        </div>
        <div class="chatbot-quick-actions">
          <button class="quick-action" data-action="products">Our Products</button>
          <button class="quick-action" data-action="delivery">Delivery Info</button>
          <button class="quick-action" data-action="help">Need Help</button>
        </div>
      </div>
    </div>
  `
  document.body.insertAdjacentHTML("beforeend", chatbotHTML)
  const chatbotToggle = document.getElementById("chatbot-toggle")
  const chatbotWindow = document.getElementById("chatbot-window")
  const chatbotClose = document.getElementById("chatbot-close")
  const chatbotInput = document.getElementById("chatbot-input")
  const chatbotSend = document.getElementById("chatbot-send")
  const quickActions = document.querySelectorAll(".quick-action")

  chatbotToggle.addEventListener("click", () => {
    chatbotWindow.style.display = chatbotWindow.style.display === "flex" ? "none" : "flex"
  })
  chatbotClose.addEventListener("click", () => { chatbotWindow.style.display = "none" })
  chatbotSend.addEventListener("click", sendChatMessage)
  chatbotInput.addEventListener("keypress", (e) => { if (e.key === "Enter") sendChatMessage() })
  quickActions.forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.action
      addUserMessage(button.textContent)
      setTimeout(() => addBotMessage(getRandomResponse(action)), 500)
    })
  })
}

function sendChatMessage() {
  const input = document.getElementById("chatbot-input")
  const message = input.value.trim()
  if (!message) return
  addUserMessage(message)
  input.value = ""
  setTimeout(() => { addBotMessage(generateBotResponse(message.toLowerCase())) }, 500)
}
function addUserMessage(message) {
  const messagesContainer = document.getElementById("chatbot-messages")
  const messageDiv = document.createElement("div")
  messageDiv.className =
  messageDiv.className = "user-message"
  messageDiv.innerHTML = `<div class="message-content">${message}</div>`
  messagesContainer.appendChild(messageDiv)
  messagesContainer.scrollTop = messagesContainer.scrollHeight
}

function addBotMessage(message) {
  const messagesContainer = document.getElementById("chatbot-messages")
  const messageDiv = document.createElement("div")
  messageDiv.className = "bot-message"
  messageDiv.innerHTML = `<div class="message-content">${message}</div>`
  messagesContainer.appendChild(messageDiv)
  messagesContainer.scrollTop = messagesContainer.scrollHeight
}

function getRandomResponse(type) {
  return chatbotResponses[type] ? chatbotResponses[type][Math.floor(Math.random() * chatbotResponses[type].length)] : chatbotResponses.default[Math.floor(Math.random() * chatbotResponses.default.length)]
}

function generateBotResponse(message) {
  if (message.includes("hello") || message.includes("hi")) return getRandomResponse("greeting")
  if (message.includes("product") || message.includes("snack") || message.includes("item")) return getRandomResponse("products")
  if (message.includes("delivery") || message.includes("time")) return getRandomResponse("delivery")
  if (message.includes("pay") || message.includes("payment")) return getRandomResponse("payment")
  if (message.includes("help") || message.includes("assist")) return getRandomResponse("help")
  return getRandomResponse("default")
}

// Load products to the grid
function loadProducts() {
  productsGrid.innerHTML = ""
  products.forEach((product) => {
    const productCard = document.createElement("div")
    productCard.className = "product-card"
    productCard.innerHTML = `
      <img src="${product.image}" alt="${product.name}" />
      <h4>${product.name}</h4>
      <p>₹${product.price}</p>
      <button onclick="addToCart(${product.id})">Add to Cart</button>
    `
    productsGrid.appendChild(productCard)
  })
}

// Cart functionality
function addToCart(productId) {
  const product = products.find(p => p.id === productId)
  cart.push(product)
  saveCartToStorage()
  updateCartUI()
  showAlert(`${product.name} added to cart!`)
}

function removeFromCart(index) {
  const removedItem = cart.splice(index, 1)[0]
  saveCartToStorage()
  updateCartUI()
  showAlert(`${removedItem.name} removed from cart.`)
}

function updateCartUI() {
  const cartItemsContainer = document.getElementById("cart-items")
  cartItemsContainer.innerHTML = ""
  let total = 0
  cart.forEach((item, index) => {
    total += item.price
    const itemDiv = document.createElement("div")
    itemDiv.className = "cart-item"
    itemDiv.innerHTML = `
      <span>${item.name} - ₹${item.price}</span>
      <button onclick="removeFromCart(${index})">Remove</button>
    `
    cartItemsContainer.appendChild(itemDiv)
  })
  cartCount.textContent = cart.length
  cartTotal.textContent = total
}

function saveCartToStorage() {
  localStorage.setItem("shophub-cart", JSON.stringify(cart))
}

function loadCartFromStorage() {
  const storedCart = localStorage.getItem("shophub-cart")
  if (storedCart) cart = JSON.parse(storedCart)
  updateCartUI()
}

// Alerts
function showAlert(message) {
  const alertDiv = document.createElement("div")
  alertDiv.className = "alert"
  alertDiv.textContent = message
  alertContainer.appendChild(alertDiv)
  setTimeout(() => { alertDiv.remove() }, 3000)
}

// Event listeners for modals
function setupEventListeners() {
  cartBtn.addEventListener("click", () => cartModal.style.display = "block")
  closeCartBtn.addEventListener("click", () => cartModal.style.display = "none")
  closeOrderBtn.addEventListener("click", () => orderModal.style.display = "none")
  historyBtn.addEventListener("click", () => { loadOrderHistory(); historyModal.style.display = "block" })
  closeHistoryBtn.addEventListener("click", () => historyModal.style.display = "none")
  checkoutBtn.addEventListener("click", handleCheckout)
}

// Checkout & delivery timer
function handleCheckout() {
  if (cart.length === 0) {
    showAlert("Your cart is empty!")
    return
  }

  orderCount++
  const order = {
    id: orderCount,
    items: [...cart],
    total: cart.reduce((sum, item) => sum + item.price, 0),
    timestamp: new Date().toLocaleString(),
    deliveryPartner: null,
    deliveryTime: 30 // minutes
  }
  orderHistory.push(order)
  saveOrderHistory()

  cart = []
  saveCartToStorage()
  updateCartUI()

  orderModal.style.display = "block"
  deliveryInfo.style.display = "block"
  startDeliveryTimerWithDelay(order.deliveryTime)
}

// Delivery timer with driver assignment delay
function startDeliveryTimerWithDelay(minutes) {
  document.getElementById("delivery-partner").textContent = "Assigning driver..."
  document.getElementById("delivery-time").textContent = minutes
  document.getElementById("countdown-timer").textContent = "--:--"
  document.getElementById("timer-progress").style.width = "0%"

  const delay = Math.floor(Math.random() * 6 + 20) * 1000 // 20-25 sec

  setTimeout(() => {
    const assignedPartner = deliveryPartners[currentPartnerIndex]
    currentPartnerIndex = (currentPartnerIndex + 1) % deliveryPartners.length
    document.getElementById("delivery-partner").textContent = assignedPartner

    let remainingSeconds = minutes * 60
    const totalSeconds = remainingSeconds

    if (deliveryTimer) clearInterval(deliveryTimer)

    deliveryTimer = setInterval(() => {
      const mins = Math.floor(remainingSeconds / 60)
      const secs = remainingSeconds % 60
      document.getElementById("countdown-timer").textContent = `${mins}:${secs < 10 ? "0" : ""}${secs}`
      const progressPercent = ((totalSeconds - remainingSeconds) / totalSeconds) * 100
      document.getElementById("timer-progress").style.width = `${progressPercent}%`
      if (remainingSeconds <= 0) {
        clearInterval(deliveryTimer)
        showAlert("Your order has been delivered!")
      }
      remainingSeconds--
    }, 1000)
  }, delay)
}

// Order history
function saveOrderHistory() {
  localStorage.setItem("shophub-orders", JSON.stringify(orderHistory))
}

function loadOrderHistory() {
  const storedOrders = localStorage.getItem("shophub-orders")
  if (storedOrders) orderHistory = JSON.parse(storedOrders)
  const historyContainer = document.getElementById("history-list")
  historyContainer.innerHTML = ""
  if (orderHistory.length === 0) {
    historyContainer.innerHTML = "<p>No past orders yet.</p>"
    return
  }
  orderHistory.forEach(order => {
    const div = document.createElement("div")
    div.className = "order-history-item"
    div.innerHTML = `
      <strong>Order #${order.id}</strong> - ₹${order.total} <br>
      Items: ${order.items.map(i => i.name).join(", ")} <br>
      Delivered by: ${order.deliveryPartner || "Pending"} <br>
      On: ${order.timestamp}
    `
    historyContainer.appendChild(div)
  })
}
