const Destination = require('../models/Destination');

exports.getAllDestinations = async (req, res, next) => {
  try {
    const { type, country, search, featured, trending, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (type) filter.type = { $in: type.split(',') };
    if (country) filter.country = country;
    if (featured === 'true') filter.is_featured = true;
    if (trending === 'true') filter.is_trending = true;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { state: { $regex: search, $options: 'i' } },
        { country: { $regex: search, $options: 'i' } }
      ];
    }
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const destinations = await Destination.find(filter)
      .sort({ is_featured: -1, rating: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    const total = await Destination.countDocuments(filter);
    res.json({ destinations, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) { next(err); }
};

exports.getFeaturedDestinations = async (req, res, next) => {
  try {
    const destinations = await Destination.find({ is_featured: true }).sort({ rating: -1 }).limit(8);
    res.json({ destinations });
  } catch (err) { next(err); }
};

exports.getDestinationBySlug = async (req, res, next) => {
  try {
    const destination = await Destination.findOne({ slug: req.params.slug });
    if (!destination) return res.status(404).json({ error: 'Destination not found' });
    res.json({ destination });
  } catch (err) { next(err); }
};

exports.createDestination = async (req, res, next) => {
  try {
    const destination = new Destination(req.body);
    await destination.save();
    res.status(201).json({ message: 'Destination created', destination });
  } catch (err) { next(err); }
};

exports.updateDestination = async (req, res, next) => {
  try {
    const destination = await Destination.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!destination) return res.status(404).json({ error: 'Destination not found' });
    res.json({ message: 'Destination updated', destination });
  } catch (err) { next(err); }
};

exports.deleteDestination = async (req, res, next) => {
  try {
    const destination = await Destination.findByIdAndDelete(req.params.id);
    if (!destination) return res.status(404).json({ error: 'Destination not found' });
    res.json({ message: 'Destination deleted' });
  } catch (err) { next(err); }
};
