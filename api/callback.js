export default async function handler(req, res) {
  const { code } = req.query;
  const r = await fetch(`https://${process.env.SHOP_DOMAIN}/admin/oauth/access_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.SHOPIFY_API_KEY,
      client_secret: process.env.SHOPIFY_API_SECRET,
      code
    })
  });
  const t = await r.json();
  if (!t.access_token) return res.status(400).send('OAuth failed: ' + JSON.stringify(t));
  res.send(`Copy this token into Vercel env SHOPIFY_ACCESS_TOKEN:<br><br><b>${t.access_token}</b>`);
}
