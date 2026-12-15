import express from 'express';
import {
  chatWithNestAI,
  summarizeReviews,
  generateProductDescription,
  smartSearch,
  getOrGenerateProductSpecs,
} from '../controllers/aiController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// 1. NestAI Shopping Assistant Chatbot
router.post('/chat', chatWithNestAI);

// 2. AI Review Summarizer
router.post('/summarize-reviews/:productId', summarizeReviews);

// 3. Admin AI Product Description Generator (Protected - Admin only)
router.post('/generate-description', protect, admin, generateProductDescription);

// 4. Natural Language Smart Search
router.get('/smart-search', smartSearch);

// 5. Dynamic AI Product Specifications (Auto-generates & caches on Product)
router.post('/product-specs/:productId', getOrGenerateProductSpecs);

export default router;
