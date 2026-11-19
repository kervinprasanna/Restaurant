import React, { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import "./home.css";



const categories = ["All", "Starters", "Rice", "Desserts", "Juices"];

export default function Home() {
  const navigate = useNavigate();
  const { tableId } = useParams();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState({});
  const tableNumber = tableId || "04";

  const [menuItems, setMenuItems] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  setLoading(true);
  fetch("http://127.0.0.1:8000/api/menu/")
    .then((res) => res.json())
    .then((data) => {
      setMenuItems(data);
      setLoading(false);
    })
    .catch((error) => {
      console.log("Error fetching menu:", error);
      setLoading(false);
    });
}, []);

  // Add item to cart
  const addToCart = (id) => {
    setCart((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1,
    }));
  };

  // Remove item from cart
  const removeFromCart = (id) => {
    setCart((prev) => {
      const updated = { ...prev };
      if (updated[id] > 1) {
        updated[id] -= 1;
      } else {
        delete updated[id];
      }
      return updated;
    });
  };

  // Navigate to separate Place Order page
  const goToPlaceOrderPage = (overrideCart = null) => {
    const currentCart = overrideCart || cart;
    const cartItemsList = Object.entries(currentCart)
      .filter(([_, qty]) => qty > 0)
      .map(([id, qty]) => {
        const item = menuItems.find((i) => i.id === Number(id));
        return {
          id: item.id,
          name: item.name,
          price: item.price,
          category: item.category,
          type: item.type,
          quantity: qty,
        };
      });

    if (cartItemsList.length === 0) return;

    navigate("/place-order", {
      state: {
        cartItems: cartItemsList,
        tableId: tableNumber,
      },
    });
  };

  // Direct 1-click order for an item
  const handleDirectItemOrder = (itemId) => {
    const nextQty = (cart[itemId] || 0) + 1;
    const nextCart = { ...cart, [itemId]: nextQty };
    setCart(nextCart);
    goToPlaceOrderPage(nextCart);
  };

  // Filter items by category & search
  const filteredItems = menuItems.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.desc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Calculate totals
  const totalCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const totalPrice = Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = menuItems.find((i) => i.id === Number(id));
    return sum + (item ? item.price * qty : 0);
  }, 0);

  return (
    <div className="menu-page">
      {/* Top Staff / Role Switcher Banner */}
      <div className="role-topbar">
        <span>Views for staff & owners:</span>
        <div className="role-links">
          <Link to="/kitchen" className="role-link">👨‍🍳 Kitchen Display</Link>
          <Link to="/owner" className="role-link">📊 Owner Dashboard</Link>
        </div>
      </div>

      {/* Top Header */}
      <header className="menu-header">
        <div className="header-brand">
          <span className="brand-icon">🍽️</span>
          <div>
            <h1>Restaurant Menu</h1>
            <p className="subtitle">Delicious food freshly prepared for you</p>
          </div>
        </div>
        <div className="table-badge">
          <span>Table</span>
          <strong>#{tableNumber}</strong>
        </div>
      </header>

      {/* Search Bar */}
      <div className="search-section">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search starters, rice, desserts, juices..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="clear-btn" onClick={() => setSearchQuery("")}>
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="category-tabs">
        {categories.map((category) => (
          <button
            key={category}
            className={`tab-btn ${selectedCategory === category ? "active" : ""}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category === "Starters" && "🍗 "}
            {category === "Rice" && "🍚 "}
            {category === "Desserts" && "🍨 "}
            {category === "Juices" && "🍹 "}
            {category === "All" && "✨ "}
            {category}
          </button>
        ))}
      </div>

      {/* Menu Grid */}
      <main className="menu-container">
        {filteredItems.length === 0 ? (
          <div className="empty-state">
            <p>No dishes found matching your search.</p>
          </div>
        ) : (
          <div className="menu-grid">
            {filteredItems.map((item) => {
              const qty = cart[item.id] || 0;
              return (
                <div key={item.id} className="menu-card">
                  <div className="card-header">
                    <span
                      className={`food-tag ${
                        item.type === "veg" ? "veg-tag" : "non-veg-tag"
                      }`}
                    >
                      {item.type === "veg" ? "🟢 VEG" : "🔴 NON-VEG"}
                    </span>
                    <span className="category-label">{item.category}</span>
                  </div>

                  <h3 className="food-name">{item.name}</h3>
                  <p className="food-desc">{item.desc}</p>

                  <div className="card-footer">
                    <div className="price">₹{item.price}</div>

                    <div className="card-actions">
                      {qty === 0 ? (
                        <div className="action-buttons-group">
                          <button
                            className="add-btn"
                            onClick={() => addToCart(item.id)}
                          >
                            + Add
                          </button>
                          <button
                            className="order-now-btn"
                            onClick={() => handleDirectItemOrder(item.id)}
                          >
                            Order →
                          </button>
                        </div>
                      ) : (
                        <div className="qty-controls">
                          <button
                            className="qty-btn"
                            onClick={() => removeFromCart(item.id)}
                          >
                            −
                          </button>
                          <span className="qty-number">{qty}</span>
                          <button
                            className="qty-btn"
                            onClick={() => addToCart(item.id)}
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Bottom Sticky Cart Summary */}
      {totalCount > 0 && (
        <div className="floating-cart-bar">
          <div className="cart-info">
            <span className="cart-count">
              🛒 {totalCount} {totalCount === 1 ? "item" : "items"}
            </span>
            <span className="cart-total">Total: ₹{totalPrice}</span>
          </div>
          <button
            className="checkout-btn"
            onClick={() => goToPlaceOrderPage()}
          >
            Review & Place Order →
          </button>
        </div>
      )}
    </div>
  );
}

