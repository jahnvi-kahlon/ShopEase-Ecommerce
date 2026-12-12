import React from "react";
import { Link } from "react-router-dom";

function Categories() {
  const categories = [
    { name: "Fashion", icon: "👗", description: "Explore stylish fashion collections." },
    { name: "Electronics", icon: "📱", description: "Discover the latest electronics." },
    { name: "Home", icon: "🏠", description: "Make your home beautiful." },
    { name: "Accessories", icon: "⌚", description: "Find your perfect accessories." },
    { name: "Shoes", icon: "👟", description: "Step out in style." },
    { name: "Beauty", icon: "💄", description: "Explore beauty essentials." },
  ];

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

      <section className="categories categories-page">
        <h2>Explore Our Categories</h2>
        <p className="categories-subtitle">
          Find everything you need in one place.
        </p>

        <div className="category-list">
          {categories.map((category) => (
            <div className="category category-card" key={category.name}>
              <div className="category-icon">
                {category.icon}
              </div>

              <h3>{category.name}</h3>

              <p className="category-description">
                {category.description}
              </p>

              <Link to="/products" className="category-link">
                Explore Products →
              </Link>
            </div>
          ))}
        </div>
      </section>

      <footer>
        <p>© 2026 ShopEase. All Rights Reserved.</p>
      </footer>
    </>
  );
}

export default Categories;