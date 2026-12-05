import { Router } from 'express';
import Product, { PET_TYPES, CATEGORIES } from '../models/Product.js';
import { protect, admin, ah } from '../middleware/auth.js';

const router = Router();

const slugify = (s) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now().toString(36);

router.get('/meta', (req, res) => res.json({ petTypes: PET_TYPES, categories: CATEGORIES }));

// GET /api/products?q=&petType=&category=&minPrice=&maxPrice=&sort=&page=&limit=&featured=
router.get('/', ah(async (req, res) => {
  const { q, petType, category, minPrice, maxPrice, sort = 'newest', featured } = req.query;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(48, Number(req.query.limit) || 12);

  const filter = {};
  if (q) filter.$or = [
    { name: { $regex: q, $options: 'i' } },
    { brand: { $regex: q, $options: 'i' } },
    { description: { $regex: q, $options: 'i' } },
  ];
  if (petType) filter.petType = { $in: petType.split(',') };
  if (category) filter.category = { $in: category.split(',') };
  if (featured === 'true') filter.featured = true;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const sorts = {
    newest: { createdAt: -1 },
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    rating: { rating: -1, numReviews: -1 },
    name: { name: 1 },
  };

  const [items, total] = await Promise.all([
    Product.find(filter).select('-reviews').sort(sorts[sort] || sorts.newest).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) || 1 });
}));

router.get('/:idOrSlug', ah(async (req, res) => {
  const { idOrSlug } = req.params;
  const product = /^[a-f\d]{24}$/i.test(idOrSlug)
    ? await Product.findById(idOrSlug)
    : await Product.findOne({ slug: idOrSlug });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  const related = await Product.find({ petType: product.petType, _id: { $ne: product._id } })
    .select('-reviews').limit(4);
  res.json({ product, related });
}));

router.post('/:id/reviews', protect, ah(async (req, res) => {
  const { rating, comment } = req.body;
  if (!rating || !comment) return res.status(400).json({ message: 'Rating and comment are required' });
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  if (product.reviews.some((r) => r.user.toString() === req.user._id.toString()))
    return res.status(400).json({ message: 'You have already reviewed this product' });
  product.reviews.push({ user: req.user._id, name: req.user.name, rating: Number(rating), comment });
  product.recalcRating();
  await product.save();
  res.status(201).json(product);
}));

// ---- Admin ----
router.post('/', protect, admin, ah(async (req, res) => {
  const product = await Product.create({ ...req.body, slug: slugify(req.body.name || 'product') });
  res.status(201).json(product);
}));

router.put('/:id', protect, admin, ah(async (req, res) => {
  const { reviews, rating, numReviews, slug, ...updates } = req.body;
  const product = await Product.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
}));

router.delete('/:id', protect, admin, ah(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ message: 'Product deleted' });
}));

export default router;
