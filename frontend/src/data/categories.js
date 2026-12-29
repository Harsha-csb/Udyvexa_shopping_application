import { createImageUrl } from '../services/imageService';

/**
 * UDYVEXA storefront categories.
 * `key` matches the `category` field used in products.js,
 * `path` matches the route configured in App.jsx,
 * `icon` is the Lucide icon name mapped in components/Sidebar.jsx and
 * `image` is used by the "Explore Our Collections" cards.
 */
export const categories = [
  {
    key: 'shoes',
    label: 'Shoes',
    path: '/shoes',
    icon: 'Footprints',
    image: createImageUrl('sleek modern sneakers on display shelf, retail store lighting', 'landscape_4_3'),
  },
  {
    key: 'clothes',
    label: 'Clothes',
    path: '/clothes',
    icon: 'Shirt',
    image: createImageUrl('modern fashion clothing rail in a stylish boutique', 'landscape_4_3'),
  },
  {
    key: 'glasses',
    label: 'Glasses',
    path: '/glasses',
    icon: 'Glasses',
    image: createImageUrl('row of designer eyeglasses on display stand, studio light', 'landscape_4_3'),
  },
  {
    key: 'skincare',
    label: 'Skincare',
    path: '/skincare',
    icon: 'Sparkles',
    image: createImageUrl('luxury skincare bottles arranged on marble surface, soft light', 'landscape_4_3'),
  },
  {
    key: 'watches',
    label: 'Watches',
    path: '/watches',
    icon: 'Watch',
    image: createImageUrl('elegant wristwatches displayed in a glass case, dark luxury', 'landscape_4_3'),
  },
  {
    key: 'accessories',
    label: 'Accessories',
    path: '/accessories',
    icon: 'Gem',
    image: createImageUrl('fashion accessories flat lay with wallet belt and bag', 'landscape_4_3'),
  },
  {
    key: 'beauty',
    label: 'Beauty Products',
    path: '/beauty',
    icon: 'Heart',
    image: createImageUrl('cosmetics makeup set arranged on pink vanity surface', 'landscape_4_3'),
  },
  {
    key: 'electronics',
    label: 'Electronics',
    path: '/electronics',
    icon: 'Laptop',
    image: createImageUrl('modern consumer electronics gadgets on dark desk, neon accents', 'landscape_4_3'),
  },
  {
    key: 'bags',
    label: 'Bags',
    path: '/bags',
    icon: 'Briefcase',
    image: createImageUrl('display of leather bags and backpacks on shop shelves, warm lighting', 'landscape_4_3'),
  },
  {
    key: 'sports',
    label: 'Sports & Fitness',
    path: '/sports',
    icon: 'Dumbbell',
    image: createImageUrl('modern home gym fitness equipment set on dark floor, dramatic light', 'landscape_4_3'),
  },
];

export default categories;
