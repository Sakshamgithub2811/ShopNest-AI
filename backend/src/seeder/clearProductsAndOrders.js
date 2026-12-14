import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';
import Cart from '../models/Cart.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const clearData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB Atlas');

    const deletedOrders = await Order.deleteMany({});
    const deletedReviews = await Review.deleteMany({});
    const deletedCarts = await Cart.deleteMany({});
    const deletedProducts = await Product.deleteMany({});

    console.log(`Deleted Orders: ${deletedOrders.deletedCount}`);
    console.log(`Deleted Reviews: ${deletedReviews.deletedCount}`);
    console.log(`Deleted Carts: ${deletedCarts.deletedCount}`);
    console.log(`Deleted Products: ${deletedProducts.deletedCount}`);

    await mongoose.disconnect();
    console.log('Cleanup complete! Users collection untouched.');
    process.exit(0);
  } catch (error) {
    console.error('Cleanup failed:', error.message);
    process.exit(1);
  }
};

clearData();
