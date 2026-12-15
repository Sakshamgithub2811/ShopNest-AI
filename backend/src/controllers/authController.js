import User from '../models/User.js';
import Product from '../models/Product.js';
import generateToken from '../utils/generateToken.js';
import { OAuth2Client } from 'google-auth-library';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // 1. Validation check
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password',
      });
    }

    // 2. Check agar user pehle se registered hai
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email',
      });
    }

    // 3. Naya user create karo
    const user = await User.create({
      name,
      email,
      password,
      phone,
    });

    if (user) {
      return res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          avatar: user.avatar || '',
          token: generateToken(user._id),
        },
      });
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid user data received',
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Authenticate user & get token (Login)
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password?.trim();

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      });
    }

    // Email se user dhundo
    const user = await User.findOne({ email });

    // Password check karo
    if (user && (await user.matchPassword(password))) {
      return res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          avatar: user.avatar || '',
          token: generateToken(user._id),
        },
      });
    } else {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private (Needs Token)
export const getUserProfile = async (req, res) => {
  try {
    // req.user humare authMiddleware se aayega
    const user = await User.findById(req.user._id);

    if (user) {
      return res.status(200).json({
        success: true,
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          avatar: user.avatar || '',
          createdAt: user.createdAt,
        },
      });
    } else {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private (Needs Token)
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      if (req.body.phone !== undefined) user.phone = req.body.phone;
      if (req.body.avatar !== undefined) user.avatar = req.body.avatar;

      // Agar user ne naya password diya ho
      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: {
          _id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          phone: updatedUser.phone,
          avatar: updatedUser.avatar || '',
          token: generateToken(updatedUser._id),
        },
      });
    } else {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Google OAuth 2.0 Login / Register
// @route   POST /api/auth/google
// @access  Public
export const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({
        success: false,
        message: 'Google credential token is required',
      });
    }

    // 1. Google ke cryptographic signature ko verify kiya
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { email, name, picture } = payload;

    // 2. Check kiya user MongoDB mein pehle se hai ya nahi
    let user = await User.findOne({ email });

    if (!user) {
      // 3. Agar naya user hai toh automatic secure account create kiya
      const randomPassword = Math.random().toString(36).slice(-8) + 'G1#';
      user = await User.create({
        name,
        email,
        password: randomPassword,
        role: 'user',
        avatar: picture || '',
      });
    } else if (!user.avatar && picture) {
      user.avatar = picture;
      await user.save();
    }

    // 4. ShopNest ka JWT token return kiya
    return res.status(200).json({
      success: true,
      message: 'Google login successful',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone || '',
        avatar: user.avatar || '',
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Google authentication failed: ' + error.message,
    });
  }
};

// @desc    Get logged in user's saved wishlist devices
// @route   GET /api/auth/wishlist
// @access  Private
export const getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const activeWishlist = (user.wishlist || []).filter(Boolean);
    return res.status(200).json({
      success: true,
      wishlist: activeWishlist,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle a product in logged in user's wishlist
// @route   POST /api/auth/wishlist/:productId
// @access  Private
export const toggleWishlist = async (req, res) => {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const existsIndex = (user.wishlist || []).findIndex(
      (id) => String(id) === String(productId)
    );

    let isSaved = false;
    if (existsIndex > -1) {
      user.wishlist.splice(existsIndex, 1);
      isSaved = false;
    } else {
      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }
      user.wishlist.push(product._id);
      isSaved = true;
    }

    await user.save();
    await user.populate('wishlist');
    const activeWishlist = (user.wishlist || []).filter(Boolean);

    return res.status(200).json({
      success: true,
      isSaved,
      wishlist: activeWishlist,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
