import React, { useEffect } from "react";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import { CartIcon } from "../components/ui/Icons";

export default function Clear() {
  const { clearCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    clearCart();
    const timer = setTimeout(() => {
      navigate("/shop");
    }, 1800);
    return () => clearTimeout(timer);
  }, [clearCart, navigate]);

  return (
    <div className="container">
      <div className="state-card animate-fade-in">
        <div className="state-icon">
          <CartIcon size={24} />
        </div>
        <h1>Cart Cleared</h1>
        <p>Your cart has been emptied. Redirecting you to the shop...</p>
      </div>
    </div>
  );
}