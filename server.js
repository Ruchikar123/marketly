const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');
const { optionalAuth } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/session', optionalAuth, (req, res) => {
  res.json({ user: req.user || null });
});

app.listen(PORT, () => {
  console.log(`\nMarketly running at http://localhost:${PORT}`);
  console.log(`Admin dashboard at  http://localhost:${PORT}/admin.html`);
  console.log(`Seeded admin login: admin@marketly.test / admin123\n`);
});
