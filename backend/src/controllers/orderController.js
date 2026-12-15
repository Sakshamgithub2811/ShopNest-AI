import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import User from '../models/User.js';
import Review from '../models/Review.js';

// @desc    Create new order
// @route   POST /api/orders
// @access  Private (Needs Login) 
export const createOrder = async (req, res) => {
  try {
    const {
      orderItems,
      shippingAddress,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalAmount,
      paymentInfo,
    } = req.body;

    // 1. Validation: Cart/Order khali toh nahi hai?
    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No order items found',
      });
    }

    // 2. Stock Check & Decrement (Har product ka stock kam karo)
    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.name}`,
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Only ${product.stock} left.`,
        });
      }

      // Stock minus kiya
      product.stock -= item.quantity;
      await product.save();
    }

    // 3. Create Order Document
    const order = new Order({
      user: req.user._id,
      orderItems,
      shippingAddress,
      paymentInfo: paymentInfo || { status: 'paid' },
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalAmount,
      paidAt: Date.now(),
    });

    const createdOrder = await order.save();

    // Agar customer ki profile me phone number saved nahi hai, toh order ka phone profile me save kar do
    if (shippingAddress?.phone && String(shippingAddress.phone).trim()) {
      const currentUser = await User.findById(req.user._id);
      if (currentUser && !currentUser.phone) {
        currentUser.phone = String(shippingAddress.phone).trim();
        await currentUser.save();
      }
    }

    // 4. Order place hote hi User ka Cart automatically khali kar do!
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order: createdOrder,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single order by ID
// @route   GET /api/orders/:id
// @access  Private (Owner or Admin)
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Security check: Sirf wahi user apna order dekh sakta hai jisne order kiya hai, ya fir Admin
    if (
      order.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order',
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get logged in user orders (Customer Order History)
// @route   GET /api/orders/myorders
// @access  Private (Needs Login)
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    const userReviews = await Review.find({ user: req.user._id }).select('product');
    const reviewedProductIds = userReviews.map((r) => String(r.product));

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
      reviewedProductIds,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all orders across platform (Admin only)
// @route   GET /api/orders
// @access  Private/Admin
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update order status (Processing -> Shipped -> Delivered -> Cancelled)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    order.status = status || order.status;

    // Agar delivered mark hua hai toh delivery timestamp record karo
    if (status === 'Delivered') {
      order.deliveredAt = Date.now();
    }

    const updatedOrder = await order.save();

    return res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      order: updatedOrder,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
