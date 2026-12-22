import React from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext";
import { formatINR } from "../config/api";
import ProductImage from "./ProductImage";
import { PlusIcon } from "./ui/Icons";

export default function ProductCard({ product, onQuickView, extraAction }) {
  const { addToCart } = useCart();

  if (!product) return null;

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
    toast.success(`${product.name} added to cart`);
  };

  return (
    <article className="product-card">
      <Link to={`/product/${product._id}`} className="product-card-media">
        <ProductImage product={product} alt={product.name} />
        {onQuickView && (
          <button
            type="button"
            className="quick-view-btn"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onQuickView(product);
            }}
          >
            Quick View
          </button>
        )}
        {product.stock === 0 && (
          <span className="out-of-stock-tag">Out of Stock</span>
        )}
      </Link>

      <div className="product-card-body">
        {product.category && (
          <span className="product-card-cat">{product.category}</span>
        )}
        <Link to={`/product/${product._id}`}>
          <h3 className="product-card-title">{product.name}</h3>
        </Link>
        {product.description && (
          <p className="product-card-desc">{product.description}</p>
        )}
        <div className="product-card-footer">
          <span className="product-card-price">{formatINR(product.price)}</span>
          <div style={{ display: "flex", gap: "0.35rem", alignItems: "center" }}>
            {extraAction}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleAdd}
              disabled={product.stock === 0}
              aria-label={`Add ${product.name} to cart`}
            >
              <PlusIcon size={14} /> Add
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
