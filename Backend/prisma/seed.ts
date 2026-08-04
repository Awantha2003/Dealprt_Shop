import { PrismaClient, ProductStatus, StockStatus, UserRole } from '@prisma/client';
import { hash } from 'bcrypt';

const prisma = new PrismaClient();

const categories = [
  'Accessories', 'Books', 'Electronics', 'Fashion', 'Health and Fitness',
  'Home', 'Sports and Outdoors', 'Toys and Games',
];

const products = [
  ['prd_iphone_15', 'iPhone 15', 999.89, 899.99, 25, 'IN_STOCK', 'PUBLISHED', true, 104, 'Electronics', '/2d5f4640-ab81-47e9-a6d6-ac77acd130ea.jpg', ['phone', 'apple', '5g']],
  ['prd_bt_headphones', 'Wireless Bluetooth Headphones', 49.99, null, 8, 'LOW_STOCK', 'PUBLISHED', true, 320, 'Electronics', '/3681b57c-c16f-48a0-9df5-7627a0216bbf.jpg', ['audio', 'wireless']],
  ['prd_mens_tshirt', "Men's T-Shirt", 14.99, null, 140, 'IN_STOCK', 'PUBLISHED', false, 210, 'Fashion', '/cb01cb2a-9421-4e29-a7c5-28a9d479a1fe.jpg', ['apparel', 'cotton']],
  ['prd_leather_wallet', "Men's Leather Wallet", 49.99, 39.99, 0, 'OUT_OF_STOCK', 'PUBLISHED', false, 96, 'Accessories', '/5e72cdc8-03ca-4a1b-b2c7-183121a500e4.jpg', ['leather', 'wallet']],
  ['prd_memory_pillow', 'Memory Foam Pillow', 39.99, null, 60, 'IN_STOCK', 'DRAFT', false, 41, 'Home', '/8623213d-9db0-42ed-ac72-8d09cb125685.jpg', ['bedding', 'sleep']],
  ['prd_coffee_maker', 'Coffee Maker', 79.99, null, 18, 'IN_STOCK', 'PUBLISHED', true, 152, 'Home', '/fb4633ea-2c66-4144-a199-72fcdc1b8d29.jpg', ['kitchen', 'coffee']],
  ['prd_baseball_cap', 'Casual Baseball Cap', 19.99, null, 5, 'LOW_STOCK', 'DRAFT', false, 27, 'Fashion', '/15407102-c356-438d-9791-0a556c819f01.jpg', ['cap', 'summer']],
  ['prd_full_hd_webcam', 'Full HD Webcam', 39.99, null, 33, 'IN_STOCK', 'PUBLISHED', false, 188, 'Electronics', '/e0ed01b1-2182-4152-91db-7ba87d3070bd.jpg', ['camera', 'wfh']],
  ['prd_smart_bulb', 'Smart LED Colour Bulb', 24.99, null, 0, 'OUT_OF_STOCK', 'DRAFT', false, 12, 'Home', '/64f32d88-4d0b-452a-a7c8-9d09315b0bd7.jpg', ['smart-home', 'lighting']],
  ['prd_dumbbells', 'Adjustable Dumbbells', 149.99, 129.99, 22, 'IN_STOCK', 'PUBLISHED', true, 275, 'Health and Fitness', '/eee9fb24-8619-4f44-a6e6-0c70001b3839.jpg', ['fitness', 'strength']],
  ['prd_laptop_stand', 'Laptop Stand', 34.99, null, 9, 'LOW_STOCK', 'PUBLISHED', false, 143, 'Accessories', '/db03545e-5227-4797-8712-0d51bae86116.jpg', ['desk', 'ergonomic']],
  ['prd_smart_watch', 'Smart Watch', 199.99, 179.99, 47, 'IN_STOCK', 'PUBLISHED', true, 412, 'Electronics', '/d3c9d499-d0d0-45d5-9669-68007123d3ee.jpg', ['wearable', 'fitness']],
] as const;

async function main() {
  const passwordHash = await hash('Admin123!', 12);
  await prisma.user.upsert({
    where: { email: 'admin@dealport.com' },
    update: { name: 'Dealport Admin', passwordHash, role: UserRole.ADMIN },
    create: {
      id: 'usr_admin_01', name: 'Dealport Admin', email: 'admin@dealport.com',
      passwordHash, role: UserRole.ADMIN, avatarUrl: '/fa065a97-4a1a-459b-91fd-2ee61a6fcf32.jpg',
    },
  });

  const categoryMap = new Map<string, string>();
  for (const name of categories) {
    const category = await prisma.category.upsert({
      where: { name }, update: {},
      create: { id: `cat_${name.toLowerCase().replace(/[^a-z]+/g, '_')}`, name },
    });
    categoryMap.set(name, category.id);
  }

  for (const row of products) {
    const [id, name, price, discountedPrice, stockQuantity, stockStatus, status, isFeatured, salesCount, category, image, tags] = row;
    const data = {
      name,
      description: `${name} — a quality product selected for the Dealport catalogue.`,
      price,
      discountedPrice,
      taxIncluded: true,
      stockQuantity,
      unlimitedStock: false,
      stockStatus: stockStatus as StockStatus,
      status: status as ProductStatus,
      imageUrls: [image],
      tags: [...tags],
      colors: ['#3F3F46'],
      isFeatured,
      salesCount,
      categoryId: categoryMap.get(category)!,
    };
    await prisma.product.upsert({ where: { id }, update: data, create: { id, ...data } });
  }
}

main()
  .then(() => console.log('Seeded admin, categories and products.'))
  .finally(() => prisma.$disconnect());
