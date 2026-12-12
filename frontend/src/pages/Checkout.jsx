import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Checkout() {
  const navigate = useNavigate();

  const [cart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  const [customer, setCustomer] = useState({
    phone: "",
    address: "",
  });

  const [placingOrder, setPlacingOrder] = useState(false);

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  const token = localStorage.getItem("token");

  const totalPrice = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  const handleChange = (e) => {
    setCustomer({
      ...customer,
      [e.target.name]: e.target.value,
    });
  };

  const placeOrder = async (e) => {
    e.preventDefault();

    if (!token || !user) {
      alert("Please login before placing your order!");
      navigate("/login");
      return;
    }

    if (cart.length === 0) {
      alert("Your cart is empty!");
      navigate("/cart");
      return;
    }

    const orderData = {
      phone: customer.phone,
      address: customer.address,
      items: cart.map((item) => ({
        productId: item._id,
        name: item.name,
        price: Number(item.price),
        quantity: Number(item.quantity),
        image: item.image || "",
      })),
      totalAmount: totalPrice,
    };

    try {
      setPlacingOrder(true);

      const response = await axios.post(
        "http://localhost:5000/api/orders",
        orderData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert(
        "Order placed successfully! Order ID: " +
        response.data.order._id
      );

      localStorage.removeItem("cart");

      navigate("/my-orders");
    } catch (error) {
      console.log("Order error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to place order. Please try again!"
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  if (cart.length === 0) {
    return (
      <section className="products">
        <h2>Your Cart is Empty</h2>
        <button onClick={() => navigate("/products")}>
          Continue Shopping
        </button>
      </section>
    );
  }

  return (
    <>
      <nav className="navbar">
        <Link to="/" className="logo">
          <h2>ShopEase</h2>
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
          <Link to="/cart">Cart</Link>
        </div>
      </nav>

      <section className="products">
        <h2>Checkout</h2>

        <div className="checkout-form-container">
          <h3>Order Summary</h3>

          {cart.map((item) => (
            <div className="cart-item" key={item.id}>
              <div>
                <h4>{item.name}</h4>
                <p>
                  ₹{item.price} × {item.quantity}
                </p>
                <strong>
                  ₹{Number(item.price) * item.quantity}
                </strong>
              </div>
            </div>
          ))}

          <h2>Total Amount: ₹{totalPrice}</h2>

          <h3>Delivery Details</h3>

          <form onSubmit={placeOrder} className="checkout-form">
            <input
              type="text"
              value={user?.name || ""}
              placeholder="Full Name"
              readOnly
            />

            <input
              type="email"
              value={user?.email || ""}
              placeholder="Email Address"
              readOnly
            />

            <input
              type="tel"
              name="phone"
              placeholder="Phone Number"
              value={customer.phone}
              onChange={handleChange}
              pattern="[0-9]{10}"
              maxLength="10"
              title="Enter a 10-digit phone number"
              required
            />

            <textarea
              name="address"
              placeholder="Complete Delivery Address"
              value={customer.address}
              onChange={handleChange}
              rows="4"
              required
            />

            <p>Payment Method: Cash on Delivery (Demo)</p>

            <button type="submit" disabled={placingOrder}>
              {placingOrder ? "Placing Order..." : "Place Order"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/cart")}
            >
              Back to Cart
            </button>
          </form>
        </div>
      </section>

      <footer>
        <p>© 2026 ShopEase. All Rights Reserved.</p>
      </footer>
    </>
  );
}

export default Checkout;