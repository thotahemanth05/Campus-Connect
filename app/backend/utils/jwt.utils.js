
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

const JWT_EXPIRE = process.env.JWT_EXPIRE || '1h';
const JWT_REFRESH_EXPIRE = process.env.JWT_REFRESH_EXPIRE || '7d';

// Validate JWT configuration
if (!JWT_SECRET || !JWT_REFRESH_SECRET) {
  throw new Error('JWT secrets are not configured');
}

if (JWT_SECRET.length < 32 || JWT_REFRESH_SECRET.length < 32) {
  throw new Error('JWT secrets must contain at least 32 characters');
}

if (JWT_SECRET === JWT_REFRESH_SECRET) {
  throw new Error('Access and refresh secrets must be different');
}

// Generate access and refresh tokens
const generateTokens = (user) => {
  const payload = {
    userId: user._id,
    role: user.role,
    email: user.email,
    type: 'access'
  };

  const accessToken = jwt.sign(payload, JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: JWT_EXPIRE
  });

  const refreshToken = jwt.sign(
    {
      userId: user._id,
      type: 'refresh'
    },
    JWT_REFRESH_SECRET,
    {
      algorithm: 'HS256',
      expiresIn: JWT_REFRESH_EXPIRE
    }
  );

  return {
    accessToken,
    refreshToken
  };
};

// Verify refresh token
const verifyRefreshToken = (token) => {
  const decoded = jwt.verify(token, JWT_REFRESH_SECRET, {
    algorithms: ['HS256']
  });

  if (decoded.type !== 'refresh' || !decoded.userId) {
    throw new jwt.JsonWebTokenError('Invalid refresh token');
  }

  return decoded;
};

// Verify access token
const verifyAccessToken = (token) => {
  const decoded = jwt.verify(token, JWT_SECRET, {
    algorithms: ['HS256']
  });

  if (decoded.type !== 'access' || !decoded.userId) {
    throw new jwt.JsonWebTokenError('Invalid access token');
  }

  return decoded;
};

module.exports = {
  JWT_SECRET,
  JWT_REFRESH_SECRET,
  generateTokens,
  verifyRefreshToken,
  verifyAccessToken
};
