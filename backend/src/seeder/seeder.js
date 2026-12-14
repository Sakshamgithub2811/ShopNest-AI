import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';
import connectDB from '../config/db.js';

// Load .env from backend directory
dotenv.config();

// Connect to MongoDB
connectDB();

const importData = async () => {
  try {
    // 1. Purana data clear karein (Clean Slate)
    await Order.deleteMany();
    await Cart.deleteMany();
    await Review.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    console.log('🧹 Old data wiped successfully...');

    // 2. Default Admin & Customer Create Karein
    // Note: User.pre('save') hook apne aap inke passwords ko bcrypt se hash kar dega!
    const adminUser = await User.create({
      name: 'ShopNest Administrator',
      email: 'admin@shopnest.com',
      password: 'admin123',
      role: 'admin',
      phone: '+91 9876543210',
    });

    const customerUser = await User.create({
      name: 'Saksham Shrivastava',
      email: 'saksham@example.com',
      password: 'user123',
      role: 'user',
      phone: '+91 9123456789',
    });

    console.log('👤 Admin and Customer accounts created successfully!');

    // 3. Initial Curated Electronics Products
    const sampleProducts = [
      {
        admin: adminUser._id,
        name: 'Sony WH-1000XM5 Wireless Noise Canceling Headphones',
        image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
        description: 'Industry-leading noise cancellation optimized with two processors and eight microphones. Up to 30-hour battery life with quick charging.',
        category: 'Electronics',
        price: 26999,
        stock: 15,
        rating: 4.8,
        numReviews: 12,
      },
      {
        admin: adminUser._id,
        name: 'Apple MacBook Air M3 15-inch',
        image_url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80',
        description: 'Strikingly thin design with blazing-fast Apple M3 chip, Liquid Retina display, and up to 18 hours of battery life.',
        category: 'Electronics',
        price: 134900,
        stock: 8,
        rating: 4.9,
        numReviews: 24,
      },
      {
        admin: adminUser._id,
        name: 'Apple Watch Ultra 2 Titanium Smartwatch',
        image_url: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&q=80',
        description: 'Rugged 49mm aerospace-grade titanium smartwatch with dual-frequency GPS, 3000-nit Retina display, and 36-hour battery.',
        category: 'Electronics',
        price: 89900,
        stock: 10,
        rating: 4.8,
        numReviews: 18,
      },
      {
        admin: adminUser._id,
        name: 'Keychron K2 Pro Wireless Mechanical Keyboard',
        image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80',
        description: '75% compact QMK/VIA custom wireless mechanical keyboard with hot-swappable tactile switches and Mac/Windows support.',
        category: 'Electronics',
        price: 9499,
        stock: 20,
        rating: 4.7,
        numReviews: 14,
      },
    ];

    await Product.insertMany(sampleProducts);

    console.log('✅ ShopNest Database Seeded Successfully with 4 Products!');
    process.exit(0);
  } catch (error) {
    console.error(`❌ Seeder Failed: ${error.message}`);
    process.exit(1);
  }
};

importData();
