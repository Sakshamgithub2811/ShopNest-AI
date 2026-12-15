import express from 'express';
import cloudinary from '../config/cloudinary.js';
import { upload } from '../middleware/uploadMiddleware.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

const handleCloudinaryUpload = (folder, transformation) => (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an image file to upload',
      });
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, transformation },
      (error, result) => {
        if (error) {
          return res.status(500).json({
            success: false,
            message: error.message || 'Cloudinary upload failed',
          });
        }

        return res.status(200).json({
          success: true,
          message: 'Image uploaded successfully to Cloudinary!',
          url: result.secure_url,
          public_id: result.public_id,
        });
      }
    );

    uploadStream.end(req.file.buffer);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Upload product image to Cloudinary
// @route   POST /api/upload
// @access  Private/Admin
router.post(
  '/',
  protect,
  admin,
  upload.single('image'),
  handleCloudinaryUpload('shopnest/products', [
    { width: 1000, height: 1000, crop: 'limit' },
    { quality: 'auto' },
    { fetch_format: 'auto' },
  ])
);

// @desc    Upload user profile avatar to Cloudinary
// @route   POST /api/upload/avatar
// @access  Private (Customer or Admin)
router.post(
  '/avatar',
  protect,
  upload.single('image'),
  handleCloudinaryUpload('shopnest/avatars', [
    { width: 400, height: 400, crop: 'fill', gravity: 'face' },
    { quality: 'auto' },
    { fetch_format: 'auto' },
  ])
);

export default router;
