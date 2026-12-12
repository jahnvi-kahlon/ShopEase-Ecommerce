const express = require("express");
const router = express.Router();

const {
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct
} = require("../controllers/ProductController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Anyone can view products
router.get("/", getProducts);

// Only Admin can add products
router.post("/", authMiddleware, adminMiddleware, addProduct);

// Only Admin can update products
router.put("/:id", authMiddleware, adminMiddleware, updateProduct);

// Only Admin can delete products
router.delete("/:id", authMiddleware, adminMiddleware, deleteProduct);

module.exports = router;