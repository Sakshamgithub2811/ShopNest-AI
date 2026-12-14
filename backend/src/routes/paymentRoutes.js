import express from 'express';
import {
  createRazorpayOrder,
  verifyPayment,
} from '../controllers/paymentController.js';
import { protect, customerOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// Order creation & Payment verification routes (Customer only)
router.post('/create-order', protect, customerOnly, createRazorpayOrder);
router.post('/verify', protect, customerOnly, verifyPayment);

export default router;
