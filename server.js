const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const path = require("path")
const Razorpay = require("razorpay");

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.static("."))

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_PRIKaQqIUJvd6b", // key id
  key_secret: process.env.RAZORPAY_KEY_SECRET || "nZJcmQzqd3VRm0R3zWDnaHXz",//secret id
});

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/grocery-shop'




app.post("/api/create-order", async (req, res) => {
  try {
    const { amount, currency } = req.body; // amount in paise

    const options = {
      amount: amount, // in paise
      currency: currency || "INR",
      receipt: "receipt_" + Date.now(),
    };

    const order = await razorpay.orders.create(options);
    res.json({ success: true, order });
  } catch (error) {
    console.error("Error creating Razorpay order:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});




mongoose
  .connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err))

// Order Schema
const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  items: [
    {
      id: Number,
      name: String,
      price: Number,
      quantity: Number,
      image: String,
    },
  ],
  total: { type: Number, required: true },
  deliveryPartner: { type: String, required: true },
  deliveryTime: { type: Number, required: true },
  status: { type: String, default: "pending" },
  createdAt: { type: Date, default: Date.now },
})

const Order = mongoose.model("Order", orderSchema)

// Routes

// Serve the main HTML file
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "omain.html"))
})

// Create new order
app.post("/api/orders", async (req, res) => {
  try {
    const orderData = req.body
    const newOrder = new Order(orderData)
    await newOrder.save()

    console.log("New order saved:", orderData.orderId)
    res.status(201).json({
      success: true,
      message: "Order created successfully",
      orderId: orderData.orderId,
    })
  } catch (error) {
    console.error("Error saving order:", error)
    res.status(500).json({
      success: false,
      message: "Failed to create order",
      error: error.message,
    })
  }
})

// Get all orders
app.get("/api/orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 })
    res.json({ success: true, orders })
  } catch (error) {
    console.error("Error fetching orders:", error)
    res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
      error: error.message,
    })
  }
})

// Get order by ID
app.get("/api/orders/:orderId", async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId })
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      })
    }
    res.json({ success: true, order })
  } catch (error) {
    console.error("Error fetching order:", error)
    res.status(500).json({
      success: false,
      message: "Failed to fetch order",
      error: error.message,
    })
  }
})

// Update order status
app.patch("/api/orders/:orderId", async (req, res) => {
  try {
    const { status } = req.body
    const order = await Order.findOneAndUpdate({ orderId: req.params.orderId }, { status }, { new: true })

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      })
    }

    res.json({ success: true, order })
  } catch (error) {
    console.error("Error updating order:", error)
    res.status(500).json({
      success: false,
      message: "Failed to update order",
      error: error.message,
    })
  }
})

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
  console.log("Make sure MongoDB is running on your system")
})
