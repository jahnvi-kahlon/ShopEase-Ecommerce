const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// User Routes
const userRoutes = require("./routes/userRoutes");
app.use("/api/users", userRoutes);

// Product Routes
const productRoutes = require("./routes/ProductRoutes");
app.use("/api/products", productRoutes);

// Order Routes
const orderRoutes = require("./routes/OrdersRoutes");
app.use("/api/orders", orderRoutes);

// Contact Routes
const contactRoutes = require("./routes/ContactRoutes");
app.use("/api/contact", contactRoutes);

// AI Assistant Routes
const aiRoutes = require("./routes/AIRoutes");
app.use("/api/ai", aiRoutes);

// Home Route
app.get("/", (req, res) => {
  res.send("ShopEase Backend Running Successfully");
});

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully");

    app.listen(process.env.PORT || 5000, () => {
      console.log("Server running on port 5000");
    });
  })
  .catch((error) => {
    console.log("MongoDB Error:", error);
  });