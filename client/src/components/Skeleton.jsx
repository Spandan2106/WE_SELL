import React from "react";

export default function Skeleton({
  width = "100%",
  height = "20px",
  borderRadius = "6px",
  className = "",
  style = {},
}) {
  return (
    <div
      className={`skeleton ${className}`}
      aria-hidden="true"
      style={{ width, height, borderRadius, ...style }}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="product-card" aria-hidden="true">
      <Skeleton height="0" style={{ paddingBottom: "100%", borderRadius: 0 }} />
      <div className="product-card-body">
        <Skeleton width="42%" height="12px" />
        <Skeleton width="88%" height="16px" />
        <Skeleton width="64%" height="14px" />
        <div className="product-card-footer">
          <Skeleton width="35%" height="20px" />
          <Skeleton width="42%" height="32px" />
        </div>
      </div>
    </div>
  );
}