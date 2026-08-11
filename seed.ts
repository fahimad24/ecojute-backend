import 'dotenv/config';
import { PrismaClient } from './prisma/generated/prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcrypt';

const connectionString = process.env.DATABASE_URL || '';
let poolConfig: any = { connectionString };
if (connectionString) {
  try {
    const url = new URL(connectionString);
    poolConfig = {
      user: url.username,
      password: decodeURIComponent(url.password),
      host: url.hostname,
      port: parseInt(url.port || '5432'),
      database: url.pathname.slice(1),
      ssl: url.searchParams.get('sslmode') === 'require' ? { rejectUnauthorized: false } : undefined
    };
  } catch (e) {}
}
const pool = new Pool(poolConfig);
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  // Clear existing
  await prisma.order.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.user.deleteMany({});

  // Create Admin User
  const hashedPassword = await bcrypt.hash('Admin@123', 10);
  const admin = await prisma.user.create({
    data: {
      name: 'Admin',
      email: 'admin@ecojute.com',
      password: hashedPassword,
      role: 'ADMIN'
    }
  });
  console.log('✅ Admin user created: admin@ecojute.com / Admin@123');

  // Create Categories
  const bags = await prisma.category.create({
    data: { name: 'Jute Bags', description: 'Eco-friendly bags for everyday use' }
  });
  const baskets = await prisma.category.create({
    data: { name: 'Storage Baskets', description: 'Natural jute storage solutions' }
  });
  const pets = await prisma.category.create({
    data: { name: 'Pet Houses', description: 'Cozy jute pet houses' }
  });
  const paposh = await prisma.category.create({
    data: { name: 'Paposh (Mats)', description: 'Handwoven jute mats' }
  });
  console.log('✅ Categories created');

  // Create Products
  await prisma.product.createMany({
    data: [
      {
        name: 'Classic Eco-Friendly Jute Tote Bag',
        description: 'Our Classic Jute Tote Bag is the perfect companion for your daily errands, grocery shopping, or beach trips. Made from 100% natural jute fiber.',
        price: 850,
        size: '14" x 16" x 6"',
        material: '100% Natural Jute Fiber',
        categoryId: bags.id,
        images: ['https://images.unsplash.com/photo-1622560480654-d96214fdc887?q=80&w=800&auto=format&fit=crop'],
        features: ['Extremely durable and can carry heavy items', '100% natural, biodegradable, and eco-friendly', 'Reinforced handles for comfortable carrying']
      },
      {
        name: 'Premium Jute Crossbody Bag',
        description: 'A stylish crossbody bag made from premium quality jute. Perfect for a casual day out with a modern, trendy look.',
        price: 650,
        size: '10" x 12" x 3"',
        material: '100% Natural Jute with Cotton Lining',
        categoryId: bags.id,
        images: ['https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80&w=800&auto=format&fit=crop'],
        features: ['Adjustable strap', 'Inner pocket for essentials', 'Magnetic snap closure']
      },
      {
        name: 'Premium Jute Storage Basket',
        description: 'Organize your home with our natural jute storage baskets. Perfect for laundry, toys, blankets, or decorative use.',
        price: 450,
        size: '10" x 10" x 10"',
        material: '100% Natural Jute Fiber',
        categoryId: baskets.id,
        images: ['https://images.unsplash.com/photo-1601625902195-021b3f71c4c9?q=80&w=800&auto=format&fit=crop'],
        features: ['Sturdy construction', 'Perfect for laundry or toys', 'Collapsible for easy storage']
      },
      {
        name: 'Round Jute Laundry Basket',
        description: 'A beautifully handcrafted round laundry basket with handles. Adds a natural touch to your home while being functional.',
        price: 550,
        size: '14" x 14" x 18"',
        material: 'Jute and Cotton Blend',
        categoryId: baskets.id,
        images: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=800&auto=format&fit=crop'],
        features: ['Built-in handles', 'Water-resistant lining', 'Eco-friendly dyes']
      },
      {
        name: 'Handcrafted Jute Pet House',
        description: 'A cozy and eco-friendly resting place for your furry friend. Made with breathable natural jute.',
        price: 1200,
        size: '18" x 18" x 20"',
        material: 'Jute and Cotton',
        categoryId: pets.id,
        images: ['https://images.unsplash.com/photo-1591871937573-74dbba515c4c?q=80&w=800&auto=format&fit=crop'],
        features: ['Breathable material', 'Removable cushion', 'Machine washable cushion cover']
      },
      {
        name: 'Traditional Jute Floor Mat (Paposh)',
        description: 'A handwoven jute floor mat perfect for your doorway, prayer area, or meditation spot. Adds rustic charm to any space.',
        price: 350,
        size: '24" x 36"',
        material: '100% Handwoven Jute',
        categoryId: paposh.id,
        images: ['https://images.unsplash.com/photo-1592651167727-6f81eecdf7be?q=80&w=800&auto=format&fit=crop'],
        features: ['Non-slip backing', 'Easy to clean', 'Durable weave pattern']
      },
    ]
  });
  console.log('✅ Products created');

  console.log('\n🎉 Seed completed successfully!');
  console.log('Admin Login: admin@ecojute.com / Admin@123');
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
