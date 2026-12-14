import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// 1. Logged-in User Check (Protect Route)
export const protect = async (req, res, next) => {
  let token;

  // Header mein 'Bearer <token>' check karo
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // 'Bearer ' ke baad ka actual token nikalo
      token = req.headers.authorization.split(' ')[1];

      // Token verify karo
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // User dhoondho aur password chhod kar req.user mein daal do
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User not found with this token',
        });
      }

      return next(); // Sab sahi hai, aage badho
    } catch (error) {
      console.error('Token Error:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token failed or expired',
      });
    }
  }

  // Agar header mein token hi nahi mila
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided',
    });
  }
};

// 2. Admin Role Check
export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  } else {
    return res.status(403).json({
      success: false,
      message: 'Access denied: Admin only route',
    });
  }
};

// 3. Customer-Only Role Check (Admins cannot shop, use cart, or place orders)
export const customerOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admins cannot place orders or use shopping cart. Use a customer account.',
    });
  }
  return next();
};
