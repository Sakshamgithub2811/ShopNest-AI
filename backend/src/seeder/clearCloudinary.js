import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const clearCloudinary = async () => {
  try {
    let totalDeleted = 0;
    let partial = false;

    do {
      const result = await cloudinary.api.delete_resources_by_prefix('shopnest/products/');
      const count = Object.keys(result.deleted || {}).length;
      totalDeleted += count;
      partial = Boolean(result.partial);
    } while (partial);

    console.log(`Deleted Cloudinary images from shopnest/products/: ${totalDeleted}`);
    process.exit(0);
  } catch (error) {
    console.error('Cloudinary cleanup failed:', error.message);
    process.exit(1);
  }
};

clearCloudinary();
