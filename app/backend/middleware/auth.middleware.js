
const mongoose = require('mongoose');
const { User } = require('../models');
const { verifyAccessToken } = require('../utils/jwt.utils');

// Check account eligibility
const isEligibleAccount = (user) => {
  return (
    user &&
    user.isActive &&
    !user.isLocked &&
    user.emailVerified &&
    user.approvalStatus === 'approved'
  );
};

// Attach authenticated user
const attachUser = (req, user) => {
  req.user = {
    userId: user._id,
    role: user.role,
    email: user.email,
    name: user.name,
    clubId: user.clubId
  };
};

// Verify access token
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Access denied. No token provided.'
      });
    }

    const token = authHeader.substring(7).trim();

    if (!token) {
      return res.status(401).json({
        message: 'Access denied. Invalid token format.'
      });
    }

    const decoded = verifyAccessToken(token);

    if (!mongoose.isValidObjectId(decoded.userId)) {
      return res.status(401).json({
        message: 'Invalid token.'
      });
    }

    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        message: 'User not found.'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        message: 'Account has been deactivated.'
      });
    }

    if (user.isLocked) {
      return res.status(401).json({
        message: 'Account is temporarily locked.'
      });
    }

    if (!user.emailVerified) {
      return res.status(403).json({
        message: 'Email verification required.',
        code: 'EMAIL_NOT_VERIFIED'
      });
    }

    if (user.approvalStatus !== 'approved') {
      return res.status(403).json({
        message: 'Account is not approved.',
        status: user.approvalStatus
      });
    }

    attachUser(req, user);

    next();

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        message: 'Token expired.',
        code: 'TOKEN_EXPIRED'
      });
    }

    if (
      error.name === 'JsonWebTokenError' ||
      error.name === 'NotBeforeError'
    ) {
      return res.status(401).json({
        message: 'Invalid token.'
      });
    }

    next(error);
  }
};

// Check required user roles
const authorize = (roles) => {
  const allowedRoles = Array.isArray(roles)
    ? roles
    : [roles];

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: 'Authentication required.'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Access denied. Insufficient permissions.'
      });
    }

    next();
  };
};

// Check club access permissions
const requireClubAccess = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: 'Authentication required.'
      });
    }

    const { clubId } = req.params;

    if (req.user.role === 'superadmin') {
      return next();
    }

    if (
      req.user.role === 'faculty' ||
      req.user.role === 'coordinator'
    ) {
      if (
        req.user.clubId &&
        req.user.clubId.toString() === clubId
      ) {
        return next();
      }
    }

    return res.status(403).json({
      message: 'Access denied. Not authorized for this club.'
    });

  } catch (error) {
    next(error);
  }
};

// Check account approval
const requireApproval = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: 'Authentication required.'
      });
    }

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(401).json({
        message: 'User not found.'
      });
    }

    if (!isEligibleAccount(user)) {
      return res.status(403).json({
        message: 'Account is not eligible for access.',
        status: user.approvalStatus
      });
    }

    next();

  } catch (error) {
    next(error);
  }
};

// Optional authentication for public routes
const optionalAuth = async (req, res, next) => {
  req.user = null;

  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.substring(7).trim();

    if (!token) {
      return next();
    }

    const decoded = verifyAccessToken(token);

    if (!mongoose.isValidObjectId(decoded.userId)) {
      return next();
    }

    const user = await User.findById(decoded.userId);

    if (isEligibleAccount(user)) {
      attachUser(req, user);
    }

    next();

  } catch (error) {
    if (
      error.name === 'JsonWebTokenError' ||
      error.name === 'TokenExpiredError' ||
      error.name === 'NotBeforeError'
    ) {
      return next();
    }

    next(error);
  }
};

module.exports = {
  authenticate,
  authorize,
  requireClubAccess,
  requireApproval,
  optionalAuth
};
