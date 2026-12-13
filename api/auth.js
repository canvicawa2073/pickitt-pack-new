export default function handler(req, res) {
  const { SHOP_DOMAIN, SHOPIFY_API_KEY } = process.env;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const redirect = `https://${host}/api/callback`;
  const state = Math.random().toString(36).substring(2);
  const url = `https://${SHOP_DOMAIN}/admin/oauth/authorize?client_id=${SHOPIFY_API_KEY}&scope=read_orders,read_products&redirect_uri=${encodeURIComponent(redirect)}&state=${state}`;
  res.redirect(url);
}
