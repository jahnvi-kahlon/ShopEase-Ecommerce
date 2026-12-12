const express = require("express");
const router = express.Router();

const {
  createOrder,
  getAllOrders,
  updateOrderStatus,
  getCustomerOrders,
} = require("../controllers/OrderController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Customer must login to place order
router.post("/", authMiddleware, createOrder);

// Customer can see only their own orders
router.get("/my-orders", authMiddleware, getCustomerOrders);

// Only Admin can see all orders
router.get("/", authMiddleware, adminMiddleware, getAllOrders);

// Only Admin can update order status
router.put("/:id", authMiddleware, adminMiddleware, updateOrderStatus);

module.exports = router;