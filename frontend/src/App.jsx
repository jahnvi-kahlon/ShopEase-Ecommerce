import React, { useState, useEffect } from "react";
import axios from "axios";

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  Navigate,
} from "react-router-dom";

import "./App.css";

// PAGE IMPORTS
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Admin from "./pages/Admin.jsx";
import Order from "./pages/Orders.jsx";
import MyOrders from "./pages/MyOrders.jsx";
import AIChat from "./pages/AIChat.jsx";

import Products from "./pages/Products.jsx";
import Categories from "./pages/Categories.jsx";
import Contact from "./pages/Contact.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";

import ContactMessages from "./pages/ContactMessages.jsx";
// ADMIN ROUTE PROTECTION
function AdminRoute({ children }) {
  const token = localStorage.getItem("token");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}

// HOME PAGE
function Home() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  // GET LOGGED-IN USER
  const token = localStorage.getItem("token");

  let loggedInUser = null;

  try {
    loggedInUser = JSON.parse(localStorage.getItem("user"));
  } catch {
    loggedInUser = null;
  }

  // SAVE CART
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // FETCH PRODUCTS
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/api/products"
        );

        setProducts(response.data);
      } catch (error) {
        setError("Products load nahi ho paaye.");
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // ADD TO CART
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

  // CART COUNT
  const cartCount = cart.reduce(
    (sum, item) => sum + Number(item.quantity),
    0
  );

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    alert("Logged out successfully!");
    navigate("/");
    window.location.reload();
  };

  // SCROLL TO SECTION
  const scrollToSection = (id) => {
    setMenuOpen(false);

    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <>
      {/* NAVBAR */}
      <nav className="navbar">
        <Link to="/" className="logo">
          <h2>ShopEase</h2>
        </Link>

        <button
          className="mobile-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <div className={`nav-links ${menuOpen ? "nav-menu-open" : ""}`}>
          <Link to="/" onClick={() => setMenuOpen(false)}>
            Home
          </Link>

          <Link to="/products" onClick={() => setMenuOpen(false)}>
            Products
          </Link>

          <Link to="/categories" onClick={() => setMenuOpen(false)}>
            Categories
          </Link>

          <Link to="/contact" onClick={() => setMenuOpen(false)}>
            Contact
          </Link>

          <Link
            to="/ai-chat"
            className="ai-nav-link"
            onClick={() => setMenuOpen(false)}
          >
            AI Assistant
          </Link>

          {loggedInUser?.role === "admin" && (
            <>
              <Link to="/admin" onClick={() => setMenuOpen(false)}>
                Admin
              </Link>

              <Link to="/orders" onClick={() => setMenuOpen(false)}>
                Orders
              </Link>

              <Link
  to="/contact-messages"
  onClick={() => setMenuOpen(false)}
>
  Contact Messages
</Link>
            </>
          )}

          <Link to="/my-orders" onClick={() => setMenuOpen(false)}>
            MyOrders
          </Link>
        </div>

        <div className="nav-actions">
          {token && loggedInUser ? (
            <>
              <span>Hi, {loggedInUser.name}</span>

              <button onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">
                <button>Login</button>
              </Link>

              <Link to="/signup">
                <button>Sign Up</button>
              </Link>
            </>
          )}

          <button
            className="cart-btn"
            onClick={() => navigate("/cart")}
          >
            Cart 🛒 ({cartCount})
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div>
          <h1>Welcome to ShopEase</h1>
          <p>Discover amazing products at amazing prices.</p>

          <button
            className="shop-btn"
            onClick={() => navigate("/products")}
          >
            Shop Now
          </button>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="categories" id="categories">
        <h2>Shop By Categories</h2>

        <div className="category-list">
          <div className="category">👗 Fashion</div>
          <div className="category">📱 Electronics</div>
          <div className="category">🏠 Home</div>
          <div className="category">⌚ Accessories</div>
          <div className="category">👟 Shoes</div>
          <div className="category">💄 Beauty</div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="products" id="products">
        <h2>Featured Products</h2>

        {loading ? (
          <p>Loading products...</p>
        ) : error ? (
          <p>{error}</p>
        ) : products.length === 0 ? (
          <p>No products found.</p>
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

        <button
          className="shop-btn"
          onClick={() => navigate("/products")}
        >
          View All Products
        </button>
      </section>

      {/* FOOTER */}
      <footer id="contact">
        <p>© 2026 ShopEase. All Rights Reserved.</p>
      </footer>
    </>
  );
}

// MAIN APP
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* HOME */}
        <Route path="/" element={<Home />} />

        {/* SEPARATE PAGES */}
        <Route path="/products" element={<Products />} />

        <Route path="/categories" element={<Categories />} />

        <Route path="/contact" element={<Contact />} />

        {/* CART AND CHECKOUT */}
        <Route path="/cart" element={<Cart />} />

        <Route path="/checkout" element={<Checkout />} />

        {/* AUTHENTICATION */}
        <Route path="/signup" element={<Signup />} />

        <Route path="/login" element={<Login />} />

        {/* ADMIN PANEL */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <Admin />
            </AdminRoute>
          }
        />

        {/* ALL ORDERS - ADMIN ONLY */}
        <Route
          path="/orders"
          element={
            <AdminRoute>
              <Order />
            </AdminRoute>
          }
        />
{/* CONTACT MESSAGES - ADMIN ONLY */}
<Route
  path="/contact-messages"
  element={
    <AdminRoute>
      <ContactMessages />
    </AdminRoute>
  }
/>
        {/* CUSTOMER ORDERS */}
        <Route
          path="/my-orders"
          element={<MyOrders />}
        />

        {/* AI ASSISTANT */}
        <Route path="/ai-chat" element={<AIChat />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;