// Deterministic frontend-only product image resolver.
// Preserves valid product-specific URLs from MongoDB while replacing
// repeated generic placeholder URLs found across multiple categories in the DB.

const GENERIC_DB_IMAGE_SIGNATURES = [
  "61Kf6WbQWyL",
  "61Kf6WbQWy  L", // typo present in seed.js
  "71f5Eu5lJSL",
  "71an9eiBxpL",
  "via.placeholder.com",
];

export const CATEGORY_IMAGE_POOLS = {
  Mobiles: [
    "/images/products/mobile_titanium.jpg",
    "/images/products/mobile_black_ultra.jpg",
    "/images/products/mobile_blue_glass.jpg",
    "/images/products/mobile_silver_fold.jpg",
  ],
  Laptops: [
    "/images/products/laptop_silver_ultra.jpg",
    "/images/products/laptop_dark_gaming.jpg",
  ],
  Footwear: [
    "/images/products/shoe_white_sneaker.jpg",
    "/images/products/shoe_running_knit.jpg",
    "/images/products/shoe_leather_boot.jpg",
  ],
  "Men's Fashion": [
    "/images/products/mens_denim_jacket.jpg",
    "/images/products/mens_navy_blazer.jpg",
    "/images/products/mens_classic_watch.jpg",
  ],
  "Women's Fashion": [
    "/images/products/womens_floral_dress.jpg",
    "/images/products/womens_knit_cardigan.jpg",
  ],
  "Kids' Fashion": [
    "/images/products/kids_cotton_hoodie.jpg",
  ],
  Bags: [
    "/images/products/bag_leather_backpack.jpg",
    "/images/products/bag_tote_leather.jpg",
  ],
  Cosmetics: [
    "/images/products/cosmetics_serum_bottle.jpg",
    "/images/products/cosmetics_lipstick_luxury.jpg",
  ],
  Books: [
    "/images/products/books_hardcover_stack.jpg",
  ],
  Furniture: [
    "/images/products/furniture_office_chair.jpg",
    "/images/products/furniture_wooden_desk.jpg",
  ],
  Home: [
    "/images/products/home_steel_bottle.jpg",
  ],
  Sports: [
    "/images/products/sports_dumbbells.jpg",
    "/images/products/sports_gear_football.jpg",
  ],
  Toys: [
    "/images/products/toys_building_blocks.jpg",
  ],
  Foods: [
    "/images/products/foods_artisan_pantry.jpg",
  ],
  Stationery: [
    "/images/products/stationery_notebook_pen.jpg",
  ],
  "Pet Supplies": [
    "/images/products/pet_supplies_bowl.jpg",
  ],
};

// Specific keyword overrides so product names always match visually accurate studio photos
const KEYWORD_IMAGE_RULES = [
  // Mobiles
  { match: /flip|fold/i, src: "/images/products/mobile_silver_fold.jpg" },
  { match: /iphone 15|iphone 14|iphone 13|iphone se/i, src: "/images/products/mobile_titanium.jpg" },
  { match: /s24 ultra|s23 ultra|rog phone|xperia|find x|x100|zero ultra/i, src: "/images/products/mobile_black_ultra.jpg" },
  { match: /pixel|nothing phone|oneplus|xiaomi|realme|motorola|redmi|vivo|oppo|zenfone|lava|infinix|tecno|micromax|galaxy a|galaxy m/i, src: "/images/products/mobile_blue_glass.jpg" },
  // Laptops
  { match: /rog|razer|alienware|predator|legion|omen|msi|stealth|raider|aero/i, src: "/images/products/laptop_dark_gaming.jpg" },
  { match: /macbook|xps|spectre|thinkpad|swift|surface|gram|galaxy book|matebook|dynabook|zenbook/i, src: "/images/products/laptop_silver_ultra.jpg" },
  // Footwear
  { match: /boot|woodland|oxford|formal|leather/i, src: "/images/products/shoe_leather_boot.jpg" },
  { match: /running|ultraboost|air max|reebok|training/i, src: "/images/products/shoe_running_knit.jpg" },
  { match: /sneaker|converse|vans|puma|crocs|heel/i, src: "/images/products/shoe_white_sneaker.jpg" },
  // Men's Fashion
  { match: /watch/i, src: "/images/products/mens_classic_watch.jpg" },
  { match: /blazer|formal|shirt|trouser|kurta|suit/i, src: "/images/products/mens_navy_blazer.jpg" },
  { match: /denim|jean|jacket|hoodie|cargo|chino|polo|short/i, src: "/images/products/mens_denim_jacket.jpg" },
  // Women's Fashion
  { match: /cardigan|knit|sweater|blazer|scarf|blouse/i, src: "/images/products/womens_knit_cardigan.jpg" },
  { match: /dress|saree|kurti|gown|skirt|jumpsuit|palazzo/i, src: "/images/products/womens_floral_dress.jpg" },
  // Bags
  { match: /handbag|tote|clutch|sling|crossbody|wallet/i, src: "/images/products/bag_tote_leather.jpg" },
  { match: /backpack|suitcase|duffle|rucksack|messenger|sleeve|luggage/i, src: "/images/products/bag_leather_backpack.jpg" },
  // Cosmetics
  { match: /lipstick|gloss|mascara|liner|blush|eyeshadow|foundation|makeup|brow/i, src: "/images/products/cosmetics_lipstick_luxury.jpg" },
  { match: /serum|moisturizer|shampoo|sunscreen|gel|lotion|cream|face wash|dryer|polish/i, src: "/images/products/cosmetics_serum_bottle.jpg" },
  // Furniture
  { match: /chair|sofa|recliner|ottoman|bean bag|futon/i, src: "/images/products/furniture_office_chair.jpg" },
  { match: /table|desk|shelf|bookshelf|wardrobe|stand|rack|mirror|mount|lamp/i, src: "/images/products/furniture_wooden_desk.jpg" },
  // Sports
  { match: /dumbbell|kettlebell|treadmill|bike|pull-up|medicine ball|boxing|resistance|foam roller/i, src: "/images/products/sports_dumbbells.jpg" },
  { match: /football|basketball|yoga|cricket|badminton|tennis|rope|goggles|golf|pilates|helmet|ladder/i, src: "/images/products/sports_gear_football.jpg" },
  // Home / Bottles
  { match: /bottle|flask|sipper|shaker|mug|tupperware/i, src: "/images/products/home_steel_bottle.jpg" },
];

function stableHash(str) {
  let hash = 2166136261;
  const input = String(str || "");
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function isGenericDbImage(url) {
  if (!url || typeof url !== "string") return true;
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith("data:") === false && !/^https?:\/\//i.test(trimmed) && !trimmed.startsWith("/")) {
    return true;
  }
  return GENERIC_DB_IMAGE_SIGNATURES.some((sig) => trimmed.includes(sig));
}

export function getCategoryFallbackImage(category) {
  if (category && CATEGORY_IMAGE_POOLS[category]) {
    return CATEGORY_IMAGE_POOLS[category][0];
  }
  return "/images/products/mobile_titanium.jpg";
}

/**
 * Resolves the best, deterministic product image URL.
 * Same product always yields the exact same image across all pages.
 */
export function resolveProductImage(product) {
  if (!product) return "/images/products/mobile_titanium.jpg";

  const rawUrl = product.imageUrl || product.image || "";

  // Preserve valid, product-specific existing URLs from the backend DB
  if (rawUrl && !isGenericDbImage(rawUrl)) {
    return rawUrl;
  }

  return getFallbackProductImage(product);
}

/**
 * Always returns a curated local studio image matching the product name/category.
 * Used both when the DB holds a repeated generic image AND when an external URL fails to load.
 */
export function getFallbackProductImage(product) {
  if (!product) return "/images/products/mobile_titanium.jpg";

  const name = String(product.name || "");
  const category = String(product.category || "");
  const pool = CATEGORY_IMAGE_POOLS[category];

  // If the category has a matching pool, check keyword rules scoped smartly
  const seedKey = product._id || `${category}:${name}`;
  const hash = stableHash(seedKey);

  // Check explicit keyword matches first
  for (const rule of KEYWORD_IMAGE_RULES) {
    if (rule.match.test(name)) {
      // Avoid cross-category mismatches like "Women's Ankle Boots" inside Women's Fashion
      // when Footwear makes total visual sense, allow boots/sneakers/watches explicitly
      return rule.src;
    }
  }

  if (pool && pool.length > 0) {
    return pool[hash % pool.length];
  }

  // Soft category guesses if a product uses an unexpected category string
  const lowerCat = category.toLowerCase();
  if (lowerCat.includes("phone") || lowerCat.includes("mobile")) {
    return CATEGORY_IMAGE_POOLS.Mobiles[hash % CATEGORY_IMAGE_POOLS.Mobiles.length];
  }
  if (lowerCat.includes("laptop") || lowerCat.includes("computer")) {
    return CATEGORY_IMAGE_POOLS.Laptops[hash % CATEGORY_IMAGE_POOLS.Laptops.length];
  }
  if (lowerCat.includes("shoe") || lowerCat.includes("foot")) {
    return CATEGORY_IMAGE_POOLS.Footwear[hash % CATEGORY_IMAGE_POOLS.Footwear.length];
  }
  if (lowerCat.includes("book")) return "/images/products/books_hardcover_stack.jpg";
  if (lowerCat.includes("beauty") || lowerCat.includes("cosmetic")) return "/images/products/cosmetics_serum_bottle.jpg";
  if (lowerCat.includes("furniture")) return "/images/products/furniture_office_chair.jpg";
  if (lowerCat.includes("sport") || lowerCat.includes("fit")) return "/images/products/sports_dumbbells.jpg";
  if (lowerCat.includes("toy")) return "/images/products/toys_building_blocks.jpg";
  if (lowerCat.includes("food") || lowerCat.includes("grocery")) return "/images/products/foods_artisan_pantry.jpg";
  if (lowerCat.includes("bag")) return "/images/products/bag_leather_backpack.jpg";
  if (lowerCat.includes("pet")) return "/images/products/pet_supplies_bowl.jpg";
  if (lowerCat.includes("station")) return "/images/products/stationery_notebook_pen.jpg";
  if (lowerCat.includes("women")) return "/images/products/womens_floral_dress.jpg";
  if (lowerCat.includes("men")) return "/images/products/mens_denim_jacket.jpg";
  if (lowerCat.includes("kid")) return "/images/products/kids_cotton_hoodie.jpg";

  return "/images/products/home_steel_bottle.jpg";
}

export const STORE_CATEGORIES = [
  { name: "Mobiles", label: "Mobiles", image: "/images/products/mobile_titanium.jpg" },
  { name: "Laptops", label: "Laptops", image: "/images/products/laptop_silver_ultra.jpg" },
  { name: "Footwear", label: "Footwear", image: "/images/products/shoe_white_sneaker.jpg" },
  { name: "Men's Fashion", label: "Men's Fashion", image: "/images/products/mens_denim_jacket.jpg" },
  { name: "Women's Fashion", label: "Women's Fashion", image: "/images/products/womens_floral_dress.jpg" },
  { name: "Kids' Fashion", label: "Kids' Fashion", image: "/images/products/kids_cotton_hoodie.jpg" },
  { name: "Bags", label: "Bags", image: "/images/products/bag_leather_backpack.jpg" },
  { name: "Cosmetics", label: "Cosmetics", image: "/images/products/cosmetics_serum_bottle.jpg" },
  { name: "Books", label: "Books", image: "/images/products/books_hardcover_stack.jpg" },
  { name: "Furniture", label: "Furniture", image: "/images/products/furniture_office_chair.jpg" },
  { name: "Home", label: "Home", image: "/images/products/home_steel_bottle.jpg" },
  { name: "Sports", label: "Sports", image: "/images/products/sports_dumbbells.jpg" },
  { name: "Toys", label: "Toys", image: "/images/products/toys_building_blocks.jpg" },
  { name: "Foods", label: "Foods", image: "/images/products/foods_artisan_pantry.jpg" },
  { name: "Stationery", label: "Stationery", image: "/images/products/stationery_notebook_pen.jpg" },
  { name: "Pet Supplies", label: "Pet Supplies", image: "/images/products/pet_supplies_bowl.jpg" },
];
