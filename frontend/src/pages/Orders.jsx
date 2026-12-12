import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:5000/api/orders";

// ADMIN AUTHORIZATION
const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // FETCH ALL CUSTOMER ORDERS
  const fetchOrders = async () => {
    try {
      const response = await axios.get(
        API_URL,
        getAuthConfig()
      );

      const orderData = Array.isArray(response.data)
        ? response.data
        : response.data.orders || [];

      setOrders(orderData);

    } catch (error) {
      console.log("Orders fetch error:", error);

      if (error.response?.status === 401) {
        alert("Please login again!");
      } else if (error.response?.status === 403) {
        alert("Access denied! Admin only.");
      } else {
        alert("Unable to load orders!");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // UPDATE ORDER STATUS
  const updateStatus = async (id, status) => {
    try {
      await axios.put(
        `${API_URL}/${id}`,
        { status },
        getAuthConfig()
      );

      await fetchOrders();

      alert("Order status updated!");

    } catch (error) {
      console.log("Status update error:", error);

      if (error.response?.status === 401) {
        alert("Please login again!");
      } else if (error.response?.status === 403) {
        alert("Access denied! Admin only.");
      } else {
        alert("Unable to update order status!");
      }
    }
  };

  return (
    <div className="orders-container">

      {/* HEADER */}
      <div className="orders-header">
        <h1>Order Management</h1>

        <Link to="/admin">
          Back to Admin
        </Link>
      </div>

      {/* ORDER SUMMARY */}
      <div className="orders-summary">

        <div className="order-summary-card">
          <h3>Total Orders</h3>
          <h2>{orders.length}</h2>
        </div>

        <div className="order-summary-card">
          <h3>Pending Orders</h3>
          <h2>
            {orders.filter(
              (o) => o.status === "Pending"
            ).length}
          </h2>
        </div>

        <div className="order-summary-card">
          <h3>Delivered Orders</h3>
          <h2>
            {orders.filter(
              (o) => o.status === "Delivered"
            ).length}
          </h2>
        </div>

      </div>

      <h2 className="orders-title">
        All Customer Orders
      </h2>

      {/* ORDERS LIST */}
      {loading ? (
        <p>Loading orders...</p>

      ) : orders.length === 0 ? (

        <div className="empty-orders">
          <h3>No Orders Yet</h3>
          <p>Customer orders will appear here.</p>
        </div>

      ) : (

        <div className="orders-list">

          {orders.map((order) => (

            <div className="order-card" key={order._id}>

              {/* ORDER HEADER */}
              <div className="order-card-header">
                <h3>
                  Order #{order._id.slice(-6)}
                </h3>

                <span
                  className={`order-status ${order.status?.toLowerCase()}`}
                >
                  {order.status}
                </span>
              </div>

              {/* CUSTOMER DETAILS */}
              <div className="customer-details">
                <h4>Customer Details</h4>

                <p>
                  <strong>Name:</strong>{" "}
                  {order.customerName ||
                    order.customerId?.name ||
                    "Not available"}
                </p>

                <p>
                  <strong>Email:</strong>{" "}
                  {order.customerEmail ||
                    order.customerId?.email ||
                    "Not available"}
                </p>

                <p>
                  <strong>Phone:</strong>{" "}
                  {order.phone || "Not available"}
                </p>

                <p>
                  <strong>Address:</strong>{" "}
                  {order.address || "Not available"}
                </p>
              </div>

              {/* ORDERED PRODUCTS */}
              <div className="ordered-items">
                <h4>Ordered Products</h4>

                {order.items?.map((item, index) => (

                  <div
                    className="ordered-item"
                    key={index}
                  >
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{
                          width: "55px",
                          height: "55px",
                          objectFit: "cover",
                          borderRadius: "6px",
                        }}
                      />
                    )}

                    <span>{item.name}</span>

                    <span>
                      ₹{item.price} × {item.quantity}
                    </span>

                    <strong>
                      ₹{Number(item.price) * Number(item.quantity)}
                    </strong>
                  </div>

                ))}
              </div>

              {/* ORDER TOTAL AND STATUS */}
              <div className="order-bottom">

                <h3>
                  Total: ₹
                  {Number(order.totalAmount).toLocaleString("en-IN")}
                </h3>

                <div className="status-control">

                  <label>Update Status:</label>

                  <select
                    value={order.status}
                    onChange={(e) =>
                      updateStatus(
                        order._id,
                        e.target.value
                      )
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}

export default Orders;