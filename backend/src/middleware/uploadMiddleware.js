import multer from 'multer';

// Disk par file save nahi karenge, direct RAM buffer use karenge (Safe & Fast)
const storage = multer.memoryStorage();

// File Filter: Sirf images (jpg, jpeg, png, webp) allow honge
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (jpeg, jpg, png, webp) are allowed!'), false);
  }
};

export const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB Max File Size
  },
  fileFilter,
});