import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/api/products";

// AUTHORIZATION TOKEN
const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

const initialForm = {
  name: "",
  description: "",
  category: "",
  price: "",
  image: "",
  stock: "10",
};

function Admin() {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // FETCH PRODUCTS (PUBLIC)
  const fetchProducts = async () => {
    try {
      const response = await axios.get(API_URL);
      setProducts(response.data);
    } catch (error) {
      console.log("Fetch error:", error);
      alert("Unable to load products!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // DYNAMIC CATEGORIES
  const categories = [
    ...new Set(
      products
        .map((product) => product.category)
        .filter((category) => category)
    ),
  ];

  // DASHBOARD CALCULATIONS
  const totalProducts = products.length;

  const totalStock = products.reduce(
    (total, product) => total + Number(product.stock || 0),
    0
  );

  const totalCategories = categories.length;

  const inventoryValue = products.reduce(
    (total, product) =>
      total +
      Number(product.price || 0) * Number(product.stock || 0),
    0
  );

  const lowStockProducts = products.filter(
    (product) =>
      Number(product.stock) > 0 && Number(product.stock) < 10
  );

  const outOfStockProducts = products.filter(
    (product) => Number(product.stock) === 0
  );

  // SEARCH AND CATEGORY FILTER
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name?.toLowerCase().includes(search.toLowerCase()) ||
      product.category?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // RESET FORM
  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
  };

  // ADD OR UPDATE PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.description.trim() ||
      !formData.category.trim() ||
      formData.price === "" ||
      formData.stock === ""
    ) {
      alert("Please fill all required fields!");
      return;
    }

    if (
      Number(formData.price) < 0 ||
      Number(formData.stock) < 0
    ) {
      alert("Price and stock cannot be negative!");
      return;
    }

    const productData = {
      ...formData,
      price: Number(formData.price),
      stock: Number(formData.stock),
    };

    try {
      setSaving(true);

      if (editingId) {
        await axios.put(
          `${API_URL}/${editingId}`,
          productData,
          getAuthConfig()
        );
        alert("Product updated successfully!");
      } else {
        await axios.post(
          API_URL,
          productData,
          getAuthConfig()
        );
        alert("Product added successfully!");
      }

      resetForm();
      await fetchProducts();
    } catch (error) {
      console.log("Save error:", error);

      if (error.response?.status === 401) {
        alert("Please login again!");
      } else if (error.response?.status === 403) {
        alert("Access denied! Admin only.");
      } else {
        alert("Unable to save product!");
      }
    } finally {
      setSaving(false);
    }
  };

  // EDIT PRODUCT
  const editProduct = (product) => {
    setFormData({
      name: product.name || "",
      description: product.description || "",
      category: product.category || "",
      price: product.price ?? "",
      image: product.image || "",
      stock: product.stock ?? "0",
    });

    setEditingId(product._id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE PRODUCT
  const deleteProduct = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(
        `${API_URL}/${id}`,
        getAuthConfig()
      );

      await fetchProducts();
      alert("Product deleted successfully!");
    } catch (error) {
      console.log("Delete error:", error);

      if (error.response?.status === 401) {
        alert("Please login again!");
      } else if (error.response?.status === 403) {
        alert("Access denied! Admin only.");
      } else {
        alert("Unable to delete product!");
      }
    }
  };

  // STOCK STATUS
  const getStockStatus = (stock) => {
    const quantity = Number(stock);

    if (quantity === 0) return "Out of Stock";
    if (quantity < 10) return "Low Stock";

    return "In Stock";
  };

  // UPDATE STOCK (+5 OR -5)
  const updateStock = async (product, change) => {
    const newStock = Number(product.stock || 0) + change;

    if (newStock < 0) {
      alert("Stock cannot be negative!");
      return;
    }

    try {
      await axios.put(
        `${API_URL}/${product._id}`,
        {
          ...product,
          stock: newStock,
        },
        getAuthConfig()
      );

      await fetchProducts();
      alert("Stock updated successfully!");
    } catch (error) {
      console.log("Stock update error:", error);

      if (error.response?.status === 401) {
        alert("Please login again!");
      } else if (error.response?.status === 403) {
        alert("Access denied! Admin only.");
      } else {
        alert("Unable to update stock!");
      }
    }
  };

  return (
    <div className="admin-container">
      <h1>ShopEase Admin Panel</h1>
      <p className="admin-subtitle">
        Manage your products, inventory and stock
      </p>

      {/* DASHBOARD STATS */}
      <div className="admin-stats">
        <div className="stat-card">
          <h3>Total Products</h3>
          <h2>{totalProducts}</h2>
        </div>

        <div className="stat-card green">
          <h3>Total Stock</h3>
          <h2>{totalStock}</h2>
        </div>

        <div className="stat-card purple">
          <h3>Total Categories</h3>
          <h2>{totalCategories}</h2>
        </div>

        <div className="stat-card orange">
          <h3>Inventory Value</h3>
          <h2>₹{inventoryValue.toLocaleString("en-IN")}</h2>
        </div>

        <div className="stat-card red">
          <h3>Low Stock Alerts</h3>
          <h2>{lowStockProducts.length}</h2>
        </div>

        <div className="stat-card red">
          <h3>Out of Stock</h3>
          <h2>{outOfStockProducts.length}</h2>
        </div>
      </div>

      {/* OUT OF STOCK PRODUCTS */}
      <section className="stock-alert-section">
        <h2>Out of Stock Products</h2>

        {outOfStockProducts.length === 0 ? (
          <p>All products are available in stock.</p>
        ) : (
          <div className="stock-alert-list">
            {outOfStockProducts.map((product) => (
              <div className="stock-alert-card" key={product._id}>
                <strong>{product.name}</strong>
                <span>Out of Stock</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* LOW STOCK PRODUCTS */}
      <section className="low-stock-section">
        <h2>Low Stock Products</h2>

        {lowStockProducts.length === 0 ? (
          <p>No low stock products.</p>
        ) : (
          <div className="stock-alert-list">
            {lowStockProducts.map((product) => (
              <div className="stock-alert-card" key={product._id}>
                <strong>{product.name}</strong>
                <span>Only {product.stock} left</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ADD / EDIT PRODUCT FORM */}
      <section className="admin-form-section">
        <h2>{editingId ? "Update Product" : "Add New Product"}</h2>

        <form onSubmit={handleSubmit} className="admin-form">
          <input
            type="text"
            name="name"
            placeholder="Product Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <textarea
            name="description"
            placeholder="Product Description"
            value={formData.description}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="category"
            placeholder="Category"
            value={formData.category}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="price"
            placeholder="Price"
            min="0"
            value={formData.price}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="image"
            placeholder="Image URL"
            value={formData.image}
            onChange={handleChange}
          />

          <input
            type="number"
            name="stock"
            placeholder="Stock Quantity"
            min="0"
            value={formData.stock}
            onChange={handleChange}
            required
          />

          <button type="submit" disabled={saving}>
            {saving
              ? "Saving..."
              : editingId
              ? "Update Product"
              : "Add Product"}
          </button>

          {editingId && (
            <button
              type="button"
              className="cancel-btn"
              onClick={resetForm}
            >
              Cancel Edit
            </button>
          )}
        </form>
      </section>

      {/* MANAGE PRODUCTS */}
      <section className="manage-products-section">
        <h2>Manage Products</h2>

        <div className="product-filters">
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="All">All Categories</option>

            {categories.map((category) => (
              <option value={category} key={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p>Loading products...</p>
        ) : filteredProducts.length === 0 ? (
          <p>No products found.</p>
        ) : (
          <div className="admin-products-grid">
            {filteredProducts.map((product) => (
              <div className="admin-product-card" key={product._id}>
                <img
                  src={
                    product.image ||
                    "https://via.placeholder.com/250x180?text=No+Image"
                  }
                  alt={product.name}
                  onError={(e) => {
                    e.target.src =
                      "https://via.placeholder.com/250x180?text=No+Image";
                  }}
                />

                <div className="admin-product-details">
                  <h3>{product.name}</h3>

                  <p>{product.description}</p>

                  <p>
                    <strong>Category:</strong> {product.category}
                  </p>

                  <p>
                    <strong>Price:</strong> ₹{product.price}
                  </p>

                  <p>
                    <strong>Stock:</strong> {product.stock}
                  </p>

                  <p>
                    <strong>Status:</strong>{" "}
                    <span
                      className={
                        Number(product.stock) === 0
                          ? "stock-out"
                          : Number(product.stock) < 10
                          ? "stock-low"
                          : "stock-in"
                      }
                    >
                      {getStockStatus(product.stock)}
                    </span>
                  </p>

                  {/* STOCK CONTROLS */}
                  <div className="stock-controls">
                    <button
                      type="button"
                      onClick={() => updateStock(product, 5)}
                    >
                      + Add Stock
                    </button>

                    <button
                      type="button"
                      onClick={() => updateStock(product, -5)}
                      disabled={Number(product.stock) < 5}
                    >
                      - Reduce Stock
                    </button>
                  </div>

                  {/* EDIT AND DELETE */}
                  <div className="admin-product-actions">
                    <button
                      type="button"
                      onClick={() => editProduct(product)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteProduct(product._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Admin;