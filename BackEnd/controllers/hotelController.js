const Hotel = require('../models/Hotel');

exports.searchHotels = async (req, res, next) => {
  try {
    const { city, star_rating, min_price, max_price, hotel_type, amenities, sort = 'price', featured, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (city) {
      filter.$or = [
        { city: { $regex: city, $options: 'i' } },
        { name: { $regex: city, $options: 'i' } },
        { address: { $regex: city, $options: 'i' } }
      ];
    }
    if (star_rating) filter.star_rating = { $in: star_rating.split(',').map(Number) };
    if (hotel_type) filter.hotel_type = { $in: hotel_type.split(',') };
    if (featured === 'true') filter.is_featured = true;
    if (amenities) filter.amenities = { $all: amenities.split(',') };
    if (min_price || max_price) {
      filter.base_price = {};
      if (min_price) filter.base_price.$gte = parseInt(min_price);
      if (max_price) filter.base_price.$lte = parseInt(max_price);
    }
    let sortObj = {};
    switch (sort) {
      case 'price': sortObj = { base_price: 1 }; break;
      case 'price_desc': sortObj = { base_price: -1 }; break;
      case 'rating': sortObj = { rating: -1 }; break;
      case 'star': sortObj = { star_rating: -1 }; break;
      default: sortObj = { base_price: 1 };
    }
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const hotels = await Hotel.find(filter).sort(sortObj).skip(skip).limit(parseInt(limit));
    const total = await Hotel.countDocuments(filter);
    res.json({ hotels, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) { next(err); }
};

exports.getHotelById = async (req, res, next) => {
  try {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) return res.status(404).json({ error: 'Hotel not found' });
    res.json({ hotel });
  } catch (err) { next(err); }
};

exports.getHotelBySlug = async (req, res, next) => {
  try {
    const hotel = await Hotel.findOne({ slug: req.params.slug });
    if (!hotel) return res.status(404).json({ error: 'Hotel not found' });
    res.json({ hotel });
  } catch (err) { next(err); }
};

exports.createHotel = async (req, res, next) => {
  try {
    const hotel = new Hotel(req.body);
    await hotel.save();
    res.status(201).json({ message: 'Hotel created', hotel });
  } catch (err) { next(err); }
};

exports.updateHotel = async (req, res, next) => {
  try {
    const hotel = await Hotel.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!hotel) return res.status(404).json({ error: 'Hotel not found' });
    res.json({ message: 'Hotel updated', hotel });
  } catch (err) { next(err); }
};

exports.deleteHotel = async (req, res, next) => {
  try {
    const hotel = await Hotel.findByIdAndDelete(req.params.id);
    if (!hotel) return res.status(404).json({ error: 'Hotel not found' });
    res.json({ message: 'Hotel deleted' });
  } catch (err) { next(err); }
};
