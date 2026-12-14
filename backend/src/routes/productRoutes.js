import express from 'express';
import {
  getProducts,
  getProductById,
  getTopProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
} from '../controllers/productController.js';
import { protect, admin, customerOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// 1. All products & Create product (Admin)
router
  .route('/')
  .get(getProducts)
  .post(protect, admin, createProduct);

// 2. Top rated products (Carousel)
router.get('/top', getTopProducts);

// 3. Single product by ID, Update & Delete (Admin)
router
  .route('/:id')
  .get(getProductById)
  .put(protect, admin, updateProduct)
  .delete(protect, admin, deleteProduct);

// 4. Create review for product (Customer login required)
router.route('/:id/reviews').post(protect, customerOnly, createProductReview);

export default router;
