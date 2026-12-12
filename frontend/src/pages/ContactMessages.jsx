import React, { useEffect, useState } from "react";
import axios from "axios";

function ContactMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/api/contact"
        );
        setMessages(response.data);
      } catch (err) {
        setError("Unable to load contact messages.");
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, []);

  return (
    <div style={{ padding: "30px", minHeight: "100vh", background: "#f5f6fa" }}>
      <h1 style={{ marginBottom: "25px" }}>Customer Contact Messages</h1>

      {loading ? (
        <p>Loading messages...</p>
      ) : error ? (
        <p>{error}</p>
      ) : messages.length === 0 ? (
        <p>No customer messages found.</p>
      ) : (
        <div style={{ display: "grid", gap: "18px" }}>
          {messages.map((item) => (
            <div
              key={item._id}
              style={{
                background: "#fff",
                padding: "22px",
                borderRadius: "10px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
              }}
            >
              <h3>{item.subject}</h3>
              <p><b>Name:</b> {item.name}</p>
              <p><b>Email:</b> {item.email}</p>
              <p><b>Message:</b> {item.message}</p>
              <small>
                {item.createdAt
                  ? new Date(item.createdAt).toLocaleString()
                  : ""}
              </small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ContactMessages;