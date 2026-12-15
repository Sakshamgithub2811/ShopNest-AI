import Product from '../models/Product.js';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import { generateSpecsForProduct } from './aiController.js';
import {
  buildSubcategoryFilter,
  inferSubcategory,
} from '../utils/subcategoryHelper.js';

// @desc    Fetch all products with Search, Filtering & Pagination
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res) => {
  try {
    const pageSize = Number(req.query.limit) || 8; // Ek page par 8 products
    const page = Number(req.query.page) || 1;

    // 1. Search by Keyword (Name or Description regex match)
    const keyword = req.query.keyword
      ? {
          name: {
            $regex: req.query.keyword,
            $options: 'i', // Case-insensitive
          },
        }
      : null;

    // 2. Filter by Category & Sub-category (Laptop / Mobile / TV)
    const category = req.query.category ? { category: req.query.category } : null;
    const subcategoryFilter = req.query.subcategory
      ? buildSubcategoryFilter(req.query.subcategory)
      : null;

    // 3. Filter by Price Range
    let priceFilter = null;
    if (req.query.minPrice || req.query.maxPrice) {
      priceFilter = { price: {} };
      if (req.query.minPrice) priceFilter.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) priceFilter.price.$lte = Number(req.query.maxPrice);
    }

    // Saari queries ko safely $and me merge kiya taaki $or overwrite na ho
    const conditions = [keyword, category, subcategoryFilter, priceFilter].filter(Boolean);
    const query = conditions.length > 0 ? { $and: conditions } : {};

    // Total matched products count
    const count = await Product.countDocuments(query);

    // Sorting (Latest first by default, ya price-asc / price-desc)
    let sortBy = { createdAt: -1 };
    if (req.query.sort === 'price-asc') sortBy = { price: 1 };
    if (req.query.sort === 'price-desc') sortBy = { price: -1 };
    if (req.query.sort === 'rating') sortBy = { rating: -1 };

    const products = await Product.find(query)
      .sort(sortBy)
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    return res.status(200).json({
      success: true,
      totalProducts: count,
      totalPages: Math.ceil(count / pageSize),
      currentPage: page,
      products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Fetch single product by ID (along with its reviews)
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('admin', 'name email');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Product ke reviews bhi fetch kar rahe hainr
    const reviews = await Review.find({ product: req.params.id }).populate('user', 'name');

    return res.status(200).json({
      success: true,
      product,
      reviews,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get top rated products (For Hero Carousel/Featured Section)
// @route   GET /api/products/top
// @access  Public
export const getTopProducts = async (req, res) => {
  try {
    // Top 4 highest rated Electronics products (break ties by review count)
    const products = await Product.find({ category: 'Electronics' })
      .sort({ rating: -1, numReviews: -1, createdAt: -1 })
      .limit(4);

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = async (req, res) => {
  try {
    const {
      name,
      price,
      description,
      image_url,
      public_id,
      category,
      subcategory,
      stock,
      specs,
    } = req.body;

    const resolvedSubcategory = inferSubcategory({ subcategory, name, description });

    let resolvedSpecs = Array.isArray(specs) && specs.length > 0 ? specs : [];
    if (resolvedSpecs.length === 0) {
      const aiSpecs = await generateSpecsForProduct({
        name,
        description,
        category: `${category || 'Electronics'} - ${resolvedSubcategory}`,
      });
      if (aiSpecs) resolvedSpecs = aiSpecs;
    }

    const product = new Product({
      admin: req.user._id, // Logged in admin ki ID
      name,
      price,
      description,
      image_url,
      public_id: public_id || '',
      category: category || 'Electronics',
      subcategory: resolvedSubcategory,
      stock,
      specs: resolvedSpecs,
    });

    const createdProduct = await product.save();

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product: createdProduct,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = async (req, res) => {
  try {
    const {
      name,
      price,
      description,
      image_url,
      public_id,
      category,
      subcategory,
      stock,
    } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    product.name = name || product.name;
    product.price = price !== undefined ? price : product.price;
    product.description = description || product.description;
    product.image_url = image_url || product.image_url;
    if (public_id !== undefined) product.public_id = public_id;
    product.category = category || product.category;
    if (subcategory !== undefined) {
      product.subcategory = inferSubcategory({
        subcategory,
        name: product.name,
        description: product.description,
      });
    } else if (!product.subcategory) {
      product.subcategory = inferSubcategory({
        name: product.name,
        description: product.description,
      });
    }
    product.stock = stock !== undefined ? stock : product.stock;

    const updatedProduct = await product.save();

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product: updatedProduct,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Product delete karne se pehle uske reviews bhi clean kar dete hain
    await Review.deleteMany({ product: req.params.id });
    await product.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Product removed successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Create new review for a product
// @route   POST /api/products/:id/reviews
// @access  Private (Needs Login)
export const createProductReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Verified Delivery Check: Sirf wahi customer review kar sakta hai jiska order Delivered ho chuka ho
    const hasDeliveredOrder = await Order.findOne({
      user: req.user._id,
      'orderItems.product': req.params.id,
      status: 'Delivered',
    });

    if (!hasDeliveredOrder) {
      return res.status(403).json({
        success: false,
        message: 'You can only review products after your order has been delivered.',
      });
    }

    // Check: Kya user pehle se review kar chuka hai?
    const alreadyReviewed = await Review.findOne({
      product: req.params.id,
      user: req.user._id,
    });

    if (alreadyReviewed) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this product',
      });
    }

    // Naya Review create kiya
    const review = new Review({
      name: req.user.name,
      rating: Number(rating),
      comment,
      user: req.user._id,
      product: req.params.id,
    });

    await review.save();

    // Ab product ki nayi average rating aur review count calculate karte hain
    const allReviews = await Review.find({ product: req.params.id });

    product.numReviews = allReviews.length;
    product.rating =
      allReviews.reduce((acc, item) => item.rating + acc, 0) / allReviews.length;

    await product.save();

    return res.status(201).json({
      success: true,
      message: 'Review added successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
