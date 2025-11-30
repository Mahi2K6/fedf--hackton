// Minimal backend server for data + static assets
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5050;

app.use(cors({ origin: '*' }));
app.use(express.json());

const files = {
  users: path.join(__dirname, 'data', 'users.json'),
  products: path.join(__dirname, 'data', 'products.json'),
  orders: path.join(__dirname, 'data', 'orders.json'),
  cart: path.join(__dirname, 'data', 'cart.json'),
};

function readData(p) {
  if (!fs.existsSync(p)) return [];
  try {
    return JSON.parse(fs.readFileSync(p));
  } catch (e) {
    return [];
  }
}

function writeData(p, data) {
  fs.writeFileSync(p, JSON.stringify(data, null, 2));
}

// Serve frontend public assets at /assets
app.use('/assets', express.static(path.join(__dirname, '..', 'frontend', 'public')));

app.get('/', (req, res) => res.send('✅ EcoTribe Backend is LIVE'));

app.get('/status', (req, res) => {
  res.json({ server: 'running', port: PORT });
});

app.get('/users', (req, res) => res.json(readData(files.users)));
app.get('/products', (req, res) => res.json(readData(files.products)));
app.get('/cart', (req, res) => res.json(readData(files.cart)));
app.post('/cart', (req, res) => { writeData(files.cart, req.body); res.json({ message: 'Cart saved' }); });
app.get('/orders', (req, res) => res.json(readData(files.orders)));
app.post('/orders', (req, res) => { writeData(files.orders, req.body); res.json({ message: 'Order saved' }); });

app.post('/login', (req, res) => {
  const { email, password } = req.body;
  const users = readData(files.users);
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  res.json(user);
});

app.listen(PORT, '127.0.0.1', () => console.log(`🚀 Backend running at http://127.0.0.1:${PORT}`));