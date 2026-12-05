import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(PORT, () => console.log(`PawMart API running on http://localhost:${PORT}`)))
  .catch((e) => { console.error('Failed to start:', e.message); process.exit(1); });