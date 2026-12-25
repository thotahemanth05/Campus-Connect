const express = require('express');
const mongoose = require('mongoose');
const {
  body,
  param,
  query,
  validationResult
} = require('express-validator');

const router = express.Router();

const { Review, Event, Registration } = require('../models');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { logAction, auditActions } = require('../utils/audit.utils');

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const validationErrors = errors.array().map(error => ({
      path: error.path,
      msg: error.msg
    }));

    return res.status(400).json({
      message: validationErrors[0].msg,
      errors: validationErrors
    });
  }

  next();
};

// Create an event review
router.post('/events/:eventId', [
  authenticate,
  authorize(['student']),

  param('eventId')
    .isMongoId()
    .withMessage('Valid event ID required'),

  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5')
    .toInt(),

  body('comment')
    .optional()
    .isString()
    .bail()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Comment must not exceed 1000 characters'),

  handleValidationErrors
], async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user.userId;

    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        message: 'Event not found'
      });
    }

    // Only approved or completed published events
    if (
      !['approved', 'completed'].includes(event.status) ||
      !event.isPublished
    ) {
      return res.status(400).json({
        message: 'This event is not eligible for reviews'
      });
    }

    // Check event completion
    const now = new Date();

    if (event.eventDate > now) {
      return res.status(400).json({
        message: 'Cannot review an upcoming event'
      });
    }

    if (event.eventEndDate) {
      if (event.eventEndDate > now) {
        return res.status(400).json({
          message: 'You can submit a review after the event ends'
        });
      }
    } else if (event.status !== 'completed') {
      return res.status(400).json({
        message: 'This event has not been marked as completed'
      });
    }

    // Verify registration and attendance
    const registration = await Registration.findOne({
      userId,
      eventId,
      status: 'confirmed',
      attended: true
    });

    if (!registration) {
      return res.status(403).json({
        message: 'You must have attended the event to submit a review'
      });
    }

    // Prevent duplicate reviews
    const existingReview = await Review.findOne({
      userId,
      eventId
    });

    if (existingReview) {
      return res.status(409).json({
        message: 'You have already reviewed this event'
      });
    }

    // Create review
    let review;

    try {
      review = await Review.create({
        userId,
        eventId,
        registrationId: registration._id,
        rating,
        comment,
        isVisible: true
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          message: 'You have already reviewed this event'
        });
      }

      throw error;
    }

    // Update event rating
    await event.updateAverageRating();

    // Audit log
    await logAction(auditActions.REVIEW_CREATED, {
      userId,
      role: 'student'
    }, {
      targetEvent: eventId,
      metadata: {
        rating,
        reviewId: review._id
      }
    });

    return res.status(201).json({
      message: 'Review submitted successfully',
      review
    });

  } catch (error) {
    next(error);
  }
});

// Get public reviews for an event
router.get('/events/:eventId', [
  param('eventId')
    .isMongoId()
    .withMessage('Valid event ID required'),

  query('page')
    .optional()
    .isInt({ min: 1, max: 10000 })
    .withMessage('Invalid page number')
    .toInt(),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),

  handleValidationErrors
], async (req, res, next) => {
  try {
    const { eventId } = req.params;

    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);

    const event = await Event.findOne({
      _id: eventId,
      isPublished: true,
      status: { $in: ['approved', 'completed'] }
    }).select('_id');

    if (!event) {
      return res.status(404).json({
        message: 'Event not found'
      });
    }

    const filter = {
      eventId,
      isVisible: true
    };

    const [reviews, total, ratingStats] = await Promise.all([
      Review.find(filter)
        .select('-flagReason -moderatedBy -moderatedAt -likedBy')
        .populate('userId', 'name department')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Review.countDocuments(filter),

      Review.aggregate([
        {
          $match: {
            eventId: new mongoose.Types.ObjectId(eventId),
            isVisible: true
          }
        },
        {
          $group: {
            _id: '$rating',
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    const distribution = {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0
    };

    ratingStats.forEach(stat => {
      distribution[stat._id] = stat.count;
    });

    return res.json({
      reviews,
      ratingDistribution: distribution,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    next(error);
  }
});

// Get student's own reviews
router.get('/my-reviews', [
  authenticate,
  authorize(['student'])
], async (req, res, next) => {
  try {
    const reviews = await Review.find({
      userId: req.user.userId
    })
      .populate({
        path: 'eventId',
        select: 'title eventDate eventEndDate bannerImage'
      })
      .sort({ createdAt: -1 });

    return res.json({ reviews });

  } catch (error) {
    next(error);
  }
});

// Delete a review
router.delete('/:reviewId', [
  authenticate,
  authorize(['student', 'superadmin']),

  param('reviewId')
    .isMongoId()
    .withMessage('Valid review ID required'),

  handleValidationErrors
], async (req, res, next) => {
  try {
    const { reviewId } = req.params;

    const review = await Review.findById(reviewId);

    if (!review) {
      return res.status(404).json({
        message: 'Review not found'
      });
    }

    // Verify ownership
    const isOwner =
      String(review.userId) === String(req.user.userId);

    const isAdmin = req.user.role === 'superadmin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: 'Not authorized to delete this review'
      });
    }

    await review.deleteOne();

    // Recalculate event rating
    const event = await Event.findById(review.eventId);

    if (event) {
      await event.updateAverageRating();
    }

    return res.json({
      message: 'Review deleted successfully'
    });

  } catch (error) {
    next(error);
  }
});

// Moderate a review
router.patch('/:reviewId/moderate', [
  authenticate,
  authorize(['superadmin']),

  param('reviewId')
    .isMongoId()
    .withMessage('Valid review ID required'),

  body('isVisible')
    .isBoolean()
    .withMessage('isVisible must be boolean')
    .toBoolean(),

  body('reason')
    .optional()
    .isString()
    .bail()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Reason must not exceed 500 characters'),

  handleValidationErrors
], async (req, res, next) => {
  try {
    const { reviewId } = req.params;
    const { isVisible, reason } = req.body;

    const review = await Review.findById(reviewId);

    if (!review) {
      return res.status(404).json({
        message: 'Review not found'
      });
    }

    review.isVisible = isVisible;
    review.isFlagged = !isVisible;
    review.flagReason = isVisible ? undefined : reason;
    review.moderatedBy = req.user.userId;
    review.moderatedAt = new Date();

    await review.save();

    // Recalculate visible review ratings
    const event = await Event.findById(review.eventId);

    if (event) {
      await event.updateAverageRating();
    }

    // Audit log
    await logAction(auditActions.REVIEW_MODERATED, {
      userId: req.user.userId,
      role: 'superadmin'
    }, {
      targetEvent: review.eventId,
      metadata: {
        reviewId,
        isVisible,
        reason
      }
    });

    return res.json({
      message: `Review ${isVisible ? 'approved' : 'hidden'} successfully`,
      review
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;