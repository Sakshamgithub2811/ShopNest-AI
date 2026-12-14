import express from 'express';
import {
  getCart,
  addToCart,
  removeFromCart,
  clearCart,
} from '../controllers/cartController.js';
import { protect, customerOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// Base Cart Routes: Customer only (Admins cannot use shopping cart)
router
  .route('/')
  .get(protect, customerOnly, getCart)
  .post(protect, customerOnly, addToCart)
  .delete(protect, customerOnly, clearCart);

// Specific Product remove route
router.route('/:productId').delete(protect, customerOnly, removeFromCart);

export default router;
