export default function handler(req, res) {
  const pin = req.body?.pin;
  if (pin === (process.env.APP_PIN || '1234')) {
    return res.json({ ok: true, connected: !!process.env.SHOPIFY_ACCESS_TOKEN });
  }
  res.status(401).json({ ok: false });
}
