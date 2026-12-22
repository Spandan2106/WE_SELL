import React, { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import ProductImage from "../components/ProductImage";
import { formatINR } from "../config/api";
import {
  CartIcon,
  LockIcon,
  MinusIcon,
  PlusIcon,
  ShieldIcon,
  TrashIcon,
  ArrowRightIcon,
} from "../components/ui/Icons";
import "./Cart.css";

export default function Cart() {
  const { cart, removeFromCart, updateQuantity } = useCart();
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  const totalItems = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
  const total = cart.reduce((sum, item) => sum + item.price * (item.qty || 1), 0);

  if (!isLoggedIn) {
    return (
      <div className="container">
        <div className="state-card">
          <div className="state-icon">
            <LockIcon size={24} />
          </div>
          <h2>Sign in to view your cart</h2>
          <p>Log in to manage your saved items, update quantities, and proceed to checkout.</p>
          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/login" className="btn btn-primary">
              Sign In
            </Link>
            <Link to="/shop" className="btn btn-secondary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container cart-page">
      <div className="page-header">
        <div>
          <h1>Your Cart</h1>
          <p>
            {cart.length === 0
              ? "No items currently added"
              : `${totalItems} ${totalItems === 1 ? "item" : "items"} ready for checkout`}
          </p>
        </div>
        <Link to="/shop" className="btn btn-secondary btn-sm">
          Continue Shopping
        </Link>
      </div>

      {cart.length === 0 ? (
        <div className="state-card">
          <div className="state-icon">
            <CartIcon size={26} />
          </div>
          <h2>Your cart is empty</h2>
          <p>Explore our catalog and add electronics, fashion, home essentials, and more.</p>
          <Link to="/shop" className="btn btn-primary">
            Browse Products <ArrowRightIcon size={16} />
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-list">
            {cart.map((item) => {
              const qty = item.qty || 1;
              return (
                <article key={item.cartItemId} className="cart-item-card">
                  <Link
                    to={item._id ? `/product/${item._id}` : "/shop"}
                    className="cart-item-media"
                    aria-label={item.name}
                  >
                    <ProductImage product={item} alt={item.name} />
                  </Link>

                  <div className="cart-item-info">
                    {item.category && <div className="cart-item-cat">{item.category}</div>}
                    <h3 className="cart-item-title">
                      <Link to={item._id ? `/product/${item._id}` : "/shop"}>{item.name}</Link>
                    </h3>
                    <p className="cart-item-unit tabular">{formatINR(item.price)} each</p>

                    <div className="cart-qty-control" aria-label={`Quantity for ${item.name}`}>
                      <button
                        type="button"
                        className="cart-qty-btn"
                        onClick={() => updateQuantity(item.cartItemId, qty - 1)}
                        disabled={qty <= 1}
                        aria-label="Decrease quantity"
                      >
                        <MinusIcon size={14} />
                      </button>
                      <span className="cart-qty-val">{qty}</span>
                      <button
                        type="button"
                        className="cart-qty-btn"
                        onClick={() => updateQuantity(item.cartItemId, qty + 1)}
                        aria-label="Increase quantity"
                      >
                        <PlusIcon size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="cart-item-side">
                    <div className="cart-item-subtotal">{formatINR(item.price * qty)}</div>
                    <div className="cart-item-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          navigate("/checkout", {
                            state: { items: [{ ...item, qty }] },
                          })
                        }
                      >
                        Buy Now
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => {
                          removeFromCart(item.cartItemId);
                          toast.success("Item removed from cart");
                        }}
                        aria-label={`Remove ${item.name}`}
                      >
                        <TrashIcon size={14} />
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="cart-summary" aria-label="Order Summary">
            <h2>Order Summary</h2>
            <div className="cart-summary-row">
              <span>Items ({totalItems})</span>
              <span className="tabular">{formatINR(total)}</span>
            </div>
            <div className="cart-summary-row">
              <span>Shipping</span>
              <span>Calculated at checkout</span>
            </div>
            <div className="cart-summary-total">
              <span>Total</span>
              <span className="tabular">{formatINR(total)}</span>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg btn-block"
              onClick={() => navigate("/checkout", { state: { items: cart } })}
            >
              Proceed to Checkout <ArrowRightIcon size={16} />
            </button>

            <p className="cart-summary-note">
              <ShieldIcon size={15} />
              Secure checkout with Stripe &amp; We Sell Pay
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}