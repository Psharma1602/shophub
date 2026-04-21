// Sample grocery products data
const products = [
  { id: 1, name: "Kurkure", price: 20, image:"https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=90/da/cms-assets/cms/product/c33863d9-3501-4fbc-986f-d0cd1000158d.png" },
  { id: 2, name: "Act II Butter Popcorn - Microwave", price:40, image:"https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=360/da/cms-assets/cms/product/ca315fda-9996-4d93-a499-42d1ca4aacf6.png" },
  { id: 3, name: "Milk (1L)", price: 40, image:"https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/da/cms-assets/cms/product/04f604e0-f18a-49b8-bc44-1b06d592c431.png"},
  { id: 4, name: "Kaju Katli", price: 400, image: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=360/da/cms-assets/cms/product/f8eb06bb-5795-4355-96b7-26048b0bc83d.png" },
  { id: 5, name: "Ferrero Rochers", price: 699, image:"https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=360/da/cms-assets/cms/product/4f6c1e90-bbf1-4b18-b553-5dbef8c4577f.png" },
  { id: 6, name: "Munchies", price: 120, image:"https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=450/app/images/category/cms_images/icon/1237_1670927167688.png" },
  { id: 7, name: "Cheetos", price: 799, image:"https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=900/da/cms-assets/cms/product/33c58a47-d6b8-4e79-a426-652e83651f27.jpg" },
  { id: 8, name: "Doritos", price: 230, image:"https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=360/da/cms-assets/cms/product/729792bc-f395-4569-ab7d-42829daf5f94.png"},
  { id: 9, name: "Bingoo ", price: 40, image:"https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=360/da/cms-assets/cms/product/05cf184f-c8ee-4078-9924-d93e3f5c589e.png" },
]

// Delivery partners that rotate
const deliveryPartners = ["Aman","Pawan","Mishthy","Palak","Kriti","Vaayu"]
const checkoutSection = document.getElementById("checkout-section");
const checkoutForm = document.getElementById("checkout-form");
const cancelCheckoutBtn = document.getElementById("cancel-checkout");

// Shopping cart and app state
let cart = []
let currentPartnerIndex = 0
let deliveryTimer = null
let orderCount = 0

// DOM elements
const productsGrid = document.getElementById("products-grid")
const cartModal = document.getElementById("cart-modal")
const orderModal = document.getElementById("order-modal")
const cartBtn = document.getElementById("cart-btn")
const closeCartBtn = document.getElementById("close-cart")
const closeOrderBtn = document.getElementById("close-order")
const checkoutBtn = document.getElementById("checkout-btn")
const cartCount = document.getElementById("cart-count")
const cartTotal = document.getElementById("cart-total")
const deliveryInfo = document.getElementById("delivery-info")
const alertContainer = document.getElementById("alert-container")

// Initialize the app
document.addEventListener("DOMContentLoaded", () => {
  loadProducts()
  setupEventListeners()
  loadCartFromStorage()
})

// Load products into the grid
function loadProducts() {
  productsGrid.innerHTML = ""
  products.forEach((product) => {
    const productCard = createProductCard(product)
    productsGrid.appendChild(productCard)
  })
}

// Create product card element
function createProductCard(product) {
  const card = document.createElement("div")
  card.className = "product-card"
  card.innerHTML = `
         <img src="${product.image}" alt="${product.name}" width="100">
        <div class="product-name">${product.name}</div>
        <div class="product-price">Rs. ${product.price.toFixed(2)}</div>
        <button class="add-to-cart" onclick="addToCart(${product.id})">Add to Cart</button>
    `
  return card
}

// Setup event listeners
function setupEventListeners() {
  cartBtn.addEventListener("click", openCartModal)
  closeCartBtn.addEventListener("click", closeCartModal)
  closeOrderBtn.addEventListener("click", closeOrderModal)
  checkoutBtn.addEventListener("click", placeOrder)

  // Close modals when clicking outside
  window.addEventListener("click", (event) => {
    if (event.target === cartModal) closeCartModal()
    if (event.target === orderModal) closeOrderModal()
  })
}

// Add product to cart
function addToCart(productId) {
  const product = products.find((p) => p.id === productId)
  const existingItem = cart.find((item) => item.id === productId)

  if (existingItem) {
    existingItem.quantity += 1
  } else {
    cart.push({ ...product, quantity: 1 })
  }

  showAlert(`${product.name} added to cart!`, "success")

  updateCartDisplay()
  saveCartToStorage()
}

// Update cart display
function updateCartDisplay() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  cartCount.textContent = totalItems
  cartTotal.textContent = totalPrice.toFixed(2)
  document.getElementById("modal-total").textContent = totalPrice.toFixed(2)
}

// Open cart modal
function openCartModal() {
  if (cart.length === 0) {
    showAlert("Your cart is empty!", "warning")
    return
  }
  displayCartItems()
  cartModal.style.display = "block"
}

// Close cart modal
function closeCartModal() {
  cartModal.style.display = "none"
}

// Close order modal
function closeOrderModal() {
  orderModal.style.display = "none"
}

// Display cart items in modal
function displayCartItems() {
  const cartItemsContainer = document.getElementById("cart-items")
  cartItemsContainer.innerHTML = ""

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = "<p>Your cart is empty</p>"
    return
  }

  cart.forEach((item) => {
    const cartItem = document.createElement("div")
    cartItem.className = "cart-item"
    cartItem.innerHTML = `
            <div>
                <strong>${item.name}</strong><br>
                Rs.${item.price.toFixed(2)} x ${item.quantity}
            </div>
            <div>
                <button onclick="removeFromCart(${item.id})" style="background: #ff4444; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer;">Remove</button>
            </div>
        `
    cartItemsContainer.appendChild(cartItem)
  })
}

// Remove item from cart
function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId)
  updateCartDisplay()
  displayCartItems()
  saveCartToStorage()
}

// ------------------- RAZORPAY INTEGRATION -------------------

// Trigger payment
function placeOrder() {
  if (cart.length === 0) {
    showAlert("Your cart is empty!", "warning")
    return
  }

  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  payWithRazorpay(totalPrice)
}

// Call after successful payment
function placeOrderAfterPayment() {
  if (cart.length === 0) return

  const orderData = {
    orderId: generateOrderId(),
    items: cart,
    total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    deliveryPartner: deliveryPartners[currentPartnerIndex],
    deliveryTime: Math.floor(Math.random() * 30) + 15, // 15-45 minutes
    timestamp: new Date().toISOString(),
  }

  sendOrderToServer(orderData)
  showOrderConfirmation(orderData)
  startDeliveryTimer(orderData.deliveryTime)

  currentPartnerIndex = (currentPartnerIndex + 1) % deliveryPartners.length

  cart = []
  updateCartDisplay()
  saveCartToStorage()
  closeCartModal()

  orderCount++
}

// Razorpay payment function
async function payWithRazorpay(totalAmount) {
  try {
    const res = await fetch("http://localhost:3000/api/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: totalAmount * 100 }), // in paise
    })

    const data = await res.json()
    const options = {
      key: "rzp_test_PRIKaQqIUJvd6b", // replace with your Razorpay key_id
      amount: data.order.amount,
      currency: data.order.currency,
      name: "ShopHub",
      description: "Grocery Purchase",
      order_id: data.order.id,
      handler: function (response) {
        showAlert("Payment successful! Payment ID: " + response.razorpay_payment_id, "success")
        placeOrderAfterPayment()
      },
      prefill: {
        name: "Customer Name",
        email: "customer@example.com",
        contact: "9999999999",
      },
      theme: { color: "#3399cc" },
    }

    const rzp = new Razorpay(options)
    rzp.open()
  } catch (error) {
    console.error(error)
    showAlert("Payment failed!", "error")
  }
}

// ------------------- ORDER & DELIVERY -------------------

function generateOrderId() {
  return "ORD" + Date.now() + Math.floor(Math.random() * 1000)
}

async function sendOrderToServer(orderData) {
  try {
    const response = await fetch("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderData),
    })
    if (response.ok) console.log("Order sent to server successfully")
    else console.error("Failed to send order to server")
  } catch (error) {
    console.error("Error sending order to server:", error)
  }
}

function showOrderConfirmation(orderData) {
  document.getElementById("order-id").textContent = orderData.orderId
  document.getElementById("order-partner").textContent = orderData.deliveryPartner
  document.getElementById("order-time").textContent = orderData.deliveryTime
  orderModal.style.display = "block"
}

function startDeliveryTimer(minutes) {
  const totalSeconds = minutes * 60
  let remainingSeconds = totalSeconds

  deliveryInfo.style.display = "block"
  document.getElementById("delivery-partner").textContent = deliveryPartners[currentPartnerIndex]
  document.getElementById("delivery-time").textContent = minutes

  if (deliveryTimer) clearInterval(deliveryTimer)

  deliveryTimer = setInterval(() => {
    const minutesLeft = Math.floor(remainingSeconds / 60)
    const secondsLeft = remainingSeconds % 60
    document.getElementById("countdown-timer").textContent = `${minutesLeft}:${secondsLeft.toString().padStart(2, "0")}`
    const progress = ((totalSeconds - remainingSeconds) / totalSeconds) * 100
    document.getElementById("timer-progress").style.width = progress + "%"
    remainingSeconds--
    if (remainingSeconds < 0) {
      clearInterval(deliveryTimer)
      document.getElementById("countdown-timer").textContent = "Delivered! 🎉"
      document.getElementById("timer-progress").style.width = "100%"
      setTimeout(() => { deliveryInfo.style.display = "none" }, 5000)
    }
  }, 1000)
}

// ------------------- LOCAL STORAGE -------------------

function saveCartToStorage() {
  localStorage.setItem("grocery-cart", JSON.stringify(cart))
}

function loadCartFromStorage() {
  const savedCart = localStorage.getItem("grocery-cart")
  if (savedCart) {
    cart = JSON.parse(savedCart)
    updateCartDisplay()
  }
}

// ------------------- ALERT -------------------

function showAlert(message, type = "success") {
  const alert = document.createElement("div")
  alert.className = `alert ${type}`
  alert.textContent = message
  alertContainer.appendChild(alert)
  setTimeout(() => { alert.remove() }, 3000)
}
