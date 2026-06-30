/* js/products.js */

const products = [
  {
    id: 1,
    name: "Ceramic Vase Set",
    category: "Home",
    price: 89.99,
    sale_price: 64.99,
    image: "ceramic_vases.png",
    images: ["ceramic_vases.png", "ceramic_vases.png", "ceramic_vases.png"],
    stock: 12,
    rating: 4.8,
    reviews: 24,
    description: "Hand-thrown ceramic vases with soft pastel peach and cream glaze, set against a solid warm sand background. A perfect addition to any minimalist home décor. Each set features two uniquely sized vases that look striking together or placed individually.",
    specs: {
      "Material": "Natural Clay, Matte Glaze",
      "Dimensions": "Tall: 8\" x 4\" | Short: 6\" x 3.5\"",
      "Weight": "2.4 lbs (combined)",
      "Origin": "Ethically hand-crafted in Portugal"
    },
    shipping: "Free standard shipping. Dispatches within 1-2 business days. Delivered in 5-7 business days."
  },
  {
    id: 2,
    name: "Minimalist Desk Lamp",
    category: "Home",
    price: 119.99,
    sale_price: 89.99,
    image: "desk_lamp.png",
    images: ["desk_lamp.png", "desk_lamp.png", "desk_lamp.png"],
    stock: 8,
    rating: 4.9,
    reviews: 18,
    description: "Sleek Nordic style desk lamp in high-quality matte mint green finish. Features a flexible steel gooseneck, solid wood accent base, and warm eye-friendly LED illumination. Adjust the angle smoothly for the perfect study or cozy reading setup.",
    specs: {
      "Material": "Powder-coated Steel, Solid Beechwood",
      "Power Source": "Plug-in USB (5V, adapter included)",
      "Cable Length": "5.5 feet (braided beige textile)",
      "Bulb": "Integrated warm LED (3000K, dimmable)"
    },
    shipping: "Free standard shipping on orders over $50. Packaged securely in recyclable corrugated boxes."
  },
  {
    id: 3,
    name: "Pastel Leather Watch",
    category: "Fashion",
    price: 149.99,
    sale_price: 119.99,
    image: "leather_watch.png",
    images: ["leather_watch.png", "leather_watch.png", "leather_watch.png"],
    stock: 5,
    rating: 4.7,
    reviews: 32,
    description: "Luxurious minimalist wrist watch featuring a premium genuine leather strap in dusty rose. Encased in polished rose gold with a clean white analog face. Features Swiss quartz movement for flawless timekeeping.",
    specs: {
      "Strap Material": "Genuine Calfskin Leather (Dusty Rose)",
      "Case Material": "316L Stainless Steel (Rose Gold Ion Plating)",
      "Movement": "Swiss Ronda 763 Quartz Movement",
      "Water Resistance": "3 ATM (Splash-resistant)",
      "Case Size": "36mm diameter, 7mm thickness"
    },
    shipping: "Free worldwide express shipping. Comes in a signature linen presentation box."
  },
  {
    id: 4,
    name: "Organic Linen Tote",
    category: "Fashion",
    price: 34.99,
    sale_price: null,
    image: "linen_tote.png",
    images: ["linen_tote.png", "linen_tote.png", "linen_tote.png"],
    stock: 20,
    rating: 4.6,
    reviews: 45,
    description: "Eco-friendly, durable, and stylish tote bag made of high-quality organic linen in a soothing sage green shade. Perfect for daily wear, grocery runs, library trips, or beach days. Features robust double-stitched straps and an inner pocket for smaller items.",
    specs: {
      "Material": "100% Organic Linen",
      "Dimensions": "16\" Height x 15\" Width x 4\" Depth",
      "Strap Drop": "11 inches (comfortably fits on shoulder)",
      "Care": "Machine washable on cold, air dry"
    },
    shipping: "Standard shipping is $5.99, or free on orders over $50. Shipped in carbon-neutral packaging."
  },
  {
    id: 5,
    name: "Matte Water Bottle",
    category: "Accessories",
    price: 39.99,
    sale_price: 29.99,
    image: "water_bottle.png",
    images: ["water_bottle.png", "water_bottle.png", "water_bottle.png"],
    stock: 15,
    rating: 4.8,
    reviews: 52,
    description: "Double-walled vacuum insulated water bottle with a premium matte powder blue finish. Keeps beverages ice-cold for up to 24 hours or steaming hot for 12. Complete with a spill-proof cap and steel carrying loop.",
    specs: {
      "Material": "Food-grade 18/8 Stainless Steel (BPA-free)",
      "Capacity": "20 oz (600 ml)",
      "Insulation": "Double-wall vacuum insulation",
      "Leak Proof": "Yes, silicone gasket seal"
    },
    shipping: "Dispatches within 24 hours. Free shipping on orders over $50."
  },
  {
    id: 6,
    name: "Aromatic Soy Candle",
    category: "Home",
    price: 28.00,
    sale_price: null,
    image: "soy_candle.png",
    images: ["soy_candle.png", "soy_candle.png", "soy_candle.png"],
    stock: 30,
    rating: 4.9,
    reviews: 67,
    description: "All-natural, hand-poured soy wax candle in a clear apothecary jar. Our signature 'Lavender & Oakwood' scent profile delivers a clean, calming atmosphere. Formulated with pure essential oils and features a crackling organic wooden wick.",
    specs: {
      "Wax Type": "100% Natural Soy Wax",
      "Burn Time": "Approx. 50-60 hours",
      "Scent Notes": "French Lavender, Fresh Pine, Earthy Oakwood",
      "Weight": "8 oz (226g)"
    },
    shipping: "Carefully wrapped in protective eco-friendly wrap. Ships nationwide."
  },
  {
    id: 7,
    name: "Silk Sleeping Mask Set",
    category: "Beauty",
    price: 49.99,
    sale_price: 34.99,
    image: "silk_mask.png",
    images: ["silk_mask.png", "silk_mask.png", "silk_mask.png"],
    stock: 10,
    rating: 4.8,
    reviews: 14,
    description: "Indulge in absolute luxury and rest. This sleep set includes a pure mulberry silk eye mask and matching silk scrunchie, naturally dyed in soft lavender. Gentle on skin and hair, reducing friction and wrinkles while blocking light completely.",
    specs: {
      "Material": "100% Grade 6A Mulberry Silk (22 Momme)",
      "Includes": "1x Silk Eye Mask, 1x Silk Scrunchie",
      "Eye Mask Size": "8.5\" x 3.5\" with elastic strap",
      "Certification": "OEKO-TEX Standard 100 Certified"
    },
    shipping: "Free shipping eligible. Comes inside a chic pastel pull-drawer cardboard gift box."
  },
  {
    id: 8,
    name: "Tinted Lip Balm Trio",
    category: "Beauty",
    price: 45.00,
    sale_price: 32.00,
    image: "lip_balm.png",
    images: ["lip_balm.png", "lip_balm.png", "lip_balm.png"],
    stock: 0, /* Out of stock to test display state */
    rating: 4.5,
    reviews: 29,
    description: "A nourishing trio of clean, plant-based tinted lip balms in pastel pink, warm peach, and coral. Hydrates deeply using organic shea butter, avocado oil, and coconut oil, leaving a beautiful light tint and subtle natural shine.",
    specs: {
      "Ingredients": "Organic Shea Butter, Coconut Oil, Jojoba Oil, Vitamin E",
      "Shades": "Pastel Pink, Soft Peach, Subtle Coral",
      "Vegan": "Yes, 100% Plant-Based & Cruelty-Free",
      "Quantity": "3x 4.2g (0.15 oz)"
    },
    shipping: "Standard delivery $5.99. Ships globally in cardboard mailer envelopes."
  }
];

// Helper functions for product fetching
function getAllProducts() {
  return products;
}

function getProductById(id) {
  return products.find(p => p.id === parseInt(id));
}

function getProductsByCategory(category) {
  if (!category || category.toLowerCase() === 'all') {
    return products;
  }
  return products.filter(p => p.category.toLowerCase() === category.toLowerCase());
}

function searchProducts(query) {
  if (!query) return products;
  const q = query.toLowerCase();
  return products.filter(p => 
    p.name.toLowerCase().includes(q) || 
    p.description.toLowerCase().includes(q) ||
    p.category.toLowerCase().includes(q)
  );
}
