import express from 'express';
import { getFeatures, closeFeatures } from './features.mjs';

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/api/storefront', async (req, res) => {
  const user = req.query.user || 'anonymous';
  const features = await getFeatures(user);
  res.json({ user, ...features });
});

app.post('/api/checkout', async (req, res) => {
  const user = req.query.user || 'anonymous';
  const { checkoutVersion } = await getFeatures(user);
  // v1 and v2 behave the same here; scenario 01's simulator models the performance difference.
  res.json({ user, checkoutVersion, status: 'ok' });
});

app.get('/', async (req, res) => {
  const user = req.query.user || 'anonymous';
  const { checkoutVersion, banner } = await getFeatures(user);
  res.send(`<!doctype html>
<title>ToggleStore</title>
<h1>🛍 ToggleStore</h1>
${banner !== 'none' ? `<p style="background:gold;padding:8px">${banner.toUpperCase()} SALE!</p>` : ''}
<p>Hello <b>${user}</b>. Checkout experience: <b>${checkoutVersion}</b></p>
<p>${checkoutVersion === 'v2' ? '✨ New one-click checkout' : 'Classic three-step checkout'}</p>`);
});

const server = app.listen(PORT, () => console.log(`ToggleStore on http://localhost:${PORT}`));

process.on('SIGINT', async () => {
  await closeFeatures();
  server.close(() => process.exit(0));
});
