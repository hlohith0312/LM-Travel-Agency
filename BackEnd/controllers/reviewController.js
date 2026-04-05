const Review = require('../models/Review');
const Destination = require('../models/Destination');
const Hotel = require('../models/Hotel');
const Package = require('../models/Package');

const updateTargetRating = async (targetType, targetId) => {
  const reviews = await Review.find({ target_type: targetType, target_id: targetId });
  if (reviews.length === 0) return;
  const avgRating = reviews.reduce((sum, r) => sum + r.ratings.overall, 0) / reviews.length;
  const Model = targetType === 'hotel' ? Hotel : targetType === 'destination' ? Destination : Package;
  await Model.findByIdAndUpdate(targetId, {
    rating: Math.round(avgRating * 10) / 10,
    review_count: reviews.length
  });
};

exports.getReviews = async (req, res, next) => {
  try {
    const { type, targetId } = req.params;
    const { sort = 'recent', page = 1, limit = 10 } = req.query;
    const filter = { target_type: type, target_id: targetId };
    let sortObj = {};
    switch (sort) {
      case 'recent': sortObj = { created_at: -1 }; break;
      case 'helpful': sortObj = { helpful_count: -1 }; break;
      case 'highest': sortObj = { 'ratings.overall': -1 }; break;
      case 'lowest': sortObj = { 'ratings.overall': 1 }; break;
      default: sortObj = { created_at: -1 };
    }
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const reviews = await Review.find(filter).sort(sortObj).skip(skip).limit(parseInt(limit));
    const total = await Review.countDocuments(filter);
    const allReviews = await Review.find(filter);
    const avgRating = allReviews.length > 0
      ? Math.round((allReviews.reduce((sum, r) => sum + r.ratings.overall, 0) / allReviews.length) * 10) / 10
      : 0;
    res.json({ reviews, total, avgRating, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) { next(err); }
};

exports.createReview = async (req, res, next) => {
  try {
    const reviewData = {
      ...req.body,
      user_id: req.user._id,
      user_name: req.user.name,
      user_avatar: req.user.avatar || ''
    };
    const review = new Review(reviewData);
    await review.save();
    await updateTargetRating(review.target_type, review.target_id);
    res.status(201).json({ message: 'Review submitted', review });
  } catch (err) { next(err); }
};

exports.deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findOne({ _id: req.params.id, user_id: req.user._id });
    if (!review) return res.status(404).json({ error: 'Review not found or not authorized' });
    const { target_type, target_id } = review;
    await Review.findByIdAndDelete(req.params.id);
    await updateTargetRating(target_type, target_id);
    res.json({ message: 'Review deleted' });
  } catch (err) { next(err); }
};
