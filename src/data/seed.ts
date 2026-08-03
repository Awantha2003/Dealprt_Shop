import type { Category, Product, StockStatus, ProductStatus } from '../types';

/**
 * Mirrors `apps/api/prisma/seed.ts` from the documented backend:
 * one admin user, eight categories and twelve realistic products.
 */

export const ADMIN_AVATAR = "/fa065a97-4a1a-459b-91fd-2ee61a6fcf32.jpg";


export const seedAdmin = {
  id: 'usr_admin_01',
  name: 'Dealport Admin',
  email: 'admin@dealport.com',
  /** Hashed with bcrypt in the real backend seed script. */
  password: 'Admin123!',
  role: 'ADMIN' as const,
  avatarUrl: ADMIN_AVATAR
};

const now = Date.now();
const daysAgo = (d: number) => new Date(now - d * 86400000).toISOString();

const categoryNames = [
'Accessories',
'Books',
'Electronics',
'Fashion',
'Health and Fitness',
'Home',
'Sports and Outdoors',
'Toys and Games'];


export const seedCategories: Category[] = categoryNames.map((name, i) => ({
  id: `cat_${name.toLowerCase().replace(/[^a-z]+/g, '_')}`,
  name,
  createdAt: daysAgo(120 - i),
  updatedAt: daysAgo(120 - i)
}));

const cat = (name: string) => {
  const found = seedCategories.find((c) => c.name === name);
  if (!found) throw new Error(`Unknown seed category: ${name}`);
  return { id: found.id, name: found.name };
};

const IMG = {
  iphone: "/2d5f4640-ab81-47e9-a6d6-ac77acd130ea.jpg",

  headphones: "/3681b57c-c16f-48a0-9df5-7627a0216bbf.jpg",

  tshirt: "/cb01cb2a-9421-4e29-a7c5-28a9d479a1fe.jpg",

  wallet: "/5e72cdc8-03ca-4a1b-b2c7-183121a500e4.jpg",

  pillow: "/8623213d-9db0-42ed-ac72-8d09cb125685.jpg",

  coffeemaker: "/fb4633ea-2c66-4144-a199-72fcdc1b8d29.jpg",

  cap: "/15407102-c356-438d-9791-0a556c819f01.jpg",
  webcam: "/e0ed01b1-2182-4152-91db-7ba87d3070bd.jpg",

  bulb: "/64f32d88-4d0b-452a-a7c8-9d09315b0bd7.jpg",
  dumbbells: "/eee9fb24-8619-4f44-a6e6-0c70001b3839.jpg",

  laptopstand: "/db03545e-5227-4797-8712-0d51bae86116.jpg",

  smartwatch: "/d3c9d499-d0d0-45d5-9669-68007123d3ee.jpg"

};

interface SeedRow {
  id: string;
  name: string;
  description: string;
  price: number;
  discountedPrice?: number;
  stockQuantity: number;
  stockStatus: StockStatus;
  status: ProductStatus;
  isFeatured: boolean;
  salesCount: number;
  category: string;
  image: string;
  tags: string[];
  colors: string[];
  createdDaysAgo: number;
}

const rows: SeedRow[] = [
{
  id: 'prd_iphone_15',
  name: 'iPhone 15',
  description:
  'The iPhone 15 delivers cutting-edge performance with the A16 Bionic chip, an immersive Super Retina XDR display, an advanced dual-camera system and exceptional battery life, all encased in aerospace-grade aluminium.',
  price: 999.89,
  discountedPrice: 899.99,
  stockQuantity: 25,
  stockStatus: 'IN_STOCK',
  status: 'PUBLISHED',
  isFeatured: true,
  salesCount: 104,
  category: 'Electronics',
  image: IMG.iphone,
  tags: ['phone', 'apple', '5g'],
  colors: ['#3F3F46'],
  createdDaysAgo: 3
},
{
  id: 'prd_bt_headphones',
  name: 'Wireless Bluetooth Headphones',
  description:
  'Over-ear wireless headphones with active noise cancellation, 40 hours of playback and plush memory-foam ear cushions.',
  price: 49.99,
  stockQuantity: 8,
  stockStatus: 'LOW_STOCK',
  status: 'PUBLISHED',
  isFeatured: true,
  salesCount: 320,
  category: 'Electronics',
  image: IMG.headphones,
  tags: ['audio', 'wireless'],
  colors: ['#3F3F46'],
  createdDaysAgo: 7
},
{
  id: 'prd_mens_tshirt',
  name: "Men's T-Shirt",
  description: 'Soft combed-cotton crew neck t-shirt with a relaxed everyday fit.',
  price: 14.99,
  stockQuantity: 140,
  stockStatus: 'IN_STOCK',
  status: 'PUBLISHED',
  isFeatured: false,
  salesCount: 210,
  category: 'Fashion',
  image: IMG.tshirt,
  tags: ['apparel', 'cotton'],
  colors: ['#C1E6BA', '#3F3F46'],
  createdDaysAgo: 11
},
{
  id: 'prd_leather_wallet',
  name: "Men's Leather Wallet",
  description: 'Full-grain leather bifold wallet with RFID-blocking lining and eight card slots.',
  price: 49.99,
  discountedPrice: 39.99,
  stockQuantity: 0,
  stockStatus: 'OUT_OF_STOCK',
  status: 'PUBLISHED',
  isFeatured: false,
  salesCount: 96,
  category: 'Accessories',
  image: IMG.wallet,
  tags: ['leather', 'wallet'],
  colors: ['#3F3F46'],
  createdDaysAgo: 16
},
{
  id: 'prd_memory_pillow',
  name: 'Memory Foam Pillow',
  description: 'Contoured memory-foam pillow with a breathable, washable bamboo cover.',
  price: 39.99,
  stockQuantity: 60,
  stockStatus: 'IN_STOCK',
  status: 'DRAFT',
  isFeatured: false,
  salesCount: 41,
  category: 'Home',
  image: IMG.pillow,
  tags: ['bedding', 'sleep'],
  colors: ['#EAF8E7'],
  createdDaysAgo: 19
},
{
  id: 'prd_coffee_maker',
  name: 'Coffee Maker',
  description: '12-cup programmable drip coffee maker with a reusable filter and keep-warm plate.',
  price: 79.99,
  stockQuantity: 18,
  stockStatus: 'IN_STOCK',
  status: 'PUBLISHED',
  isFeatured: true,
  salesCount: 152,
  category: 'Home',
  image: IMG.coffeemaker,
  tags: ['kitchen', 'coffee'],
  colors: ['#3F3F46'],
  createdDaysAgo: 23
},
{
  id: 'prd_baseball_cap',
  name: 'Casual Baseball Cap',
  description: 'Washed-cotton six-panel cap with an adjustable metal buckle strap.',
  price: 19.99,
  stockQuantity: 5,
  stockStatus: 'LOW_STOCK',
  status: 'DRAFT',
  isFeatured: false,
  salesCount: 27,
  category: 'Fashion',
  image: IMG.cap,
  tags: ['cap', 'summer'],
  colors: ['#C1E6BA'],
  createdDaysAgo: 27
},
{
  id: 'prd_full_hd_webcam',
  name: 'Full HD Webcam',
  description: '1080p/60fps webcam with dual noise-cancelling microphones and a privacy shutter.',
  price: 39.99,
  stockQuantity: 33,
  stockStatus: 'IN_STOCK',
  status: 'PUBLISHED',
  isFeatured: false,
  salesCount: 188,
  category: 'Electronics',
  image: IMG.webcam,
  tags: ['camera', 'wfh'],
  colors: ['#3F3F46'],
  createdDaysAgo: 31
},
{
  id: 'prd_smart_bulb',
  name: 'Smart LED Colour Bulb',
  description: '16 million colour smart bulb with app scheduling and voice-assistant support.',
  price: 24.99,
  stockQuantity: 0,
  stockStatus: 'OUT_OF_STOCK',
  status: 'DRAFT',
  isFeatured: false,
  salesCount: 12,
  category: 'Home',
  image: IMG.bulb,
  tags: ['smart-home', 'lighting'],
  colors: ['#D6E4E5'],
  createdDaysAgo: 36
},
{
  id: 'prd_dumbbells',
  name: 'Adjustable Dumbbells',
  description: 'Pair of quick-select adjustable dumbbells covering 5–52 lbs per hand.',
  price: 149.99,
  discountedPrice: 129.99,
  stockQuantity: 22,
  stockStatus: 'IN_STOCK',
  status: 'PUBLISHED',
  isFeatured: true,
  salesCount: 275,
  category: 'Health and Fitness',
  image: IMG.dumbbells,
  tags: ['fitness', 'strength'],
  colors: ['#3F3F46'],
  createdDaysAgo: 41
},
{
  id: 'prd_laptop_stand',
  name: 'Laptop Stand',
  description: 'Aluminium adjustable laptop riser with silicone pads and a ventilated design.',
  price: 34.99,
  stockQuantity: 9,
  stockStatus: 'LOW_STOCK',
  status: 'PUBLISHED',
  isFeatured: false,
  salesCount: 143,
  category: 'Accessories',
  image: IMG.laptopstand,
  tags: ['desk', 'ergonomic'],
  colors: ['#D6E4E5'],
  createdDaysAgo: 47
},
{
  id: 'prd_smart_watch',
  name: 'Smart Watch',
  description:
  'Fitness smart watch with AMOLED display, SpO2 and heart-rate tracking plus 10-day battery.',
  price: 199.99,
  discountedPrice: 179.99,
  stockQuantity: 47,
  stockStatus: 'IN_STOCK',
  status: 'PUBLISHED',
  isFeatured: true,
  salesCount: 412,
  category: 'Electronics',
  image: IMG.smartwatch,
  tags: ['wearable', 'fitness'],
  colors: ['#3F3F46', '#F6EFC0'],
  createdDaysAgo: 54
}];


export const seedProducts: Product[] = rows.map((r) => {
  const category = cat(r.category);
  return {
    id: r.id,
    name: r.name,
    description: r.description,
    price: r.price,
    discountedPrice: r.discountedPrice ?? null,
    taxIncluded: true,
    discountStart: r.discountedPrice ? daysAgo(r.createdDaysAgo) : null,
    discountEnd: r.discountedPrice ? daysAgo(-30) : null,
    stockQuantity: r.stockQuantity,
    unlimitedStock: false,
    stockStatus: r.stockStatus,
    status: r.status,
    imageUrls: [r.image],
    tags: r.tags,
    colors: r.colors,
    isFeatured: r.isFeatured,
    salesCount: r.salesCount,
    categoryId: category.id,
    category,
    createdAt: daysAgo(r.createdDaysAgo),
    updatedAt: daysAgo(Math.max(0, r.createdDaysAgo - 2))
  };
});