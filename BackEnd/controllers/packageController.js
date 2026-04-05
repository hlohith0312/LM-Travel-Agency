const Package = require('../models/Package');

exports.searchPackages = async (req, res, next) => {
  try {
    const { destination, theme, min_price, max_price, duration, international, featured, trending, search, sort = 'featured', page = 1, limit = 20 } = req.query;
    const filter = {};
    if (destination) filter.destination = { $regex: destination, $options: 'i' };
    if (theme) filter.themes = { $in: theme.split(',').map(t => new RegExp(`^${t}$`, 'i')) };
    if (international === 'true') filter.is_international = true;
    if (international === 'false') filter.is_international = false;
    if (featured === 'true') filter.is_featured = true;
    if (trending === 'true') filter.is_trending = true;
    if (duration) filter['duration.nights'] = parseInt(duration);
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { destination: { $regex: search, $options: 'i' } }
      ];
    }
    if (min_price || max_price) {
      filter['pricing.per_person'] = {};
      if (min_price) filter['pricing.per_person'].$gte = parseInt(min_price);
      if (max_price) filter['pricing.per_person'].$lte = parseInt(max_price);
    }
    let sortObj = {};
    switch (sort) {
      case 'price_asc': sortObj = { 'pricing.per_person': 1 }; break;
      case 'price_desc': sortObj = { 'pricing.per_person': -1 }; break;
      case 'rating': sortObj = { rating: -1 }; break;
      case 'duration_asc': sortObj = { 'duration.days': 1 }; break;
      case 'featured': default: sortObj = { is_featured: -1, rating: -1 }; break;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const packages = await Package.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));
    const total = await Package.countDocuments(filter);
    res.json({ packages, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) { next(err); }
};

exports.getFeaturedPackages = async (req, res, next) => {
  try {
    const packages = await Package.find({ is_featured: true }).sort({ rating: -1 }).limit(8);
    res.json({ packages });
  } catch (err) { next(err); }
};

exports.getPackageBySlug = async (req, res, next) => {
  try {
    const pkg = await Package.findOne({ slug: req.params.slug });
    if (!pkg) return res.status(404).json({ error: 'Package not found' });
    res.json({ package: pkg });
  } catch (err) { next(err); }
};

exports.createPackage = async (req, res, next) => {
  try {
    const pkg = new Package(req.body);
    await pkg.save();
    res.status(201).json({ message: 'Package created', package: pkg });
  } catch (err) { next(err); }
};

exports.updatePackage = async (req, res, next) => {
  try {
    const pkg = await Package.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!pkg) return res.status(404).json({ error: 'Package not found' });
    res.json({ message: 'Package updated', package: pkg });
  } catch (err) { next(err); }
};

exports.deletePackage = async (req, res, next) => {
  try {
    const pkg = await Package.findByIdAndDelete(req.params.id);
    if (!pkg) return res.status(404).json({ error: 'Package not found' });
    res.json({ message: 'Package deleted' });
  } catch (err) { next(err); }
};
