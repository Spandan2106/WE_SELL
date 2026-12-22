import React, { useState, useEffect } from "react";
import { resolveProductImage, getFallbackProductImage } from "../utils/productImages";

export default function ProductImage({
  product,
  src,
  alt,
  className = "",
  loading = "lazy",
}) {
  const initialSrc = src || resolveProductImage(product);
  const [imgSrc, setImgSrc] = useState(initialSrc);
  const [usedFallback, setUsedFallback] = useState(false);

  useEffect(() => {
    setImgSrc(src || resolveProductImage(product));
    setUsedFallback(false);
  }, [src, product?._id, product?.imageUrl, product?.name, product?.category]);

  const handleError = () => {
    if (!usedFallback) {
      setUsedFallback(true);
      const fallback = getFallbackProductImage(product);
      if (fallback !== imgSrc) {
        setImgSrc(fallback);
      }
    }
  };

  return (
    <img
      src={imgSrc}
      alt={alt || product?.name || "Product"}
      className={className}
      loading={loading}
      onError={handleError}
    />
  );
}
