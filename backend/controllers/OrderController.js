const Order = require("../models/Orders");
const User = require("../models/User");

// CREATE ORDER
const createOrder = async (req, res) => {
  try {
    const { phone, address, items, totalAmount } = req.body;

    if (!phone || !address || !items || items.length === 0 || totalAmount === undefined) {
      return res.status(400).json({
        message: "Please provide all order details",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const newOrder = new Order({
      customerId: user._id,
      customerName: user.name,
      customerEmail: user.email,
      phone,
      address,
      items,
      totalAmount,
    });

    const savedOrder = await newOrder.save();

    res.status(201).json({
      message: "Order placed successfully",
      order: savedOrder,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Unable to place order",
    });
  }
};

// GET ALL ORDERS (ADMIN)
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch orders",
    });
  }
};

// UPDATE ORDER STATUS
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.status(200).json({
      message: "Order status updated",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to update order",
    });
  }
};

// GET LOGGED-IN CUSTOMER ORDERS
const getCustomerOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      customerId: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch customer orders",
    });
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  updateOrderStatus,
  getCustomerOrders,
};