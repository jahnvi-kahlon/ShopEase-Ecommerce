import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

    setSuccess("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.subject.trim() ||
      !form.message.trim()
    ) {
      setError("Please fill all fields.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await axios.post(
        "http://localhost:5000/api/contact",
        {
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
        }
      );

      setSuccess(response.data.message);

      setForm({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to send your message. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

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
      </nav>

      <section className="contact-page">
        <div className="contact-heading">
          <h1>Contact Us</h1>
          <p>
            We would love to hear from you!
            Have questions? We are here to help.
          </p>
        </div>

        <div className="contact-content">
          <div className="contact-info">
            <h2>Get In Touch</h2>
            <p>
              Have questions or need assistance?
              Send us a message and our team will get back to you.
            </p>

            <div className="contact-detail">
              <span>📧</span>
              <div>
                <h3>Email</h3>
                <p>support@shopease.com</p>
              </div>
            </div>

            <div className="contact-detail">
              <span>📞</span>
              <div>
                <h3>Customer Support</h3>
                <p>We are here to help you.</p>
              </div>
            </div>

            <div className="contact-detail">
              <span>🛍️</span>
              <div>
                <h3>ShopEase</h3>
                <p>Your Online Shopping Partner</p>
              </div>
            </div>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <h2>Send Us a Message</h2>

            <input
              type="text"
              name="name"
              placeholder="Your Name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <input
              type="email"
              name="email"
              placeholder="Your Email"
              value={form.email}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="subject"
              placeholder="Subject"
              value={form.subject}
              onChange={handleChange}
              required
            />

            <textarea
              name="message"
              placeholder="Write Your Message"
              rows="5"
              value={form.message}
              onChange={handleChange}
              required
            />

            {success && (
              <p style={{ color: "green", marginBottom: "10px" }}>
                {success}
              </p>
            )}

            {error && (
              <p style={{ color: "red", marginBottom: "10px" }}>
                {error}
              </p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send Message"}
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

export default Contact;