import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Products() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/api/products"
        );
        setProducts(response.data);
      } catch (err) {
        console.log(err);
        setError("Products load nahi ho paaye.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product) => {
    if (Number(product.stock) <= 0) {
      alert("This product is out of stock!");
      return;
    }

    setCart((prev) => {
      const existing = prev.find(
        (item) => item.id === product._id
      );

      if (existing) {
        if (existing.quantity >= Number(product.stock)) {
          alert("Available stock limit reached!");
          return prev;
        }

        return prev.map((item) =>
          item.id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...prev,
        {
          ...product,
          id: product._id,
          quantity: 1,
        },
      ];
    });

    alert("Product added to cart successfully!");
  };

  const cartCount = cart.reduce(
    (sum, item) => sum + Number(item.quantity),
    0
  );

  return (
    <>
      <nav className="navbar">
        <Link to="/" className="logo">
          <h2>ShopEase</h2>
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <div className="nav-actions">
          <button
            className="cart-btn"
            onClick={() => navigate("/cart")}
          >
            Cart 🛒 ({cartCount})
          </button>
        </div>
      </nav>

      <section className="products">
        <h2>Our Products</h2>
        <p>Explore our amazing collection of products.</p>

        {loading ? (
          <p>Loading products...</p>
        ) : error ? (
          <p>{error}</p>
        ) : products.length === 0 ? (
          <p>No products available.</p>
        ) : (
          <div className="product-list">
            {products.map((item) => (
              <div className="product-card" key={item._id}>
                <img src={item.image} alt={item.name} />

                <div className="product-info">
                  <p className="product-category">
                    {item.category}
                  </p>

                  <h3>{item.name}</h3>
                  <h4>₹{item.price}</h4>

                  <p>
                    {Number(item.stock) > 0
                      ? `Stock: ${item.stock}`
                      : "Out of Stock"}
                  </p>

                  <button
                    onClick={() => addToCart(item)}
                    disabled={Number(item.stock) <= 0}
                  >
                    {Number(item.stock) <= 0
                      ? "Out of Stock"
                      : "Add to Cart"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer>
        <p>© 2026 ShopEase. All Rights Reserved.</p>
      </footer>
    </>
  );
}

export default Products;