import { createImageUrl } from '../services/imageService';

/**
 * Static product catalogue for UDYVEXA.
 * - `brand`         : shown on every product card.
 * - `description`   : shown on the product details page.
 * - `originalPrice` : drives the discount badge and "Special Offers".
 * - `isNew`         : drives "Fresh Arrivals".
 * - `sold`          : units sold, drives "Best Sellers".
 * The backend/database layer is intentionally out of scope at this stage.
 */
const image = (prompt) => createImageUrl(prompt, 'square');

export const products = [
  // ---------- Shoes ----------
  {
    id: 'sh-01',
    name: 'AeroGlide Runner',
    brand: 'Stride',
    category: 'shoes',
    price: 129.99,
    originalPrice: 169.99,
    rating: 4.7,
    sold: 940,
    isNew: false,
    description:
      'A lightweight daily runner with responsive cushioning and a breathable knit upper that stays cool through long distances.',
    image: image('futuristic neon running shoe, studio product photo, dark background'),
  },
  {
    id: 'sh-02',
    name: 'Urban Trail Sneaker',
    brand: 'Stride',
    category: 'shoes',
    price: 109.5,
    originalPrice: 139.0,
    rating: 4.5,
    sold: 610,
    isNew: true,
    description:
      'A trail-ready sneaker with a grippy outsole and reinforced toe, built for wet pavements and mixed terrain.',
    image: image('modern urban trail sneaker product photo, minimal studio lighting'),
  },
  {
    id: 'sh-03',
    name: 'Velocity Court Shoe',
    brand: 'Kinetic',
    category: 'shoes',
    price: 98.0,
    originalPrice: null,
    rating: 4.2,
    sold: 430,
    isNew: true,
    description:
      'A clean court silhouette with a padded collar and cushioned footbed for all-day comfort.',
    image: image('white court sneaker product photo on light grey studio background'),
  },
  {
    id: 'sh-04',
    name: 'Nomad Leather Boot',
    brand: 'Atlas',
    category: 'shoes',
    price: 189.0,
    originalPrice: 239.0,
    rating: 4.6,
    sold: 380,
    isNew: false,
    description:
      'A full-grain leather boot with a rugged lug sole and a cushioned insole that softens with wear.',
    image: image('rugged brown leather boot product photo, moody studio lighting'),
  },

  // ---------- Clothes ----------
  {
    id: 'cl-01',
    name: 'Nova Tech Hoodie',
    brand: 'Vertex',
    category: 'clothes',
    price: 89.0,
    originalPrice: 119.0,
    rating: 4.6,
    sold: 720,
    isNew: true,
    description:
      'A heavyweight techwear hoodie with a water-repellent shell and hidden zip pockets.',
    image: image('futuristic techwear hoodie flat lay product photo, dark studio'),
  },
  {
    id: 'cl-02',
    name: 'Vertex Cargo Jacket',
    brand: 'Vertex',
    category: 'clothes',
    price: 149.0,
    originalPrice: null,
    rating: 4.4,
    sold: 410,
    isNew: false,
    description:
      'A utility cargo jacket with an adjustable hem and roomy zip pockets for everyday carry.',
    image: image('modern cargo jacket product photo on plain background'),
  },
  {
    id: 'cl-03',
    name: 'Aria Knit Sweater',
    brand: 'Lumen',
    category: 'clothes',
    price: 69.0,
    originalPrice: 89.0,
    rating: 4.3,
    sold: 355,
    isNew: false,
    description: 'A soft mid-weight knit that layers cleanly over tees and shirts.',
    image: image('soft knit sweater folded product photo, warm neutral backdrop'),
  },
  {
    id: 'cl-04',
    name: 'Pulse Performance Tee',
    brand: 'Kinetic',
    category: 'clothes',
    price: 34.5,
    originalPrice: 45.0,
    rating: 4.1,
    sold: 890,
    isNew: true,
    description:
      'A moisture-wicking training tee that stays light and odour-free through long sessions.',
    image: image('athletic performance t-shirt product photo, clean studio background'),
  },

  // ---------- Glasses ----------
  {
    id: 'gl-01',
    name: 'Lumen Blue-Light Glasses',
    brand: 'Lumen',
    category: 'glasses',
    price: 74.25,
    originalPrice: 99.0,
    rating: 4.8,
    sold: 980,
    isNew: false,
    description:
      'Lightweight clear frames with blue-light filtering lenses that ease long screen sessions.',
    image: image('stylish clear-frame blue light glasses product photo, studio'),
  },
  {
    id: 'gl-02',
    name: 'Eclipse Polarized Shades',
    brand: 'Eclipse',
    category: 'glasses',
    price: 96.0,
    originalPrice: null,
    rating: 4.3,
    sold: 300,
    isNew: true,
    description: 'Polarized lenses that cut glare on bright roads, water and snow.',
    image: image('polarized sunglasses product photo, dark gradient backdrop'),
  },
  {
    id: 'gl-03',
    name: 'Horizon Aviator Frames',
    brand: 'Eclipse',
    category: 'glasses',
    price: 128.0,
    originalPrice: 159.0,
    rating: 4.5,
    sold: 275,
    isNew: false,
    description: 'A classic aviator shape with lightweight metal arms and adjustable nose pads.',
    image: image('classic aviator sunglasses product photo, warm editorial light'),
  },
  {
    id: 'gl-04',
    name: 'Focus Sport Goggles',
    brand: 'Kinetic',
    category: 'glasses',
    price: 58.0,
    originalPrice: 74.0,
    rating: 4.0,
    sold: 220,
    isNew: true,
    description: 'Wraparound sport goggles with an anti-slip nose bridge and impact-safe lenses.',
    image: image('sport performance goggles product photo, dynamic studio light'),
  },

  // ---------- Skincare ----------
  {
    id: 'sk-01',
    name: 'Hydra Glow Serum',
    brand: 'Aurea',
    category: 'skincare',
    price: 42.0,
    originalPrice: 60.0,
    rating: 4.9,
    sold: 1500,
    isNew: false,
    description:
      'A hyaluronic serum that plumps and hydrates for a lasting, healthy-looking glow.',
    image: image('premium skincare serum glass bottle product photo, soft light'),
  },
  {
    id: 'sk-02',
    name: 'Midnight Repair Cream',
    brand: 'Aurea',
    category: 'skincare',
    price: 55.4,
    originalPrice: null,
    rating: 4.6,
    sold: 640,
    isNew: true,
    description: 'A rich overnight cream that supports the skin barrier while you sleep.',
    image: image('luxury night repair face cream jar product photo, minimal'),
  },
  {
    id: 'sk-03',
    name: 'Vitamin C Day Fluid',
    brand: 'Botanica',
    category: 'skincare',
    price: 38.0,
    originalPrice: 49.0,
    rating: 4.5,
    sold: 810,
    isNew: false,
    description: 'A brightening day fluid that evens tone without feeling heavy under makeup.',
    image: image('brightening vitamin c facial fluid bottle product photo, soft daylight'),
  },
  {
    id: 'sk-04',
    name: 'Clay Detox Mask',
    brand: 'Botanica',
    category: 'skincare',
    price: 29.0,
    originalPrice: 39.0,
    rating: 4.2,
    sold: 505,
    isNew: false,
    description: 'A kaolin clay mask that lifts excess oil and refines pores in ten minutes.',
    image: image('clay face mask jar with spatula product photo, spa styling'),
  },

  // ---------- Watches ----------
  {
    id: 'wt-01',
    name: 'Aurora Chrono Watch',
    brand: 'Aurora',
    category: 'watches',
    price: 249.0,
    originalPrice: 399.0,
    rating: 4.8,
    sold: 520,
    isNew: false,
    description:
      'A chronograph movement with a sapphire-coated dial and a brushed steel bracelet.',
    image: image('luxury chronograph wristwatch product photo, dark studio lighting'),
  },
  {
    id: 'wt-02',
    name: 'Pulse Fitness Band',
    brand: 'Pulse',
    category: 'watches',
    price: 79.99,
    originalPrice: 119.99,
    rating: 4.3,
    sold: 1180,
    isNew: true,
    description: 'Tracks steps, heart rate and sleep with a ten-day battery life.',
    image: image('slim fitness tracker band product photo, minimal background'),
  },
  {
    id: 'wt-03',
    name: 'Meridian Dress Watch',
    brand: 'Meridian',
    category: 'watches',
    price: 320.0,
    originalPrice: 420.0,
    rating: 4.7,
    sold: 190,
    isNew: false,
    description: 'A slim dress watch with a genuine leather strap and a minimal dial.',
    image: image('elegant slim dress watch with leather strap product photo, studio'),
  },
  {
    id: 'wt-04',
    name: 'Tracker Sport Watch',
    brand: 'Kinetic',
    category: 'watches',
    price: 129.0,
    originalPrice: 169.0,
    rating: 4.4,
    sold: 460,
    isNew: true,
    description: 'A rugged sport watch with GPS tracking and a swim-proof build.',
    image: image('rugged sport smartwatch product photo, dark technical backdrop'),
  },

  // ---------- Accessories ----------
  {
    id: 'ac-01',
    name: 'Chrono Smart Watch',
    brand: 'Pulse',
    category: 'accessories',
    price: 219.0,
    originalPrice: 279.0,
    rating: 4.7,
    sold: 700,
    isNew: false,
    description: 'A smart watch with an always-on display and multi-day battery life.',
    image: image('futuristic smartwatch product photo, glowing screen, dark studio'),
  },
  {
    id: 'ac-02',
    name: 'Orbit Leather Wallet',
    brand: 'Orbit',
    category: 'accessories',
    price: 63.75,
    originalPrice: null,
    rating: 4.4,
    sold: 430,
    isNew: false,
    description: 'A slim bifold wallet in full-grain leather with RFID shielding.',
    image: image('minimal leather wallet product photo, neutral background'),
  },
  {
    id: 'ac-03',
    name: 'Pulse Wireless Earbuds',
    brand: 'Pulse',
    category: 'accessories',
    price: 118.0,
    originalPrice: 179.0,
    rating: 4.5,
    sold: 1020,
    isNew: false,
    description: 'Active noise cancelling earbuds with a pocket-sized charging case.',
    image: image('wireless earbuds case product photo, futuristic, dark background'),
  },
  {
    id: 'ac-04',
    name: 'Nimbus Canvas Backpack',
    brand: 'Nimbus',
    category: 'accessories',
    price: 84.9,
    originalPrice: null,
    rating: 4.2,
    sold: 615,
    isNew: true,
    description: 'A water-resistant canvas backpack with a padded laptop sleeve.',
    image: image('modern canvas backpack product photo, clean studio shot'),
  },

  // ---------- Beauty Products ----------
  {
    id: 'be-01',
    name: 'Velvet Matte Lipstick',
    brand: 'Velour',
    category: 'beauty',
    price: 28.5,
    originalPrice: 39.0,
    rating: 4.6,
    sold: 1320,
    isNew: false,
    description: 'A long-wear matte lipstick with a comfortable, non-drying finish.',
    image: image('luxury matte lipstick product photo, elegant dark backdrop'),
  },
  {
    id: 'be-02',
    name: 'Radiance Face Mist',
    brand: 'Aurea',
    category: 'beauty',
    price: 34.0,
    originalPrice: null,
    rating: 4.4,
    sold: 700,
    isNew: true,
    description: 'A hydrating mist that refreshes makeup and skin on the go.',
    image: image('refreshing face mist spray bottle product photo, soft pastel light'),
  },
  {
    id: 'be-03',
    name: 'Silk Glow Foundation',
    brand: 'Velour',
    category: 'beauty',
    price: 46.0,
    originalPrice: 59.0,
    rating: 4.5,
    sold: 880,
    isNew: false,
    description: 'A buildable foundation with a natural satin finish and breathable feel.',
    image: image('liquid foundation glass bottle product photo, elegant studio light'),
  },
  {
    id: 'be-04',
    name: 'Botanical Hair Oil',
    brand: 'Botanica',
    category: 'beauty',
    price: 26.0,
    originalPrice: 34.0,
    rating: 4.3,
    sold: 540,
    isNew: false,
    description: 'A light botanical blend that smooths frizz and adds lasting shine.',
    image: image('botanical hair oil dropper bottle product photo, green styling'),
  },

  // ---------- Electronics ----------
  {
    id: 'el-01',
    name: 'Nova Wireless Headphones',
    brand: 'Nova',
    category: 'electronics',
    price: 189.0,
    originalPrice: 249.0,
    rating: 4.8,
    sold: 1610,
    isNew: false,
    description:
      'Over-ear headphones with adaptive noise cancelling and up to 40 hours of playback.',
    image: image('premium wireless over-ear headphones product photo, studio lighting'),
  },
  {
    id: 'el-02',
    name: 'Aero Fast Charger',
    brand: 'Aero',
    category: 'electronics',
    price: 59.0,
    originalPrice: 89.0,
    rating: 4.1,
    sold: 940,
    isNew: true,
    description: 'A compact 65W charger that tops up laptops and phones quickly.',
    image: image('compact fast charger gadget product photo, minimal tech background'),
  },
  {
    id: 'el-03',
    name: 'Pulse Bluetooth Speaker',
    brand: 'Pulse',
    category: 'electronics',
    price: 79.0,
    originalPrice: 99.0,
    rating: 4.4,
    sold: 760,
    isNew: false,
    description: 'A pocket-sized speaker with deep bass and an IPX7 water resistance rating.',
    image: image('portable bluetooth speaker product photo, dark studio with neon rim light'),
  },
  {
    id: 'el-04',
    name: 'Nova 4K Action Cam',
    brand: 'Nova',
    category: 'electronics',
    price: 249.0,
    originalPrice: 319.0,
    rating: 4.6,
    sold: 320,
    isNew: true,
    description: 'A 4K action camera with electronic stabilisation and a waterproof housing.',
    image: image('compact 4k action camera product photo, dark technical background'),
  },

  // ---------- Bags ----------
  {
    id: 'bg-01',
    name: 'Atlas Travel Duffel',
    brand: 'Atlas',
    category: 'bags',
    price: 139.0,
    originalPrice: 189.0,
    rating: 4.6,
    sold: 480,
    isNew: false,
    description: 'A cabin-friendly duffel with a separate shoe compartment and detachable strap.',
    image: image('premium travel duffel bag product photo, clean studio shot'),
  },
  {
    id: 'bg-02',
    name: 'Metro Tote Bag',
    brand: 'Metro',
    category: 'bags',
    price: 99.0,
    originalPrice: null,
    rating: 4.3,
    sold: 610,
    isNew: true,
    description: 'A structured tote that carries a laptop and daily essentials with ease.',
    image: image('minimal leather tote bag product photo, neutral background'),
  },
  {
    id: 'bg-03',
    name: 'Summit Hiking Backpack',
    brand: 'Atlas',
    category: 'bags',
    price: 159.0,
    originalPrice: 199.0,
    rating: 4.5,
    sold: 350,
    isNew: false,
    description: 'A ventilated 30L pack with a rain cover and adjustable harness for long hikes.',
    image: image('technical hiking backpack product photo, outdoor studio lighting'),
  },
  {
    id: 'bg-04',
    name: 'Nano Crossbody Bag',
    brand: 'Nimbus',
    category: 'bags',
    price: 54.0,
    originalPrice: 72.0,
    rating: 4.2,
    sold: 700,
    isNew: false,
    description: 'A compact crossbody with quick-access pockets for the everyday essentials.',
    image: image('compact crossbody bag product photo, modern minimal styling'),
  },

  // ---------- Sports & Fitness ----------
  {
    id: 'sp-01',
    name: 'Kinetic Yoga Mat',
    brand: 'Kinetic',
    category: 'sports',
    price: 45.0,
    originalPrice: 59.0,
    rating: 4.5,
    sold: 1030,
    isNew: false,
    description: 'A non-slip 6mm mat with alignment guides for daily practice.',
    image: image('rolled premium yoga mat product photo, soft studio light'),
  },
  {
    id: 'sp-02',
    name: 'Vanta Adjustable Dumbbell',
    brand: 'Vanta',
    category: 'sports',
    price: 129.0,
    originalPrice: 169.0,
    rating: 4.7,
    sold: 560,
    isNew: true,
    description: 'An adjustable dumbbell that replaces a full rack in a single unit.',
    image: image('adjustable dumbbell product photo, dark gym studio lighting'),
  },
  {
    id: 'sp-03',
    name: 'Aero Sports Water Bottle',
    brand: 'Aero',
    category: 'sports',
    price: 24.5,
    originalPrice: 32.0,
    rating: 4.2,
    sold: 1420,
    isNew: false,
    description: 'A vacuum-insulated bottle that keeps drinks cold for up to 24 hours.',
    image: image('stainless steel sports water bottle product photo, clean background'),
  },
  {
    id: 'sp-04',
    name: 'Kinetic Resistance Bands Set',
    brand: 'Kinetic',
    category: 'sports',
    price: 32.0,
    originalPrice: 44.0,
    rating: 4.4,
    sold: 890,
    isNew: true,
    description: 'A five-band set with handles, door anchor and a carry pouch.',
    image: image('set of resistance bands product photo, minimal fitness studio'),
  },
];

/* Sizes only apply to apparel, so they are defined per category instead of
   being repeated on every product. */
const SIZES_BY_CATEGORY = {
  shoes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
  clothes: ['S', 'M', 'L', 'XL'],
};

export const getProductSizes = (product) => SIZES_BY_CATEGORY[product.category] ?? [];

export const getProductById = (id) => products.find((product) => product.id === id);

export const getProductsByCategory = (categoryKey) =>
  products.filter((product) => product.category === categoryKey);

/** Discount percentage, or 0 when the product has no original price. */
export const getDiscountPercent = ({ price, originalPrice }) =>
  originalPrice ? Math.round((1 - price / originalPrice) * 100) : 0;

export const getTrendingProducts = (limit = 10) =>
  [...products].sort((a, b) => b.rating - a.rating || b.sold - a.sold).slice(0, limit);

export const getNewArrivals = (limit = 10) =>
  products.filter((product) => product.isNew).slice(0, limit);

export const getBestSellers = (limit = 10) =>
  [...products].sort((a, b) => b.sold - a.sold).slice(0, limit);

export const getSpecialOffers = (limit = 10) =>
  products
    .filter((product) => product.originalPrice)
    .sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a))
    .slice(0, limit);

/** Highest rated items across the whole catalogue, weighted by price. */
export const getRecommendedProducts = (limit = 10) =>
  [...products].sort((a, b) => b.rating * b.price - a.rating * a.price).slice(0, limit);

export default products;
