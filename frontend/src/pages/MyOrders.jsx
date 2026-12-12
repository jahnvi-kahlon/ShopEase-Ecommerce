import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchMyOrders = async () => {
      try {
        if (!token) {
          setError("Please login to view your orders.");
          return;
        }

        const response = await axios.get(
          "http://localhost:5000/api/orders/my-orders",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setOrders(response.data);
      } catch (err) {
        console.log(err);
        setError(
          err.response?.data?.message ||
          "Unable to fetch your orders."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMyOrders();
  }, [token]);

  const steps = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
  ];

  const getStatusIndex = (status) => {
    return steps.indexOf(status);
  };

  if (loading) {
    return <div className="my-orders"><h2>Loading your orders...</h2></div>;
  }

  if (!token) {
    return (
      <div className="my-orders">
        <h2>Please Login First</h2>
        <Link to="/login">Login Now</Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-orders">
        <h2>{error}</h2>
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="my-orders">
      <h2>My Orders</h2>
      <p>Track and manage your orders here.</p>

      {orders.length === 0 ? (
        <div className="no-orders">
          <h3>No Orders Yet!</h3>
          <p>Your placed orders will appear here.</p>
          <Link to="/">Start Shopping</Link>
        </div>
      ) : (
        orders.map((order) => (
          <div className="my-order-card" key={order._id}>
            <div className="my-order-header">
              <div>
                <h3>Order Details</h3>
                <p>Order ID: {order._id}</p>
                <p>
                  Date:{" "}
                  {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>

              <strong className="order-status">
                {order.status}
              </strong>
            </div>

            <div className="my-order-products">
              {order.items.map((item, index) => (
                <div
                  className="my-order-product"
                  key={item.productId || index}
                >
                  {item.image && (
                    <img src={item.image} alt={item.name} />
                  )}

                  <div>
                    <h4>{item.name}</h4>
                    <p>Price: ₹{item.price}</p>
                    <p>Quantity: {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="my-order-info">
              <p>
                <strong>Delivery Address:</strong> {order.address}
              </p>

              <p>
                <strong>Phone:</strong> {order.phone}
              </p>

              <h3>Total: ₹{order.totalAmount}</h3>
            </div>

            {order.status === "Cancelled" ? (
              <p className="cancelled-status">
                This order has been cancelled.
              </p>
            ) : (
              <div className="tracking-section">
                <h3>Order Tracking</h3>

                <div className="tracking-steps">
                  {steps.map((step, index) => (
                    <div
                      className={`tracking-step ${
                        getStatusIndex(order.status) >= index
                          ? "completed"
                          : ""
                      }`}
                      key={step}
                    >
                      <div className="tracking-circle">
                        {getStatusIndex(order.status) >= index
                          ? "✓"
                          : index + 1}
                      </div>

                      <p>{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))
      )}

      <Link className="back-home" to="/">
        Continue Shopping
      </Link>
    </div>
  );
}

export default MyOrders;