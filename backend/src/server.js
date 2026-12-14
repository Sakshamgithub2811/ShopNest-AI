import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Hamesha backend/.env hi load hoga, chahe root se run karein ya backend se (ShopNest AI)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';




connectDB();

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || process.env.Client_URL || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

// CORS configuration for local dev, VPS IP (:3001), and live production domains
app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://140.238.167.193') ||
        allowedOrigins.includes(origin)
      ) {
        callback(null, true);
      } else {
        callback(new Error('CORS not allowed for this origin'));
      }
    },
    credentials: true,
  })
);


app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: "success",
        message: '🚀 ShopNest API is live and healthy (ES Modules)!',
        timestamp: new Date().toISOString()
    });
});

app.get('/', (req, res) => {
    res.send('ShopNest API is running smoothly....');
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/ai', aiRoutes); 
app.use('/api/upload', uploadRoutes);



app.use(notFound);
app.use(errorHandler);  

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 ShopNest Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});