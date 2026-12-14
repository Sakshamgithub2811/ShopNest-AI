import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const clearNonAdminUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB Atlas');

    const admins = await User.find({ role: 'admin' }).select('email role');
    if (admins.length === 0) {
      throw new Error('No admin user found! Aborting to keep database safe.');
    }

    const result = await User.deleteMany({ role: { $ne: 'admin' } });
    console.log(`Deleted non-admin users: ${result.deletedCount}`);
    console.log('Remaining Admin(s):', admins.map((a) => a.email));

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Failed:', error.message);
    process.exit(1);
  }
};

clearNonAdminUsers();
