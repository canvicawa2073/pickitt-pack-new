export default function handler(req, res) {
  const { SHOP_DOMAIN, SHOPIFY_API_KEY, APP_URL } = process.env;
  const state = Math.random().toString(36).substring(2);
  res.redirect(`https://${SHOP_DOMAIN}/admin/oauth/authorize?client_id=${SHOPIFY_API_KEY}&scope=read_orders,read_products&redirect_uri=${APP_URL}/api/callback&state=${state}`);
}
