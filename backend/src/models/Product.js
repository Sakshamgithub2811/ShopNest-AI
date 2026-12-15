import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    // Kis Admin ne yeh product create kiya hai (ER Diagram ka 'admin_id')
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Please enter product name'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please enter product description'],
    },
    category: {
      type: String,
      required: [true, 'Please enter product category'],
      enum: {
        values: ['Electronics'],
        message: 'Only Electronics category is allowed on ShopNest',
      },
      default: 'Electronics',
      index: true, // Indexing se category-wise search bohot fast ho jaati hai
    },
    subcategory: {
      type: String,
      enum: {
        values: ['Laptop', 'Mobile', 'TV', 'Audio'],
        message: 'Sub-category must be Laptop, Mobile, TV, or Audio',
      },
      index: true,
    },
    price: {
      type: Number,
      required: [true, 'Please enter product price'],
      min: [0, 'Price cannot be negative'],
    },
    stock: {
      type: Number,
      required: [true, 'Please enter product stock quantity'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    rating: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Rating cannot be less than 0'],
      max: [5, 'Rating cannot exceed 5'],
    },
    numReviews: {
      type: Number,
      required: true,
      default: 0,
    },
    image_url: {
      type: String,
      required: [true, 'Please provide product image URL'],
    },
    public_id: {
      type: String,
      default: '', // Cloudinary image delete/update karne ke kaam aati hai
    },
    specs: {
      type: [
        {
          _id: false,
          label: { type: String, trim: true },
          value: { type: String, trim: true },
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt
  }
);

const Product = mongoose.model('Product', productSchema);

export default Product;
