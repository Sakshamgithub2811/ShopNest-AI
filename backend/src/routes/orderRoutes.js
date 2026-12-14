import express from 'express';
import {
  createOrder,
  getOrderById,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { protect, admin, customerOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// 1. Order place karna (Customer only) & Saare orders dekhna (Admin)
router
  .route('/')
  .post(protect, customerOnly, createOrder)
  .get(protect, admin, getAllOrders);

// 2. Customer ki apni order history (/myorders ko /:id ke UPAR rakha hai taaki conflict na ho)
router.route('/myorders').get(protect, customerOnly, getMyOrders);

// 3. Single order by ID (Customer ya Admin)
router.route('/:id').get(protect, getOrderById);

// 4. Order status update karna (Admin only: Processing -> Shipped -> Delivered)
router.route('/:id/status').put(protect, admin, updateOrderStatus);

export default router;
