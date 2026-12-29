import { createImageUrl } from '../services/imageService';

/**
 * Promotional "Shop by Collection" banners for the UDYVEXA homepage.
 * `path` points at an existing catalogue route.
 */
export const collections = [
  {
    id: 'mens-fashion',
    title: "Men's Fashion",
    tag: 'Streetwear & tailoring',
    description: 'Sharp layers, relaxed fits and everyday essentials.',
    path: '/clothes',
    image: createImageUrl('stylish young man in modern streetwear outfit, editorial fashion photo', 'landscape_4_3'),
  },
  {
    id: 'footwear',
    title: 'Footwear Collection',
    tag: 'Step up',
    description: 'Runners, sneakers and trainers for every route.',
    path: '/shoes',
    image: createImageUrl('collection of sneakers arranged on concrete steps, urban setting', 'landscape_4_3'),
  },
  {
    id: 'eyewear-studio',
    title: 'Eyewear Studio',
    tag: 'Frames that fit',
    description: 'Blue-light, polarized and optical frames with clean lines.',
    path: '/glasses',
    image: createImageUrl('premium eyewear frames arranged on a dark display table, studio light', 'landscape_4_3'),
  },
  {
    id: 'skincare-essentials',
    title: 'Skincare Essentials',
    tag: 'Glow daily',
    description: 'Serums, moisturisers and daily care routines.',
    path: '/skincare',
    image: createImageUrl('minimal skincare routine flat lay with serum and cream, soft light', 'landscape_4_3'),
  },
  {
    id: 'timepiece-vault',
    title: 'Timepiece Vault',
    tag: 'Precision picks',
    description: 'Chronographs, dress watches and smart bands.',
    path: '/watches',
    image: createImageUrl('luxury wristwatches displayed on dark velvet, dramatic lighting', 'landscape_4_3'),
  },
  {
    id: 'accessories-edit',
    title: 'Accessories Edit',
    tag: 'Finishing touches',
    description: 'Wallets, earbuds and bags that complete the look.',
    path: '/accessories',
    image: createImageUrl('fashion accessories flat lay with wallet belt and sunglasses, dark surface', 'landscape_4_3'),
  },
  {
    id: 'beauty-studio',
    title: 'Beauty Studio',
    tag: 'Makeup & care',
    description: 'Lips, complexion and hair care from the beauty shelf.',
    path: '/beauty',
    image: createImageUrl('premium cosmetics makeup set on dark vanity surface, moody light', 'landscape_4_3'),
  },
  {
    id: 'everyday-tech',
    title: 'Everyday Tech',
    tag: 'Smart living',
    description: 'Audio, charging and everyday gadgets built to last.',
    path: '/electronics',
    image: createImageUrl('modern consumer electronics gadgets on dark desk, neon accents', 'landscape_4_3'),
  },
  {
    id: 'bags-and-carry',
    title: 'Bags & Carry',
    tag: 'Carry everything',
    description: 'Duffels, totes and backpacks for work and travel.',
    path: '/bags',
    image: createImageUrl('leather bags and backpacks arranged on wooden shelves, warm light', 'landscape_4_3'),
  },
  {
    id: 'sports-and-fitness',
    title: 'Sports & Fitness',
    tag: 'Train anywhere',
    description: 'Mats, weights and gear for everyday movement.',
    path: '/sports',
    image: createImageUrl('home gym fitness equipment arrangement on dark floor, dramatic light', 'landscape_4_3'),
  },
];

export default collections;
