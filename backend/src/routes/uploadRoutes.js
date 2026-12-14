import express from 'express';
import cloudinary from '../config/cloudinary.js';
import { upload } from '../middleware/uploadMiddleware.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Upload product image to Cloudinary
// @route   POST /api/upload
// @access  Private/Admin
router.post('/', protect, admin, upload.single('image'), (req, res) => {
  try {
    // 1. Check file mili ya nahi
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an image file to upload',
      });
    }

    // 2. Cloudinary Upload Stream create karein
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'shopnest/products',
        transformation: [
          { width: 1000, height: 1000, crop: 'limit' },
          { quality: 'auto' },
          { fetch_format: 'auto' },
        ],
      },
      (error, result) => {
        if (error) {
          return res.status(500).json({
            success: false,
            message: error.message || 'Cloudinary upload failed',
          });
        }

        // 3. Live Cloudinary image URL return karein
        return res.status(200).json({
          success: true,
          message: 'Image uploaded successfully to Cloudinary!',
          url: result.secure_url,
          public_id: result.public_id,
        });
      }
    );

    // Buffer stream ko end karke upload trigger karein
    uploadStream.end(req.file.buffer);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
