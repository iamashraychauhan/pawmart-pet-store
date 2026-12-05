import { Router } from 'express';
import mongoose from 'mongoose';
import Order, { ORDER_STATUSES } from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { protect, admin, ah } from '../middleware/auth.js';

const router = Router();

const FREE_SHIPPING_ABOVE = 999;
const SHIPPING_FEE = 79;
const GST_RATE = 0.18;

// Create order — prices are always recalculated on the server from the database
router.post('/', protect, ah(async (req, res) => {
  const { items, shippingAddress, paymentMethod = 'COD' } = req.body;
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ message: 'Your cart is empty' });

  const ids = items.map((i) => i.product);
  const products = await Product.find({ _id: { $in: ids } });
  const byId = new Map(products.map((p) => [p._id.toString(), p]));

  const orderItems = [];
  for (const { product: id, qty } of items) {
    const p = byId.get(String(id));
    const q = Math.max(1, Number(qty) || 1);
    if (!p) return res.status(400).json({ message: 'A product in your cart no longer exists' });
    if (p.stock < q) return res.status(400).json({ message: `Only ${p.stock} left of "${p.name}"` });
    orderItems.push({ product: p._id, name: p.name, image: p.image, petType: p.petType, price: p.price, qty: q });
  }

  const itemsPrice = orderItems.reduce((s, i) => s + i.price * i.qty, 0);
  const shippingPrice = itemsPrice >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  // Prices are GST-inclusive; store the GST portion for the invoice breakdown
  const taxPrice = Math.round((itemsPrice - itemsPrice / (1 + GST_RATE)) * 100) / 100;
  const totalPrice = itemsPrice + shippingPrice;

  // Decrement stock atomically; roll back if any item fails
  const decremented = [];
  for (const i of orderItems) {
    const r = await Product.updateOne({ _id: i.product, stock: { $gte: i.qty } }, { $inc: { stock: -i.qty } });
    if (!r.modifiedCount) {
      for (const d of decremented) await Product.updateOne({ _id: d.product }, { $inc: { stock: d.qty } });
      return res.status(400).json({ message: `"${i.name}" just went out of stock` });
    }
    decremented.push(i);
  }

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
    isPaid: paymentMethod !== 'COD', // demo: UPI/Card treated as paid instantly
    paidAt: paymentMethod !== 'COD' ? new Date() : undefined,
  });
  res.status(201).json(order);
}));

router.get('/mine', protect, ah(async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
}));

router.get('/:id', protect, ah(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Order not found' });
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (order.user._id.toString() !== req.user._id.toString() && !req.user.isAdmin)
    return res.status(403).json({ message: 'Not your order' });
  res.json(order);
}));

router.put('/:id/cancel', protect, ah(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order || order.user.toString() !== req.user._id.toString())
    return res.status(404).json({ message: 'Order not found' });
  if (!['Placed', 'Processing'].includes(order.status))
    return res.status(400).json({ message: 'This order can no longer be cancelled' });
  order.status = 'Cancelled';
  await order.save();
  for (const i of order.items) await Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } });
  res.json(order);
}));

// ---- Admin ----
router.get('/', protect, admin, ah(async (req, res) => {
  res.json(await Order.find().populate('user', 'name email').sort({ createdAt: -1 }));
}));

router.put('/:id/status', protect, admin, ah(async (req, res) => {
  const { status } = req.body;
  if (!ORDER_STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (status === 'Cancelled' && order.status !== 'Cancelled')
    for (const i of order.items) await Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } });
  order.status = status;
  if (status === 'Delivered') {
    order.deliveredAt = new Date();
    if (!order.isPaid) { order.isPaid = true; order.paidAt = new Date(); }
  }
  await order.save();
  res.json(order);
}));

router.get('/admin/stats', protect, admin, ah(async (req, res) => {
  const [orders, products, users, revenue, lowStock] = await Promise.all([
    Order.countDocuments(),
    Product.countDocuments(),
    User.countDocuments(),
    Order.aggregate([{ $match: { status: { $ne: 'Cancelled' } } }, { $group: { _id: null, total: { $sum: '$totalPrice' } } }]),
    Product.find({ stock: { $lte: 5 } }).select('name stock').limit(10),
  ]);
  res.json({ orders, products, users, revenue: revenue[0]?.total || 0, lowStock });
}));

export default router;
