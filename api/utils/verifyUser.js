import jwt from 'jsonwebtoken';
import { errorHandler } from './error.js';
import User from '../models/user.model.js';

export const verifyToken = (req, res, next) => {
  const token =
    req.cookies?.access_token ||
    req.headers.authorization?.split(' ')[1] ||
    req.headers.Authorization?.split(' ')[1];

  if (!token) {
    return next(errorHandler(401, 'Unauthorized: No token provided'));
  }

  jwt.verify(token, process.env.JWT_SECRET, async (err, user) => {
    if (err) {
      return next(errorHandler(403, 'Forbidden: Invalid or expired token'));
    }

    try {
      const dbUser = await User.findById(user.id)
        .select('_id isAdmin status isRestricted')
        .lean();

      if (!dbUser) {
        return next(errorHandler(404, 'User not found'));
      }

      if (dbUser.status === 'Restricted' || dbUser.isRestricted) {
        return next(
          errorHandler(403, 'Access denied: Your account has been restricted by the administrator.')
        );
      }

      req.user = { ...user, ...dbUser };
      next();
    } catch (dbErr) {
      next(dbErr);
    }
  });
};

export const checkNotRestricted = (req, res, next) => {
  if (req.user && (req.user.status === 'Restricted' || req.user.isRestricted)) {
    return next(
      errorHandler(403, 'Access denied: Your account has been restricted by the administrator.')
    );
  }
  next();
};