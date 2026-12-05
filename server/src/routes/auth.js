import { Router } from 'express';
import User from '../models/User.js';
import { protect, signToken, ah } from '../middleware/auth.js';

const router = Router();

router.post('/register', ah(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'All fields are required' });
  if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
  if (await User.findOne({ email: email.toLowerCase() }))
    return res.status(400).json({ message: 'An account with this email already exists' });
  const user = await User.create({ name, email, password });
  res.status(201).json({ user: user.toSafeJSON(), token: signToken(user._id) });
}));

router.post('/login', ah(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || '').toLowerCase() });
  if (!user || !(await user.matchPassword(password || '')))
    return res.status(401).json({ message: 'Invalid email or password' });
  res.json({ user: user.toSafeJSON(), token: signToken(user._id) });
}));

router.get('/me', protect, (req, res) => res.json({ user: req.user }));

// Wishlist
router.get('/wishlist', protect, ah(async (req, res) => {
  const user = await req.user.populate('wishlist');
  res.json(user.wishlist);
}));

router.post('/wishlist/:productId', protect, ah(async (req, res) => {
  const id = req.params.productId;
  const has = req.user.wishlist.some((p) => p.toString() === id);
  req.user.wishlist = has ? req.user.wishlist.filter((p) => p.toString() !== id) : [...req.user.wishlist, id];
  await req.user.save();
  res.json({ wishlist: req.user.wishlist, added: !has });
}));

export default router;
